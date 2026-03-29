import { useApp, getAllTemplates, getTemplateById } from '../store';
import type { Template } from '../types';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return 'Still night';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  if (hour < 21) return 'Good evening';
  return 'Late night';
}

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  return `${mins}m`;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function Home() {
  const { state, dispatch } = useApp();
  const allTemplates = getAllTemplates(state);
  const lastTemplate = state.lastTemplateId
    ? getTemplateById(state, state.lastTemplateId)
    : null;

  const quickTemplates = allTemplates.filter(t =>
    ['quick-reset', 'mindfulness-basics', 'morning-sit', 'sound-meditation'].includes(t.id)
      || !t.isBuiltIn
  ).slice(0, 4);

  const recentSessions = state.sessionHistory.slice(0, 3);

  const startSession = (template: Template) => {
    dispatch({ type: 'START_SESSION', template });
  };

  return (
    <div className="home-screen">
      <header className="home-header">
        <h1 className="greeting">{getGreeting()}</h1>
        <p className="home-subtitle">meditation</p>
      </header>

      {lastTemplate && (
        <button
          className="quick-start"
          onClick={() => startSession(lastTemplate)}
        >
          <span className="quick-start-icon">▶</span>
          <div className="quick-start-info">
            <span className="quick-start-name">{lastTemplate.name}</span>
            <span className="quick-start-duration">{formatDuration(lastTemplate.totalDuration)}</span>
          </div>
        </button>
      )}

      <section className="home-section">
        <div className="section-header">
          <h2 className="section-title">Sessions</h2>
          <button
            className="section-link"
            onClick={() => dispatch({ type: 'NAVIGATE', view: 'templates' })}
          >
            All →
          </button>
        </div>

        <div className="template-grid">
          {quickTemplates.map(t => (
            <button
              key={t.id}
              className="template-tile"
              onClick={() => startSession(t)}
            >
              <span className="tile-icon">{t.icon}</span>
              <span className="tile-name">{t.name}</span>
              <span className="tile-duration">{formatDuration(t.totalDuration)}</span>
            </button>
          ))}
        </div>
      </section>

      {recentSessions.length > 0 && (
        <section className="home-section">
          <h2 className="section-title">Recent</h2>
          <div className="recent-list">
            {recentSessions.map(s => (
              <div key={s.id} className="recent-item">
                <span className="recent-date">{formatDate(s.completedAt)}</span>
                <span className="recent-name">{s.templateName}</span>
                <span className="recent-meta">
                  {formatDuration(s.totalDuration)}
                  {s.completed ? ' ✓' : ''}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

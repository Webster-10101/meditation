import { useApp } from '../store';

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 1) return '<1 min';
  return `${mins} min`;
}

export function SessionComplete() {
  const { state, dispatch } = useApp();
  const record = state.lastCompletedSession;

  if (!record) {
    dispatch({ type: 'NAVIGATE', view: 'home' });
    return null;
  }

  const handleMood = (mood: 'calm' | 'neutral' | 'energised') => {
    // Update the most recent session record with mood
    const updated = state.sessionHistory.map((s, i) =>
      i === 0 ? { ...s, mood } : s
    );
    dispatch({ type: 'HYDRATE', state: { sessionHistory: updated } });
  };

  return (
    <div className="complete-screen">
      <div className="complete-content">
        <div className="complete-icon">✦</div>
        <h1 className="complete-title">Session Complete</h1>
        <p className="complete-template">{record.templateName}</p>
        <p className="complete-duration">{formatDuration(record.totalDuration)}</p>

        <div className="mood-section">
          <p className="mood-label">How do you feel?</p>
          <div className="mood-options">
            <button
              className={`mood-btn ${record.mood === 'calm' ? 'selected' : ''}`}
              onClick={() => handleMood('calm')}
            >
              <span className="mood-emoji">😌</span>
              <span className="mood-text">Calm</span>
            </button>
            <button
              className={`mood-btn ${record.mood === 'neutral' ? 'selected' : ''}`}
              onClick={() => handleMood('neutral')}
            >
              <span className="mood-emoji">😐</span>
              <span className="mood-text">Neutral</span>
            </button>
            <button
              className={`mood-btn ${record.mood === 'energised' ? 'selected' : ''}`}
              onClick={() => handleMood('energised')}
            >
              <span className="mood-emoji">⚡</span>
              <span className="mood-text">Energised</span>
            </button>
          </div>
        </div>
      </div>

      <button
        className="done-btn"
        onClick={() => dispatch({ type: 'NAVIGATE', view: 'home' })}
      >
        Done
      </button>
    </div>
  );
}

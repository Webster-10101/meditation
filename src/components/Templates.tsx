import { useApp } from '../store';
import type { Template } from '../types';
import { builtInTemplates } from '../data/templates';

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  return `${mins}m`;
}

export function Templates() {
  const { state, dispatch } = useApp();
  const customTemplates = state.customTemplates;

  const startSession = (template: Template) => {
    dispatch({ type: 'START_SESSION', template });
  };

  return (
    <div className="templates-screen">
      <header className="screen-header">
        <button className="back-btn" onClick={() => dispatch({ type: 'NAVIGATE', view: 'home' })}>
          ← Back
        </button>
        <h1 className="screen-title">Templates</h1>
      </header>

      <section className="home-section">
        <h2 className="section-title">Suggested</h2>
        <div className="template-list">
          {builtInTemplates.map(t => (
            <button key={t.id} className="template-row" onClick={() => startSession(t)}>
              <span className="row-icon">{t.icon}</span>
              <div className="row-info">
                <span className="row-name">{t.name}</span>
                <span className="row-desc">{t.description}</span>
              </div>
              <div className="row-meta">
                <span className="row-duration">{formatDuration(t.totalDuration)}</span>
                <span className="row-segments">{t.segments.length} parts</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {customTemplates.length > 0 && (
        <section className="home-section">
          <h2 className="section-title">Custom</h2>
          <div className="template-list">
            {customTemplates.map(t => (
              <div key={t.id} className="template-row-wrapper">
                <button className="template-row" onClick={() => startSession(t)}>
                  <span className="row-icon">{t.icon}</span>
                  <div className="row-info">
                    <span className="row-name">{t.name}</span>
                    <span className="row-desc">{t.description}</span>
                  </div>
                  <div className="row-meta">
                    <span className="row-duration">{formatDuration(t.totalDuration)}</span>
                  </div>
                </button>
                <div className="row-actions">
                  <button
                    className="action-btn"
                    onClick={() => dispatch({ type: 'EDIT_TEMPLATE', id: t.id })}
                  >
                    Edit
                  </button>
                  <button
                    className="action-btn danger"
                    onClick={() => {
                      if (confirm(`Delete "${t.name}"?`)) {
                        dispatch({ type: 'DELETE_TEMPLATE', id: t.id });
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <button
        className="create-btn"
        onClick={() => dispatch({ type: 'EDIT_TEMPLATE', id: null })}
      >
        + Create Template
      </button>
    </div>
  );
}

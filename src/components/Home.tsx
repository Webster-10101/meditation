import { FlowField } from './FlowField';
import { useApp } from '../store';

export function Home({ onBegin }: { onBegin: () => void }) {
  const { dispatch } = useApp();
  return (
    <div className="screen home">
      <FlowField />
      <div className="home-veil" />

      <div className="home-top">
        <button
          className="ghost-icon"
          aria-label="Tracker"
          onClick={() => dispatch({ type: 'NAVIGATE', view: 'tracker' })}
        >
          {/* soft dotted-calendar glyph */}
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="4" cy="4" r="1.5" fill="currentColor" />
            <circle cx="10" cy="4" r="1.5" fill="currentColor" opacity="0.5" />
            <circle cx="16" cy="4" r="1.5" fill="currentColor" opacity="0.5" />
            <circle cx="4" cy="10" r="1.5" fill="currentColor" opacity="0.5" />
            <circle cx="10" cy="10" r="1.5" fill="currentColor" />
            <circle cx="16" cy="10" r="1.5" fill="currentColor" opacity="0.5" />
            <circle cx="4" cy="16" r="1.5" fill="currentColor" opacity="0.5" />
            <circle cx="10" cy="16" r="1.5" fill="currentColor" opacity="0.5" />
            <circle cx="16" cy="16" r="1.5" fill="currentColor" />
          </svg>
        </button>
        <button
          className="ghost-icon"
          aria-label="Settings"
          onClick={() => dispatch({ type: 'NAVIGATE', view: 'settings' })}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
        </button>
      </div>

      <div className="home-center">
        <h1 className="wordmark">Journeys</h1>
        <p className="home-tagline">a quiet bell, at no fixed hour</p>
        <button className="begin-btn" onClick={onBegin}>
          <span className="begin-ring" />
          <span className="begin-label">Begin</span>
        </button>
      </div>
    </div>
  );
}

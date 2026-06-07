import { FlowField } from './FlowField';
import { useApp } from '../store';
import type { SessionRecord } from '../types';

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function buildStats(history: SessionRecord[]) {
  const days = new Set<string>();
  let totalSec = 0;
  for (const r of history) {
    days.add(dateKey(new Date(r.startedAt)));
    totalSec += r.durationSec;
  }

  // Current run: consecutive days up to today (or yesterday if not yet today).
  let run = 0;
  const cursor = new Date();
  if (!days.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(dateKey(cursor))) {
    run += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Grid of the last 35 days, oldest first.
  const WINDOW = 35;
  const grid: { key: string; active: boolean; isToday: boolean }[] = [];
  const today = dateKey(new Date());
  for (let i = WINDOW - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const k = dateKey(d);
    grid.push({ key: k, active: days.has(k), isToday: k === today });
  }

  return {
    sessions: history.length,
    daysSat: days.size,
    totalMin: Math.round(totalSec / 60),
    run,
    grid,
  };
}

export function Tracker() {
  const { state, dispatch } = useApp();
  const stats = buildStats(state.history);

  return (
    <div className="screen sheet">
      <div className="sheet-head">
        <button className="text-btn" onClick={() => dispatch({ type: 'NAVIGATE', view: 'home' })}>
          ← Done
        </button>
        <h2 className="sheet-title">Practice</h2>
        <span className="sheet-spacer" />
      </div>

      <div className="tracker-body">
        <FlowField className="flow-field tracker-flow" />

        {stats.sessions === 0 ? (
          <p className="tracker-empty">Your sits will gather here.<br />No streaks to keep — just a quiet record.</p>
        ) : (
          <>
            <div className="tracker-stats">
              <div className="stat">
                <span className="stat-num">{stats.run}</span>
                <span className="stat-cap">{stats.run === 1 ? 'day in a row' : 'days in a row'}</span>
              </div>
              <div className="stat">
                <span className="stat-num">{stats.daysSat}</span>
                <span className="stat-cap">days sat</span>
              </div>
              <div className="stat">
                <span className="stat-num">{stats.totalMin}</span>
                <span className="stat-cap">minutes</span>
              </div>
            </div>

            <div className="tracker-grid" aria-hidden="true">
              {stats.grid.map((cell) => (
                <span
                  key={cell.key}
                  className={`grid-dot${cell.active ? ' active' : ''}${cell.isToday ? ' today' : ''}`}
                />
              ))}
            </div>
            <p className="tracker-note">last five weeks</p>
          </>
        )}
      </div>
    </div>
  );
}

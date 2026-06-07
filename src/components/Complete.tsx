import { FlowField } from './FlowField';
import { useApp } from '../store';
import { prompts } from '../data/prompts';

function formatDuration(sec: number): string {
  if (sec < 60) return `${sec} seconds`;
  const mins = Math.round(sec / 60);
  return `${mins} minute${mins === 1 ? '' : 's'}`;
}

export function Complete() {
  const { state, dispatch } = useApp();
  const dur = state.lastDurationSec ?? 0;
  const closingLines = prompts.closing.split('\n');

  return (
    <div className="screen complete">
      <FlowField />
      <div className="complete-veil" />

      <div className="complete-center">
        <p className="complete-eyebrow">
          {state.lastCompleted ? 'the bell has rung' : 'gently ended'}
        </p>
        <p className="complete-closing">
          {closingLines.map((line, i) => (
            <span key={i}>
              {line}
              {i < closingLines.length - 1 && <br />}
            </span>
          ))}
        </p>
        <p className="complete-duration">You sat for {formatDuration(dur)}.</p>

        <button className="text-btn" onClick={() => dispatch({ type: 'NAVIGATE', view: 'home' })}>
          Return
        </button>
      </div>
    </div>
  );
}

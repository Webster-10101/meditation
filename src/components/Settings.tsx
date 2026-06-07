import { useApp } from '../store';
import { DEFAULT_SETTINGS } from '../data/defaults';
import type { Settings as SettingsType, SoundType } from '../types';

function clock(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s === 0 ? `${m}:00` : `${m}:${String(s).padStart(2, '0')}`;
}

function Stepper({
  value,
  onChange,
  min,
  max,
  step,
  format,
}: {
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
}) {
  return (
    <div className="stepper">
      <button
        className="step-btn"
        aria-label="decrease"
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - step))}
      >
        −
      </button>
      <span className="step-value">{format(value)}</span>
      <button
        className="step-btn"
        aria-label="increase"
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + step))}
      >
        +
      </button>
    </div>
  );
}

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      className={`toggle${on ? ' on' : ''}`}
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
    >
      <span className="toggle-knob" />
    </button>
  );
}

export function Settings() {
  const { state, dispatch } = useApp();
  const s = state.settings;
  const patch = (p: Partial<SettingsType>) => dispatch({ type: 'UPDATE_SETTINGS', patch: p });

  const voices: SoundType[] = ['bell', 'bowl', 'chime'];

  return (
    <div className="screen sheet">
      <div className="sheet-head">
        <button className="text-btn" onClick={() => dispatch({ type: 'NAVIGATE', view: 'home' })}>
          ← Done
        </button>
        <h2 className="sheet-title">Settings</h2>
        <span className="sheet-spacer" />
      </div>

      <div className="sheet-body">
        <section className="set-group">
          <h3 className="set-group-title">Rhythm</h3>

          <div className="set-row">
            <div className="set-label">
              <span className="set-name">Settling in</span>
              <span className="set-sub">quiet before the first bell</span>
            </div>
            <Stepper value={s.settleSec} onChange={(v) => patch({ settleSec: v })} min={0} max={90} step={5} format={(v) => `${v}s`} />
          </div>

          <div className="set-row">
            <div className="set-label">
              <span className="set-name">First check-in</span>
              <span className="set-sub">fixed gap after the opening bell</span>
            </div>
            <Stepper value={s.firstIntervalSec} onChange={(v) => patch({ firstIntervalSec: v })} min={30} max={300} step={15} format={clock} />
          </div>

          <div className="set-row">
            <div className="set-label">
              <span className="set-name">Bells no sooner than</span>
              <span className="set-sub">shortest gap between bells</span>
            </div>
            <Stepper
              value={s.minIntervalSec}
              onChange={(v) => patch({ minIntervalSec: v, maxIntervalSec: Math.max(v, s.maxIntervalSec) })}
              min={15} max={600} step={15} format={clock}
            />
          </div>

          <div className="set-row">
            <div className="set-label">
              <span className="set-name">Bells no later than</span>
              <span className="set-sub">longest gap between bells</span>
            </div>
            <Stepper
              value={s.maxIntervalSec}
              onChange={(v) => patch({ maxIntervalSec: v, minIntervalSec: Math.min(v, s.minIntervalSec) })}
              min={15} max={900} step={15} format={clock}
            />
          </div>

          <div className="set-row">
            <div className="set-label">
              <span className="set-name">Shortest session</span>
            </div>
            <Stepper
              value={Math.round(s.minTotalSec / 60)}
              onChange={(v) => patch({ minTotalSec: v * 60, maxTotalSec: Math.max(v * 60, s.maxTotalSec) })}
              min={1} max={90} step={1} format={(v) => `${v} min`}
            />
          </div>

          <div className="set-row">
            <div className="set-label">
              <span className="set-name">Longest session</span>
            </div>
            <Stepper
              value={Math.round(s.maxTotalSec / 60)}
              onChange={(v) => patch({ maxTotalSec: v * 60, minTotalSec: Math.min(v * 60, s.minTotalSec) })}
              min={1} max={120} step={1} format={(v) => `${v} min`}
            />
          </div>
        </section>

        <section className="set-group">
          <h3 className="set-group-title">Prompts</h3>
          <div className="set-row">
            <div className="set-label">
              <span className="set-name">Show prompts</span>
              <span className="set-sub">a question floats in on each bell</span>
            </div>
            <Toggle on={s.showPrompts} onChange={(v) => patch({ showPrompts: v })} />
          </div>
          <div className="set-row">
            <div className="set-label">
              <span className="set-name">Read aloud</span>
              <span className="set-sub">spoken softly — fully hands-free</span>
            </div>
            <Toggle on={s.readAloud} onChange={(v) => patch({ readAloud: v })} />
          </div>
        </section>

        <section className="set-group">
          <h3 className="set-group-title">Sound &amp; feel</h3>
          <div className="set-row">
            <div className="set-label"><span className="set-name">Bell voice</span></div>
            <div className="segmented">
              {voices.map((v) => (
                <button
                  key={v}
                  className={`seg${s.bellVoice === v ? ' active' : ''}`}
                  onClick={() => patch({ bellVoice: v })}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          <div className="set-row">
            <div className="set-label"><span className="set-name">Volume</span></div>
            <input
              className="slider"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={s.volume}
              onChange={(e) => patch({ volume: Number(e.target.value) })}
            />
          </div>
          <div className="set-row">
            <div className="set-label"><span className="set-name">Haptics</span></div>
            <Toggle on={s.haptics} onChange={(v) => patch({ haptics: v })} />
          </div>
        </section>

        <button
          className="reset-btn"
          onClick={() => patch({ ...DEFAULT_SETTINGS })}
        >
          Reset to defaults
        </button>
      </div>
    </div>
  );
}

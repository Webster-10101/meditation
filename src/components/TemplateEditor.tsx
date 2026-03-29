import { useState, useEffect } from 'react';
import { useApp, getTemplateById } from '../store';
import type { Template, Segment } from '../types';

const ICONS = ['🧘', '⚡', '🌅', '💛', '👂', '📝', '🫁', '🌊', '🔥', '🌙', '☁️', '🍃'];

const SOUNDS: Array<{ value: Segment['transitionSound']; label: string }> = [
  { value: 'bowl', label: 'Bowl' },
  { value: 'bell', label: 'Bell' },
  { value: 'chime', label: 'Chime' },
  { value: 'none', label: 'Silent' },
];

function createSegment(): Segment {
  return {
    id: crypto.randomUUID(),
    name: '',
    duration: 300,
    instruction: '',
    transitionSound: 'bell',
  };
}

function createEmptyTemplate(): Template {
  return {
    id: crypto.randomUUID(),
    name: '',
    description: '',
    icon: '🧘',
    segments: [createSegment()],
    totalDuration: 300,
    isBuiltIn: false,
    createdAt: new Date().toISOString(),
  };
}

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  return `${mins}m`;
}

export function TemplateEditor() {
  const { state, dispatch } = useApp();
  const [template, setTemplate] = useState<Template>(createEmptyTemplate);

  useEffect(() => {
    if (state.editingTemplateId) {
      const existing = getTemplateById(state, state.editingTemplateId);
      if (existing && !existing.isBuiltIn) {
        setTemplate({ ...existing });
      }
    }
  }, [state.editingTemplateId]);

  const updateSegment = (index: number, updates: Partial<Segment>) => {
    const segments = template.segments.map((s, i) =>
      i === index ? { ...s, ...updates } : s
    );
    const totalDuration = segments.reduce((sum, s) => sum + s.duration, 0);
    setTemplate({ ...template, segments, totalDuration });
  };

  const addSegment = () => {
    const segments = [...template.segments, createSegment()];
    const totalDuration = segments.reduce((sum, s) => sum + s.duration, 0);
    setTemplate({ ...template, segments, totalDuration });
  };

  const removeSegment = (index: number) => {
    if (template.segments.length <= 1) return;
    const segments = template.segments.filter((_, i) => i !== index);
    const totalDuration = segments.reduce((sum, s) => sum + s.duration, 0);
    setTemplate({ ...template, segments, totalDuration });
  };

  const moveSegment = (index: number, direction: -1 | 1) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= template.segments.length) return;
    const segments = [...template.segments];
    [segments[index], segments[newIndex]] = [segments[newIndex], segments[index]];
    setTemplate({ ...template, segments });
  };

  const handleSave = () => {
    if (!template.name.trim()) return;
    if (template.segments.some(s => !s.name.trim())) return;
    dispatch({ type: 'SAVE_TEMPLATE', template });
  };

  const adjustDuration = (index: number, delta: number) => {
    const segment = template.segments[index];
    const newDuration = Math.max(30, segment.duration + delta);
    updateSegment(index, { duration: newDuration });
  };

  return (
    <div className="editor-screen">
      <header className="screen-header">
        <button className="back-btn" onClick={() => dispatch({ type: 'NAVIGATE', view: 'templates' })}>
          ← Cancel
        </button>
        <h1 className="screen-title">
          {state.editingTemplateId ? 'Edit Template' : 'New Template'}
        </h1>
      </header>

      <div className="editor-form">
        <div className="form-row">
          <label className="form-label">Name</label>
          <input
            className="form-input"
            type="text"
            placeholder="e.g. Evening Wind Down"
            value={template.name}
            onChange={e => setTemplate({ ...template, name: e.target.value })}
          />
        </div>

        <div className="form-row">
          <label className="form-label">Description</label>
          <input
            className="form-input"
            type="text"
            placeholder="A short description"
            value={template.description}
            onChange={e => setTemplate({ ...template, description: e.target.value })}
          />
        </div>

        <div className="form-row">
          <label className="form-label">Icon</label>
          <div className="icon-grid">
            {ICONS.map(icon => (
              <button
                key={icon}
                className={`icon-btn ${template.icon === icon ? 'selected' : ''}`}
                onClick={() => setTemplate({ ...template, icon })}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>

        <div className="form-row">
          <div className="segments-header">
            <label className="form-label">
              Segments · {formatDuration(template.totalDuration)} total
            </label>
          </div>

          <div className="segment-list">
            {template.segments.map((seg, i) => (
              <div key={seg.id} className="segment-card">
                <div className="segment-card-header">
                  <input
                    className="segment-name-input"
                    type="text"
                    placeholder="Segment name"
                    value={seg.name}
                    onChange={e => updateSegment(i, { name: e.target.value })}
                  />
                  <div className="segment-card-actions">
                    <button
                      className="move-btn"
                      onClick={() => moveSegment(i, -1)}
                      disabled={i === 0}
                    >↑</button>
                    <button
                      className="move-btn"
                      onClick={() => moveSegment(i, 1)}
                      disabled={i === template.segments.length - 1}
                    >↓</button>
                    <button
                      className="move-btn danger"
                      onClick={() => removeSegment(i)}
                      disabled={template.segments.length <= 1}
                    >×</button>
                  </div>
                </div>

                <input
                  className="segment-instruction-input"
                  type="text"
                  placeholder="Instruction text"
                  value={seg.instruction}
                  onChange={e => updateSegment(i, { instruction: e.target.value })}
                />

                <div className="segment-card-footer">
                  <div className="duration-stepper">
                    <button className="step-btn" onClick={() => adjustDuration(i, -30)}>−</button>
                    <span className="step-value">{formatDuration(seg.duration)}</span>
                    <button className="step-btn" onClick={() => adjustDuration(i, 30)}>+</button>
                  </div>

                  <div className="sound-select">
                    {SOUNDS.map(s => (
                      <button
                        key={s.value}
                        className={`sound-btn ${seg.transitionSound === s.value ? 'selected' : ''}`}
                        onClick={() => updateSegment(i, { transitionSound: s.value })}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <button className="add-segment-btn" onClick={addSegment}>
            + Add Segment
          </button>
        </div>
      </div>

      <button
        className="save-btn"
        onClick={handleSave}
        disabled={!template.name.trim() || template.segments.some(s => !s.name.trim())}
      >
        Save Template
      </button>
    </div>
  );
}

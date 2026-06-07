/**
 * A single prompt that fades in on each bell, drifts gently, and stays
 * glanceable until the next one replaces it. The `promptKey` retriggers the
 * entrance animation each time a new prompt arrives.
 */
export function Prompt({ text, promptKey }: { text: string | null; promptKey: number }) {
  if (!text) return null;
  const lines = text.split('\n');
  return (
    <div key={promptKey} className="prompt" aria-live="polite">
      <p className="prompt-text">
        {lines.map((line, i) => (
          <span key={i} className="prompt-line">
            {line}
            {i < lines.length - 1 && <br />}
          </span>
        ))}
      </p>
    </div>
  );
}

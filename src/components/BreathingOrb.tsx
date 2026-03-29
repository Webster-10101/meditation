import { useMemo } from 'react';

interface Props {
  segmentProgress: number; // 0-1
  isPaused: boolean;
}

export function BreathingOrb({ isPaused }: Props) {
  const filterId = useMemo(() => `glow-${Math.random().toString(36).slice(2)}`, []);

  return (
    <div className="orb-container">
      <svg viewBox="0 0 300 300" className="orb-svg">
        <defs>
          <radialGradient id="orbGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(212, 160, 83, 0.35)" />
            <stop offset="40%" stopColor="rgba(212, 160, 83, 0.15)" />
            <stop offset="70%" stopColor="rgba(212, 160, 83, 0.05)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
          <filter id={filterId}>
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle
          cx="150"
          cy="150"
          r="100"
          fill={`url(#orbGrad)`}
          filter={`url(#${filterId})`}
          className={`orb-circle ${isPaused ? 'paused' : ''}`}
        />
        {/* Inner glow ring */}
        <circle
          cx="150"
          cy="150"
          r="80"
          fill="none"
          stroke="rgba(212, 160, 83, 0.08)"
          strokeWidth="1"
          className={`orb-ring ${isPaused ? 'paused' : ''}`}
        />
      </svg>
    </div>
  );
}

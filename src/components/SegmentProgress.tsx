import type { Segment } from '../types';

interface Props {
  segments: Segment[];
  currentIndex: number;
}

export function SegmentProgress({ segments, currentIndex }: Props) {
  return (
    <div className="segment-progress">
      {segments.map((seg, i) => (
        <div
          key={seg.id}
          className={`segment-dot ${
            i < currentIndex ? 'completed' : i === currentIndex ? 'active' : 'upcoming'
          }`}
          title={seg.name}
        />
      ))}
    </div>
  );
}

import { useEffect, useRef, useCallback, useState } from 'react';
import { useApp } from '../store';
import { useTimer } from '../hooks/useTimer';
import { useAudio } from '../hooks/useAudio';
import { useHaptics } from '../hooks/useHaptics';
import { useWakeLock } from '../hooks/useWakeLock';
import { BreathingOrb } from './BreathingOrb';
import { TimerRing } from './TimerRing';
import { SegmentProgress } from './SegmentProgress';

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function Session() {
  const { state, dispatch } = useApp();
  const { play } = useAudio();
  const haptics = useHaptics();
  const session = state.activeSession;
  const [transitioning, setTransitioning] = useState(false);
  const [showStop, setShowStop] = useState(false);
  const prevSegmentRef = useRef(0);
  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useWakeLock(!!session && !session.isPaused);

  const onTick = useCallback((now: number) => {
    dispatch({ type: 'TICK', now });
  }, [dispatch]);

  useTimer(!!session && !session.isPaused && !session.isComplete, onTick);

  // Handle segment transitions
  useEffect(() => {
    if (!session) return;
    if (session.currentSegmentIndex !== prevSegmentRef.current) {
      const prevSegment = session.template.segments[prevSegmentRef.current];
      setTransitioning(true);

      // Play transition sound from the segment we just left
      setTimeout(() => {
        play(prevSegment.transitionSound);
        haptics.segmentTransition();
      }, 300);

      setTimeout(() => {
        setTransitioning(false);
      }, 800);

      prevSegmentRef.current = session.currentSegmentIndex;
    }
  }, [session?.currentSegmentIndex, session?.template.segments, play, haptics, session]);

  // Handle session complete
  useEffect(() => {
    if (session?.isComplete) {
      play('bowl');
      haptics.sessionComplete();
      setTimeout(() => {
        dispatch({ type: 'COMPLETE_SESSION' });
      }, 2000);
    }
  }, [session?.isComplete, play, haptics, dispatch]);

  if (!session) return null;

  const segment = session.template.segments[session.currentSegmentIndex];
  const segmentProgress = Math.min(session.elapsedInSegment / segment.duration, 1);
  const remaining = Math.max(0, segment.duration - session.elapsedInSegment);
  const totalRemaining = Math.max(0, session.template.totalDuration - session.totalElapsed);

  const handlePauseResume = () => {
    if (session.isPaused) {
      dispatch({ type: 'RESUME' });
      setShowStop(false);
    } else {
      dispatch({ type: 'PAUSE' });
    }
  };

  const handleStopPress = () => {
    stopTimerRef.current = setTimeout(() => {
      setShowStop(true);
    }, 500);
  };

  const handleStopRelease = () => {
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
  };

  const handleEnd = () => {
    dispatch({ type: 'END_SESSION' });
  };

  return (
    <div className={`session-screen ${session.isComplete ? 'completing' : ''}`}>
      <SegmentProgress
        segments={session.template.segments}
        currentIndex={session.currentSegmentIndex}
      />

      <div className="session-visual">
        <TimerRing progress={segmentProgress} />
        <div className="orb-wrapper">
          <BreathingOrb
            segmentProgress={segmentProgress}
            isPaused={session.isPaused}
          />
        </div>
      </div>

      <div className={`session-info ${transitioning ? 'transitioning' : ''}`}>
        <h2 className="segment-name">{segment.name}</h2>
        <p className="segment-instruction">{segment.instruction}</p>
      </div>

      <div className="session-controls">
        <span className="time-remaining">{formatTime(remaining)}</span>

        <button
          className={`control-btn pause-btn ${session.isPaused ? 'is-paused' : ''}`}
          onClick={handlePauseResume}
          onMouseDown={!session.isPaused ? handleStopPress : undefined}
          onMouseUp={handleStopRelease}
          onMouseLeave={handleStopRelease}
          onTouchStart={!session.isPaused ? handleStopPress : undefined}
          onTouchEnd={handleStopRelease}
          aria-label={session.isPaused ? 'Resume' : 'Pause'}
        >
          {session.isPaused ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="6,4 20,12 6,20" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <rect x="5" y="4" width="5" height="16" rx="1" />
              <rect x="14" y="4" width="5" height="16" rx="1" />
            </svg>
          )}
        </button>

        <span className="time-total">{formatTime(totalRemaining)}</span>
      </div>

      {(showStop || session.isPaused) && (
        <button className="stop-btn" onClick={handleEnd}>
          End Session
        </button>
      )}
    </div>
  );
}

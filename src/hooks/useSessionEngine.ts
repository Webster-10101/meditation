import { useCallback, useEffect, useRef, useState } from 'react';
import type { Settings, PromptArc } from '../types';

export type EnginePhase = 'idle' | 'settling' | 'running' | 'complete';

export interface EngineCallbacks {
  /** Opening strike (after settle) — carries the first prompt. */
  onStart: (prompt: string) => void;
  /** An interval bell — carries the next prompt in the arc. */
  onBell: (prompt: string) => void;
  /** Natural or manual end. `completed` is false if ended early. */
  onComplete: (durationSec: number, completed: boolean) => void;
  /** Aborted during the settle phase (nothing recorded). */
  onAbort: () => void;
}

function randRange(min: number, max: number) {
  return min + Math.random() * (max - min);
}

export function useSessionEngine(
  settings: Settings,
  arc: PromptArc,
  callbacks: EngineCallbacks,
) {
  const [phase, setPhase] = useState<EnginePhase>('idle');

  // Refs to dodge stale closures inside timers. Initialised with the current
  // values, then kept fresh from effects (writing refs during render is unsafe).
  const settingsRef = useRef(settings);
  const cbRef = useRef(callbacks);
  const arcRef = useRef(arc);
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { cbRef.current = callbacks; });
  useEffect(() => { arcRef.current = arc; }, [arc]);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runStartRef = useRef(0); // ms, when the running phase began
  const totalRef = useRef(0); // chosen total length, seconds (never shown)
  const introIdxRef = useRef(0);
  const lastPoolRef = useRef(-1);
  const bellsFiredRef = useRef(0); // interval bells rung since the start bell

  const clearTimer = () => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const nextPrompt = useCallback(() => {
    const a = arcRef.current;
    if (introIdxRef.current < a.intro.length) {
      return a.intro[introIdxRef.current++];
    }
    if (a.pool.length === 0) return '';
    let idx = Math.floor(Math.random() * a.pool.length);
    if (a.pool.length > 1 && idx === lastPoolRef.current) {
      idx = (idx + 1) % a.pool.length;
    }
    lastPoolRef.current = idx;
    return a.pool[idx];
  }, []);

  const fireEnd = useCallback((completed: boolean) => {
    clearTimer();
    const elapsed = (Date.now() - runStartRef.current) / 1000;
    setPhase('complete');
    cbRef.current.onComplete(Math.round(elapsed), completed);
  }, []);

  // Held in a ref so the recursive setTimeout can call the latest version
  // without referencing the callback before its own declaration.
  const scheduleNextRef = useRef<() => void>(() => {});

  const scheduleNext = useCallback(() => {
    const s = settingsRef.current;
    const elapsed = (Date.now() - runStartRef.current) / 1000;
    const remaining = totalRef.current - elapsed;
    // The opening check-in lands at a fixed, shorter gap; everything after is random.
    const gap =
      bellsFiredRef.current === 0
        ? s.firstIntervalSec
        : randRange(s.minIntervalSec, s.maxIntervalSec);

    if (gap >= remaining - 0.5) {
      // The next bell would fall at/after the end — go straight to the end bell.
      timerRef.current = setTimeout(() => fireEnd(true), Math.max(0, remaining * 1000));
    } else {
      timerRef.current = setTimeout(() => {
        bellsFiredRef.current += 1;
        cbRef.current.onBell(nextPrompt());
        scheduleNextRef.current();
      }, gap * 1000);
    }
  }, [fireEnd, nextPrompt]);
  useEffect(() => { scheduleNextRef.current = scheduleNext; }, [scheduleNext]);

  const start = useCallback(() => {
    clearTimer();
    const s = settingsRef.current;
    introIdxRef.current = 0;
    lastPoolRef.current = -1;
    bellsFiredRef.current = 0;
    totalRef.current = randRange(s.minTotalSec, s.maxTotalSec);
    setPhase('settling');

    timerRef.current = setTimeout(() => {
      runStartRef.current = Date.now();
      setPhase('running');
      cbRef.current.onStart(nextPrompt());
      scheduleNext();
    }, s.settleSec * 1000);
  }, [nextPrompt, scheduleNext]);

  // Track phase in a ref so endNow can branch on the live value.
  const phaseRef = useRef<EnginePhase>(phase);
  useEffect(() => { phaseRef.current = phase; }, [phase]);

  // If the screen sleeps mid-sit the timeout chain freezes and only resumes
  // (late) on wake. On return, end gracefully if the sit ran past its chosen
  // total while frozen, rather than carrying on as if nothing happened.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState !== 'visible') return;
      if (phaseRef.current !== 'running') return;
      const elapsed = (Date.now() - runStartRef.current) / 1000;
      if (elapsed >= totalRef.current) fireEnd(true);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [fireEnd]);

  /** End deliberately. During settle → abort silently; while running → end early. */
  const endNow = useCallback(() => {
    const current = phaseRef.current;
    clearTimer();
    if (current === 'settling' || current === 'idle') {
      setPhase('idle');
      cbRef.current.onAbort();
    } else if (current === 'running') {
      fireEnd(false);
    }
  }, [fireEnd]);

  // Clean up on unmount.
  useEffect(() => clearTimer, []);

  return { phase, start, endNow };
}

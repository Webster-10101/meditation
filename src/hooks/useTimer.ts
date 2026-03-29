import { useEffect, useRef } from 'react';

export function useTimer(isRunning: boolean, onTick: (now: number) => void) {
  const rafRef = useRef<number>(0);
  const callbackRef = useRef(onTick);
  callbackRef.current = onTick;

  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      callbackRef.current(Date.now());
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [isRunning]);
}

import { useCallback } from 'react';

export function useHaptics() {
  const vibrate = useCallback((pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }, []);

  return {
    segmentTransition: () => vibrate([100, 50, 100]),
    sessionComplete: () => vibrate([100, 50, 100, 50, 200]),
    tap: () => vibrate(30),
  };
}

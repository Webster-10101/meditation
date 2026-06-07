import { useCallback } from 'react';

export function useHaptics() {
  const vibrate = useCallback((pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  }, []);

  return {
    bell: () => vibrate(40),
    start: () => vibrate([60, 40, 60]),
    end: () => vibrate([80, 50, 80, 50, 160]),
  };
}

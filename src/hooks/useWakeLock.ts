import { useEffect, useRef } from 'react';

export function useWakeLock(active: boolean) {
  const lockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    if (!active || !('wakeLock' in navigator)) return;

    let cancelled = false;

    const request = () => {
      navigator.wakeLock.request('screen').then(lock => {
        if (cancelled) {
          lock.release();
        } else {
          lockRef.current = lock;
        }
      }).catch(() => {});
    };

    // iOS can release the lock mid-session (app switch, notification
    // interaction) and won't give it back — re-request on return.
    const onVisibility = () => {
      if (document.visibilityState === 'visible') request();
    };

    request();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      lockRef.current?.release();
      lockRef.current = null;
    };
  }, [active]);
}

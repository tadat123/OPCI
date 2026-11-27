import { useEffect, useRef, useState } from 'react';

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

interface NavigatorWithWakeLock {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
}

export function useWakeLock(enabled: boolean): { isActive: boolean } {
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function acquire() {
      const nav = navigator as unknown as NavigatorWithWakeLock;
      if (!enabled || !nav.wakeLock) {
        setIsActive(false);
        return;
      }
      try {
        const sentinel = await nav.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release().catch(() => {});
          return;
        }
        sentinelRef.current = sentinel;
        setIsActive(true);
      } catch {
        setIsActive(false);
      }
    }

    async function release() {
      if (sentinelRef.current) {
        try {
          await sentinelRef.current.release();
        } catch {
          // ignore release errors
        }
        sentinelRef.current = null;
      }
      if (!cancelled) setIsActive(false);
    }

    if (enabled) {
      void acquire();
    } else {
      void release();
    }

    const handleVisibility = () => {
      if (enabled && document.visibilityState === 'visible') {
        void acquire();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      void release();
    };
  }, [enabled]);

  return { isActive };
}

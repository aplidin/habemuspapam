import { useEffect, useState } from 'react';
import { isEmbedded, isLocalFile } from '@engine/platform';

export type OfflineReadiness = 'UNSUPPORTED' | 'EMBEDDED' | 'PREPARING' | 'READY';

const initialReadiness = (): OfflineReadiness => {
  if (isLocalFile()) return 'READY';
  if (isEmbedded()) return 'EMBEDDED';
  return 'serviceWorker' in navigator ? 'PREPARING' : 'UNSUPPORTED';
};

interface OfflineStatus {
  online: boolean;
  /** READY cuando el Service Worker ya tiene todo el juego en caché. */
  readiness: OfflineReadiness;
}

export function useOfflineStatus(): OfflineStatus {
  const [online, setOnline] = useState(() => navigator.onLine);
  const [readiness, setReadiness] = useState<OfflineReadiness>(initialReadiness);

  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  useEffect(() => {
    if (isEmbedded() || isLocalFile() || !('serviceWorker' in navigator)) return;
    let cancelled = false;
    // `ready` se resuelve cuando hay un Service Worker activo: el precache ya terminó.
    navigator.serviceWorker.ready
      .then(() => {
        if (!cancelled) setReadiness('READY');
      })
      .catch(() => {
        if (!cancelled) setReadiness('UNSUPPORTED');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { online, readiness };
}

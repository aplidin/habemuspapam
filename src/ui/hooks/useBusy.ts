import { useCallback, useState } from 'react';

/** Marca una acción asíncrona como «en curso» para desactivar botones mientras dura. */
export function useBusy(): [boolean, (task: () => Promise<void>) => void] {
  const [busy, setBusy] = useState(false);
  const run = useCallback((task: () => Promise<void>) => {
    setBusy(true);
    void task().finally(() => setBusy(false));
  }, []);
  return [busy, run];
}

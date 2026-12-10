import { useRef } from 'react';
import { useDev } from '@store/devStore';

const TAPS = 10;
const WINDOW_MS = 6000;

/**
 * Diez toques seguidos disparan un secreto. Sin argumento, abren el menú de
 * desarrollo (el letrero del escritorio); con él, lo que se le pase.
 */
export function useSecretTaps(onReach?: () => void): () => void {
  const taps = useRef<number[]>([]);
  const setOpen = useDev((s) => s.setOpen);
  return () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < WINDOW_MS), now];
    if (taps.current.length >= TAPS) {
      taps.current = [];
      if (onReach) onReach();
      else setOpen(true);
    }
  };
}

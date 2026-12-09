import { useRef } from 'react';
import { useDev } from '@store/devStore';

const TAPS = 10;
const WINDOW_MS = 6000;

/** Diez toques seguidos sobre el icono del breviario abren el menú de desarrollo. */
export function useSecretTaps(): () => void {
  const taps = useRef<number[]>([]);
  const setOpen = useDev((s) => s.setOpen);
  return () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < WINDOW_MS), now];
    if (taps.current.length >= TAPS) {
      taps.current = [];
      setOpen(true);
    }
  };
}

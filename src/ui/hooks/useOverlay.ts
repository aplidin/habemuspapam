import { useEffect, useRef, type RefObject } from 'react';

/**
 * Comportamiento común de las capas a pantalla completa: reciben el foco,
 * bloquean el desplazamiento del fondo y se cierran con Escape solo si son
 * la capa de más arriba.
 */
export function useOverlay(root: RefObject<HTMLElement>, onClose: () => void): void {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    root.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const layers = document.querySelectorAll('[role="dialog"]');
      if (layers[layers.length - 1] === root.current) closeRef.current();
    };
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [root]);
}

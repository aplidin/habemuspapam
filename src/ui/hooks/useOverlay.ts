import { useEffect, useRef, type RefObject } from 'react';
import { DEPTH, pushLayer } from './backStack';

/**
 * Comportamiento común de las capas a pantalla completa: reciben el foco,
 * bloquean el desplazamiento del fondo y se cierran con Escape solo si son
 * la capa de más arriba, o con el botón «atrás».
 */
export function useOverlay(root: RefObject<HTMLElement>, onClose: () => void, depth: number = DEPTH.lugar): void {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (root.current) root.current.dataset.capa = String(depth);
    root.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      // Manda la capa más profunda; a igual profundidad, la última en el documento.
      let top: HTMLElement | null = null;
      let best = -1;
      document.querySelectorAll<HTMLElement>('[role="dialog"]').forEach((layer) => {
        const value = Number(layer.dataset.capa ?? DEPTH.dialogo);
        if (value >= best) {
          best = value;
          top = layer;
        }
      });
      if (top === root.current) closeRef.current();
    };
    document.addEventListener('keydown', onKey);
    const release = pushLayer(() => closeRef.current(), depth);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      release();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [root, depth]);
}

import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { glossary } from '@data/index';
import type { GlossaryEntry } from '@engine/types';

const ENTRIES: ReadonlyMap<string, GlossaryEntry> = new Map(glossary.map((e) => [e.id, e]));

const POPOVER_WIDTH = 300;
const MARGIN = 12;
const MOBILE_BREAKPOINT = 640;

type Placement = { mode: 'sheet' } | { mode: 'anchored'; top: number; left: number };

interface GlossaryTermProps {
  id: string;
  children?: ReactNode;
}

/**
 * Término del glosario: se despliega al pasar el cursor, al tocarlo o al
 * activarlo con teclado. En móvil se muestra como hoja inferior; en
 * escritorio, anclado bajo la palabra.
 */
export function GlossaryTerm({ id, children }: GlossaryTermProps) {
  const entry = ENTRIES.get(id);
  const popoverId = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const [placement, setPlacement] = useState<Placement | null>(null);
  const [pinned, setPinned] = useState(false);
  const open = placement !== null;

  const show = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    if (window.innerWidth < MOBILE_BREAKPOINT) {
      setPlacement({ mode: 'sheet' });
      return;
    }
    const rect = anchor.getBoundingClientRect();
    const left = Math.min(
      Math.max(MARGIN, rect.left),
      window.innerWidth - POPOVER_WIDTH - MARGIN,
    );
    // Si no cabe debajo, se abre encima de la palabra.
    const below = rect.bottom + 8;
    const top = below + 170 > window.innerHeight ? Math.max(MARGIN, rect.top - 178) : below;
    setPlacement({ mode: 'anchored', top, left });
  }, []);

  const hide = useCallback(() => {
    window.clearTimeout(hoverTimer.current);
    setPlacement(null);
    setPinned(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (anchorRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      hide();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', hide, true);
    window.addEventListener('resize', hide);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
    };
  }, [open, hide]);

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  // Un id desconocido no debe romper la lectura: se muestra el texto llano.
  if (!entry) return <>{children ?? id}</>;

  const isSheet = placement?.mode === 'sheet';
  const toggle = () => {
    if (open && pinned) {
      hide();
    } else {
      show();
      setPinned(true);
    }
  };

  return (
    <>
      {/* `span` y no `button`: un botón no puede partirse entre dos renglones. */}
      <span
        ref={anchorRef}
        role="button"
        tabIndex={0}
        lang={entry.lengua}
        aria-expanded={open}
        aria-describedby={open ? popoverId : undefined}
        className="-my-1 cursor-help rounded-sm py-1 text-inherit underline decoration-oro decoration-dotted decoration-2 underline-offset-4 hover:decoration-solid"
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggle();
          }
        }}
        onPointerEnter={(event) => {
          if (event.pointerType !== 'mouse') return;
          hoverTimer.current = window.setTimeout(show, 120);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== 'mouse') return;
          window.clearTimeout(hoverTimer.current);
          if (!pinned) setPlacement(null);
        }}
        onBlur={() => {
          if (!pinned) setPlacement(null);
        }}
      >
        {children ?? entry.termino}
      </span>
      {createPortal(
        <AnimatePresence>
          {placement && (
            <motion.div
              ref={popoverRef}
              id={popoverId}
              role="tooltip"
              className={[
                'z-[70] rounded-sm border border-oro/60 bg-piedra p-4 text-left text-papal shadow-2xl',
                isSheet ? 'fixed inset-x-3 bottom-3' : 'fixed',
              ].join(' ')}
              style={
                placement.mode === 'anchored'
                  ? { top: placement.top, left: placement.left, width: POPOVER_WIDTH }
                  : {}
              }
              initial={{ opacity: 0, y: isSheet ? 16 : -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <p lang={entry.lengua} className="font-titulo text-sm font-bold tracking-wide text-oro">
                {entry.termino}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-papal/90">{entry.definicion}</p>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}

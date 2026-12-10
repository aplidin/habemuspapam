import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { thresholdTexts, titleTexts } from '@data/index';

const EASE = [0.6, 0.05, 0.2, 1] as const;
/** Lo que tarda el lacre en partirse antes de que cedan las hojas. */
const CRACK = 0.5;
const SWING = 1.25;

const SEAL =
  'M195 520c14-4 22 6 34 8s20 14 18 26 8 20 2 32-18 12-26 22-20 12-30 8-22 2-32-8-18-14-20-26-10-22-2-32 6-22 18-26 24 0 38-4z';

function Panels({ x }: { x: number }) {
  return (
    <g fill="none" stroke="#C5A059">
      {[232, 396, 596].map((y) => (
        <g key={y}>
          <rect x={x} y={y} width="122" height="150" strokeOpacity="0.55" strokeWidth="1.5" />
          <rect x={x + 10} y={y + 10} width="102" height="130" strokeOpacity="0.25" />
        </g>
      ))}
    </g>
  );
}

function SealHalf({ side, open }: { side: 'izquierda' | 'derecha'; open: boolean }) {
  const dir = side === 'izquierda' ? -1 : 1;
  return (
    <motion.g
      clipPath={`url(#umbral-${side})`}
      animate={open ? { x: dir * 26, y: 240, rotate: dir * 38, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
      transition={{ duration: 0.9, ease: 'easeIn', delay: 0.12 }}
      style={{ originX: 0.5, originY: 0.5 }}
    >
      <path d={SEAL} fill="url(#umbral-lacre)" />
      <circle cx="195" cy="571" r="34" fill="none" stroke="#e08c94" strokeOpacity="0.5" strokeWidth="1.5" />
      <g stroke="#f0b9be" strokeOpacity="0.85" strokeWidth="3.2" strokeLinecap="round" fill="none">
        <path d="M178 590l34-38M212 590l-34-38" />
        <circle cx="175" cy="548" r="5" />
        <circle cx="215" cy="548" r="5" />
      </g>
    </motion.g>
  );
}

/** Umbral del juego: los aposentos lacrados que el jugador abre para entrar. */
export function ThresholdScreen({ onEnter }: { onEnter: () => void }) {
  const still = useReducedMotion();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const wait = still ? 0 : (CRACK + SWING) * 1000 + 150;
    const timer = window.setTimeout(onEnter, wait);
    return () => window.clearTimeout(timer);
  }, [open, still, onEnter]);

  const swing = { duration: SWING, ease: EASE, delay: CRACK };

  return (
    <main className="mx-auto flex h-dvh min-h-[34rem] w-full max-w-md flex-col items-center px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))] text-center">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: open ? 0 : 1, y: 0 }}
        transition={{ duration: open ? 0.5 : 0.9 }}
      >
        <h1
          lang="la"
          className="bg-gradient-to-b from-[#F1D68A] via-[#C5A059] to-[#7d5e1f] bg-clip-text pb-1 font-titulo text-[2.5rem] font-bold leading-none tracking-wide text-transparent sm:text-5xl"
        >
          {titleTexts.titulo}
        </h1>
        <p className="mt-3 font-lectura text-lg text-papal/80">{titleTexts.subtitulo}</p>
        <p lang="la" className="mt-3 font-lectura text-base italic text-oro">
          {titleTexts.antetitulo}
        </p>
      </motion.header>

      <svg
        viewBox="20 192 350 576"
        role="img"
        aria-label={thresholdTexts.escena}
        className="mt-5 min-h-0 w-full flex-1 cursor-pointer"
        onClick={() => setOpen(true)}
      >
        <defs>
          <linearGradient id="umbral-bronce" x1="0" x2="1">
            <stop offset="0" stopColor="#2b1f12" />
            <stop offset="0.5" stopColor="#4a3620" />
            <stop offset="1" stopColor="#2b1f12" />
          </linearGradient>
          <radialGradient id="umbral-lacre" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#b5303b" />
            <stop offset="0.7" stopColor="#7A1C24" />
            <stop offset="1" stopColor="#4d0f15" />
          </radialGradient>
          <radialGradient id="umbral-luz" cx="0.5" cy="0.6" r="0.75">
            <stop offset="0" stopColor="#FFF3D1" />
            <stop offset="0.55" stopColor="#E3C47C" />
            <stop offset="1" stopColor="#7d5e1f" />
          </radialGradient>
          <clipPath id="umbral-izquierda">
            <path d="M120 480H198L190 540L200 572L189 604L197 670H120Z" />
          </clipPath>
          <clipPath id="umbral-derecha">
            <path d="M270 480H198L190 540L200 572L189 604L197 670H270Z" />
          </clipPath>
        </defs>

        <path
          d="M28 760V250Q28 200 78 200H312Q362 200 362 250V760Z"
          fill="#1E1916"
          stroke="#C5A059"
          strokeOpacity="0.35"
        />
        {/* Lo que espera al otro lado. */}
        <motion.rect
          x="44"
          y="216"
          width="302"
          height="544"
          fill="url(#umbral-luz)"
          initial={false}
          animate={{ opacity: open ? 1 : 0.55 }}
          transition={swing}
        />

        <motion.g
          initial={false}
          animate={{ scaleX: open ? 0.07 : 1 }}
          transition={swing}
          style={{ originX: 0, originY: 0.5 }}
        >
          <rect x="44" y="216" width="150.5" height="544" fill="url(#umbral-bronce)" />
          <Panels x={58} />
          <rect x="44" y="556" width="150.5" height="30" fill="#7A1C24" />
          <rect x="44" y="556" width="150.5" height="3" fill="#a8323d" />
          <rect x="44" y="583" width="150.5" height="3" fill="#4d0f15" />
        </motion.g>
        <motion.g
          initial={false}
          animate={{ scaleX: open ? 0.07 : 1 }}
          transition={swing}
          style={{ originX: 1, originY: 0.5 }}
        >
          <rect x="195.5" y="216" width="150.5" height="544" fill="url(#umbral-bronce)" />
          <Panels x={210} />
          <rect x="195.5" y="556" width="150.5" height="30" fill="#7A1C24" />
          <rect x="195.5" y="556" width="150.5" height="3" fill="#a8323d" />
          <rect x="195.5" y="583" width="150.5" height="3" fill="#4d0f15" />
        </motion.g>

        <motion.path
          d="M176 586l-14 70 18-12 10 18 6-76zM214 586l14 70-18-12-10 18-6-76z"
          fill="#641620"
          initial={false}
          animate={open ? { y: 220, opacity: 0 } : { y: 0, opacity: 1 }}
          transition={{ duration: 0.9, ease: 'easeIn', delay: 0.12 }}
        />
        <SealHalf side="izquierda" open={open} />
        <SealHalf side="derecha" open={open} />
        <path d="M28 760H362" stroke="#C5A059" strokeOpacity="0.4" strokeWidth="2" />
      </svg>

      <div className="mt-4 w-full max-w-xs">
        <button
          type="button"
          disabled={open}
          onClick={() => setOpen(true)}
          className="inline-flex min-h-[56px] w-full items-center justify-center rounded-sm bg-gradient-to-b from-[#E3C47C] to-[#B08A3E] px-4 font-titulo text-lg font-bold tracking-wide text-sacro transition-opacity hover:from-[#ecd08e] disabled:opacity-60"
        >
          {open ? thresholdTexts.abriendo : thresholdTexts.boton}
        </button>
      </div>
    </main>
  );
}

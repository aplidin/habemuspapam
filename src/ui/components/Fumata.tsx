import { motion, useReducedMotion } from 'framer-motion';

interface FumataProps {
  color?: 'blanca' | 'negra';
  className?: string;
}

const PUFFS = [
  { cx: 60, r: 13, drift: -10, delay: 0 },
  { cx: 66, r: 10, drift: 12, delay: 1.3 },
  { cx: 57, r: 15, drift: 6, delay: 2.6 },
  { cx: 63, r: 11, drift: -14, delay: 3.9 },
  { cx: 60, r: 14, drift: 16, delay: 5.2 },
];

/** Chimenea de la Sixtina con humo ascendente. Puramente decorativa. */
export function Fumata({ color = 'blanca', className = '' }: FumataProps) {
  const still = useReducedMotion();
  // La negra necesita contraste sobre el fondo oscuro: gris carbón con borde claro.
  const fill = color === 'blanca' ? '#FAF8F5' : '#6b625b';

  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true" focusable="false">
      <defs>
        <filter id="fumata-velo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <g filter="url(#fumata-velo)">
        {PUFFS.map((puff, i) =>
          still ? (
            <circle
              key={i}
              cx={puff.cx + puff.drift / 2}
              cy={96 - i * 18}
              r={puff.r + i}
              fill={fill}
              opacity={0.5 - i * 0.08}
            />
          ) : (
            <motion.circle
              key={i}
              cx={puff.cx}
              r={puff.r}
              fill={fill}
              initial={{ cy: 112, opacity: 0, scale: 0.5 }}
              animate={{
                cy: [112, 70, 14],
                x: [0, puff.drift / 2, puff.drift],
                opacity: [0, color === 'blanca' ? 0.6 : 0.9, 0],
                scale: [0.5, 1.1, 1.8],
              }}
              transition={{
                duration: 6.5,
                delay: puff.delay,
                repeat: Infinity,
                ease: 'easeOut',
              }}
            />
          ),
        )}
      </g>
      <path d="M50 122h20l3 26H47z" fill="#C5A059" opacity="0.9" />
      <rect x="46" y="117" width="28" height="6" rx="1.5" fill="#C5A059" />
    </svg>
  );
}

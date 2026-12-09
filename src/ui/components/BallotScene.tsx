import { motion, useReducedMotion } from 'framer-motion';

const SLIPS = [0, 1, 2, 3, 4, 5, 6];

/**
 * Las papeletas caen una a una en la urna.
 * Decorativa: el resultado se dice siempre también con palabras.
 */
export function BallotScene() {
  const still = useReducedMotion();

  return (
    <div aria-hidden="true" className="flex items-end justify-center gap-6 sm:gap-10">
      <div className="relative h-28 w-24 sm:h-36 sm:w-28">
        {!still &&
          SLIPS.map((slip) => (
            <motion.span
              key={slip}
              className="absolute left-1/2 top-0 h-3 w-7 rounded-[1px] bg-pergamino shadow"
              style={{ marginLeft: -14 + (slip % 3) * 6 - 6 }}
              initial={{ y: -10, opacity: 0, rotate: -12 + slip * 5 }}
              animate={{ y: [-10, 58, 66], opacity: [0, 1, 0], rotate: 8 - slip * 3 }}
              transition={{ duration: 1.1, delay: 0.25 * slip, ease: 'easeIn' }}
            />
          ))}
        {/* Urna: cáliz dorado con su platillo. */}
        <svg viewBox="0 0 96 60" className="absolute inset-x-0 bottom-0 w-full">
          <ellipse cx="48" cy="10" rx="34" ry="6" fill="#C5A059" />
          <path d="M14 10c0 22 14 30 34 30s34-8 34-30z" fill="#C5A059" opacity="0.85" />
          <rect x="42" y="40" width="12" height="10" fill="#C5A059" />
          <ellipse cx="48" cy="53" rx="22" ry="5" fill="#C5A059" />
        </svg>
      </div>
    </div>
  );
}

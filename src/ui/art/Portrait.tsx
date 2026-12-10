import { useId } from 'react';
import type { PortraitSpec } from '@data/heraldry';

const SKIN: Record<PortraitSpec['piel'], [string, string]> = {
  1: ['#F0D3BB', '#D9B296'],
  2: ['#E5BF9D', '#C99C78'],
  3: ['#D2A47E', '#B4845F'],
  4: ['#B98558', '#996840'],
  5: ['#94623F', '#77492C'],
  6: ['#6A4430', '#523222'],
};

const HAIR: Record<PortraitSpec['color'], string> = {
  blanco: '#ECE8E1',
  gris: '#B5AEA3',
  entrecano: '#7F786F',
  castano: '#5B4331',
  negro: '#2B2521',
};

const WIDTH: Record<PortraitSpec['complexion'], number> = { fina: 10.6, media: 11.6, ancha: 12.8 };
const SCARLET = '#A51E2B';
const SCARLET_DARK = '#7E1520';
const LINE = '#2A1D16';

interface PortraitProps {
  spec: PortraitSpec;
  /** Color del fondo: el del bloque del cardenal. */
  fondo: string;
  className?: string;
  /** Retrato de un laico: traje y corbata en lugar de esclavina y solideo. */
  laico?: boolean;
}

/** Retrato dibujado: un cardenal con solideo y esclavina o, si es laico, un mandatario de traje. */
export function Portrait({ spec, fondo, className = '', laico = false }: PortraitProps) {
  const clip = useId();
  const [skin, shade] = SKIN[spec.piel];
  const hair = HAIR[spec.color];
  const rx = WIDTH[spec.complexion];
  const hairCut = spec.pelo === 'lleno' ? 27 : spec.pelo === 'corto' ? 23.5 : 30;

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`${clip}-o`}>
          <circle cx="32" cy="32" r="32" />
        </clipPath>
        <clipPath id={`${clip}-h`}>
          <rect x="0" y="0" width="64" height={hairCut} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip}-o)`}>
        <rect width="64" height="64" fill={fondo} />
        <circle cx="32" cy="26" r="26" fill="#FFFFFF" opacity="0.1" />

        {laico ? (
          <>
            {/* Traje, camisa y corbata */}
            <path d="M4 66C5 51 18 46.5 32 46.5S59 51 60 66Z" fill="#232A36" />
            <path d="M27 38h10v9.5a5 5 0 0 1-10 0Z" fill={shade} />
            <path d="M25.5 46.5 32 55l6.5-8.5V66h-13Z" fill="#F4F1EA" />
            <path d="M30.6 50.5h2.8l1.2 11-2.6 3-2.6-3Z" fill="#7A1C24" />
            <path d="M25.5 46.5 21 52l8 6ZM38.5 46.5 43 52l-8 6Z" fill="#2E3644" />
          </>
        ) : (
          <>
            {/* Esclavina, cuello y alzacuellos */}
            <path d="M4 66C5 51 18 46.5 32 46.5S59 51 60 66Z" fill={SCARLET} />
            <path d="M32 46.5v20" stroke={SCARLET_DARK} strokeWidth="1" />
            <path d="M27 38h10v9.5a5 5 0 0 1-10 0Z" fill={shade} />
            <path d="M26.5 46.2q5.5 3.4 11 0v3.2q-5.5 3-11 0Z" fill="#FBF9F5" />
            <path d="M24 50.5 32 60l8-9.5" fill="none" stroke="#C5A059" strokeWidth="0.9" />
            <path d="M32 58.5v5M30.2 60.3h3.6" stroke="#C5A059" strokeWidth="1.3" />
          </>
        )}

        {/* Cabeza */}
        <ellipse cx={32 - rx} cy="28.5" rx="1.8" ry="2.8" fill={shade} />
        <ellipse cx={32 + rx} cy="28.5" rx="1.8" ry="2.8" fill={shade} />
        <ellipse cx="32" cy="27" rx={rx} ry="13.6" fill={skin} />

        {/* Pelo */}
        {spec.pelo !== 'calvo' && (
          <>
            <ellipse
              cx="32"
              cy="26.6"
              rx={rx + (spec.pelo === 'lleno' ? 1.6 : 0.7)}
              ry={spec.pelo === 'lleno' ? 15 : 14.2}
              fill={hair}
              clipPath={`url(#${clip}-h)`}
            />
            <ellipse
              cx="32"
              cy={spec.pelo === 'corona' ? 27 : 30.5}
              rx={rx - (spec.pelo === 'corona' ? 2.6 : 2)}
              ry={spec.pelo === 'corona' ? 14 : 12.5}
              fill={skin}
            />
          </>
        )}

        {/* Barba */}
        {spec.barba !== 'ninguna' && (
          <path
            d={
              spec.barba === 'larga'
                ? `M${32 - rx + 0.6} 30Q${32 - rx} 44 32 53Q${32 + rx} 44 ${32 + rx - 0.6} 30Q${32 + rx - 3} 34 32 34.2Q${32 - rx + 3} 34 ${32 - rx + 0.6} 30Z`
                : `M${32 - rx + 0.6} 30.5Q${32 - rx + 1} 40 32 42.4Q${32 + rx - 1} 40 ${32 + rx - 0.6} 30.5Q${32 + rx - 3.5} 35.4 32 35Q${32 - rx + 3.5} 35.4 ${32 - rx + 0.6} 30.5Z`
            }
            fill={hair}
          />
        )}

        {/* Solideo */}
        {!laico && (
          <path
            d={`M${32 - rx * 0.74} 17.4Q32 7.6 ${32 + rx * 0.74} 17.4Q32 14.4 ${32 - rx * 0.74} 17.4Z`}
            fill={SCARLET}
          />
        )}

        {/* Rasgos */}
        <path
          d="M26 25.2q2-1.1 4 0M34 25.2q2-1.1 4 0"
          fill="none"
          stroke={spec.color === 'blanco' || spec.color === 'gris' ? '#8C857B' : LINE}
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        <circle cx="28" cy="28" r="1" fill={LINE} />
        <circle cx="36" cy="28" r="1" fill={LINE} />
        <path d="M32 28.6v3.8q0 1-1.4 1" fill="none" stroke={shade} strokeWidth="0.9" strokeLinecap="round" />
        <path d="M29.2 37q2.8 1.1 5.6 0" fill="none" stroke={LINE} strokeWidth="0.8" strokeLinecap="round" opacity="0.75" />
        <path d="M24.6 31.6q.8 2.2.4 4M39.4 31.6q-.8 2.2-.4 4" fill="none" stroke={shade} strokeWidth="0.6" />

        {spec.gafas && (
          <g fill="none" stroke={LINE} strokeWidth="0.8">
            <circle cx="28" cy="28" r="3.1" fill="#FFFFFF" fillOpacity="0.18" />
            <circle cx="36" cy="28" r="3.1" fill="#FFFFFF" fillOpacity="0.18" />
            <path d={`M31.1 27.6h1.8M24.9 27.6 ${32 - rx} 27M39.1 27.6 ${32 + rx} 27`} />
          </g>
        )}
      </g>
    </svg>
  );
}

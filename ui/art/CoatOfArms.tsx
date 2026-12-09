import { useId, type ReactElement } from 'react';
import type { ArmsSpec, Charge, PapalCrest, Tincture } from '@engine/types';

export const TINCTURE: Record<Tincture, string> = {
  azur: '#2B4C7E',
  gules: '#9B2230',
  sinople: '#2F6B45',
  sable: '#26211D',
  purpura: '#5B3A75',
  oro: '#D4AF5A',
  plata: '#F1EDE4',
};

const HAT = '#A51E2B';
const HAT_DARK = '#7E1520';
const GOLD = '#C5A059';
const OUTLINE = '#1B1512';
export const SHIELD = 'M50 56H110V98C110 120 95 130 80 137C65 130 50 120 50 98Z';

function star(points: number, outer: number, inner: number): string {
  return Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI * i) / points - Math.PI / 2;
    return `${(r * Math.cos(angle)).toFixed(2)},${(r * Math.sin(angle)).toFixed(2)}`;
  }).join(' ');
}

/** Cada mueble se dibuja centrado en el origen, dentro de un cuadro de 32 de lado. */
function charge(kind: Charge, c: string): ReactElement {
  const solid = { fill: c, stroke: OUTLINE, strokeWidth: 0.7, strokeLinejoin: 'round' as const };
  const line = { fill: 'none', stroke: c, strokeWidth: 3, strokeLinecap: 'round' as const };
  switch (kind) {
    case 'cruz':
      return <path {...solid} d="M-4-16h8v10h10v8H4v14h-8V2h-10v-8h10Z" />;
    case 'estrella':
      return <polygon {...solid} points={star(5, 15, 6.2)} />;
    case 'libro':
      return (
        <>
          <path {...solid} d="M0-8C-5-12-12-12-16-10V10C-12 8-5 8 0 12C5 8 12 8 16 10V-10C12-12 5-12 0-8Z" />
          <path d="M0-8V12M-12-5q4-1 8 1M-12 0q4-1 8 1M4-4q4-2 8-1M4 1q4-2 8-1" fill="none" stroke={OUTLINE} strokeWidth="0.7" />
        </>
      );
    case 'ancla':
      return (
        <g {...line} strokeWidth={2.6}>
          <circle cx="0" cy="-13" r="2.6" />
          <path d="M0-10V13M-7-5H7M-12 4Q-10 14 0 14Q10 14 12 4" />
        </g>
      );
    case 'ondas':
      return (
        <g {...line} strokeWidth={2.8}>
          <path d="M-16-8q4-5 8 0t8 0t8 0t8 0" />
          <path d="M-16 1q4-5 8 0t8 0t8 0t8 0" />
          <path d="M-16 10q4-5 8 0t8 0t8 0t8 0" />
        </g>
      );
    case 'torre':
      return (
        <>
          <path {...solid} d="M-9 16V-6h-3v-10h5v4h4v-4h6v4h4v-4h5v10H9v22Z" />
          <path d="M-3 16V9a3 3 0 0 1 6 0v7Z" fill={OUTLINE} />
        </>
      );
    case 'sol':
      return (
        <>
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M0-9.5V-15.5" stroke={c} strokeWidth="2" strokeLinecap="round" transform={`rotate(${i * 30})`} />
          ))}
          <circle {...solid} r="7.2" />
        </>
      );
    case 'barca':
      return (
        <>
          <path d="M0 4V-15" stroke={c} strokeWidth="1.6" />
          <path {...solid} d="M2-14 12 1H2ZM-2-10-10 1h8Z" />
          <path {...solid} d="M-15 4H15Q11 13 0 13Q-11 13-15 4Z" />
        </>
      );
    case 'cedro':
      return (
        <>
          <path {...solid} d="M-2 8h4v8h-4Z" />
          <path {...solid} d="M0-3 15 10H-15Z" />
          <path {...solid} d="M0-10 12 2H-12Z" />
          <path {...solid} d="M0-16 8-6H-8Z" />
        </>
      );
    case 'monte':
      return <path {...solid} d="M-16 14Q-16 2-9 2Q-6 2-5 5Q-5-11 0-11Q5-11 5 5Q6 2 9 2Q16 2 16 14Z" />;
    case 'espiga':
      return (
        <>
          <path d="M0 16V-8" stroke={c} strokeWidth="1.6" strokeLinecap="round" />
          {[-11, -6, -1, 4].map((y) => (
            <g key={y}>
              <ellipse {...solid} cx="-4.2" cy={y} rx="2.4" ry="4.2" transform={`rotate(-32 -4.2 ${y})`} />
              <ellipse {...solid} cx="4.2" cy={y} rx="2.4" ry="4.2" transform={`rotate(32 4.2 ${y})`} />
            </g>
          ))}
          <ellipse {...solid} cx="0" cy="-14" rx="2.4" ry="4" />
        </>
      );
    case 'balanza':
      return (
        <>
          <path d="M0-14V13M-13-9H13M-7 14H7" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M-13-9-17.5 3M-13-9-8.5 3M13-9 8.5 3M13-9 17.5 3" fill="none" stroke={c} strokeWidth="0.9" />
          <path {...solid} d="M-18.5 3h11Q-13 9.5-18.5 3ZM7.5 3h11Q13 9.5 7.5 3Z" />
        </>
      );
    case 'corazon':
      return <path {...solid} d="M0 14C-18 2-14-12-6-12C-2-12 0-9 0-6C0-9 2-12 6-12C14-12 18 2 0 14Z" />;
    case 'llama':
      return (
        <path
          {...solid}
          d="M0-16C6-8 12-3 10 6C9 12 4 15 0 15C-4 15-9 12-10 6C-11 1-7-2-5-7C-3-4-2-3-1-2C-2-8-1-12 0-16Z"
        />
      );
    case 'pez':
      return (
        <>
          <path {...solid} d="M8 0 16-7V7Z" />
          <path {...solid} d="M-15 0Q-4-10 8 0Q-4 10-15 0Z" />
          <circle cx="-9" cy="-1" r="1" fill={OUTLINE} />
        </>
      );
  }
}

/** Un mueble suelto, para elegirlo en el diseñador de escudos. */
export function ChargeIcon({ kind, color, className = '' }: { kind: Charge; color: string; className?: string }) {
  return (
    <svg viewBox="-20 -20 40 40" className={className} aria-hidden="true" focusable="false">
      {charge(kind, color)}
    </svg>
  );
}

/** Llave de san Pedro: paletón arriba, anillo abajo. La otra es su reflejo. */
function key(color: string): ReactElement {
  return (
    <g transform="translate(44 131) rotate(42)" stroke="#1B1512" strokeWidth="0.6" strokeLinejoin="round">
      <path d="M-1.9 0V-104h3.8V0Z" fill={color} />
      <path d="M-1.9-104h-10v4h4v3h-4v4h4v3h6Z" fill={color} />
      <path d="M-3.4-82h6.8v3h-6.8ZM-3.4-10h6.8v3h-6.8Z" fill={color} />
      <path d="M0 0a7.5 7.5 0 1 0 .01 0ZM0 3.6a3.9 3.9 0 1 1-.01 0Z" fill={color} fillRule="evenodd" />
    </g>
  );
}

function tiara(): ReactElement {
  return (
    <g>
      <path d="M70 52q-7 5-9 14l5 1q2-8 8-12ZM90 52q7 5 9 14l-5 1q-2-8-8-12Z" fill={HAT} stroke={HAT_DARK} strokeWidth="0.5" />
      <path d="M67.5 52Q63 24 80 9Q97 24 92.500 52Z" fill="#F1EDE4" stroke={OUTLINE} strokeWidth="0.8" />
      {[47.5, 35.5, 24].map((y, i) => {
        const half = [12.6, 11.4, 8.4][i] ?? 10;
        return (
          <g key={y}>
            <path d={`M${80 - half} ${y}h${half * 2}v3.6h-${half * 2}Z`} fill={GOLD} stroke={OUTLINE} strokeWidth="0.5" />
            {[-0.66, 0, 0.66].map((k) => (
              <path key={k} d={`M${80 + k * half - 1.7} ${y}l1.7-3.6 1.700 3.600Z`} fill={GOLD} stroke={OUTLINE} strokeWidth="0.4" />
            ))}
          </g>
        );
      })}
      <circle cx="80" cy="7.6" r="2.3" fill={GOLD} stroke={OUTLINE} strokeWidth="0.5" />
      <path d="M80 5.300V.8M78 2.600h4" stroke={GOLD} strokeWidth="1.3" strokeLinecap="round" />
    </g>
  );
}

function mitre(): ReactElement {
  return (
    <g>
      <path d="M69 52q-6 5-8 14l5 1q2-8 7-12ZM91 52q6 5 8 14l-5 1q-2-8-7-12Z" fill={HAT} stroke={HAT_DARK} strokeWidth="0.5" />
      <path d="M66 52V30Q73 20 80 5Q87 20 94 30V52Z" fill="#F1EDE4" stroke={OUTLINE} strokeWidth="0.8" />
      <path d="M78.200 9.500h3.600V52h-3.600Z" fill={GOLD} />
      <path d="M66 46.500h28v3.600H66ZM66 37.500h28v3.300H66ZM67.500 28.800h25v3.200h-25Z" fill={GOLD} stroke={OUTLINE} strokeWidth="0.4" />
    </g>
  );
}

/** Borlas de un lado del capelo: quince, en filas de una a cinco. */
function tassels(cx: number, anchorX: number): ReactElement {
  const rows = [50, 66, 82, 98, 114];
  return (
    <g>
      <path
        d={`M${anchorX} 22Q${cx} 26 ${cx} 46V${rows[4]}`}
        fill="none"
        stroke={HAT}
        strokeWidth="1.2"
      />
      {rows.map((y, row) =>
        Array.from({ length: row + 1 }, (_, i) => {
          const x = cx + (i - row / 2) * 8.6;
          return (
            <g key={`${row}-${i}`}>
              {row > 0 && <path d={`M${cx} ${y - 9}L${x} ${y - 2}`} stroke={HAT} strokeWidth="0.7" />}
              <circle cx={x} cy={y - 1} r="1.9" fill={HAT} />
              <path d={`M${x - 1.6} ${y}h3.2l1.4 8.5h-6Z`} fill={HAT} stroke={HAT_DARK} strokeWidth="0.4" />
            </g>
          );
        }),
      )}
    </g>
  );
}

interface CoatOfArmsProps {
  spec: ArmsSpec;
  /** Descripción para lectores de pantalla. */
  titulo: string;
  /** Con timbre, el escudo es el del Papa: llaves cruzadas y tiara o mitra. */
  papal?: PapalCrest;
  className?: string;
}

/** Escudo cardenalicio: capelo rojo de quince borlas por lado, cruz y blasón. */
export function CoatOfArms({ spec, titulo, papal, className = '' }: CoatOfArmsProps) {
  const clip = useId();
  const [campo, segundo] = spec.esmaltes;
  const a = TINCTURE[campo];
  const b = TINCTURE[segundo];
  const chargeY = spec.particion === 'jefe' ? 104 : 95;

  return (
    <svg viewBox="0 0 160 150" className={className} role="img" aria-label={titulo}>
      <defs>
        <clipPath id={clip}>
          <path d={SHIELD} />
        </clipPath>
      </defs>

      {papal ? (
        <>
          {/* Llaves de san Pedro: la de oro y la de plata, unidas por un cordón */}
          <g transform="translate(160 0) scale(-1 1)">{key('#E9E5DC')}</g>
          {key(GOLD)}
          <path d="M40 141Q80 156 120 141" fill="none" stroke={HAT} strokeWidth="1.800" strokeLinecap="round" />
          <path d="M38.500 141v6M121.500 141v6" stroke={HAT} strokeWidth="2.600" strokeLinecap="round" />
          {papal === 'TIARA' ? tiara() : mitre()}
        </>
      ) : (
        <>
      {/* Cruz procesional, tras el escudo */}
          <path d="M80 30V146" stroke={GOLD} strokeWidth="3.4" strokeLinecap="round" />
          <path
            d={spec.cruz === 'doble' ? 'M72 37H88M68 45.5H92' : 'M70 40H90'}
            stroke={GOLD}
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Capelo */}
          {tassels(24, 47)}
          {tassels(136, 113)}
          <ellipse cx="80" cy="22" rx="34" ry="6" fill={HAT} stroke={HAT_DARK} strokeWidth="0.6" />
          <path d="M62 21Q63 6 80 6T98 21Q80 25 62 21Z" fill={HAT} stroke={HAT_DARK} strokeWidth="0.6" />
          <path d="M62.5 19Q80 23 97.5 19" fill="none" stroke={GOLD} strokeWidth="0.9" />
        </>
      )}

      {/* Blasón */}
      <g clipPath={`url(#${clip})`}>
        <rect x="50" y="56" width="60" height="82" fill={a} />
        {spec.particion === 'partido' && <rect x="80" y="56" width="30" height="82" fill={b} />}
        {spec.particion === 'cortado' && <rect x="50" y="95" width="60" height="43" fill={b} />}
        {spec.particion === 'jefe' && <rect x="50" y="56" width="60" height="21" fill={b} />}
        {spec.particion === 'bordura' && <path d={SHIELD} fill="none" stroke={b} strokeWidth="11" />}
        <path d="M50 56H80V138H50Z" fill="#FFFFFF" opacity="0.06" />
      </g>
      <g transform={`translate(80 ${chargeY}) scale(${spec.particion === 'bordura' ? 0.86 : 1})`}>
        {charge(spec.mueble, TINCTURE[spec.metal])}
      </g>
      <path d={SHIELD} fill="none" stroke={OUTLINE} strokeWidth="1.4" />
    </svg>
  );
}

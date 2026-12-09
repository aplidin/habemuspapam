import { useId, type ReactNode } from 'react';
import { INK } from '@ui/theme';

export type SceneId =
  | 'basilica'
  | 'mitra'
  | 'aula'
  | 'sixtina'
  | 'santa-marta'
  | 'logia'
  | 'escritorio'
  | 'reloj'
  | 'avion'
  | 'silla'
  | 'archivo';

interface SceneProps {
  id: SceneId;
  /** Humo de la chimenea, solo en la escena de la Sixtina. */
  humo?: 'blanca' | 'negra';
  className?: string;
}

const { noche, lejos, piedra, oro, luz, purpura } = INK;

const ARCH = 'M0 240V100a100 100 0 0 1 200 0v140Z';

const Stars = () => (
  <g fill={luz}>
    <circle cx="34" cy="92" r="1.3" opacity=".7" />
    <circle cx="62" cy="54" r="1" opacity=".5" />
    <circle cx="96" cy="30" r="1.4" opacity=".8" />
    <circle cx="128" cy="62" r="1" opacity=".5" />
    <circle cx="170" cy="104" r="1.2" opacity=".6" />
    <circle cx="48" cy="126" r="1" opacity=".4" />
  </g>
);

const Moon = ({ cx = 150, cy = 66 }: { cx?: number; cy?: number }) => (
  <>
    <circle cx={cx} cy={cy} r="15" fill={luz} opacity=".92" />
    <circle cx={cx + 6} cy={cy - 4} r="13" fill={noche} />
  </>
);

function basilica(): ReactNode {
  return (
    <>
      <Stars />
      <Moon cx={158} cy={78} />
      {/* Cúpula con linterna y cruz. */}
      <path d="M100 62v12M95 67h10" stroke={oro} strokeWidth="2.4" strokeLinecap="round" />
      <rect x="95" y="76" width="10" height="12" fill={piedra} />
      <path d="M90 90a10 6 0 0 1 20 0Z" fill={piedra} />
      <path d="M58 152a42 60 0 0 1 84 0Z" fill={piedra} />
      <path d="M79 152a21 58 0 0 1 42 0M100 92v60" stroke={noche} strokeWidth="1.4" fill="none" opacity=".5" />
      <rect x="54" y="150" width="92" height="16" fill={lejos} />
      {[60, 72, 84, 96, 108, 120, 132].map((x) => (
        <rect key={x} x={x} y="152" width="6" height="12" fill={oro} opacity=".55" />
      ))}
      {/* Fachada y columnata. */}
      <path d="M72 168l28-12 28 12Z" fill={piedra} />
      <rect x="20" y="168" width="160" height="72" fill={lejos} />
      {[28, 44, 60, 76, 116, 132, 148, 164].map((x) => (
        <rect key={x} x={x} y="176" width="7" height="64" fill={piedra} />
      ))}
      <path d="M90 240v-40a10 10 0 0 1 20 0v40Z" fill={oro} opacity=".85" />
      <rect x="20" y="166" width="160" height="5" fill={piedra} />
    </>
  );
}

function mitra(): ReactNode {
  return (
    <>
      <Stars />
      {/* Báculo. */}
      <path
        d="M150 228V96a18 18 0 1 0-18 18"
        fill="none"
        stroke={oro}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="132" cy="114" r="3.5" fill={oro} />
      {/* Mitra. */}
      <path d="M52 196v-58q10-34 38-62 28 28 38 62v58Z" fill={luz} />
      <path d="M52 196v-58q10-34 38-62v120Z" fill="#000" opacity=".08" />
      <rect x="85" y="78" width="10" height="118" fill={oro} />
      <rect x="52" y="178" width="76" height="12" fill={oro} />
      <path d="M90 118l8 10-8 10-8-10Z" fill={purpura} />
      <path d="M60 196v30l10-6 6 8v-32ZM104 196v32l6-8 10 6v-30Z" fill={purpura} />
    </>
  );
}

function aula(): ReactNode {
  const row = (count: number, radius: number, y: number, size: number) =>
    Array.from({ length: count }, (_, i) => {
      const angle = Math.PI * (0.16 + (0.68 * i) / (count - 1));
      const cx = 100 - Math.cos(angle) * radius;
      const cy = y + Math.sin(angle) * radius * 0.34;
      return (
        <g key={`${radius}-${i}`}>
          <circle cx={cx} cy={cy + size * 0.9} r={size * 1.05} fill={purpura} />
          <circle cx={cx} cy={cy - size * 0.5} r={size * 0.62} fill={luz} opacity=".9" />
          <path d={`M${cx - size * 0.62} ${cy - size * 0.62}a${size * 0.62} ${size * 0.5} 0 0 1 ${size * 1.24} 0Z`} fill={purpura} />
        </g>
      );
    });
  return (
    <>
      <path d="M0 240V150q100-40 200 0v90Z" fill={lejos} />
      {row(7, 92, 96, 7)}
      {row(6, 74, 128, 8.5)}
      {row(5, 54, 164, 10)}
      {/* Ambón con micrófono. */}
      <path d="M86 240v-26h28v26Z" fill={oro} />
      <path d="M82 214h36l-4-8H86Z" fill={oro} />
      <path d="M100 206v-16" stroke={luz} strokeWidth="2" />
      <circle cx="100" cy="188" r="3.2" fill={luz} />
    </>
  );
}

function sixtina(humo?: 'blanca' | 'negra'): ReactNode {
  const dark = humo === 'negra';
  const smoke = dark ? '#5d544d' : luz;
  const fade = dark ? [0.98, 0.92, 0.84, 0.72, 0.56] : [0.9, 0.75, 0.55, 0.38, 0.22];
  return (
    <>
      <Stars />
      <Moon cx={48} cy={84} />
      {humo && (
        <g fill={smoke}>
          <circle cx="132" cy="112" r="11" opacity={fade[0]} />
          <circle cx="120" cy="92" r="14" opacity={fade[1]} />
          <circle cx="134" cy="70" r="17" opacity={fade[2]} />
          <circle cx="114" cy="48" r="20" opacity={fade[3]} />
          <circle cx="132" cy="26" r="22" opacity={fade[4]} />
        </g>
      )}
      {/* Tejado de la capilla y chimenea. */}
      <path d="M0 240v-58l200-44v102Z" fill={lejos} />
      <path d="M0 184l200-44" stroke={piedra} strokeWidth="5" />
      {[30, 62, 94, 158].map((x) => (
        <path key={x} d={`M${x} ${178 - x * 0.22}v70`} stroke={noche} strokeWidth="1.4" opacity=".45" />
      ))}
      <rect x="124" y="118" width="14" height="44" fill={oro} />
      <rect x="120" y="113" width="22" height="7" rx="1.5" fill={oro} />
      <path d="M124 150h14" stroke={noche} strokeWidth="1.4" opacity=".4" />
    </>
  );
}

function santaMarta(): ReactNode {
  const windows: ReactNode[] = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const lit = row === 1 && col === 3;
      windows.push(
        <rect
          key={`${row}-${col}`}
          x={36 + col * 27}
          y={112 + row * 31}
          width="15"
          height="20"
          fill={lit ? oro : noche}
          opacity={lit ? 1 : 0.75}
        />,
      );
    }
  }
  return (
    <>
      <Stars />
      <Moon cx={150} cy={58} />
      <rect x="24" y="100" width="152" height="140" fill={lejos} />
      <rect x="20" y="94" width="160" height="8" fill={piedra} />
      {windows}
      <path d="M117 143h15M124.5 132v20" stroke={noche} strokeWidth="1.2" opacity=".55" />
      <circle cx="124.500" cy="142" r="26" fill={oro} opacity=".1" />
    </>
  );
}

function logia(): ReactNode {
  return (
    <>
      <rect x="0" y="0" width="200" height="240" fill={lejos} />
      {/* Vano del balcón con cortinas. */}
      <path d="M52 200V96a48 48 0 0 1 96 0v104Z" fill={noche} />
      <path d="M52 200V96a48 48 0 0 1 14-34q-4 60 6 138Z" fill={purpura} />
      <path d="M148 200V96a48 48 0 0 0-14-34q4 60-6 138Z" fill={purpura} />
      {/* Figura de blanco. */}
      <circle cx="100" cy="124" r="9" fill={luz} />
      <path d="M100 116a9 6 0 0 1 9 5h-18a9 6 0 0 1 9-5Z" fill={luz} />
      <path d="M82 200v-44q0-18 18-18t18 18v44Z" fill={luz} />
      <path d="M96 150h8M100 146v14" stroke={oro} strokeWidth="1.8" />
      {/* Balaustrada y tapiz. */}
      <rect x="40" y="186" width="120" height="8" fill={piedra} />
      <rect x="40" y="194" width="120" height="46" fill={piedra} opacity=".7" />
      <path d="M72 190h56v42l-28 8-28-8Z" fill={purpura} />
      <path d="M72 190h56" stroke={oro} strokeWidth="3" />
      <path d="M100 204v16M92 212h16" stroke={oro} strokeWidth="2.2" strokeLinecap="round" />
    </>
  );
}

function escritorio(): ReactNode {
  return (
    <>
      {/* Ventana al fondo. */}
      <path d="M118 150V86a24 24 0 0 1 48 0v64Z" fill={lejos} />
      <path d="M142 62v88M118 110h48" stroke={noche} strokeWidth="2" />
      <circle cx="154" cy="84" r="5" fill={luz} opacity=".85" />
      {/* Cono de luz y flexo. */}
      <path d="M58 104l-34 74h92Z" fill={luz} opacity=".1" />
      <path d="M40 104h36l-8-20H48Z" fill={oro} />
      <path d="M58 104v14M58 118l26 38" stroke={oro} strokeWidth="3" strokeLinecap="round" />
      <rect x="72" y="172" width="30" height="6" rx="2" fill={oro} />
      <path d="M84 156v16" stroke={oro} strokeWidth="3" />
      {/* Mesa, papeles y lacre. */}
      <rect x="0" y="178" width="200" height="62" fill={piedra} />
      <rect x="0" y="178" width="200" height="6" fill={oro} opacity=".45" />
      <path d="M112 176l58-6 4 22-58 6Z" fill={luz} opacity=".75" />
      <path d="M108 170l60-2 2 24-60 2Z" fill={luz} />
      <path d="M118 177l38-1M118 183l42-1" stroke={piedra} strokeWidth="1.6" opacity=".6" />
      <circle cx="158" cy="186" r="6.500" fill={purpura} />
      <path d="M24 206h152" stroke={noche} strokeWidth="1.4" opacity=".3" />
    </>
  );
}

function reloj(): ReactNode {
  return (
    <>
      <Stars />
      {/* Cúpula lejana. */}
      <path d="M130 240v-44a26 34 0 0 1 52 0v44Z" fill={lejos} />
      <path d="M156 150v10M152 154h8" stroke={piedra} strokeWidth="2" />
      {/* Reloj de arena. */}
      <rect x="52" y="84" width="76" height="8" rx="2" fill={oro} />
      <rect x="52" y="208" width="76" height="8" rx="2" fill={oro} />
      <path d="M60 92h60q0 36-24 58 24 22 24 58H60q0-36 24-58-24-22-24-58Z" fill={luz} opacity=".16" />
      <path d="M60 92q0 36 24 58-24 22-24 58M120 92q0 36-24 58 24 22 24 58" fill="none" stroke={oro} strokeWidth="2.4" />
      <path d="M70 118h40q-6 18-20 30-14-12-20-30Z" fill={luz} opacity=".9" />
      <path d="M90 148v34" stroke={luz} strokeWidth="1.6" />
      <path d="M64 208q4-22 26-26 22 4 26 26Z" fill={luz} />
    </>
  );
}

function avion(): ReactNode {
  return (
    <>
      <circle cx="150" cy="150" r="34" fill={oro} opacity=".9" />
      <ellipse cx="60" cy="190" rx="70" ry="20" fill={lejos} />
      <ellipse cx="150" cy="208" rx="80" ry="24" fill={piedra} opacity=".8" />
      <ellipse cx="50" cy="226" rx="90" ry="22" fill={lejos} />
      {/* Avión. */}
      <g transform="rotate(-12 96 112)" fill={luz}>
        <path d="M34 112q0-9 14-9h78q26 0 34 9-8 9-34 9H48q-14 0-14-9Z" />
        <path d="M84 106l-26-40h14l40 40ZM84 118l-26 40h14l40-40Z" />
        <path d="M40 106l-12-22h10l16 22Z" />
        <path d="M118 108h26" stroke={noche} strokeWidth="2.4" opacity=".5" />
      </g>
    </>
  );
}

function silla(): ReactNode {
  return (
    <>
      {/* Dosel recogido. */}
      <path d="M40 240V70q60-30 120 0v170Z" fill={lejos} />
      <path d="M40 70q60-30 120 0v14q-60-28-120 0Z" fill={purpura} />
      {/* Sede vacía. */}
      <path d="M72 196V112a28 28 0 0 1 56 0v84Z" fill={purpura} />
      <path d="M80 190v-78a20 20 0 0 1 40 0v78Z" fill={luz} opacity=".9" />
      <rect x="62" y="150" width="12" height="50" rx="3" fill={oro} />
      <rect x="126" y="150" width="12" height="50" rx="3" fill={oro} />
      <rect x="66" y="184" width="68" height="14" fill={purpura} />
      <rect x="70" y="198" width="8" height="24" fill={oro} />
      <rect x="122" y="198" width="8" height="24" fill={oro} />
      <path d="M100 90v12M95 95h10" stroke={oro} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M30 222h140v18H30Z" fill={piedra} />
      <path d="M48 212h104v10H48Z" fill={piedra} opacity=".7" />
    </>
  );
}

function archivo(): ReactNode {
  const shelf = (y: number, books: [number, number, string][]) => (
    <g key={y}>
      {books.map(([x, h, fill]) => (
        <rect key={x} x={x} y={y - h} width="11" height={h} fill={fill} />
      ))}
      <rect x="18" y={y} width="164" height="4" fill={piedra} />
    </g>
  );
  return (
    <>
      <rect x="0" y="0" width="200" height="240" fill={lejos} opacity=".6" />
      {shelf(92, [
        [78, 26, piedra],
        [91, 32, purpura],
        [104, 24, oro],
        [117, 30, piedra],
      ])}
      {shelf(140, [
        [34, 30, purpura],
        [47, 36, piedra],
        [60, 28, oro],
        [73, 34, piedra],
        [100, 32, purpura],
        [113, 26, piedra],
        [140, 36, oro],
        [153, 30, piedra],
      ])}
      {shelf(188, [
        [26, 34, piedra],
        [39, 28, oro],
        [52, 36, purpura],
        [140, 30, piedra],
        [153, 36, purpura],
        [166, 28, piedra],
      ])}
      {/* Libro abierto. */}
      <path d="M100 206q-26-12-52-4v30q26-8 52 4Z" fill={luz} />
      <path d="M100 206q26-12 52-4v30q-26-8-52 4Z" fill={luz} opacity=".85" />
      <path d="M58 212q18-4 34 2M58 220q18-4 34 2M108 214q16-6 34-2M108 222q16-6 34-2" stroke={piedra} strokeWidth="1.4" fill="none" opacity=".7" />
    </>
  );
}

/**
 * Ilustración de escena, enmarcada en un arco de medio punto.
 * Decorativa: nunca es el único portador de información.
 */
export function Scene({ id, humo, className = '' }: SceneProps) {
  const clip = useId();
  const draw: Record<SceneId, () => ReactNode> = {
    basilica,
    mitra,
    aula,
    sixtina: () => sixtina(humo),
    'santa-marta': santaMarta,
    logia,
    escritorio,
    reloj,
    avion,
    silla,
    archivo,
  };
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clip}>
          <path d={ARCH} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect width="200" height="240" fill={noche} />
        {draw[id]()}
      </g>
      <path d={ARCH} fill="none" stroke={oro} strokeWidth="3" opacity=".8" />
    </svg>
  );
}

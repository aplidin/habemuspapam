import type { PapalArms } from '@engine/types';
import { CoatOfArms } from './CoatOfArms';
import { MAP_OUTLINE, MAP_REGIONS, MAP_ROME } from './worldPaths';

const LAND = Object.values(MAP_REGIONS).join(' ');

/**
 * El despacho visto desde el sillón del Papa: la mesa en primer plano, la
 * silla de las audiencias enfrente y, en la pared, el crucifijo y el mapa.
 */
export function DeskScene({
  className = '',
  escudo = null,
  nombre = '',
  suena = false,
}: {
  className?: string;
  escudo?: PapalArms | null;
  /** Nombre del pontífice, grabado en el letrero de la mesa. */
  nombre?: string;
  /** El teléfono blanco está sonando. */
  suena?: boolean;
}) {
  return (
    <svg viewBox="0 0 390 480" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ds-pared" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A211B" />
          <stop offset="1" stopColor="#17120E" />
        </linearGradient>
        <linearGradient id="ds-madera" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5A3A22" />
          <stop offset="1" stopColor="#2B190E" />
        </linearGradient>
        <linearGradient id="ds-cuero" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A1A20" />
          <stop offset="1" stopColor="#2E0F13" />
        </linearGradient>
        <radialGradient id="ds-luz" cx="0.5" cy="0.12" r="0.55">
          <stop offset="0" stopColor="#C5A059" stopOpacity="0.28" />
          <stop offset="1" stopColor="#C5A059" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ds-pantalla" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4FAFD" />
          <stop offset="1" stopColor="#D5E8F3" />
        </linearGradient>
        {/* Deja solo los contornos del escudo y los tiñe de oro, como un gofrado sobre el cuero. */}
        <filter id="ds-oro" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feConvolveMatrix order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="bordes" />
          <feMorphology in="SourceAlpha" operator="erode" radius="0.6" result="dentro" />
          <feComposite in="SourceAlpha" in2="dentro" operator="out" result="silueta" />
          <feColorMatrix in="bordes" type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.72  0 0 0 0 0.42  1.6 1.6 1.6 0 0" result="trazos" />
          <feFlood floodColor="#DBB86B" />
          <feComposite in2="silueta" operator="in" result="borde" />
          <feMerge>
            <feMergeNode in="trazos" />
            <feMergeNode in="borde" />
          </feMerge>
        </filter>
      </defs>

      {/* Pared con zócalo */}
      <rect width="390" height="264" fill="url(#ds-pared)" />
      {[65, 130, 195, 260, 325].map((x) => (
        <line key={x} x1={x} y1="0" x2={x} y2="196" stroke="#000" strokeOpacity="0.22" />
      ))}
      <rect y="196" width="390" height="68" fill="#1A130E" />
      <line x1="0" y1="196" x2="390" y2="196" stroke="#C5A059" strokeOpacity="0.45" />
      <rect width="390" height="264" fill="url(#ds-luz)" />

      {/* Puerta de la Curia */}
      <g>
        <rect x="12" y="26" width="74" height="232" fill="#0E0A07" />
        <rect x="16" y="30" width="66" height="228" fill="#4A2F1C" stroke="#C5A059" strokeOpacity="0.6" />
        <rect x="23" y="38" width="52" height="64" fill="none" stroke="#2B190E" strokeWidth="2.5" />
        <rect x="23" y="110" width="52" height="136" fill="none" stroke="#2B190E" strokeWidth="2.5" />
        <rect x="27" y="42" width="44" height="56" fill="#553722" />
        <circle cx="74" cy="132" r="3.2" fill="#C5A059" />
        <rect x="71.5" y="131" width="5" height="11" rx="1.5" fill="#C5A059" fillOpacity="0.8" />
      </g>

      {/* Crucifijo */}
      <g>
        <rect x="190" y="14" width="10" height="92" rx="1.5" fill="#6B4A2A" stroke="#C5A059" strokeWidth="1" />
        <rect x="168" y="36" width="54" height="10" rx="1.5" fill="#6B4A2A" stroke="#C5A059" strokeWidth="1" />
        <rect x="189" y="20" width="12" height="6" fill="#F4EFE6" />
        <path d="M195 40 l-17 -2 M195 40 l17 -2 M195 38 v34 l-3 20 M195 72 l3 20" stroke="#E9D9A8" strokeWidth="3" strokeLinecap="round" fill="none" />
        <circle cx="195" cy="34" r="4" fill="#E9D9A8" />
      </g>

      {/* Mapa enmarcado */}
      <g>
        <rect x="250" y="50" width="124" height="80" fill="#3A2A1A" stroke="#C5A059" strokeWidth="2" />
        <rect x="256" y="56" width="112" height="68" fill="#D9CDB4" />
        <svg x="258" y="60" width="108" height="60" viewBox="0 0 360 180" preserveAspectRatio="xMidYMid meet">
          <path d={MAP_OUTLINE} fill="#C9D3CF" />
          <path d={LAND} fill="#7A5F3A" />
          <circle cx={MAP_ROME[0]} cy={MAP_ROME[1]} r="5" fill="#7A1C24" />
        </svg>
      </g>

      {/* Silla de las audiencias */}
      <g>
        <path d="M160 250 V150 Q160 116 195 116 Q230 116 230 150 V250 Z" fill="#7A1C24" stroke="#C5A059" strokeWidth="2" />
        <path d="M170 244 V152 Q170 128 195 128 Q220 128 220 152 V244 Z" fill="#8F2630" />
        {[[183, 150], [207, 150], [195, 172], [183, 194], [207, 194], [195, 216]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="2" fill="#C5A059" />
        ))}
        <circle cx="195" cy="112" r="5" fill="#C5A059" />
        <rect x="146" y="206" width="16" height="50" rx="5" fill="#4E3320" stroke="#C5A059" strokeWidth="1" />
        <rect x="228" y="206" width="16" height="50" rx="5" fill="#4E3320" stroke="#C5A059" strokeWidth="1" />
      </g>

      {/* Mesa */}
      <rect y="258" width="390" height="222" fill="url(#ds-madera)" />
      <rect y="258" width="390" height="5" fill="#7A5330" />
      <path d="M34 288 H356 L378 474 H12 Z" fill="url(#ds-cuero)" stroke="#C5A059" strokeOpacity="0.7" strokeWidth="1.5" />

      {/* Letrero con el nombre del pontífice */}
      <g>
        <path d="M150 284 L156 266 H234 L240 284 Z" fill="#8A6A2C" />
        <rect x="153" y="266" width="84" height="15" rx="1" fill="#C5A059" stroke="#E9D19A" strokeWidth="0.8" />
        <rect x="148" y="281" width="94" height="4" rx="1" fill="#3A2414" />
        <text x="195" y="276.5" textAnchor="middle" fontFamily="Cinzel, Georgia, serif" fontSize="7.5" fontWeight="700" fill="#2B190E" textLength={nombre.length > 14 ? 78 : undefined} lengthAdjust="spacingAndGlyphs">
          {nombre}
        </text>
      </g>

      {/* Teléfono blanco */}
      <g className={suena ? 'ds-suena' : undefined} style={{ transformOrigin: '312px 280px' }}>
        <ellipse cx="312" cy="293" rx="42" ry="5" fill="#000" fillOpacity="0.35" />
        <path d="M278 292 L284 270 H340 L346 292 Z" fill="#F4F1EA" stroke="#CFC8B8" strokeWidth="1" />
        <circle cx="312" cy="281" r="8.5" fill="#FBF9F5" stroke="#CFC8B8" strokeWidth="1" />
        <circle cx="312" cy="281" r="3" fill="#C5A059" />
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <circle key={deg} cx={312 + 6 * Math.cos((deg * Math.PI) / 180)} cy={281 + 6 * Math.sin((deg * Math.PI) / 180)} r="1" fill="#B9B2A2" />
        ))}
        <path d="M272 268 Q272 258 284 258 H340 Q352 258 352 268 V272 Q352 275 348 275 H338 Q334 275 334 271 Q334 267 328 267 H296 Q290 267 290 271 Q290 275 286 275 H276 Q272 275 272 272 Z" fill="#FFFFFF" stroke="#CFC8B8" strokeWidth="1" />
        <path d="M346 290 q10 6 4 14 q-6 8 6 12" fill="none" stroke="#E9E4D8" strokeWidth="1.6" strokeLinecap="round" />
              </g>

      {/* Escudo del Papa, gofrado en oro sobre el vade */}
      {escudo && (
        <g className="ds-escudo" filter="url(#ds-oro)" opacity="0.6">
          <svg x="146" y="296" width="98" height="80" preserveAspectRatio="none" viewBox="0 0 160 150">
            <CoatOfArms spec={escudo} papal={escudo.timbre} titulo="" />
          </svg>
        </g>
      )}

      {/* Ordenador */}
      <g>
        <ellipse cx="92" cy="282" rx="40" ry="7" fill="#0B0B0B" fillOpacity="0.55" />
        <rect x="84" y="244" width="16" height="34" fill="#2B2B2B" />
        <rect x="62" y="274" width="60" height="7" rx="3" fill="#3A3A3A" />
        <rect x="24" y="150" width="136" height="98" rx="6" fill="#1D1D1F" stroke="#4A4A4A" strokeWidth="1.5" />
        <rect x="31" y="157" width="122" height="80" rx="2" fill="url(#ds-pantalla)" />
        <rect x="31" y="157" width="122" height="14" fill="#1B9AD7" />
        <rect x="37" y="162" width="46" height="4" rx="2" fill="#fff" fillOpacity="0.9" />
        {[180, 194, 208, 222].map((y, i) => (
          <g key={y}>
            <circle cx="42" cy={y} r="4" fill={i === 0 ? '#7A1C24' : '#1B9AD7'} fillOpacity={i === 0 ? 1 : 0.5} />
            <rect x="51" y={y - 4} width={i % 2 ? 70 : 88} height="3.5" rx="1.5" fill="#1C1917" fillOpacity="0.7" />
            <rect x="51" y={y + 2} width={i % 2 ? 92 : 60} height="2.5" rx="1.2" fill="#1C1917" fillOpacity="0.3" />
          </g>
        ))}
        <path d="M46 296 H142 L150 314 H38 Z" fill="#232325" stroke="#4A4A4A" />
        <path d="M52 301 H136 M50 306 H139" stroke="#5A5A5C" strokeWidth="2" strokeDasharray="5 2" />
      </g>

      {/* Diario */}
      <g transform="rotate(5 304 338)">
        <rect x="246" y="298" width="118" height="82" fill="#000" fillOpacity="0.3" transform="translate(3 4)" />
        <rect x="246" y="298" width="118" height="82" fill="#FBF8F1" />
        <rect x="254" y="305" width="102" height="9" fill="#1C1917" />
        <line x1="254" y1="318" x2="356" y2="318" stroke="#1C1917" strokeWidth="1" />
        <rect x="254" y="323" width="62" height="6" fill="#1C1917" fillOpacity="0.8" />
        <rect x="254" y="333" width="46" height="38" fill="#1C1917" fillOpacity="0.18" />
        {[335, 341, 347, 353, 359, 365].map((y) => (
          <line key={y} x1="306" y1={y} x2="356" y2={y} stroke="#1C1917" strokeOpacity="0.45" strokeWidth="1.5" />
        ))}
      </g>

      {/* Cartas lacradas */}
      <g>
        <g transform="rotate(-9 84 352)">
          <rect x="30" y="322" width="108" height="64" fill="#000" fillOpacity="0.3" transform="translate(3 4)" />
          <rect x="30" y="322" width="108" height="64" fill="#E6DCC6" />
        </g>
        <g transform="rotate(4 84 350)">
          <rect x="30" y="318" width="108" height="64" fill="#F4EFE6" stroke="#CDBF9F" />
          <path d="M30 318 L84 354 L138 318" fill="none" stroke="#CDBF9F" strokeWidth="1.5" />
          <circle cx="84" cy="356" r="10" fill="#7A1C24" />
          <circle cx="84" cy="356" r="6" fill="none" stroke="#C5A059" strokeWidth="1.2" />
          <circle cx="81" cy="352" r="2" fill="#fff" fillOpacity="0.35" />
        </g>
      </g>

      {/* Cuaderno abierto y pluma */}
      <g>
        <path d="M116 400 Q156 390 195 398 V474 Q156 466 108 476 Z" fill="#FAF8F5" stroke="#CDBF9F" />
        <path d="M274 400 Q234 390 195 398 V474 Q234 466 282 476 Z" fill="#FAF8F5" stroke="#CDBF9F" />
        <line x1="195" y1="398" x2="195" y2="474" stroke="#B9AC8E" strokeWidth="1.5" />
        {[412, 422, 432].map((y) => (
          <path key={y} d={`M124 ${y + 2} Q156 ${y - 6} 187 ${y}`} fill="none" stroke="#1C1917" strokeOpacity="0.35" strokeWidth="1.2" />
        ))}
        <path d="M228 462 L286 404" stroke="#1C1917" strokeWidth="5" strokeLinecap="round" />
        <path d="M228 462 L221 470" stroke="#C5A059" strokeWidth="3" strokeLinecap="round" />
        <path d="M268 422 L276 414" stroke="#C5A059" strokeWidth="5" />
      </g>
    </svg>
  );
}

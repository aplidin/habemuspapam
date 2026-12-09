import { dossierOf, sheetTexts } from '@data/index';
import type { Bloc } from '@engine/types';
import { Portrait } from '@ui/art/Portrait';
import { fill } from '@ui/format';
import { useSheet } from '@ui/sheet';
import { BLOC_COLOR } from '@ui/theme';

interface MedallionProps {
  nombre: string;
  /** Bloque del cardenal; sin él, el medallón es el del propio jugador. */
  bloque?: Bloc;
  /** Id del cardenal: con él, el medallón muestra su retrato. */
  id?: string;
  /** Si es `true`, tocar el medallón abre la ficha del cardenal. */
  ficha?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const SIZES = {
  sm: 'h-9 w-9 text-[0.7rem]',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};
/** Margen invisible que lleva la zona táctil a 44 px. */
const HIT = { sm: 'p-1 -m-1', md: '', lg: '', xl: '' };

/** Iniciales del nombre y del primer apellido. */
function initials(name: string): string {
  const words = name.replace(/['’-]/g, ' ').split(/\s+/).filter((w) => /^\p{Lu}/u.test(w));
  const first = words[0]?.[0] ?? '';
  const second = words.length > 2 ? words[words.length - 2]?.[0] : words[1]?.[0];
  return (first + (second ?? '')).toUpperCase();
}

/** Medallón de un cardenal: su retrato con el aro del color de su bloque. */
export function Medallion({ nombre, bloque, id, ficha = false, size = 'md' }: MedallionProps) {
  const open = useSheet((s) => s.open);

  if (!id || !bloque) {
    return (
      <span
        aria-hidden="true"
        className={`grid shrink-0 place-items-center rounded-full font-titulo font-bold ring-2 ring-oro/60 ${SIZES[size]} ${bloque ? 'text-papal' : 'bg-papal text-tinta'}`}
        style={bloque ? { backgroundColor: BLOC_COLOR[bloque] } : undefined}
      >
        {initials(nombre)}
      </span>
    );
  }

  const face = (
    <span
      className={`block shrink-0 overflow-hidden rounded-full ${SIZES[size]}`}
      style={{ boxShadow: `0 0 0 2px ${BLOC_COLOR[bloque]}, 0 0 0 3px rgba(197,160,89,0.7)` }}
    >
      <Portrait spec={dossierOf(id).retrato} fondo={BLOC_COLOR[bloque]} className="h-full w-full" />
    </span>
  );

  if (!ficha) return <span aria-hidden="true" className="shrink-0">{face}</span>;

  return (
    <button
      type="button"
      onClick={() => open(id)}
      aria-label={fill(sheetTexts.abrir, { nombre })}
      className={`shrink-0 rounded-full transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oro ${HIT[size]}`}
    >
      {face}
    </button>
  );
}

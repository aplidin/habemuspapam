import { create } from 'zustand';

export type PlaceId = 'ordenador' | 'cartas' | 'cuaderno' | 'mapa' | 'silla' | 'diario' | 'crucifijo' | 'puerta' | 'telefono';
export type AppId = 'correo' | 'hacienda' | 'banca' | 'seguridad';

const PLACES: readonly string[] = ['ordenador', 'cartas', 'cuaderno', 'mapa', 'silla', 'diario', 'crucifijo', 'puerta', 'telefono'];
const APPS: readonly string[] = ['correo', 'hacienda', 'banca', 'seguridad'];
const KEY = 'habemus-papam:despacho';

interface Kept {
  /** Partida y turno a los que pertenece el sitio abierto. */
  clave: string;
  lugar: PlaceId | null;
  app: AppId | null;
  /** Pestaña del banco y filtro del correo: se recuerdan entre turnos. */
  banco: string;
  filtro: string;
}

interface DeskNav extends Kept {
  /** Asuntos que esperan en cada objeto, publicados por el despacho. */
  avisos: Partial<Record<PlaceId, number>>;
  sincronizar: (clave: string) => void;
  ir: (lugar: PlaceId | null, app?: AppId | null) => void;
  abrirApp: (app: AppId | null) => void;
  elegirBanco: (banco: string) => void;
  elegirFiltro: (filtro: string) => void;
  publicar: (avisos: Partial<Record<PlaceId, number>>) => void;
}

const EMPTY: Kept = { clave: '', lugar: null, app: null, banco: 'resumen', filtro: 'todos' };

function load(): Kept {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return EMPTY;
    const kept = raw as Record<string, unknown>;
    const lugar = typeof kept.lugar === 'string' && PLACES.includes(kept.lugar) ? (kept.lugar as PlaceId) : null;
    const app = lugar === 'ordenador' && typeof kept.app === 'string' && APPS.includes(kept.app) ? (kept.app as AppId) : null;
    return {
      clave: typeof kept.clave === 'string' ? kept.clave : '',
      lugar,
      app,
      banco: typeof kept.banco === 'string' ? kept.banco : EMPTY.banco,
      filtro: typeof kept.filtro === 'string' ? kept.filtro : EMPTY.filtro,
    };
  } catch {
    return EMPTY;
  }
}

function keep({ clave, lugar, app, banco, filtro }: Kept): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ clave, lugar, app, banco, filtro }));
  } catch {
    // Sin almacenamiento: la posición solo dura lo que dure la sesión.
  }
}

/** Dónde está el jugador dentro del despacho. No forma parte de la partida guardada. */
export const useDeskNav = create<DeskNav>((set, get) => {
  const change = (patch: Partial<Kept>): void => {
    set(patch);
    keep(get());
  };
  return {
    ...load(),
    avisos: {},
    sincronizar: (clave) => {
      if (get().clave !== clave) change({ clave, lugar: null, app: null });
    },
    ir: (lugar, app = null) => change({ lugar, app: lugar === 'ordenador' ? app : null }),
    abrirApp: (app) => change({ app }),
    elegirBanco: (banco) => change({ banco }),
    elegirFiltro: (filtro) => change({ filtro }),
    publicar: (avisos) => set({ avisos }),
  };
});

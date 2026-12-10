import type { ConclaveState, GameContent, GameState } from '../types';

/** Cónclave aún sin abrir. */
export function createConclaveState(): ConclaveState {
  return {
    stage: 'BRIEFING',
    discurso: null,
    intenciones: {},
    comprometidos: [],
    conocidos: [],
    escrutinios: [],
    noche: { acciones: 0, eventos: [] },
    cambios: 0,
    elegido: null,
    asumido: false,
  };
}

/** Semilla de 32 bits sin signo. */
export function createSeed(): number {
  const buffer = new Uint32Array(1);
  globalThis.crypto.getRandomValues(buffer);
  return buffer[0] ?? 1;
}

/**
 * Funda una partida: la Sede queda vacante y el Colegio aún no ha entrado
 * en la Sixtina. El contenido se copia en profundidad para que la partida
 * nunca mute los datos de `src/data`.
 */
export function createInitialState(content: GameContent, seed: number = createSeed()): GameState {
  return {
    player: null,
    world: {
      act: 'ACT_1_CONCLAVE',
      turn: 0,
      metrics: structuredClone(content.initialMetrics),
      regions: structuredClone(content.initialRegions),
      collegeOfCardinals: structuredClone(content.cardinals),
      curiaAppointments: structuredClone(content.curia),
    },
    conclave: createConclaveState(),
    hundredDays: null,
    pontificate: null,
    epilogo: null,
    economy: null,
    info: null,
    gobierno: null,
    casa: null,
    telefono: null,
    leyes: null,
    rngSeed: seed,
    chronicle: [
      {
        act: 'ACT_1_CONCLAVE',
        turn: 0,
        texto: content.chronicle.sedeVacante,
      },
    ],
  };
}

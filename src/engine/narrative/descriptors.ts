import type { Act, Bloc, Cardinal, ConclaveStage, MetricId, Percent, WorldState } from '../types';
import { BLOCS } from '../types';

/**
 * Indicadores diegéticos: el jugador no ve barras de arcade sino el juicio
 * que un secretario prudente escribiría al margen de un dosier.
 */

export type Tone = 'grave' | 'inquieto' | 'sereno' | 'firme';

export interface Reading {
  etiqueta: string;
  tono: Tone;
}

// Las etiquetas son invariables en género para concordar con cualquier sujeto.
const POSITIVE_SCALE: readonly [number, string, Tone][] = [
  [20, 'en estado crítico', 'grave'],
  [40, 'frágil', 'inquieto'],
  [60, 'estable', 'sereno'],
  [80, 'firme', 'firme'],
  [100, 'excelente', 'firme'],
];

const RISK_SCALE: readonly [number, string, Tone][] = [
  [20, 'apenas perceptible', 'firme'],
  [40, 'latente', 'sereno'],
  [60, 'preocupante', 'inquieto'],
  [80, 'grave', 'grave'],
  [100, 'extremo', 'grave'],
];

function read(value: Percent, scale: readonly [number, string, Tone][]): Reading {
  const clamped = Math.min(100, Math.max(0, value));
  const step = scale.find(([limit]) => clamped <= limit) ?? scale[scale.length - 1];
  if (!step) throw new Error('Escala de lectura vacía');
  return { etiqueta: step[1], tono: step[2] };
}

/** En las métricas de riesgo, un valor alto es mala noticia. */
const RISK_METRICS: ReadonlySet<MetricId> = new Set(['riesgoFiltracionVatileaks']);

export function describeMetric(id: MetricId, value: Percent): Reading {
  return read(value, RISK_METRICS.has(id) ? RISK_SCALE : POSITIVE_SCALE);
}

export function describeLevel(value: Percent): Reading {
  return read(value, POSITIVE_SCALE);
}

export function describeRisk(value: Percent): Reading {
  return read(value, RISK_SCALE);
}

/** Cómo mira al jugador un cardenal o un bloque (afinidad de -100 a 100). */
export function describeAffinity(value: number): Reading {
  if (value <= -25) return { etiqueta: 'con hostilidad', tono: 'grave' };
  if (value <= -8) return { etiqueta: 'con recelo', tono: 'inquieto' };
  if (value < 8) return { etiqueta: 'con indiferencia', tono: 'sereno' };
  if (value < 25) return { etiqueta: 'con simpatía', tono: 'firme' };
  return { etiqueta: 'con entusiasmo', tono: 'firme' };
}

/** Primer tramo de una escala ascendente cuyo límite no se supera. */
export function pickBand<T extends { hasta: number }>(bands: readonly T[], value: number): T {
  const band = bands.find((b) => value <= b.hasta) ?? bands[bands.length - 1];
  if (!band) throw new Error('Escala vacía');
  return band;
}

export const ACT_LABELS: Record<Act, string> = {
  ACT_1_CONCLAVE: 'Acto I · Sede Vacante y Cónclave',
  ACT_2_HUNDRED_DAYS: 'Acto II · Los primeros cien días',
  ACT_3_PONTIFICATE: 'Acto III · El pontificado pleno',
  EPILOGUE: 'Epílogo',
};

const STAGE_LABELS: Record<ConclaveStage, string> = {
  BRIEFING: 'Sede Vacante',
  CREATION: 'Llegada a Roma',
  CONGREGATIONS: 'Congregaciones Generales',
  EVE: 'Vísperas del Cónclave',
  SCRUTINY: 'Capilla Sixtina',
  SMOKE: 'Fumata negra',
  NIGHT: 'Noche en Santa Marta',
  ELECTED_OTHER: 'Fumata blanca',
  TEARS: 'Sala de las Lágrimas',
  HABEMUS: 'Habemus Papam',
};

/** Momento de la partida en lenguaje del juego. */
export function describeProgress(
  world: Pick<WorldState, 'act' | 'turn'>,
  stage?: ConclaveStage,
): string {
  const { act, turn } = world;
  switch (act) {
    case 'ACT_1_CONCLAVE':
      if (turn === 0 || !stage) return STAGE_LABELS[stage ?? 'BRIEFING'];
      return stage === 'TEARS' || stage === 'HABEMUS' || stage === 'ELECTED_OTHER'
        ? STAGE_LABELS[stage]
        : `${STAGE_LABELS[stage]} · escrutinio ${turn}`;
    case 'ACT_2_HUNDRED_DAYS':
      return `Semana ${turn} de 14`;
    case 'ACT_3_PONTIFICATE': {
      const quarter = ((Math.max(1, turn) - 1) % 4) + 1;
      const year = Math.floor((Math.max(1, turn) - 1) / 4) + 1;
      return `Año ${year} · Trimestre ${quarter}`;
    }
    case 'EPILOGUE':
      return 'Crónica del legado';
  }
}

export interface BlocStanding {
  bloque: Bloc;
  votos: number;
  lideres: Cardinal[];
}

/** Reparto de fuerzas del Colegio por bloque, de mayor a menor. */
export function summarizeBlocs(cardinals: readonly Cardinal[]): BlocStanding[] {
  return BLOCS.map((bloque) => {
    const lideres = cardinals
      .filter((c) => c.bloque === bloque)
      .sort((a, b) => b.votosArrastrados - a.votosArrastrados);
    return {
      bloque,
      lideres,
      votos: lideres.reduce((sum, c) => sum + c.votosArrastrados, 0),
    };
  }).sort((a, b) => b.votos - a.votos);
}

/** Votos necesarios para una elección válida. */
export function votesToElect(totalElectores: number, mayoriaRequerida: number): number {
  return Math.ceil(totalElectores * mayoriaRequerida);
}

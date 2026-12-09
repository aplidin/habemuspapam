import {
  BUDGET_LINES,
  REGION_IDS,
  REGION_STATS,
  type Dispatch,
  type Edition,
  type GameContent,
  type GameState,
  type InfoState,
  type PressEditorial,
  type PressLine,
  type RegionId,
  type RegionStat,
  type WorldSnapshot,
} from '../types';
import { assertGoverning } from './deskCore';
import { economyOf } from './economy';
import { createRng } from './rng';

/** L'Osservatore Romano y los despachos de las nunciaturas. */

const clamp = (value: number): number => Math.min(100, Math.max(0, Math.round(value)));

export function infoOf(state: GameState): InfoState {
  return state.info ?? { edicion: null, previo: null, abiertos: [] };
}

function snapshot(state: GameState): WorldSnapshot {
  return {
    metrics: { ...state.world.metrics },
    regions: structuredClone(state.world.regions),
    cardenales: state.world.collegeOfCardinals.length,
  };
}

const line = (clave: PressLine['clave'], region: RegionId | null = null): PressLine => ({ clave, region });

/** Región que más destaca en un indicador (`best`) o la que peor está. */
function extreme(state: GameState, stat: RegionStat, best: boolean): RegionId {
  return [...REGION_IDS].sort((a, b) => {
    const diff = state.world.regions[a][stat] - state.world.regions[b][stat];
    return (best ? -diff : diff) || a.localeCompare(b);
  })[0] as RegionId;
}

/**
 * Compone la edición del periodo que se cierra. El diario oficial cuenta lo
 * que conviene y convierte en eufemismo lo que duele; lo callado queda en
 * `silencios` y solo sale por los despachos reservados.
 */
export function buildEdition(before: GameState, after: GameState, content: GameContent): Edition {
  const info = infoOf(after);
  const rules = content.info;
  const past = info.previo ?? snapshot(before);
  const eco = economyOf(after, content);
  const { metrics } = after.world;
  const delta = (key: keyof typeof metrics): number => metrics[key] - (past.metrics[key] ?? metrics[key]);
  const rng = createRng(after.rngSeed, 9000 + (before.world.act === 'ACT_3_PONTIFICATE' ? 500 : 0) + before.world.turn);

  const heads: PressLine[] = [];
  const silencios: PressLine[] = [];
  const notas: PressLine[] = [];

  const trips = after.pontificate?.viajes ?? [];
  const trip = trips[trips.length - 1];
  if (trip && before.world.act === 'ACT_3_PONTIFICATE' && trip.turno === before.world.turn) {
    heads.push(line('VIAJE', trip.region));
  }
  if (after.world.collegeOfCardinals.length > (past.cardenales ?? after.world.collegeOfCardinals.length)) {
    heads.push(line('CONSISTORIO'));
  }
  const crisis = after.hundredDays?.crisis;
  if (before.world.act === 'ACT_2_HUNDRED_DAYS' && crisis && !crisis.desenlace) heads.push(line('CRISIS'));

  const events = after.gobierno?.sucesos ?? [];
  if (events.includes('EXCOMUNION')) heads.push(line('EXCOMUNION'));
  if (events.includes('RECONCILIACION')) heads.push(line('RECONCILIACION'));
  if (events.includes('AMONESTACION')) heads.push(line('AMONESTACION'));
  if (events.includes('CISMA')) silencios.push(line('CISMA'));
  if (events.includes('DISCOLO')) silencios.push(line('DISCOLO'));

  if (delta('credibilidadMoral') >= rules.umbralTitular) heads.push(line('CREDIBILIDAD_SUBE'));
  if (delta('credibilidadMoral') <= -rules.umbralTitular) {
    heads.push(line('CREDIBILIDAD_BAJA'));
    silencios.push(line('CREDIBILIDAD_CAE'));
  }
  if (delta('comunionEclesial') >= rules.umbralTitular) heads.push(line('COMUNION_SUBE'));
  if (delta('comunionEclesial') <= -rules.umbralTitular) {
    heads.push(line('COMUNION_BAJA'));
    silencios.push(line('COMUNION_CAE'));
  }
  const routine = (['ANGELUS', 'AUDIENCIA', 'LITURGIA'] as const)[Math.floor(rng() * 3)] ?? 'ANGELUS';
  heads.push(line(routine));

  // Notas: lo bueno se cuenta; lo malo se reza.
  notas.push(line('VOCACIONES', extreme(after, 'vitalidadVocacional', true)));
  const persecuted = extreme(after, 'libertadReligiosa', false);
  if (after.world.regions[persecuted].libertadReligiosa < rules.umbralPersecucion) notas.push(line('ORACION', persecuted));
  if (eco.presupuesto.CARIDAD === 'GENEROSO') notas.push(line('CARIDAD_AMPLIA'));
  if (eco.presupuesto.MISIONES === 'GENEROSO') notas.push(line('MISIONES_AMPLIA'));
  if (eco.presupuesto.NUNCIATURAS === 'GENEROSO') notas.push(line('NUNCIATURAS_AMPLIA'));
  if (eco.cartera === 'ETICA') notas.push(line('CARTERA_ETICA'));
  if (eco.ultimo?.escandalo) {
    notas.push(line('ACLARACION'));
    silencios.push(line('ESCANDALO'));
  }
  if (notas.length < 3) notas.push(line('NOMBRAMIENTOS'));

  if ((eco.ultimo?.saldo ?? 0) < 0) silencios.push(line('DEFICIT'));
  if (BUDGET_LINES.some((id) => eco.presupuesto[id] === 'AUSTERO')) silencios.push(line('RECORTES'));
  if (metrics.riesgoFiltracionVatileaks >= rules.umbralFiltraciones) silencios.push(line('FILTRACIONES'));
  if (metrics.cohesionCurial <= rules.umbralCuria) silencios.push(line('CURIA_DESCONTENTA'));
  for (const region of REGION_IDS) {
    const now = after.world.regions[region];
    const then = past.regions[region] ?? now;
    if (now.libertadReligiosa - then.libertadReligiosa <= -rules.umbralRegional) silencios.push(line('LIBERTAD_CAE', region));
    if (now.tensionDoctrinal - then.tensionDoctrinal >= rules.umbralRegional) silencios.push(line('TENSION_SUBE', region));
    if (now.vitalidadVocacional - then.vitalidadVocacional <= -rules.umbralRegional) silencios.push(line('VOCACIONES_CAEN', region));
  }

  const [titular, ...rest] = heads;
  const editorial: PressEditorial =
    delta('comunionEclesial') <= -rules.umbralTitular || delta('credibilidadMoral') <= -rules.umbralTitular
      ? 'SERENIDAD'
      : titular?.clave === 'VIAJE' || eco.presupuesto.MISIONES === 'GENEROSO'
        ? 'MISION'
        : delta('credibilidadMoral') >= rules.umbralTitular || eco.presupuesto.CARIDAD === 'GENEROSO'
          ? 'TESTIMONIO'
          : delta('comunionEclesial') >= rules.umbralTitular
            ? 'UNIDAD'
            : 'CONTINUIDAD';

  return {
    numero: (info.edicion?.numero ?? 0) + 1,
    titular: titular ?? line('ANGELUS'),
    secundarios: rest.slice(0, 2),
    editorial,
    notas: notas.slice(0, 4),
    silencios,
  };
}

/** Cierra el periodo informativo: sale el diario y los despachos vuelven a estar cifrados. */
export function settleInfo(before: GameState, after: GameState, content: GameContent): GameState {
  const edicion = buildEdition(before, after, content);
  return { ...after, info: { edicion, previo: snapshot(after), abiertos: [] } };
}

/** Despachos que la Secretaría de Estado alcanza a descifrar en un periodo. */
export function dispatchQuota(state: GameState, content: GameContent): number {
  return content.info.despachosPorNivel[economyOf(state, content).presupuesto.NUNCIATURAS];
}

export function dispatchesLeft(state: GameState, content: GameContent): number {
  return Math.max(0, dispatchQuota(state, content) - infoOf(state).abiertos.length);
}

export function isInformed(state: GameState, region: RegionId): boolean {
  return infoOf(state).abiertos.includes(region);
}

/** Quien actúa con el despacho leído acierta más. */
export function informedFactor(state: GameState, region: RegionId, content: GameContent): number {
  return isInformed(state, region) ? 1 + content.info.bonoInformado : 1;
}

export function openDispatch(state: GameState, region: RegionId, content: GameContent): GameState {
  assertGoverning(state);
  const info = infoOf(state);
  if (info.abiertos.includes(region)) return state;
  if (dispatchesLeft(state, content) <= 0) throw new Error('La Secretaría de Estado no da abasto con más despachos.');
  return { ...state, info: { ...info, abiertos: [...info.abiertos, region] } };
}

/** Contenido del despacho de una región ya descifrada. */
export function dispatchFor(state: GameState, region: RegionId, content: GameContent): Dispatch {
  const info = infoOf(state);
  const now = state.world.regions[region];
  const then = info.previo?.regions[region] ?? now;
  const rng = createRng(state.rngSeed, 9900 + state.world.turn * 7 + REGION_IDS.indexOf(region));
  const noise = (): number => (rng() - 0.5) * 16;

  const tendencias = Object.fromEntries(
    REGION_STATS.map((stat) => [stat, Math.sign(now[stat] - then[stat])]),
  ) as Record<RegionStat, number>;

  const eco = economyOf(state, content);
  const forecast = new Map<RegionStat, number>();
  for (const id of BUDGET_LINES) {
    const local = content.economy.lineas[id][eco.presupuesto[id]].efecto.regiones?.[region];
    for (const stat of REGION_STATS) {
      const change = local?.[stat] ?? 0;
      if (change !== 0) forecast.set(stat, (forecast.get(stat) ?? 0) + change);
    }
  }

  // El nuncio aconseja el gesto que más mueve el indicador más castigado.
  const harm: Record<RegionStat, number> = {
    vitalidadVocacional: 100 - now.vitalidadVocacional,
    tensionDoctrinal: now.tensionDoctrinal,
    libertadReligiosa: 100 - now.libertadReligiosa,
  };
  const worst = [...REGION_STATS].sort((a, b) => harm[b] - harm[a])[0] as RegionStat;
  const helps = (stat: RegionStat, change: number): number => (stat === 'tensionDoctrinal' ? -change : change);
  const advice =
    harm[worst] < content.info.umbralConsejo
      ? null
      : ([...content.regionActions].sort(
          (a, b) => helps(worst, b.efectoRegion[worst] ?? 0) - helps(worst, a.efectoRegion[worst] ?? 0),
        )[0]?.id ?? null);

  return {
    region,
    tendencias,
    seguridad: clamp(now.libertadReligiosa * 0.75 + 20 + noise()),
    tensionPolitica: clamp(68 - now.libertadReligiosa * 0.7 + now.tensionDoctrinal * 0.15 + noise()),
    pronostico: [...forecast].filter(([, signo]) => signo !== 0).map(([indicador, signo]) => ({ indicador, signo: Math.sign(signo) })),
    consejo: advice,
    silencios: (info.edicion?.silencios ?? []).filter((s) => s.region === region),
  };
}

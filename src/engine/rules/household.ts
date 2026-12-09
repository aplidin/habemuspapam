import {
  ADVISORS,
  type Advisor,
  type Confession,
  type Effect,
  type GameContent,
  type GameState,
  type GuardLevel,
  type HouseholdState,
  type Incident,
  type MetricId,
  type Popemobile,
} from '../types';
import { assertGoverning, blocksLeft, spendBlocks } from './deskCore';
import { applyEffects } from './effects';
import { createRng } from './rng';

/** Casa Pontificia: peculio y donaciones, seguridad, salud, vida espiritual y asesores laicos. */

export function houseOf(state: GameState, content: GameContent): HouseholdState {
  return (
    state.casa ?? {
      peculio: content.household.peculioInicial,
      donaciones: {},
      papamovil: 'ABIERTO',
      guardia: 'ORDINARIA',
      asesores: [],
      revisionHecha: false,
      confesionHecha: false,
      ejerciciosHechos: false,
      incidente: null,
    }
  );
}

const withHouse = (state: GameState, casa: HouseholdState): GameState => ({ ...state, casa });

/* ---------- Donaciones privadas ---------- */

export function canDonate(state: GameState, donationId: string, content: GameContent): boolean {
  const donation = content.household.donaciones.find((d) => d.id === donationId);
  return Boolean(donation && houseOf(state, content).peculio >= donation.coste);
}

export function donate(state: GameState, donationId: string, content: GameContent): GameState {
  assertGoverning(state);
  const donation = content.household.donaciones.find((d) => d.id === donationId);
  if (!donation) throw new Error('Esa obra no existe.');
  const house = houseOf(state, content);
  if (house.peculio < donation.coste) throw new Error('Tu dinero personal no alcanza.');
  // Lo que se repite pierde novedad: la gente se acostumbra a la generosidad.
  const times = house.donaciones[donation.id] ?? 0;
  const applied = applyEffects(state, [times === 0 ? donation.efecto : halved(donation.efecto)]);
  return withHouse(applied, {
    ...house,
    peculio: Math.round((house.peculio - donation.coste) * 10) / 10,
    donaciones: { ...house.donaciones, [donation.id]: times + 1 },
  });
}

function halved(effect: Effect): Effect {
  const half = (value: number): number => (value > 0 ? Math.ceil(value / 2) : Math.floor(value / 2));
  const next: Effect = {};
  if (effect.metrics) next.metrics = Object.fromEntries(Object.entries(effect.metrics).map(([k, v]) => [k, half(v)]));
  if (effect.bloques) next.bloques = Object.fromEntries(Object.entries(effect.bloques).map(([k, v]) => [k, half(v ?? 0)]));
  if (effect.regiones) next.regiones = effect.regiones;
  if (effect.pazInterior) next.pazInterior = half(effect.pazInterior);
  return next;
}

/* ---------- Seguridad y asesores ---------- */

export function setPopemobile(state: GameState, choice: Popemobile, content: GameContent): GameState {
  assertGoverning(state);
  if (!content.household.papamovil[choice]) throw new Error('Ese vehículo no existe.');
  return withHouse(state, { ...houseOf(state, content), papamovil: choice });
}

export function setGuard(state: GameState, level: GuardLevel, content: GameContent): GameState {
  assertGoverning(state);
  if (!content.household.guardia[level]) throw new Error('Ese nivel de seguridad no existe.');
  return withHouse(state, { ...houseOf(state, content), guardia: level });
}

export function toggleAdvisor(state: GameState, advisor: Advisor, content: GameContent): GameState {
  assertGoverning(state);
  if (!content.household.asesores[advisor]) throw new Error('Ese asesor no existe.');
  const house = houseOf(state, content);
  const asesores = house.asesores.includes(advisor)
    ? house.asesores.filter((a) => a !== advisor)
    : ADVISORS.filter((a) => a === advisor || house.asesores.includes(a));
  return withHouse(state, { ...house, asesores });
}

/** Lo que cuestan a la semana, en millones, la seguridad y los asesores. */
export function householdCosts(state: GameState, content: GameContent): { seguridad: number; asesores: number } {
  const house = houseOf(state, content);
  const rules = content.household;
  return {
    seguridad: rules.papamovil[house.papamovil].coste + rules.guardia[house.guardia].coste,
    asesores: house.asesores.reduce((sum, a) => sum + rules.asesores[a].coste, 0),
  };
}

/**
 * Lo que los asesores contratados alcanzan a prever de una decisión: en qué
 * sentido moverá los indicadores que cada uno entiende.
 */
export function advisorForecast(
  state: GameState,
  effect: Effect | undefined,
  content: GameContent,
): { indicador: MetricId; signo: number }[] {
  const seen = new Set(houseOf(state, content).asesores.flatMap((a) => content.household.asesores[a].ve));
  return Object.entries(effect?.metrics ?? {})
    .filter(([metric, change]) => seen.has(metric as MetricId) && change !== 0)
    .map(([metric, change]) => ({ indicador: metric as MetricId, signo: Math.sign(change) }));
}

/* ---------- Salud y vida espiritual ---------- */

export type HouseholdBlock = 'YA_HECHO' | 'SIN_TIEMPO';

function once(state: GameState, done: boolean, blocks: number): HouseholdBlock | null {
  if (done) return 'YA_HECHO';
  return blocksLeft(state) < blocks ? 'SIN_TIEMPO' : null;
}

export function checkupBlock(state: GameState, content: GameContent): HouseholdBlock | null {
  return once(state, houseOf(state, content).revisionHecha, content.household.revision.bloques);
}

export function confessionBlock(state: GameState, kind: Confession, content: GameContent): HouseholdBlock | null {
  return once(state, houseOf(state, content).confesionHecha, content.household.confesiones[kind].bloques);
}

export function retreatBlock(state: GameState, content: GameContent): HouseholdBlock | null {
  return once(state, houseOf(state, content).ejerciciosHechos, content.household.ejercicios.bloques);
}

export function medicalCheckup(state: GameState, content: GameContent): GameState {
  if (checkupBlock(state, content)) throw new Error('Ahora no puedes pasar la revisión.');
  const rules = content.household.revision;
  const applied = applyEffects(spendBlocks(state, rules.bloques), [rules.efecto]);
  return withHouse(applied, { ...houseOf(applied, content), revisionHecha: true });
}

export function confess(state: GameState, kind: Confession, content: GameContent): GameState {
  if (confessionBlock(state, kind, content)) throw new Error('Ahora no puedes hacerlo.');
  const rules = content.household.confesiones[kind];
  const applied = applyEffects(spendBlocks(state, rules.bloques), [rules.efecto]);
  return withHouse(applied, { ...houseOf(applied, content), confesionHecha: true });
}

export function spiritualRetreat(state: GameState, content: GameContent): GameState {
  if (retreatBlock(state, content)) throw new Error('Ahora no puedes retirarte.');
  const rules = content.household.ejercicios;
  const applied = applyEffects(spendBlocks(state, rules.bloques), [rules.efecto]);
  return withHouse(applied, { ...houseOf(applied, content), ejerciciosHechos: true });
}

/* ---------- Cierre de periodo ---------- */

/** Probabilidad de que en este periodo alguien atente contra el Papa. */
export function incidentRisk(state: GameState, content: GameContent): number {
  const rules = content.household;
  const house = houseOf(state, content);
  const quarter = state.world.act === 'ACT_3_PONTIFICATE';
  const trips = state.pontificate?.viajes ?? [];
  const trip = trips[trips.length - 1];
  const dangerous =
    quarter &&
    trip?.turno === state.world.turn &&
    state.world.regions[trip.region].libertadReligiosa < rules.atentado.libertadPeligrosa;
  const base = (quarter ? rules.atentado.base.trimestre : rules.atentado.base.semana) + (dangerous ? rules.atentado.porViajePeligroso : 0);
  return base * rules.papamovil[house.papamovil].riesgo * rules.guardia[house.guardia].riesgo;
}

export function settleHousehold(before: GameState, after: GameState, content: GameContent): GameState {
  const rules = content.household;
  const house = houseOf(after, content);
  const quarter = before.world.act === 'ACT_3_PONTIFICATE';
  const turn = before.world.turn;
  const weeks = quarter ? 12 : 1;
  const rng = createRng(after.rngSeed, 13000 + (quarter ? 500 : 0) + turn);

  const effects: Effect[] = [];
  if (quarter || turn % content.economy.cadenciaEfectos === 0) {
    effects.push(rules.papamovil[house.papamovil].efecto, rules.guardia[house.guardia].efecto);
    for (const advisor of house.asesores) effects.push(rules.asesores[advisor].efecto);
  }

  let incidente: Incident | null = null;
  if (after.player && !after.pontificate?.fin && rng() < incidentRisk({ ...before, casa: house }, content)) {
    incidente = house.papamovil === 'BLINDADO' ? 'SUSTO' : 'ATENTADO';
    effects.push(rules.atentado.efectos[incidente]);
  }

  return withHouse(applyEffects(after, effects), {
    ...house,
    peculio: Math.round((house.peculio + rules.asignacionSemanal * weeks) * 10) / 10,
    revisionHecha: false,
    confesionHecha: false,
    ejerciciosHechos: false,
    incidente,
  });
}

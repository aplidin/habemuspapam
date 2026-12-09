import { CURIA_POSTS, METRIC_IDS, REGION_IDS, type GameContent, type GameState, type MetricId, type Metrics } from '../types';
import { houseOf } from './household';

/** Trucos del menú de desarrollo. No forman parte de las reglas: sirven para probar y para jugar sin límites. */

const clamp = (value: number): number => Math.min(100, Math.max(0, Math.round(value)));

export function setMetric(state: GameState, id: MetricId, value: number): GameState {
  return { ...state, world: { ...state.world, metrics: { ...state.world.metrics, [id]: clamp(value) } } };
}

/** Todos los indicadores en su mejor valor: arriba, salvo el riesgo de filtraciones, que baja a cero. */
export function blessMetrics(state: GameState): GameState {
  const metrics = Object.fromEntries(
    METRIC_IDS.map((id) => [id, id === 'riesgoFiltracionVatileaks' ? 0 : 100]),
  ) as Metrics;
  return { ...state, world: { ...state.world, metrics } };
}

export function healPope(state: GameState): GameState {
  return state.player ? { ...state, player: { ...state.player, saludFisica: 100, pazInterior: 100 } } : state;
}

export function refillTime(state: GameState, content: GameContent): GameState {
  if (state.world.act === 'ACT_3_PONTIFICATE' && state.pontificate) {
    return { ...state, pontificate: { ...state.pontificate, bloques: Math.max(state.pontificate.bloques, state.pontificate.bloquesTotales) } };
  }
  if (state.hundredDays) {
    return { ...state, hundredDays: { ...state.hundredDays, bloques: Math.max(state.hundredDays.bloques, content.desk.bloquesPorSemana) } };
  }
  return state;
}

export function fillPurse(state: GameState, content: GameContent, thousands = 100): GameState {
  const house = houseOf(state, content);
  return { ...state, casa: { ...house, peculio: house.peculio + thousands } };
}

export function loyalCuria(state: GameState): GameState {
  const curia = { ...state.world.curiaAppointments };
  for (const post of CURIA_POSTS) {
    if (curia[post].estatus !== 'VACANTE') curia[post] = { ...curia[post], lealtad: 100, competencia: 100, rodaje: 0 };
  }
  return { ...state, world: { ...state.world, curiaAppointments: curia } };
}

export function friendlyCollege(state: GameState): GameState {
  return {
    ...state,
    world: {
      ...state.world,
      collegeOfCardinals: state.world.collegeOfCardinals.map((c) => ({ ...c, afinidadJugador: Math.max(c.afinidadJugador, 60) })),
    },
  };
}

export function calmWorld(state: GameState): GameState {
  const regions = { ...state.world.regions };
  for (const id of REGION_IDS) regions[id] = { vitalidadVocacional: 90, tensionDoctrinal: 10, libertadReligiosa: 90 };
  return { ...state, world: { ...state.world, regions } };
}

/** Quita de la mesa al cardenal díscolo y reconcilia a la fraternidad si sigue en rebeldía. */
export function clearTroubles(state: GameState): GameState {
  const gov = state.gobierno;
  if (!gov) return state;
  const fraternity = gov.fraternidad && !gov.fraternidad.desenlace ? { ...gov.fraternidad, rebeldia: 0, desenlace: 'RECONCILIADA' as const } : gov.fraternidad;
  return { ...state, gobierno: { ...gov, discolo: null, fraternidad: fraternity } };
}

/** Modo dios: todo a favor a la vez. Con el modo activo se aplica tras cada decisión. */
export function godMode(state: GameState, content: GameContent): GameState {
  if (!state.player || (!state.hundredDays && !state.pontificate)) return state;
  const boosted = clearTroubles(calmWorld(friendlyCollege(loyalCuria(refillTime(healPope(blessMetrics(state)), content)))));
  const house = houseOf(boosted, content);
  return { ...boosted, casa: { ...house, peculio: Math.max(house.peculio, 500) } };
}

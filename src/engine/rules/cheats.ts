import { CURIA_POSTS, METRIC_IDS, PLAYER_CANDIDATE, REGION_IDS, type GameContent, type GameState, type MetricId, type Metrics } from '../types';
import { economyOf } from './economy';
import { govOf } from './governance';
import { houseOf } from './household';
import { infoOf } from './info';
import { phoneOf } from './phone';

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

/** Reservas de la Santa Sede al máximo y sin crédito pendiente. */
export function fillTreasury(state: GameState, content: GameContent): GameState {
  const eco = economyOf(state, content);
  return { ...setMetric(state, 'finanzasObolo', 100), economy: { ...eco, deuda: 0, resto: 0 } };
}

/** Quita todos los «ya lo has hecho en este periodo»: banco, casa, despachos, prefectos y fraternidad. */
export function resetLimits(state: GameState, content: GameContent): GameState {
  const gov = govOf(state);
  const house = houseOf(state, content);
  return {
    ...state,
    economy: { ...economyOf(state, content), carteraCambiada: false, operado: false, reformado: false, financiado: false },
    casa: { ...house, revisionHecha: false, confesionHecha: false, ejerciciosHechos: false },
    info: { ...infoOf(state), abiertos: [] },
    gobierno: { ...gov, reunidos: [], fraternidad: gov.fraternidad ? { ...gov.fraternidad, actuado: false } : null },
    telefono: { ...phoneOf(state, content), llamado: false },
  };
}

/** Hace sonar el teléfono blanco: llama el mandatario con peor trato. */
export function ringPhone(state: GameState, content: GameContent): GameState {
  const phone = phoneOf(state, content);
  const caller = [...content.phone.paises].sort((a, b) => (phone.trato[a.id] ?? a.trato) - (phone.trato[b.id] ?? b.trato))[0];
  return caller ? { ...state, telefono: { ...phone, entrante: caller.id, ultimoEntrante: caller.id } } : state;
}

/** Descifra de una vez los despachos de todas las nunciaturas. */
export function decipherAll(state: GameState): GameState {
  return { ...state, info: { ...infoOf(state), abiertos: [...REGION_IDS] } };
}

/** Quita diez años al Papa, sin bajar de cuarenta y cinco. */
export function rejuvenate(state: GameState): GameState {
  if (!state.player) return state;
  return { ...state, player: { ...state.player, edadInicial: Math.max(45, state.player.edadInicial - 10) } };
}

/** Pone sobre la mesa a un cardenal díscolo: el que peor te quiere. */
export function summonWayward(state: GameState): GameState {
  const worst = [...state.world.collegeOfCardinals].sort((a, b) => a.afinidadJugador - b.afinidadJugador)[0];
  if (!worst) return state;
  return { ...state, gobierno: { ...govOf(state), discolo: { cardinalId: worst.id, motivo: 'POLEMIZA' } } };
}

/** Abre (o reabre) el expediente de la fraternidad rebelde. */
export function wakeFraternity(state: GameState, content: GameContent): GameState {
  const fraternidad = { rebeldia: content.governance.fraternidad.rebeldiaInicial, victimismo: 0, pasos: [], actuado: false, desenlace: null };
  return { ...state, gobierno: { ...govOf(state), fraternidad } };
}

const VOTING = ['SCRUTINY', 'SMOKE'];

/** `true` mientras el cónclave sigue abierto y el jugador aún puede salir elegido. */
export function canRigConclave(state: GameState): boolean {
  return state.player !== null && VOTING.includes(state.conclave.stage);
}

/** Todos los líderes pasan a votar al jugador y quedan atados: la próxima votación es suya. */
export function swayConclave(state: GameState): GameState {
  if (!canRigConclave(state)) return state;
  const leaders = state.world.collegeOfCardinals.map((c) => c.id);
  const intenciones = Object.fromEntries(leaders.map((id) => [id, PLAYER_CANDIDATE]));
  return { ...state, conclave: { ...state.conclave, intenciones, comprometidos: leaders } };
}

/** El jugador sale elegido en el acto, por unanimidad, y pasa a la Sala de las Lágrimas. */
export function electNow(state: GameState, content: GameContent): GameState {
  if (!canRigConclave(state)) return state;
  const turn = state.world.turn;
  const votos = { [PLAYER_CANDIDATE]: content.conclave.totalElectores };
  const escrutinios = [
    ...state.conclave.escrutinios.filter((s) => s.turn !== turn),
    { turn, votos, elegido: PLAYER_CANDIDATE, votoJugador: PLAYER_CANDIDATE },
  ];
  return {
    ...state,
    conclave: { ...state.conclave, stage: 'TEARS', elegido: PLAYER_CANDIDATE, escrutinios },
    chronicle: [
      ...state.chronicle,
      {
        act: state.world.act,
        turn,
        texto: content.chronicle.eleccion.replace('{nombre}', state.player?.nombreSecular ?? '').replace('{turno}', String(turn)),
      },
    ],
  };
}

/** Modo dios: todo a favor a la vez. Con el modo activo se aplica tras cada decisión. */
export function godMode(state: GameState, content: GameContent): GameState {
  if (!state.player || (!state.hundredDays && !state.pontificate)) return state;
  const boosted = clearTroubles(calmWorld(friendlyCollege(loyalCuria(refillTime(healPope(blessMetrics(state)), content)))));
  const house = houseOf(boosted, content);
  return { ...boosted, casa: { ...house, peculio: Math.max(house.peculio, 500) } };
}

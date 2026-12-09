import {
  BLOCS,
  PLAYER_CANDIDATE,
  type Bloc,
  type Cardinal,
  type ConclaveRules,
  type ConclaveState,
  type GameContent,
  type GameState,
} from '../types';
import { votesToElect } from '../narrative/descriptors';
import { createRng, pickWeighted } from './rng';

/** Votaciones del Cónclave: reglas puras, sin interfaz. */

export type Tally = Record<string, number>;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Recuento del último escrutinio; vacío antes del primero. */
export function lastTally(conclave: Pick<ConclaveState, 'escrutinios'>): Tally {
  return conclave.escrutinios[conclave.escrutinios.length - 1]?.votos ?? {};
}

/** Candidatos ordenados de más a menos votos (a igualdad, por id para ser estable). */
export function rankTally(tally: Tally): [string, number][] {
  return Object.entries(tally)
    .filter(([, votes]) => votes > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function votesNeeded(content: GameContent): number {
  return votesToElect(content.conclave.totalElectores, content.conclave.mayoriaRequerida);
}

/** El líder con más electores de cada bloque: su candidato natural. */
export function frontRunners(cardinals: readonly Cardinal[]): Record<Bloc, string | null> {
  const result = Object.fromEntries(BLOCS.map((b) => [b, null])) as Record<Bloc, string | null>;
  for (const bloc of BLOCS) {
    const members = cardinals
      .filter((c) => c.bloque === bloc)
      .sort((a, b) => b.votosArrastrados - a.votosArrastrados || a.id.localeCompare(b.id));
    result[bloc] = members[0]?.id ?? null;
  }
  return result;
}

/** Nombre visible de un candidato. */
export function candidateName(id: string, state: GameState): string {
  if (id === PLAYER_CANDIDATE) return state.player?.nombreSecular ?? '';
  return state.world.collegeOfCardinals.find((c) => c.id === id)?.nombre ?? id;
}

/** Candidatos que suenan: los que tienen apoyo declarado o votos, de más a menos. */
export function papabili(state: GameState): string[] {
  const tally = lastTally(state.conclave);
  const ids = new Set<string>([...Object.values(state.conclave.intenciones), ...Object.keys(tally)]);
  return [...ids].sort((a, b) => (tally[b] ?? 0) - (tally[a] ?? 0) || a.localeCompare(b));
}

/** Se cierran las puertas de la Sixtina: cada líder entra con un candidato en mente. */
export function openConclave(state: GameState, content: GameContent): GameState {
  const { player } = state;
  if (state.conclave.stage !== 'EVE' || !player) throw new Error('Aún no es hora del encierro.');

  const cardinals = state.world.collegeOfCardinals;
  const natural = frontRunners(cardinals);
  const trusted = player.ambicionPercibida <= content.conclave.umbralAmbicion;
  const intenciones: Record<string, string> = {};
  for (const cardinal of cardinals) {
    const forPlayer = trusted && cardinal.afinidadJugador >= content.rules.umbralAdhesionInicial;
    intenciones[cardinal.id] = forPlayer ? PLAYER_CANDIDATE : (natural[cardinal.bloque] ?? cardinal.id);
  }

  return {
    ...state,
    world: { ...state.world, turn: 1 },
    conclave: {
      ...state.conclave,
      stage: 'SCRUTINY',
      intenciones,
      comprometidos: [],
      conocidos: [],
      escrutinios: [],
      noche: { acciones: 0, eventos: [] },
      cambios: 0,
      elegido: null,
    },
    chronicle: [
      ...state.chronicle,
      { act: state.world.act, turn: 1, texto: content.chronicle.encierro },
    ],
  };
}

/** Los dos más votados del escrutinio anterior, si ya rige el balotaje. */
function runoffPair(state: GameState, rules: ConclaveRules, turn: number): string[] | null {
  if (turn < rules.balotajeDesde) return null;
  const top = rankTally(lastTally(state.conclave)).slice(0, turn >= rules.cierreDesde ? 1 : 2);
  return top.length > 0 ? top.map(([id]) => id) : null;
}

/**
 * Escrutinio: cada líder vota a su candidato y arrastra a la mayoría de los
 * suyos; unos pocos se dispersan y los independientes siguen la corriente.
 * El jugador deposita su propia papeleta.
 */
export function castBallots(state: GameState, playerVote: string, content: GameContent): GameState {
  const { player, conclave } = state;
  if (conclave.stage !== 'SCRUTINY' || !player) throw new Error('No hay escrutinio en curso.');
  const cardinals = state.world.collegeOfCardinals;
  if (playerVote !== PLAYER_CANDIDATE && !cardinals.some((c) => c.id === playerVote)) {
    throw new Error('Ese nombre no corresponde a ningún cardenal.');
  }

  const { rules } = content;
  const turn = state.world.turn;
  const rng = createRng(state.rngSeed, turn);
  const previous = lastTally(conclave);
  const runoff = runoffPair(state, rules, turn);
  const closing = turn >= rules.cierreDesde;
  const tally: Tally = {};
  const add = (id: string, votes: number) => {
    if (votes > 0) tally[id] = (tally[id] ?? 0) + votes;
  };
  const allowed = (id: string): string => (runoff && !runoff.includes(id) ? (runoff[0] ?? id) : id);

  // Hacia dónde se van los votos sueltos: quien ya tiene apoyo atrae más.
  const pool = new Map<string, number>();
  for (const target of Object.values(conclave.intenciones)) pool.set(target, 4);
  for (const [id, votes] of Object.entries(previous)) pool.set(id, (pool.get(id) ?? 1) + votes);
  if (runoff) for (const id of [...pool.keys()]) if (!runoff.includes(id)) pool.delete(id);

  let committedVotes = 1; // la papeleta del jugador
  for (const cardinal of cardinals) {
    const target = allowed(conclave.intenciones[cardinal.id] ?? cardinal.id);
    const bound = closing || conclave.comprometidos.includes(cardinal.id);
    let loyal = 0;
    for (let i = 0; i < cardinal.votosArrastrados; i += 1) {
      if (bound || rng() < rules.lealtadSeguidores) loyal += 1;
      else add(pickWeighted(pool, rng) ?? target, 1);
    }
    add(target, 1 + loyal);
    committedVotes += 1 + cardinal.votosArrastrados;
  }

  const independents = Math.max(0, content.conclave.totalElectores - committedVotes);
  for (let i = 0; i < independents; i += 1) {
    add(pickWeighted(pool, rng) ?? PLAYER_CANDIDATE, 1);
  }
  add(playerVote, 1);

  const needed = votesNeeded(content);
  const winner = rankTally(tally).find(([, votes]) => votes >= needed)?.[0] ?? null;
  const stage = winner === null ? 'SMOKE' : winner === PLAYER_CANDIDATE ? 'TEARS' : 'ELECTED_OTHER';
  const selfVote = playerVote === PLAYER_CANDIDATE;
  const record = { act: state.world.act, turn };

  return {
    ...state,
    player: selfVote
      ? { ...player, pazInterior: clamp(player.pazInterior + rules.noche.votoPropioPaz, 0, 100) }
      : player,
    conclave: {
      ...conclave,
      stage,
      elegido: winner,
      escrutinios: [...conclave.escrutinios, { turn, votos: tally, elegido: winner, votoJugador: playerVote }],
    },
    chronicle: [
      ...state.chronicle,
      winner === null
        ? { ...record, texto: content.chronicle.fumataNegra.replace('{turno}', String(turn)) }
        : {
            ...record,
            texto: content.chronicle.eleccion
              .replace('{nombre}', candidateName(winner, state))
              .replace('{turno}', String(turn)),
          },
    ],
  };
}

/** Tras la fumata negra, los cardenales vuelven a Santa Marta. */
export function retireToSantaMarta(state: GameState, content: GameContent): GameState {
  if (state.conclave.stage !== 'SMOKE') throw new Error('No es hora de retirarse.');
  return {
    ...state,
    conclave: {
      ...state.conclave,
      stage: 'NIGHT',
      noche: { acciones: content.rules.accionesPorNoche, eventos: [] },
    },
  };
}

/** Atractivo de un candidato para un líder, a la vista del último recuento. */
function appeal(
  leader: Cardinal,
  candidate: string,
  state: GameState,
  content: GameContent,
  tally: Tally,
  nextTurn: number,
): number {
  const { rules } = content;
  const momentum = rules.pesoMomentoBase + rules.pesoMomentoPorTurno * nextTurn;
  let value = (tally[candidate] ?? 0) * momentum;
  if (state.conclave.intenciones[leader.id] === candidate) value += rules.inercia;

  if (candidate === PLAYER_CANDIDATE) {
    value *= rules.receloAlFavorito;
    value += leader.afinidadJugador * rules.pesoAfinidad;
    if ((state.player?.ambicionPercibida ?? 0) > content.conclave.umbralAmbicion) {
      value -= rules.castigoAmbicion;
    }
    return value;
  }
  const other = state.world.collegeOfCardinals.find((c) => c.id === candidate);
  if (!other) return -Infinity;
  value += rules.compat[leader.bloque][other.bloque];
  if (other.id === leader.id) {
    value += rules.orgullo[leader.personalidad.temperamento] ?? rules.orgulloBase;
  }
  return value;
}

/**
 * Madrugada: cada líder repasa el recuento y decide a quién votará mañana.
 * Con los días pesa más quién va delante y menos la afinidad de bloque.
 */
export function dawn(state: GameState, content: GameContent): GameState {
  const { conclave } = state;
  if (conclave.stage !== 'NIGHT') throw new Error('Aún no amanece.');
  const { rules } = content;
  const nextTurn = state.world.turn + 1;
  const tally = lastTally(conclave);
  const ranked = rankTally(tally);

  let viable: string[];
  if (nextTurn >= rules.cierreDesde) viable = ranked.slice(0, 1).map(([id]) => id);
  else if (nextTurn >= rules.balotajeDesde) viable = ranked.slice(0, 2).map(([id]) => id);
  else viable = ranked.filter(([, votes]) => votes >= rules.votosViables).map(([id]) => id);

  const intenciones = { ...conclave.intenciones };
  let cambios = 0;
  for (const leader of state.world.collegeOfCardinals) {
    if (conclave.comprometidos.includes(leader.id)) continue;
    const current = conclave.intenciones[leader.id] ?? leader.id;
    const restricted = nextTurn >= rules.balotajeDesde;
    const options = new Set(viable);
    if (!restricted) options.add(current);
    if (options.size === 0) continue;

    let best = current;
    let bestValue = options.has(current)
      ? appeal(leader, current, state, content, tally, nextTurn)
      : -Infinity;
    for (const option of [...options].sort()) {
      const value = appeal(leader, option, state, content, tally, nextTurn);
      if (value > bestValue) {
        best = option;
        bestValue = value;
      }
    }
    if (best !== current) cambios += 1;
    intenciones[leader.id] = best;
  }

  return {
    ...state,
    world: { ...state.world, turn: nextTurn },
    conclave: {
      ...conclave,
      stage: 'SCRUTINY',
      intenciones,
      cambios,
      noche: { acciones: 0, eventos: [] },
    },
  };
}

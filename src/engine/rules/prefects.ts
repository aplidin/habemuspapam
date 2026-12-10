import type { GameContent } from '../types/content';
import { REGION_IDS, type CallResult, type CuriaPost, type GameState, type PrefectMotive } from '../types';
import { economyOf } from './economy';
import { conveneMeeting, diagnosisBand, govOf } from './governance';
import { phoneOf } from './phone';

/** Cuándo y por qué escribe un prefecto al Papa: solo si tiene algo que decir. */

const BAD_CALLS: CallResult[] = ['FIRME_REPRESALIA', 'SIN_ACUERDO', 'IGNORADA', 'INCUMPLE'];
const RANK = { bajo: 0, medio: 1, alto: 2 } as const;

/** Identifica un suceso concreto, para reconocerlo si sigue ahí tras el despacho. */
export const motiveKey = (motive: PrefectMotive): string => `${motive.id}:${motive.sujeto ?? ''}`;

/** El suceso abierto en la materia de ese prefecto, lo haya contado ya o no. */
export function openEvent(state: GameState, post: CuriaPost, content: GameContent): PrefectMotive | null {
  return eventFor(state, post, content);
}

/** Lo que ha pasado en la materia de ese prefecto, si ha pasado algo. */
function eventFor(state: GameState, post: CuriaPost, content: GameContent): PrefectMotive | null {
  const rules = content.governance.reuniones.correo;
  const turn = state.world.turn;
  switch (post) {
    case 'ECONOMIA': {
      const eco = economyOf(state, content);
      if (eco.ultimo?.escandalo) return { id: 'ESCANDALO' };
      const recent = eco.historial.slice(-rules.deficits);
      return recent.length >= rules.deficits && recent.every((p) => p.saldo < 0) ? { id: 'DEFICIT', periodos: recent.length } : null;
    }
    case 'SECRETARIO_DE_ESTADO': {
      const call = [...phoneOf(state, content).registro].reverse().find((c) => c.turno >= turn - 1 && BAD_CALLS.includes(c.resultado));
      return call ? { id: 'LLAMADA', sujeto: call.pais } : null;
    }
    case 'DOCTRINA_DE_LA_FE': {
      const fraternity = govOf(state).fraternidad;
      return fraternity && !fraternity.desenlace && fraternity.rebeldia >= rules.rebeldia ? { id: 'FRATERNIDAD' } : null;
    }
    case 'OBISPOS': {
      const wayward = govOf(state).discolo;
      return wayward ? { id: 'DISCOLO', sujeto: wayward.cardinalId } : null;
    }
    case 'EVANGELIZACION': {
      const worst = [...REGION_IDS].sort((a, b) => state.world.regions[a].vitalidadVocacional - state.world.regions[b].vitalidadVocacional)[0];
      return worst && state.world.regions[worst].vitalidadVocacional < rules.vocaciones ? { id: 'REGION', sujeto: worst } : null;
    }
  }
}

/**
 * Motivo por el que ese prefecto pide audiencia ahora, o `null` si calla.
 * Tras despachar guarda silencio unos periodos; luego escribe si ha pasado
 * algo en su materia, si esta ha cambiado de signo o si lleva demasiado sin ser recibido.
 */
export function prefectMotive(state: GameState, post: CuriaPost, content: GameContent): PrefectMotive | null {
  const rules = content.governance.reuniones.correo;
  const quarter = state.world.act === 'ACT_3_PONTIFICATE';
  const seen = govOf(state).vistos[post];
  const since = state.world.turn - (seen?.turno ?? 0);
  if (seen && since < (quarter ? rules.descanso.trimestre : rules.descanso.semana)) return null;

  // De un suceso del que ya despachó no vuelve a escribir: sería repetirse.
  const event = eventFor(state, post, content);
  if (event && motiveKey(event) !== seen?.asunto) return event;

  if (seen) {
    const now = RANK[diagnosisBand(state, post, content)];
    if (now !== RANK[seen.tramo]) return { id: now < RANK[seen.tramo] ? 'EMPEORA' : 'MEJORA' };
  }
  return since >= (quarter ? rules.silencio.trimestre : rules.silencio.semana) ? { id: 'SILENCIO', periodos: since } : null;
}

/** Recibe a un prefecto y deja anotado de qué suceso ha venido a hablar. */
export function receivePrefect(state: GameState, post: CuriaPost, content: GameContent): GameState {
  const event = eventFor(state, post, content);
  return conveneMeeting(state, post, content, event ? motiveKey(event) : null);
}

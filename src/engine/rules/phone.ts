import type { GameContent, PhoneCountryDef } from '../types/content';
import type { CallResult, GameState, PhoneStance, PhoneState } from '../types';
import { assertGoverning, blocksLeft, spendBlocks } from './deskCore';
import { applyEffects } from './effects';
import { isInformed } from './info';
import { createRng } from './rng';

/** El teléfono blanco: la línea directa del Papa con los jefes de Estado. */

const clamp = (value: number): number => Math.min(100, Math.max(0, Math.round(value)));

export function phoneOf(state: GameState, content: GameContent): PhoneState {
  return (
    state.telefono ?? {
      trato: Object.fromEntries(content.phone.paises.map((p) => [p.id, p.trato])),
      llamado: false,
      entrante: null,
      ultimoEntrante: null,
      compromisos: [],
      registro: [],
    }
  );
}

function countryOf(id: string, content: GameContent): PhoneCountryDef {
  const country = content.phone.paises.find((p) => p.id === id);
  if (!country) throw new Error('Ese país no está en la agenda del teléfono.');
  return country;
}

const freedom = (state: GameState, country: PhoneCountryDef): number => state.world.regions[country.region].libertadReligiosa;
const rapport = (phone: PhoneState, country: PhoneCountryDef): number => phone.trato[country.id] ?? country.trato;
const isQuarter = (state: GameState): boolean => state.world.act === 'ACT_3_PONTIFICATE';

/** Países donde la Iglesia tiene un frente abierto, del más grave al más leve. */
export function troubledCountries(state: GameState, content: GameContent): PhoneCountryDef[] {
  const rules = content.phone;
  const phone = phoneOf(state, content);
  return content.phone.paises
    .filter((p) => freedom(state, p) < rules.umbralDificultad || rapport(phone, p) < rules.umbralTrato)
    .sort((a, b) => freedom(state, a) + rapport(phone, a) / 4 - (freedom(state, b) + rapport(phone, b) / 4));
}

export type CallBlock = 'YA_LLAMASTE' | 'SIN_TIEMPO';

/** Por qué el Papa no puede descolgar para llamar ahora, si es el caso. */
export function callBlock(state: GameState, content: GameContent): CallBlock | null {
  if (phoneOf(state, content).llamado) return 'YA_LLAMASTE';
  return blocksLeft(state) < 1 ? 'SIN_TIEMPO' : null;
}

/** Probabilidad de cerrar un acuerdo con ese mandatario, entre 0 y 1. */
export function dealOdds(state: GameState, pais: string, content: GameContent): number {
  const { negociar } = content.phone;
  const country = countryOf(pais, content);
  const secretary = state.world.curiaAppointments.SECRETARIO_DE_ESTADO;
  const skill = secretary.estatus === 'VACANTE' ? 0 : secretary.competencia;
  const odds =
    negociar.base +
    negociar.porTrato * rapport(phoneOf(state, content), country) +
    negociar.porSecretario * skill +
    (isInformed(state, country.region) ? negociar.informado : 0);
  return Math.min(0.95, Math.max(0.05, odds));
}

function record(phone: PhoneState, turno: number, pais: string, resultado: CallResult, keep: number): PhoneState {
  return { ...phone, registro: [...phone.registro, { turno, pais, resultado }].slice(-keep) };
}

function converse(state: GameState, pais: string, stance: PhoneStance, incoming: boolean, content: GameContent): GameState {
  const rules = content.phone;
  const country = countryOf(pais, content);
  const turn = state.world.turn;
  let phone = phoneOf(state, content);
  let trato = rapport(phone, country) + (incoming ? rules.bonoDescolgar : 0);
  let next = state;
  let resultado: CallResult;
  const region = (delta: number) => ({ regiones: { [country.region]: { libertadReligiosa: delta } } });

  if (stance === 'FIRMEZA') {
    trato += rules.firmeza.trato;
    const reprisal = trato < rules.firmeza.umbralRepresalia;
    resultado = reprisal ? 'FIRME_REPRESALIA' : 'FIRME';
    next = applyEffects(next, [rules.firmeza.efecto, region(reprisal ? rules.firmeza.represalia : rules.firmeza.respeto)]);
  } else if (stance === 'GESTO') {
    trato += rules.gesto.trato;
    resultado = 'GESTO';
    next = applyEffects(next, [rules.gesto.efecto, region(rules.gesto.libertad)]);
  } else {
    const rng = createRng(state.rngSeed, 15000 + turn * 31 + content.phone.paises.indexOf(country));
    if (rng() < dealOdds(state, pais, content)) {
      trato += rules.negociar.exito.trato;
      resultado = 'ACUERDO';
      next = applyEffects(next, [rules.negociar.exito.efecto, region(rules.negociar.exito.libertad)]);
      const plazo = isQuarter(state) ? rules.negociar.plazo.trimestre : rules.negociar.plazo.semana;
      phone = { ...phone, compromisos: [...phone.compromisos.filter((c) => c.pais !== pais), { pais, vence: turn + plazo }] };
    } else {
      trato += rules.negociar.fracaso.trato;
      resultado = 'SIN_ACUERDO';
      next = applyEffects(next, [rules.negociar.fracaso.efecto]);
    }
  }

  phone = record({ ...phone, trato: { ...phone.trato, [pais]: clamp(trato) } }, turn, pais, resultado, rules.registro);
  return { ...next, telefono: phone };
}

/** El Papa llama a un mandatario: cuesta un bloque y solo cabe una llamada por periodo. */
export function placeCall(state: GameState, pais: string, stance: PhoneStance, content: GameContent): GameState {
  assertGoverning(state);
  if (callBlock(state, content)) throw new Error('Ahora no puedes hacer esa llamada.');
  const talked = converse(spendBlocks(state), pais, stance, false, content);
  return { ...talked, telefono: { ...phoneOf(talked, content), llamado: true } };
}

/** El Papa descuelga la llamada que está sonando. No gasta tiempo: llaman ellos. */
export function answerCall(state: GameState, stance: PhoneStance, content: GameContent): GameState {
  assertGoverning(state);
  const { entrante } = phoneOf(state, content);
  if (!entrante) throw new Error('El teléfono no está sonando.');
  const talked = converse(state, entrante, stance, true, content);
  return { ...talked, telefono: { ...phoneOf(talked, content), entrante: null } };
}

/**
 * Cierre del periodo: la llamada sin atender se cobra, vencen los compromisos
 * y, si algún frente es grave, el teléfono vuelve a sonar.
 */
export function settlePhone(before: GameState, after: GameState, content: GameContent): GameState {
  if (!after.player || (!after.hundredDays && !after.pontificate)) return after;
  const rules = content.phone;
  const turn = after.world.turn;
  const rng = createRng(after.rngSeed, 15500 + turn);
  let phone = phoneOf(before, content);
  let next = after;
  const move = (pais: string, trato: number, libertad: number) => {
    const country = countryOf(pais, content);
    phone = { ...phone, trato: { ...phone.trato, [pais]: clamp(rapport(phone, country) + trato) } };
    next = applyEffects(next, [{ regiones: { [country.region]: { libertadReligiosa: libertad } } }]);
  };

  if (phone.entrante) {
    move(phone.entrante, rules.ignorada.trato, rules.ignorada.libertad);
    next = applyEffects(next, [rules.ignorada.efecto]);
    phone = record({ ...phone, entrante: null }, turn, phone.entrante, 'IGNORADA', rules.registro);
  }

  for (const due of phone.compromisos.filter((c) => c.vence <= turn)) {
    const country = countryOf(due.pais, content);
    const keeps = rng() < rules.negociar.cumple.base + rules.negociar.cumple.porTrato * rapport(phone, country);
    const outcome = keeps ? rules.negociar.cumple : rules.negociar.incumple;
    move(due.pais, outcome.trato, outcome.libertad);
    if (!keeps) next = applyEffects(next, [rules.negociar.incumple.efecto]);
    phone = record(phone, turn, due.pais, keeps ? 'CUMPLE' : 'INCUMPLE', rules.registro);
  }
  phone = { ...phone, compromisos: phone.compromisos.filter((c) => c.vence > turn), llamado: false };

  // Solo suena por algo grave, y nunca dos veces seguidas el mismo país.
  const grave = rules.paises
    .filter((p) => p.id !== phone.ultimoEntrante && next.world.regions[p.region].libertadReligiosa < rules.umbralGrave)
    .sort((a, b) => next.world.regions[a.region].libertadReligiosa - next.world.regions[b.region].libertadReligiosa || rapport(phone, a) - rapport(phone, b));
  const chance = isQuarter(after) ? rules.probEntrante.trimestre : rules.probEntrante.semana;
  const caller = grave[0];
  if (caller && rng() < chance) phone = { ...phone, entrante: caller.id, ultimoEntrante: caller.id };

  return { ...next, telefono: phone };
}

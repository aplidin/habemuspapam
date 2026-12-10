import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { closeWeek, openDesk } from '../src/engine/rules/desk';
import { economyOf, ledgerFor } from '../src/engine/rules/economy';
import { placeCall } from '../src/engine/rules/phone';
import { prefectMotive, receivePrefect } from '../src/engine/rules/prefects';
import { answerMeeting, conveneMeeting, correctCardinal, diagnosisBand, govOf } from '../src/engine/rules/governance';
import { inboxOf, pendingMail } from '../src/engine/rules/inbox';
import { openDispatch } from '../src/engine/rules/info';
import { CURIA_POSTS, type GameState, type GovernanceState } from '../src/engine/types';
import { popeState } from './helpers';

const desk = (): GameState => openDesk(popeState(11, false), content);
const withGov = (state: GameState, changes: Partial<GovernanceState>): GameState => ({
  ...state,
  gobierno: { ...govOf(state), ...changes },
});

describe('correo del Papa', () => {
  it('reúne prefectos y despachos, y no altera el estado', () => {
    const state = desk();
    const copy = JSON.stringify(state);
    const mail = inboxOf(state, content);
    expect(JSON.stringify(state)).toBe(copy);
    expect(mail.filter((m) => m.tipo === 'DESPACHO')).toHaveLength(Object.keys(state.world.regions).length);
    expect(mail.some((m) => m.tipo === 'PREFECTO')).toBe(true);
    expect(new Set(mail.map((m) => m.id)).size).toBe(mail.length);
  });

  it('pone lo urgente primero y lo leído al final', () => {
    const base = desk();
    
    const state = withGov(base, { discolo: { cardinalId: 'keller-brandt', motivo: 'FILTRA' } });
    const mail = inboxOf(state, content);
    expect(mail[0]?.tipo).toBe('DISCOLO');
    const ranks = mail.map((m) => (m.urgente ? 0 : m.pendiente ? 1 : 2));
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
  });

  it('corregir al díscolo lo saca de la bandeja', () => {
    const base = desk();
    const state = withGov(base, { discolo: { cardinalId: 'keller-brandt', motivo: 'POLEMIZA' } });
    const after = correctCardinal(state, 'TOLERAR', content);
    expect(inboxOf(after, content).some((m) => m.tipo === 'DISCOLO')).toBe(false);
    // Se va su mensaje y, con él, el del prefecto de Obispos que escribía por ese motivo.
    expect(pendingMail(after, content)).toBeLessThan(pendingMail(state, content));
  });

  it('el prefecto recibido pasa a urgente y desaparece al responderle', () => {
    const state = desk();
    const first = inboxOf(state, content).find((m) => m.tipo === 'PREFECTO');
    if (first?.tipo !== 'PREFECTO') throw new Error('sin prefectos');
    const inRoom = conveneMeeting(state, first.puesto, content);
    const waiting = inboxOf(inRoom, content).filter((m) => m.tipo === 'PREFECTO');
    expect(waiting).toHaveLength(1);
    expect(waiting[0]).toMatchObject({ puesto: first.puesto, enSala: true, urgente: true });
    const answered = answerMeeting(inRoom, 'ACEPTAR', content);
    expect(inboxOf(answered, content).some((m) => m.id === first.id)).toBe(false);
  });

  it('un despacho descifrado deja de estar pendiente', () => {
    const state = desk();
    const item = inboxOf(state, content).find((m) => m.tipo === 'DESPACHO' && m.pendiente);
    if (item?.tipo !== 'DESPACHO') throw new Error('sin despachos');
    const after = openDispatch(state, item.region, content);
    expect(inboxOf(after, content).find((m) => m.id === item.id)).toMatchObject({ cifrado: false, pendiente: false });
  });
});

describe('los prefectos solo escriben con motivo', () => {
  const prefectMail = (state: GameState) => inboxOf(state, content).filter((m) => m.tipo === 'PREFECTO');
  const seenAll = (state: GameState, turno: number): GameState =>
    withGov(state, { vistos: Object.fromEntries(CURIA_POSTS.map((p) => [p, { turno, tramo: diagnosisBand(state, p, content) }])) });
  const quiet = (state: GameState): GameState => ({
    ...state,
    world: { ...state.world, regions: Object.fromEntries(Object.entries(state.world.regions).map(([id, r]) => [id, { ...r, vitalidadVocacional: 70 }])) as GameState['world']['regions'] },
  });

  it('sin nada que contar, el correo no trae prefectos', () => {
    const state = seenAll(quiet(desk()), 0);
    expect(prefectMail({ ...state, world: { ...state.world, turn: 3 } })).toHaveLength(0);
  });

  it('tras despachar, el prefecto calla aunque tenga motivo', () => {
    const base = quiet(desk());
    const scandal: GameState = { ...base, economy: { ...economyOf(base, content), ultimo: { ...ledgerFor(base, content), escandalo: true } } };
    expect(prefectMotive(scandal, 'ECONOMIA', content)?.id).toBe('ESCANDALO');
    expect(prefectMotive(seenAll(scandal, scandal.world.turn), 'ECONOMIA', content)).toBeNull();
  });

  it('cada materia tiene su suceso', () => {
    const base = quiet(desk());
    const wayward = withGov(base, { discolo: { cardinalId: 'keller-brandt', motivo: 'FILTRA' } });
    expect(prefectMotive(wayward, 'OBISPOS', content)).toMatchObject({ id: 'DISCOLO', sujeto: 'keller-brandt' });
    const dry: GameState = { ...base, world: { ...base.world, regions: { ...base.world.regions, OCEANIA: { ...base.world.regions.OCEANIA, vitalidadVocacional: 10 } } } };
    expect(prefectMotive(dry, 'EVANGELIZACION', content)).toMatchObject({ id: 'REGION', sujeto: 'OCEANIA' });
    const call = placeCall(base, 'nicaragua', 'FIRMEZA', content);
    expect(prefectMotive(call, 'SECRETARIO_DE_ESTADO', content)).toMatchObject({ id: 'LLAMADA', sujeto: 'nicaragua' });
  });

  it('escribe si su materia cambia de signo o si lleva demasiado sin ser recibido', () => {
    const base = seenAll(quiet(desk()), 0);
    const later = { ...base, world: { ...base.world, turn: 3, metrics: { ...base.world.metrics, claridadDoctrinal: 10 } } };
    expect(prefectMotive(later, 'DOCTRINA_DE_LA_FE', content)?.id).toBe('EMPEORA');
    const long = { ...base, world: { ...base.world, turn: 6 } };
    expect(prefectMotive(long, 'OBISPOS', content)).toMatchObject({ id: 'SILENCIO', periodos: 6 });
  });

  it('recibirlo apunta la fecha y el cierre toma el pulso a los demás', () => {
    const met = conveneMeeting(desk(), 'ECONOMIA', content);
    expect(govOf(met).vistos.ECONOMIA?.turno).toBe(met.world.turn);
    const next = closeWeek(desk(), content);
    expect(Object.keys(govOf(next).vistos)).toHaveLength(CURIA_POSTS.length);
  });
});

describe('los prefectos no se repiten', () => {
  it('tras despachar por un suceso, no vuelve a escribir por el mismo', () => {
    const base = desk();
    const dry: GameState = { ...base, world: { ...base.world, regions: { ...base.world.regions, OCEANIA: { ...base.world.regions.OCEANIA, vitalidadVocacional: 5 } } } };
    expect(prefectMotive(dry, 'EVANGELIZACION', content)?.id).toBe('REGION');
    const met = answerMeeting(receivePrefect(dry, 'EVANGELIZACION', content), 'ACEPTAR', content);
    const later = { ...met, world: { ...met.world, turn: met.world.turn + 3, regions: dry.world.regions } };
    expect(prefectMotive(later, 'EVANGELIZACION', content)?.id).not.toBe('REGION');
  });

  it('solo protesta por el silencio el que más lleva esperando', () => {
    const base = desk();
    const calm: GameState = {
      ...base,
      world: { ...base.world, turn: 9, regions: Object.fromEntries(Object.entries(base.world.regions).map(([id, r]) => [id, { ...r, vitalidadVocacional: 70 }])) as GameState['world']['regions'] },
    };
    const vistos = Object.fromEntries(CURIA_POSTS.map((p, i) => [p, { turno: i, tramo: diagnosisBand(calm, p, content) }]));
    const silent = inboxOf(withGov(calm, { vistos }), content).filter((m) => m.tipo === 'PREFECTO');
    expect(silent).toHaveLength(1);
    expect(silent[0]).toMatchObject({ puesto: CURIA_POSTS[0], motivo: { id: 'SILENCIO' } });
  });
});

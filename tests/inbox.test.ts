import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { openDesk } from '../src/engine/rules/desk';
import { answerMeeting, conveneMeeting, correctCardinal, govOf } from '../src/engine/rules/governance';
import { inboxOf, pendingMail } from '../src/engine/rules/inbox';
import { openDispatch } from '../src/engine/rules/info';
import type { GameState, GovernanceState } from '../src/engine/types';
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
    expect(pendingMail(after, content)).toBe(pendingMail(state, content) - 1);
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

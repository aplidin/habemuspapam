import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { blessMetrics, clearTroubles, fillPurse, godMode, refillTime, setMetric } from '../src/engine/rules/cheats';
import { closeWeek, openDesk } from '../src/engine/rules/desk';
import { govOf } from '../src/engine/rules/governance';
import { houseOf } from '../src/engine/rules/household';
import { createSave, validateSaveGame } from '../src/engine/save';
import { conclaveState, popeState } from './helpers';

const desk = () => openDesk(popeState(11, false), content);

describe('menú de desarrollo', () => {
  it('lleva todos los indicadores a su mejor valor', () => {
    const { metrics } = blessMetrics(desk()).world;
    expect(metrics.riesgoFiltracionVatileaks).toBe(0);
    expect(metrics.comunionEclesial).toBe(100);
    expect(metrics.claridadDoctrinal).toBe(100);
  });

  it('ajusta un indicador sin salirse de rango', () => {
    expect(setMetric(desk(), 'finanzasObolo', 250).world.metrics.finanzasObolo).toBe(100);
    expect(setMetric(desk(), 'finanzasObolo', -5).world.metrics.finanzasObolo).toBe(0);
  });

  it('devuelve el tiempo y llena la bolsa', () => {
    const spent = { ...desk(), hundredDays: { ...desk().hundredDays!, bloques: 0 } };
    expect(refillTime(spent, content).hundredDays!.bloques).toBe(content.desk.bloquesPorSemana);
    expect(houseOf(fillPurse(desk(), content), content).peculio).toBe(houseOf(desk(), content).peculio + 100);
  });

  it('el modo dios deja una partida válida y aguanta cierres de semana', () => {
    let state = godMode(desk(), content);
    for (let i = 0; i < 5; i += 1) state = godMode(closeWeek(state, content), content);
    expect(state.player!.saludFisica).toBe(100);
    expect(state.world.metrics.credibilidadMoral).toBe(100);
    expect(govOf(state).discolo).toBeNull();
    expect(validateSaveGame(createSave(1, state)).ok).toBe(true);
  });

  it('no toca nada antes de que haya Papa', () => {
    const conclave = conclaveState();
    expect(godMode(conclave, content)).toBe(conclave);
    expect(clearTroubles(conclave)).toBe(conclave);
  });
});

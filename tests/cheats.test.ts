import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import {
  blessMetrics,
  canRigConclave,
  clearTroubles,
  decipherAll,
  electNow,
  swayConclave,
  fillPurse,
  fillTreasury,
  godMode,
  refillTime,
  rejuvenate,
  resetLimits,
  setMetric,
  summonWayward,
  wakeFraternity,
} from '../src/engine/rules/cheats';
import { borrow, economyOf, reformBlock, toggleReform } from '../src/engine/rules/economy';
import { infoOf } from '../src/engine/rules/info';
import { castBallots } from '../src/engine/rules/conclave';
import { PLAYER_CANDIDATE, type GameState } from '../src/engine/types';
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

describe('trucos añadidos', () => {
  const start = (): GameState => openDesk(popeState(11, false), content);

  it('el tesoro llena las reservas y borra la deuda', () => {
    const rich = fillTreasury(borrow(start(), content), content);
    expect(rich.world.metrics.finanzasObolo).toBe(100);
    expect(economyOf(rich, content).deuda).toBe(0);
  });

  it('quitar los límites deja repetir lo que era una vez por periodo', () => {
    const once = toggleReform(start(), 'AUDITORIA', content);
    expect(reformBlock(once, content)).toBe('YA_REFORMADO');
    expect(reformBlock(refillTime(resetLimits(once, content), content), content)).toBeNull();
  });

  it('descifra todos los despachos y rejuvenece al Papa con suelo', () => {
    const state = start();
    expect(infoOf(decipherAll(state)).abiertos).toHaveLength(Object.keys(state.world.regions).length);
    const young = rejuvenate(rejuvenate(rejuvenate(rejuvenate(state))));
    expect(young.player?.edadInicial).toBe(45);
  });

  it('provoca un díscolo y abre la fraternidad, y la partida sigue siendo válida', () => {
    const state = wakeFraternity(summonWayward(start()), content);
    expect(govOf(state).discolo).not.toBeNull();
    expect(govOf(state).fraternidad?.desenlace).toBeNull();
    expect(validateSaveGame(createSave(1, state)).ok).toBe(true);
  });
});

describe('trucos del cónclave', () => {
  const voting = (): GameState => {
    const state = conclaveState(11);
    expect(state.conclave.stage).toBe('SCRUTINY');
    return state;
  };

  it('el soplo hace que la siguiente votación elija al jugador', () => {
    for (const seed of [3, 11, 27, 40]) {
      const state = swayConclave(conclaveState(seed));
      const voted = castBallots(state, PLAYER_CANDIDATE, content);
      expect(voted.conclave.stage).toBe('TEARS');
      expect(voted.conclave.elegido).toBe(PLAYER_CANDIDATE);
    }
  });

  it('acepto elige en el acto, también tras una fumata negra', () => {
    const direct = electNow(voting(), content);
    expect(direct.conclave.stage).toBe('TEARS');
    const smoke = castBallots(voting(), voting().world.collegeOfCardinals[0]!.id, content);
    if (smoke.conclave.stage === 'SMOKE') {
      const after = electNow(smoke, content);
      expect(after.conclave.stage).toBe('TEARS');
      expect(after.conclave.escrutinios.filter((s) => s.turn === after.world.turn)).toHaveLength(1);
    }
    expect(validateSaveGame(createSave(1, direct)).ok).toBe(true);
  });

  it('fuera del cónclave no hacen nada', () => {
    const pope = openDesk(popeState(11, false), content);
    expect(canRigConclave(pope)).toBe(false);
    expect(electNow(pope, content)).toBe(pope);
    expect(swayConclave(pope)).toBe(pope);
  });
});

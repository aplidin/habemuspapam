import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { closeWeek, openDesk } from '../src/engine/rules/desk';
import { ledgerFor } from '../src/engine/rules/economy';
import {
  advisorForecast,
  canDonate,
  confess,
  donate,
  houseOf,
  incidentRisk,
  medicalCheckup,
  setGuard,
  setPopemobile,
  settleHousehold,
  spiritualRetreat,
  toggleAdvisor,
} from '../src/engine/rules/household';
import { createSave, validateSaveGame } from '../src/engine/save';
import type { GameState } from '../src/engine/types';
import { pontiffState, popeState } from './helpers';

const desk = (): GameState => openDesk(popeState(11, false), content);
const rich = (state: GameState, peculio: number): GameState => ({ ...state, casa: { ...houseOf(state, content), peculio } });

describe('peculio y donaciones', () => {
  it('la asignación llega cada semana y cada trimestre', () => {
    const start = desk();
    const week = closeWeek(start, content);
    expect(houseOf(week, content).peculio).toBe(houseOf(start, content).peculio + content.household.asignacionSemanal);
    const pontiff = pontiffState();
    const before = houseOf(pontiff, content).peculio;
    const after = settleHousehold(pontiff, pontiff, content);
    expect(houseOf(after, content).peculio).toBe(before + content.household.asignacionSemanal * 12);
  });

  it('no se puede dar lo que no se tiene', () => {
    expect(canDonate(desk(), 'ambulancia', content)).toBe(false);
    expect(() => donate(desk(), 'ambulancia', content)).toThrow();
  });

  it('una donación pública da credibilidad; una anónima, solo paz', () => {
    const start = rich(desk(), 100);
    const open = donate(start, 'comedor-columnata', content);
    const secret = donate(start, 'deuda-familia', content);
    expect(open.world.metrics.credibilidadMoral).toBeGreaterThan(start.world.metrics.credibilidadMoral);
    expect(houseOf(open, content).peculio).toBe(80);
    expect(secret.world.metrics).toEqual(start.world.metrics);
    expect(secret.player!.pazInterior).toBeGreaterThan(start.player!.pazInterior);
  });

  it('repetir la misma obra conmueve menos', () => {
    const start = rich(desk(), 100);
    const once = donate(start, 'comedor-columnata', content);
    const twice = donate(once, 'comedor-columnata', content);
    const first = once.world.metrics.credibilidadMoral - start.world.metrics.credibilidadMoral;
    const second = twice.world.metrics.credibilidadMoral - once.world.metrics.credibilidadMoral;
    expect(second).toBeLessThan(first);
    expect(second).toBeGreaterThan(0);
  });
});

describe('seguridad', () => {
  it('blindar y reforzar bajan el riesgo y cuestan dinero', () => {
    const start = desk();
    const safe = setGuard(setPopemobile(start, 'BLINDADO', content), 'REFORZADA', content);
    expect(incidentRisk(safe, content)).toBeLessThan(incidentRisk(start, content));
    expect(ledgerFor(safe, content).saldo).toBeLessThan(ledgerFor(start, content).saldo);
    expect(ledgerFor(safe, content).gastos.map((l) => l.clave)).toContain('SEGURIDAD');
    expect(ledgerFor(start, content).gastos.map((l) => l.clave)).not.toContain('SEGURIDAD');
  });

  it('un atentado hiere al Papa descubierto y solo asusta al blindado', () => {
    const certain = {
      ...content,
      household: { ...content.household, atentado: { ...content.household.atentado, base: { semana: 100, trimestre: 100 } } },
    };
    const start = desk();
    const hit = settleHousehold(start, start, certain);
    const armored = setPopemobile(start, 'BLINDADO', certain);
    const scare = settleHousehold(armored, armored, certain);
    expect(houseOf(hit, certain).incidente).toBe('ATENTADO');
    expect(houseOf(scare, certain).incidente).toBe('SUSTO');
    expect(hit.player!.saludFisica).toBeLessThan(scare.player!.saludFisica);
    expect(hit.world.metrics.credibilidadMoral).toBeGreaterThan(start.world.metrics.credibilidadMoral);
  });
});

describe('salud y vida espiritual', () => {
  it('la revisión mejora la salud una vez por periodo y cuesta un bloque', () => {
    const start = { ...desk(), player: { ...desk().player!, saludFisica: 50 } };
    const checked = medicalCheckup(start, content);
    expect(checked.player!.saludFisica).toBeGreaterThan(50);
    expect(checked.hundredDays!.bloques).toBe(start.hundredDays!.bloques - 1);
    expect(() => medicalCheckup(checked, content)).toThrow();
    expect(() => medicalCheckup(closeWeek(checked, content), content)).not.toThrow();
  });

  it('confesarse y los ejercicios dan paz interior', () => {
    const start = { ...desk(), player: { ...desk().player!, pazInterior: 40 } };
    const confessed = confess(start, 'PENITENTE', content);
    const retreat = spiritualRetreat(start, content);
    expect(confessed.player!.pazInterior).toBeGreaterThan(40);
    expect(retreat.player!.pazInterior).toBeGreaterThan(confessed.player!.pazInterior);
    expect(retreat.hundredDays!.bloques).toBe(start.hundredDays!.bloques - 2);
  });
});

describe('asesores laicos', () => {
  it('sin asesores no hay previsión; cada uno ve lo suyo', () => {
    const effect = { metrics: { finanzasObolo: 5, credibilidadMoral: -3, cohesionCurial: 2 } };
    expect(advisorForecast(desk(), effect, content)).toEqual([]);
    const economist = toggleAdvisor(desk(), 'ECONOMISTA', content);
    expect(advisorForecast(economist, effect, content)).toEqual([{ indicador: 'finanzasObolo', signo: 1 }]);
    const both = toggleAdvisor(economist, 'COMUNICACION', content);
    expect(advisorForecast(both, effect, content)).toContainEqual({ indicador: 'credibilidadMoral', signo: -1 });
    expect(toggleAdvisor(both, 'ECONOMISTA', content).casa?.asesores).toEqual(['COMUNICACION']);
  });

  it('cuestan dinero a la Sede y la partida sigue siendo válida', () => {
    const hired = toggleAdvisor(desk(), 'CANONISTA', content);
    expect(ledgerFor(hired, content).gastos.map((l) => l.clave)).toContain('ASESORES');
    expect(validateSaveGame(createSave(1, closeWeek(hired, content))).ok).toBe(true);
  });
});

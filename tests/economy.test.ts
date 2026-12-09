import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { closeWeek, openDesk } from '../src/engine/rules/desk';
import {
  buyProperty,
  economyOf,
  ledgerFor,
  propertyBlock,
  reserves,
  salePrice,
  sellProperty,
  setBudgetLine,
  setPortfolio,
} from '../src/engine/rules/economy';
import { closeQuarter } from '../src/engine/rules/pontificate';
import { createSave, validateSaveGame } from '../src/engine/save';
import { BUDGET_LINES, type GameState } from '../src/engine/types';
import { pontiffState, popeState } from './helpers';

const desk = (): GameState => openDesk(popeState(11, false), content);
const property = (id: string) => content.economy.inmuebles.find((p) => p.id === id)!;

describe('hacienda', () => {
  it('el presupuesto ordinario arrastra déficit', () => {
    const ledger = ledgerFor(desk(), content);
    expect(ledger.saldo).toBeLessThan(0);
    expect(ledger.gastos.map((l) => l.clave)).toEqual([...BUDGET_LINES, 'PENSIONES']);
  });

  it('recortar ahorra dinero y ampliar lo gasta', () => {
    const base = ledgerFor(desk(), content).saldo;
    const lean = ledgerFor(setBudgetLine(desk(), 'ESTRUCTURA', 'AUSTERO', content), content).saldo;
    const rich = ledgerFor(setBudgetLine(desk(), 'CARIDAD', 'GENEROSO', content), content).saldo;
    expect(lean).toBeGreaterThan(base);
    expect(rich).toBeLessThan(base);
  });

  it('el Óbolo depende de la credibilidad moral', () => {
    const state = desk();
    const obolo = (s: GameState) => ledgerFor(s, content).ingresos.find((l) => l.clave === 'OBOLO')!.importe;
    const trusted = { ...state, world: { ...state.world, metrics: { ...state.world.metrics, credibilidadMoral: 90 } } };
    const doubted = { ...state, world: { ...state.world, metrics: { ...state.world.metrics, credibilidadMoral: 10 } } };
    expect(obolo(trusted)).toBeGreaterThan(obolo(doubted));
  });

  it('cerrar la semana cierra las cuentas y guarda el libro', () => {
    const closed = closeWeek(desk(), content);
    expect(closed.economy?.ultimo).not.toBeNull();
    expect(closed.economy?.operado).toBe(false);
    expect(validateSaveGame(createSave(1, closed)).ok).toBe(true);
  });

  it('catorce semanas de déficit se comen las reservas; la austeridad total las salva', () => {
    const run = (start: GameState): GameState => {
      let state = start;
      for (let i = 0; i < 6; i += 1) state = closeWeek(state, content);
      return state;
    };
    let austere = desk();
    for (const line of BUDGET_LINES) austere = setBudgetLine(austere, line, 'AUSTERO', content);
    const spent = run(desk());
    const saved = run(austere);
    expect(reserves(saved, content)).toBeGreaterThan(reserves(spent, content));
    // La austeridad se paga en otra moneda.
    expect(saved.world.metrics.cohesionCurial).toBeLessThan(spent.world.metrics.cohesionCurial);
    expect(saved.world.metrics.credibilidadMoral).toBeLessThan(spent.world.metrics.credibilidadMoral);
  });

  it('vender da dinero hoy y quita renta mañana; solo una operación por periodo', () => {
    const start = desk();
    const before = reserves(start, content);
    const sold = sellProperty(start, 'paris', content);
    expect(reserves(sold, content)).toBeCloseTo(before + salePrice(property('paris'), content), 1);
    expect(economyOf(sold, content).inmuebles).not.toContain('paris');
    const rents = (s: GameState) => ledgerFor(s, content).ingresos.find((l) => l.clave === 'RENTAS')!.importe;
    expect(rents(sold)).toBeLessThan(rents(start));
    expect(propertyBlock(sold, property('lacio'), false, content)).toBe('YA_OPERADO');
    expect(() => sellProperty(sold, 'lacio', content)).toThrow();
    expect(sold.hundredDays!.bloques).toBe(start.hundredDays!.bloques - 1);
  });

  it('vender las viviendas de los empleados enfurece a la Curia', () => {
    const start = desk();
    const sold = sellProperty(start, 'empleados', content);
    expect(sold.world.metrics.cohesionCurial).toBeLessThan(start.world.metrics.cohesionCurial);
  });

  it('comprar exige reservas y el hospital cuesta cada semana', () => {
    const start = desk();
    const poor = { ...start, world: { ...start.world, metrics: { ...start.world.metrics, finanzasObolo: 12 } } };
    expect(propertyBlock(poor, property('hospital'), true, content)).toBe('SIN_FONDOS');
    const bought = buyProperty(start, 'hospital', content);
    expect(reserves(bought, content)).toBeCloseTo(reserves(start, content) - 40, 1);
    expect(bought.world.metrics.credibilidadMoral).toBeGreaterThan(start.world.metrics.credibilidadMoral);
    expect(ledgerFor(bought, content).saldo).toBeLessThan(ledgerFor(start, content).saldo);
  });

  it('la cartera solo cambia una vez por periodo', () => {
    const changed = setPortfolio(desk(), 'AGRESIVA', content);
    expect(() => setPortfolio(changed, 'ETICA', content)).toThrow();
    expect(economyOf(closeWeek(changed, content), content).carteraCambiada).toBe(false);
  });

  it('en el Acto III las cuentas son trimestrales', () => {
    const pontiff = pontiffState();
    const quarterly = ledgerFor(pontiff, content);
    expect(Math.abs(quarterly.saldo)).toBeGreaterThan(Math.abs(ledgerFor(desk(), content).saldo));
    const closed = closeQuarter(pontiff, content);
    expect(closed.economy?.ultimo).not.toBeNull();
  });
});

describe('quiebra', () => {
  it('sin reservas y con déficit, la Curia deja de cobrar', () => {
    const start = desk();
    const broke = { ...start, world: { ...start.world, metrics: { ...start.world.metrics, finanzasObolo: 0 } } };
    const solvent = { ...start, world: { ...start.world, metrics: { ...start.world.metrics, finanzasObolo: 60 } } };
    expect(closeWeek(broke, content).world.metrics.cohesionCurial).toBeLessThan(
      closeWeek(solvent, content).world.metrics.cohesionCurial,
    );
    expect(reserves(closeWeek(broke, content), content)).toBe(0);
  });
});

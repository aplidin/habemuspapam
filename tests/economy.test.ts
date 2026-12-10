import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { closeWeek, openDesk } from '../src/engine/rules/desk';
import {
  borrow,
  buyProperty,
  creditBlock,
  economyOf,
  fundPensions,
  ledgerFor,
  pensionBlock,
  propertyBlock,
  reformBlock,
  repay,
  toggleReform,
  reserves,
  salePrice,
  sellProperty,
  setBudgetLine,
  setPortfolio,
} from '../src/engine/rules/economy';
import { closeQuarter } from '../src/engine/rules/pontificate';
import { createSave, migrateSave, validateSaveGame } from '../src/engine/save';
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

describe('saneamiento de la hacienda', () => {
  const start = (): GameState => openDesk(popeState(11, false), content);
  const saldo = (state: GameState): number => ledgerFor(state, content).saldo;

  it('una medida mejora o empeora el saldo según su ajuste y gasta un bloque', () => {
    const state = start();
    const frozen = toggleReform(state, 'CONGELAR_PLANTILLA', content);
    expect(saldo(frozen)).toBeCloseTo(saldo(state) + 0.4, 5);
    expect(frozen.hundredDays?.bloques).toBe((state.hundredDays?.bloques ?? 0) - 1);
    expect(frozen.world.metrics.cohesionCurial).toBeLessThan(state.world.metrics.cohesionCurial);
    const audited = toggleReform(state, 'AUDITORIA', content);
    expect(saldo(audited)).toBeCloseTo(saldo(state) - 0.2, 5);
    expect(ledgerFor(audited, content).gastos.some((l) => l.clave === 'AUDITORIA')).toBe(true);
  });

  it('solo deja cambiar una medida por periodo y el cierre lo reabre', () => {
    const once = toggleReform(start(), 'ENTRADAS_MUSEOS', content);
    expect(reformBlock(once, content)).toBe('YA_REFORMADO');
    expect(() => toggleReform(once, 'AUDITORIA', content)).toThrow();
    const next = closeWeek(once, content);
    expect(reformBlock(next, content)).toBeNull();
    expect(economyOf(next, content).reformas).toEqual(['ENTRADAS_MUSEOS']);
  });

  it('retirar una medida la quita del libro y tiene su propio coste', () => {
    const on = closeWeek(toggleReform(start(), 'AUDITORIA', content), content);
    const off = toggleReform(on, 'AUDITORIA', content);
    expect(economyOf(off, content).reformas).toEqual([]);
    expect(off.world.metrics.credibilidadMoral).toBeLessThan(on.world.metrics.credibilidadMoral);
  });

  it('el crédito sube las reservas, cobra intereses y se salda por tramos', () => {
    const state = start();
    const { tramo, interesSemanal } = content.economy.credito;
    const owed = borrow(state, content);
    expect(reserves(owed, content)).toBeCloseTo(reserves(state, content) + tramo, 5);
    expect(economyOf(owed, content).deuda).toBe(tramo);
    expect(saldo(owed)).toBeCloseTo(saldo(state) - tramo * interesSemanal, 1);
    expect(creditBlock(owed, false, content)).toBe('YA_FINANCIADO');
    const later = closeWeek(owed, content);
    const clean = repay(later, content);
    expect(economyOf(clean, content).deuda).toBe(0);
    expect(ledgerFor(clean, content).gastos.some((l) => l.clave === 'DEUDA')).toBe(false);
    expect(creditBlock(closeWeek(clean, content), true, content)).toBe('SIN_DEUDA');
  });

  it('la línea de crédito tiene tope', () => {
    let state = start();
    const { tramo, maximo } = content.economy.credito;
    for (let i = 0; i < maximo / tramo; i += 1) state = closeWeek(borrow(state, content), content);
    expect(creditBlock(state, false, content)).toBe('TOPE');
  });

  it('recapitalizar las pensiones cuesta una vez y ahorra siempre', () => {
    const state = start();
    const rules = content.economy.saneamientoPensiones;
    const done = fundPensions(state, content);
    expect(reserves(done, content)).toBeCloseTo(reserves(state, content) - rules.coste, 5);
    expect(saldo(done)).toBeCloseTo(saldo(state) + rules.ahorroSemanal, 5);
    expect(pensionBlock(done, content)).toBe('HECHO');
    expect(() => fundPensions(done, content)).toThrow();
  });

  it('cada cierre añade un punto al historial, con tope', () => {
    let state = start();
    for (let i = 0; i < 3; i += 1) state = closeWeek(state, content);
    const history = economyOf(state, content).historial;
    expect(history).toHaveLength(3);
    expect(history[2]?.reservas).toBeCloseTo(reserves(state, content), 5);
    expect(history[0]?.saldo).toBeCloseTo((history[0]?.ingresos ?? 0) - (history[0]?.gastos ?? 0), 1);
  });

  it('una partida de la versión 14 se migra con la hacienda nueva', () => {
    const save = createSave(1, closeWeek(start(), content));
    const old = JSON.parse(JSON.stringify(save));
    old.schemaVersion = 14;
    for (const key of ['reformas', 'reformado', 'deuda', 'financiado', 'pensionesSaneadas', 'historial']) delete old.state.economy[key];
    const migrated = migrateSave(old);
    const result = validateSaveGame(migrated);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.state.economy).toMatchObject({ reformas: [], deuda: 0, historial: [] });
  });
});

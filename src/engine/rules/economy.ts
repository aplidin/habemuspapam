import {
  BUDGET_LINES,
  type BudgetLevel,
  type BudgetLine,
  type EconomyState,
  type Effect,
  type GameContent,
  type GameState,
  type Ledger,
  type LedgerLine,
  type Portfolio,
  type PropertyDef,
} from '../types';
import { assertGoverning, spendBlocks } from './deskCore';
import { applyEffects } from './effects';
import { createRng, type Rng } from './rng';

/** Hacienda de la Santa Sede: ingresos, gastos, cartera e inmuebles. */

const round = (millions: number): number => Math.round(millions * 10) / 10;

export function initialEconomy(content: GameContent): EconomyState {
  const { inmuebles } = content.economy;
  return {
    presupuesto: { ESTRUCTURA: 'ORDINARIO', NUNCIATURAS: 'ORDINARIO', MISIONES: 'ORDINARIO', CARIDAD: 'ORDINARIO' },
    cartera: 'PRUDENTE',
    inmuebles: inmuebles.filter((p) => p.propio).map((p) => p.id),
    mercado: inmuebles.filter((p) => !p.propio).map((p) => p.id),
    resto: 0,
    carteraCambiada: false,
    operado: false,
    ultimo: null,
  };
}

/** La hacienda tal como está, o la que el Papa hereda si aún no ha abierto los libros. */
export function economyOf(state: GameState, content: GameContent): EconomyState {
  return state.economy ?? initialEconomy(content);
}

/** Semanas de cuentas que pesa el periodo en curso. */
export function periodScale(state: GameState, content: GameContent): number {
  const { escala } = content.economy;
  return state.world.act === 'ACT_3_PONTIFICATE' ? escala.trimestre : escala.semana;
}

/** Reservas, en millones de euros. */
export function reserves(state: GameState, content: GameContent): number {
  const eco = economyOf(state, content);
  return Math.max(0, round(state.world.metrics.finanzasObolo * content.economy.millonesPorPunto + eco.resto));
}

function properties(eco: EconomyState, content: GameContent): PropertyDef[] {
  return content.economy.inmuebles.filter((p) => eco.inmuebles.includes(p.id));
}

/**
 * Cuentas del periodo. Sin `rng` es la previsión que ve el Papa; con él,
 * la cartera rinde lo que el mercado quiera.
 */
export function ledgerFor(state: GameState, content: GameContent, rng?: Rng): Ledger {
  const rules = content.economy;
  const eco = economyOf(state, content);
  const scale = periodScale(state, content);
  const { credibilidadMoral, comunionEclesial } = state.world.metrics;
  const portfolio = rules.carteras[eco.cartera];
  const swing = rng ? (rng() * 2 - 1) * portfolio.variacion : 0;

  const line = (clave: LedgerLine['clave'], weekly: number): LedgerLine => ({ clave, importe: round(weekly * scale) });
  const ingresos = [
    line('OBOLO', rules.ingresos.oboloBase * (0.4 + (credibilidadMoral / 100) * 1.2)),
    line('DIOCESIS', rules.ingresos.diocesisBase * (0.5 + comunionEclesial / 100)),
    line('MUSEOS', rules.ingresos.museos),
    line('RENTAS', properties(eco, content).reduce((sum, p) => sum + p.renta, 0)),
    line('CARTERA', portfolio.rendimiento + swing),
  ];
  const gastos = [
    ...BUDGET_LINES.map((id) => line(id, rules.lineas[id][eco.presupuesto[id]].coste)),
    line('PENSIONES', rules.pensiones),
    ...householdLines(state, content).map(([clave, weekly]) => line(clave, weekly)),
  ];
  const total = (lines: LedgerLine[]): number => lines.reduce((sum, l) => sum + l.importe, 0);
  return { ingresos, gastos, saldo: round(total(ingresos) - total(gastos)), escandalo: false };
}

/** Seguridad y asesores laicos: solo figuran en el libro si cuestan algo. */
function householdLines(state: GameState, content: GameContent): ['SEGURIDAD' | 'ASESORES', number][] {
  const house = state.casa;
  if (!house) return [];
  const rules = content.household;
  const security = rules.papamovil[house.papamovil].coste + rules.guardia[house.guardia].coste;
  const advisors = house.asesores.reduce((sum, a) => sum + rules.asesores[a].coste, 0);
  const lines: ['SEGURIDAD' | 'ASESORES', number][] = [];
  if (security > 0) lines.push(['SEGURIDAD', security]);
  if (advisors > 0) lines.push(['ASESORES', advisors]);
  return lines;
}

/** Suma o resta millones a las reservas; lo que no llega a un punto queda en el resto. */
function credit(state: GameState, eco: EconomyState, millions: number, content: GameContent): GameState {
  const perPoint = content.economy.millonesPorPunto;
  const total = eco.resto + millions;
  const points = Math.trunc(total / perPoint);
  const next = applyEffects(state, points === 0 ? [] : [{ metrics: { finanzasObolo: points } }]);
  return { ...next, economy: { ...eco, resto: round(total - points * perPoint) } };
}

export function setBudgetLine(
  state: GameState,
  line: BudgetLine,
  level: BudgetLevel,
  content: GameContent,
): GameState {
  assertGoverning(state);
  if (!content.economy.lineas[line]?.[level]) throw new Error('Esa partida no existe.');
  const eco = economyOf(state, content);
  return { ...state, economy: { ...eco, presupuesto: { ...eco.presupuesto, [line]: level } } };
}

export function setPortfolio(state: GameState, portfolio: Portfolio, content: GameContent): GameState {
  assertGoverning(state);
  if (!content.economy.carteras[portfolio]) throw new Error('Esa cartera no existe.');
  const eco = economyOf(state, content);
  if (eco.cartera === portfolio) return state;
  if (eco.carteraCambiada) throw new Error('Ya has cambiado la cartera en este periodo.');
  return { ...state, economy: { ...eco, cartera: portfolio, carteraCambiada: true } };
}

/** Lo que se cobra hoy por un inmueble: menos que su tasación. */
export function salePrice(property: PropertyDef, content: GameContent): number {
  return round(property.valor * content.economy.descuentoVenta);
}

export type PropertyBlock = 'SIN_TIEMPO' | 'YA_OPERADO' | 'SIN_FONDOS';

export function propertyBlock(
  state: GameState,
  property: PropertyDef,
  buying: boolean,
  content: GameContent,
): PropertyBlock | null {
  const eco = economyOf(state, content);
  if (eco.operado) return 'YA_OPERADO';
  const blocks = state.world.act === 'ACT_3_PONTIFICATE' ? state.pontificate?.bloques : state.hundredDays?.bloques;
  if ((blocks ?? 0) < 1) return 'SIN_TIEMPO';
  const floor = content.economy.reservaMinima * content.economy.millonesPorPunto;
  if (buying && reserves(state, content) - property.valor < floor) return 'SIN_FONDOS';
  return null;
}

export function sellProperty(state: GameState, propertyId: string, content: GameContent): GameState {
  const eco = economyOf(state, content);
  const property = content.economy.inmuebles.find((p) => p.id === propertyId);
  if (!property || !eco.inmuebles.includes(propertyId)) throw new Error('Ese inmueble no es de la Santa Sede.');
  if (propertyBlock(state, property, false, content)) throw new Error('Ahora no puedes cerrar esa venta.');
  const spent = spendBlocks(state);
  const sold: EconomyState = {
    ...eco,
    inmuebles: eco.inmuebles.filter((id) => id !== propertyId),
    mercado: [...eco.mercado, propertyId],
    operado: true,
  };
  const paid = credit(spent, sold, salePrice(property, content), content);
  const economy = paid.economy;
  return { ...applyEffects(paid, property.alVender ? [property.alVender] : []), economy };
}

export function buyProperty(state: GameState, propertyId: string, content: GameContent): GameState {
  const eco = economyOf(state, content);
  const property = content.economy.inmuebles.find((p) => p.id === propertyId);
  if (!property || !eco.mercado.includes(propertyId)) throw new Error('Ese inmueble no está en venta.');
  if (propertyBlock(state, property, true, content)) throw new Error('Ahora no puedes cerrar esa compra.');
  const spent = spendBlocks(state);
  const bought: EconomyState = {
    ...eco,
    mercado: eco.mercado.filter((id) => id !== propertyId),
    inmuebles: [...eco.inmuebles, propertyId],
    operado: true,
  };
  const paid = credit(spent, bought, -property.valor, content);
  const economy = paid.economy;
  return { ...applyEffects(paid, property.alComprar ? [property.alComprar] : []), economy };
}

/**
 * Cierra las cuentas del periodo que acaba. `before` es el estado previo al
 * cierre del turno (dice qué periodo era); `after`, el que deja ese cierre.
 */
export function settleEconomy(before: GameState, after: GameState, content: GameContent): GameState {
  const rules = content.economy;
  const eco = economyOf(after, content);
  const quarter = before.world.act === 'ACT_3_PONTIFICATE';
  const turn = before.world.turn;
  const rng = createRng(after.rngSeed, 7000 + (quarter ? 500 : 0) + turn);

  // Las cuentas se hacen con las métricas con que se vivió el periodo.
  const ledger = ledgerFor({ ...before, economy: eco }, content, rng);
  const portfolio = rules.carteras[eco.cartera];
  const scandal = rng() < portfolio.riesgoEscandalo;

  const effects: Effect[] = [];
  if (quarter || turn % rules.cadenciaEfectos === 0) {
    for (const line of BUDGET_LINES) effects.push(rules.lineas[line][eco.presupuesto[line]].efecto);
    effects.push(portfolio.efecto);
  }
  if (scandal) effects.push(portfolio.escandalo);
  const broke = ledger.saldo < 0 && after.world.metrics.finanzasObolo <= 0;
  if (broke) effects.push(rules.quiebra);

  const settled = credit(after, eco, ledger.saldo, content);
  const economy: EconomyState = {
    ...(settled.economy ?? eco),
    carteraCambiada: false,
    operado: false,
    // Sin reservas no se acumula deuda en los libros: se deja de pagar.
    resto: broke ? 0 : (settled.economy ?? eco).resto,
    ultimo: { ...ledger, escandalo: scandal },
  };
  return { ...applyEffects(settled, effects), economy };
}

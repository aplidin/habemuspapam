import { lawForce } from './laws';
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
  type Reform,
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
    reformas: [],
    reformado: false,
    deuda: 0,
    financiado: false,
    pensionesSaneadas: false,
    historial: [],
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
    line('PENSIONES', rules.pensiones - (eco.pensionesSaneadas ? rules.saneamientoPensiones.ahorroSemanal : 0)),
    ...householdLines(state, content).map(([clave, weekly]) => line(clave, weekly)),
  ];
  if (eco.deuda > 0) gastos.push(line('DEUDA', eco.deuda * rules.credito.interesSemanal));
  // Las medidas de saneamiento mueven líneas del libro o abren una nueva de gasto.
  for (const reform of eco.reformas) {
    for (const { clave, semanal } of rules.reformas[reform].ajustes) {
      const target = ingresos.find((l) => l.clave === clave) ?? gastos.find((l) => l.clave === clave);
      if (target) target.importe = Math.max(0, round(target.importe + semanal * scale));
      else gastos.push(line(clave, semanal));
    }
  }
  // La constitución sobre la hacienda adelgaza la estructura y ata corto a la cartera.
  const law = content.constitutions.materias.HACIENDA;
  const force = lawForce(state, 'HACIENDA');
  if (force > 0) {
    for (const [lines, clave, change] of [[gastos, 'ESTRUCTURA', law.estructura], [ingresos, 'CARTERA', law.cartera]] as const) {
      const target = lines.find((l) => l.clave === clave);
      if (target && target.importe > 0) target.importe = round(target.importe * (1 + change * force));
    }
  }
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

function blocksLeftNow(state: GameState): number {
  return (state.world.act === 'ACT_3_PONTIFICATE' ? state.pontificate?.bloques : state.hundredDays?.bloques) ?? 0;
}

export type ReformBlock = 'YA_REFORMADO' | 'SIN_TIEMPO';

/** Por qué no puede tocarse ahora ninguna medida de saneamiento, si es el caso. */
export function reformBlock(state: GameState, content: GameContent): ReformBlock | null {
  if (economyOf(state, content).reformado) return 'YA_REFORMADO';
  return blocksLeftNow(state) < 1 ? 'SIN_TIEMPO' : null;
}

/** Pone en vigor una medida de saneamiento o la retira. */
export function toggleReform(state: GameState, reform: Reform, content: GameContent): GameState {
  assertGoverning(state);
  const def = content.economy.reformas[reform];
  if (!def) throw new Error('Esa medida no existe.');
  if (reformBlock(state, content)) throw new Error('Ahora no puedes cambiar las medidas de saneamiento.');
  const eco = economyOf(state, content);
  const active = eco.reformas.includes(reform);
  const economy: EconomyState = {
    ...eco,
    reformas: active ? eco.reformas.filter((id) => id !== reform) : [...eco.reformas, reform],
    reformado: true,
  };
  return { ...applyEffects(spendBlocks(state), [active ? def.alRetirar : def.alActivar]), economy };
}

export type CreditBlock = 'YA_FINANCIADO' | 'TOPE' | 'SIN_DEUDA' | 'SIN_FONDOS';

export function creditBlock(state: GameState, repay: boolean, content: GameContent): CreditBlock | null {
  const rules = content.economy;
  const eco = economyOf(state, content);
  if (eco.financiado) return 'YA_FINANCIADO';
  if (!repay) return eco.deuda + rules.credito.tramo > rules.credito.maximo ? 'TOPE' : null;
  if (eco.deuda <= 0) return 'SIN_DEUDA';
  const floor = rules.reservaMinima * rules.millonesPorPunto;
  return reserves(state, content) - Math.min(eco.deuda, rules.credito.tramo) < floor ? 'SIN_FONDOS' : null;
}

/** Pide un tramo de crédito: dinero hoy, intereses cada periodo. */
export function borrow(state: GameState, content: GameContent): GameState {
  assertGoverning(state);
  if (creditBlock(state, false, content)) throw new Error('Ahora no puedes pedir más crédito.');
  const { credito } = content.economy;
  const eco = economyOf(state, content);
  const funded = credit(state, { ...eco, deuda: round(eco.deuda + credito.tramo), financiado: true }, credito.tramo, content);
  return { ...applyEffects(funded, [credito.alPedir]), economy: funded.economy };
}

/** Devuelve un tramo del crédito; al saldarlo entero, la Sede recupera crédito moral. */
export function repay(state: GameState, content: GameContent): GameState {
  assertGoverning(state);
  if (creditBlock(state, true, content)) throw new Error('Ahora no puedes devolver el crédito.');
  const { credito } = content.economy;
  const eco = economyOf(state, content);
  const amount = Math.min(eco.deuda, credito.tramo);
  const left = round(eco.deuda - amount);
  const paid = credit(state, { ...eco, deuda: left, financiado: true }, -amount, content);
  return { ...applyEffects(paid, left === 0 ? [credito.alLiquidar] : []), economy: paid.economy };
}

export type PensionBlock = 'HECHO' | 'SIN_TIEMPO' | 'SIN_FONDOS';

export function pensionBlock(state: GameState, content: GameContent): PensionBlock | null {
  const rules = content.economy;
  if (economyOf(state, content).pensionesSaneadas) return 'HECHO';
  if (blocksLeftNow(state) < 1) return 'SIN_TIEMPO';
  const floor = rules.reservaMinima * rules.millonesPorPunto;
  return reserves(state, content) - rules.saneamientoPensiones.coste < floor ? 'SIN_FONDOS' : null;
}

/** Recapitaliza el fondo de pensiones: un pago grande hoy, menos gasto para siempre. */
export function fundPensions(state: GameState, content: GameContent): GameState {
  assertGoverning(state);
  if (pensionBlock(state, content)) throw new Error('Ahora no puedes sanear el fondo de pensiones.');
  const rules = content.economy.saneamientoPensiones;
  const eco = economyOf(state, content);
  const paid = credit(spendBlocks(state), { ...eco, pensionesSaneadas: true }, -rules.coste, content);
  return { ...applyEffects(paid, [rules.efecto]), economy: paid.economy };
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
  const audited = eco.reformas.includes('AUDITORIA');
  const controls = 1 + content.constitutions.materias.HACIENDA.escandalo * lawForce(before, 'HACIENDA');
  const scandal = rng() < portfolio.riesgoEscandalo * (audited ? rules.auditoriaFactorEscandalo : 1) * controls;

  const effects: Effect[] = [];
  if (quarter || turn % rules.cadenciaEfectos === 0) {
    for (const line of BUDGET_LINES) effects.push(rules.lineas[line][eco.presupuesto[line]].efecto);
    effects.push(portfolio.efecto);
    for (const reform of eco.reformas) effects.push(rules.reformas[reform].efecto);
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
    reformado: false,
    financiado: false,
    ultimo: { ...ledger, escandalo: scandal },
  };
  const closed = { ...applyEffects(settled, effects), economy };
  const sum = (lines: LedgerLine[]): number => round(lines.reduce((total, l) => total + l.importe, 0));
  const point = { ingresos: sum(ledger.ingresos), gastos: sum(ledger.gastos), saldo: ledger.saldo, reservas: reserves(closed, content) };
  return { ...closed, economy: { ...economy, historial: [...economy.historial, point].slice(-rules.historial) } };
}

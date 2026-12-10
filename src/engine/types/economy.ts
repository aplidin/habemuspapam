/** Hacienda de la Santa Sede: presupuesto, cartera e inmuebles. */

export const BUDGET_LINES = ['ESTRUCTURA', 'NUNCIATURAS', 'MISIONES', 'CARIDAD'] as const;
export type BudgetLine = (typeof BUDGET_LINES)[number];

export const BUDGET_LEVELS = ['AUSTERO', 'ORDINARIO', 'GENEROSO'] as const;
export type BudgetLevel = (typeof BUDGET_LEVELS)[number];

export const PORTFOLIOS = ['PRUDENTE', 'ETICA', 'AGRESIVA'] as const;
export type Portfolio = (typeof PORTFOLIOS)[number];

export const LEDGER_KEYS = [
  'OBOLO',
  'DIOCESIS',
  'MUSEOS',
  'RENTAS',
  'CARTERA',
  'ESTRUCTURA',
  'NUNCIATURAS',
  'MISIONES',
  'CARIDAD',
  'PENSIONES',
  'SEGURIDAD',
  'ASESORES',
  'AUDITORIA',
  'DEUDA',
] as const;
export type LedgerKey = (typeof LEDGER_KEYS)[number];

/** Medidas de saneamiento que el Papa puede mantener en vigor. */
export const REFORMS = ['AUDITORIA', 'CUENTAS_OPACAS', 'CONGELAR_PLANTILLA', 'ENTRADAS_MUSEOS', 'CAMPANA_OBOLO'] as const;
export type Reform = (typeof REFORMS)[number];

/** Un periodo cerrado, resumido para las gráficas del banco. */
export interface LedgerPoint {
  ingresos: number;
  gastos: number;
  saldo: number;
  /** Reservas al cierre, en millones. */
  reservas: number;
}

export interface LedgerLine {
  clave: LedgerKey;
  /** Millones de euros del periodo. */
  importe: number;
}

/** Cuentas de un periodo: una semana del Acto II o un trimestre del III. */
export interface Ledger {
  ingresos: LedgerLine[];
  gastos: LedgerLine[];
  saldo: number;
  /** La cartera agresiva ha saltado a los periódicos. */
  escandalo: boolean;
}

export interface EconomyState {
  presupuesto: Record<BudgetLine, BudgetLevel>;
  cartera: Portfolio;
  /** Inmuebles en propiedad y a la venta, por id. */
  inmuebles: string[];
  mercado: string[];
  /** Millones que aún no llegan a mover la aguja de la hacienda. */
  resto: number;
  /** Solo un cambio de cartera y una operación inmobiliaria por periodo. */
  carteraCambiada: boolean;
  operado: boolean;
  ultimo: Ledger | null;
  /** Medidas de saneamiento en vigor. Solo se cambia una por periodo. */
  reformas: Reform[];
  reformado: boolean;
  /** Crédito pendiente de devolver, en millones. Una operación por periodo. */
  deuda: number;
  financiado: boolean;
  /** El fondo de pensiones ya se ha recapitalizado. */
  pensionesSaneadas: boolean;
  /** Últimos periodos cerrados, del más antiguo al más reciente. */
  historial: LedgerPoint[];
}

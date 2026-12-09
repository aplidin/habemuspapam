/** Casa Pontificia: el dinero personal del Papa, su seguridad, su salud y quién le aconseja. */

export const POPEMOBILES = ['ABIERTO', 'BLINDADO'] as const;
export type Popemobile = (typeof POPEMOBILES)[number];

export const GUARD_LEVELS = ['ORDINARIA', 'REFORZADA'] as const;
export type GuardLevel = (typeof GUARD_LEVELS)[number];

export const ADVISORS = ['ECONOMISTA', 'COMUNICACION', 'CANONISTA'] as const;
export type Advisor = (typeof ADVISORS)[number];

export const CONFESSIONS = ['PENITENTE', 'CONFESOR'] as const;
export type Confession = (typeof CONFESSIONS)[number];

export const INCIDENTS = ['ATENTADO', 'SUSTO'] as const;
export type Incident = (typeof INCIDENTS)[number];

export interface HouseholdState {
  /** Dinero personal del Papa, en miles de euros. */
  peculio: number;
  /** Veces que se ha hecho cada donación. */
  donaciones: Record<string, number>;
  papamovil: Popemobile;
  guardia: GuardLevel;
  asesores: Advisor[];
  /** Una revisión, una confesión y unos ejercicios por periodo. */
  revisionHecha: boolean;
  confesionHecha: boolean;
  ejerciciosHechos: boolean;
  /** Lo ocurrido al cerrar el periodo anterior, si ocurrió algo. */
  incidente: Incident | null;
}

/** Posturas del Papa en una llamada con un jefe de Estado. */
export const PHONE_STANCES = ['FIRMEZA', 'NEGOCIAR', 'GESTO'] as const;
export type PhoneStance = (typeof PHONE_STANCES)[number];

/** Cómo acabó una llamada o un compromiso. */
export const CALL_RESULTS = ['FIRME', 'FIRME_REPRESALIA', 'ACUERDO', 'SIN_ACUERDO', 'GESTO', 'IGNORADA', 'CUMPLE', 'INCUMPLE'] as const;
export type CallResult = (typeof CALL_RESULTS)[number];

export interface PhoneCommitment {
  pais: string;
  /** Turno en que el mandatario debe cumplir lo pactado. */
  vence: number;
}

export interface CallRecord {
  turno: number;
  pais: string;
  resultado: CallResult;
}

/** La línea directa con los jefes de Estado. */
export interface PhoneState {
  /** Trato con cada mandatario, de 0 (hostil) a 100 (cordial): id de país → valor. */
  trato: Record<string, number>;
  /** El Papa ya ha hecho su llamada de este periodo. */
  llamado: boolean;
  /** País cuyo mandatario está llamando ahora, si suena el teléfono. */
  entrante: string | null;
  /** Último país que llamó, para que no llame dos veces seguidas. */
  ultimoEntrante: string | null;
  compromisos: PhoneCommitment[];
  /** Últimas llamadas y desenlaces, del más antiguo al más reciente. */
  registro: CallRecord[];
}

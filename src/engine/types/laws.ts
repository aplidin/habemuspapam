import type { CuriaPost } from './world';

/** Materias que una constitución apostólica puede reformar. */
export const LAW_SUBJECTS = ['CURIA', 'HACIENDA'] as const;
export type LawSubject = (typeof LAW_SUBJECTS)[number];

export const LAW_SCOPES = ['PRUDENTE', 'FONDO'] as const;
export type LawScope = (typeof LAW_SCOPES)[number];

/** Cómo llega el texto de manos del redactor. */
export const DRAFT_QUALITIES = ['SOLIDO', 'AGUADO', 'FILTRADO'] as const;
export type DraftQuality = (typeof DRAFT_QUALITIES)[number];

export const DRAFT_PHASES = ['REDACCION', 'TEXTO', 'CONSULTA'] as const;
export type DraftPhase = (typeof DRAFT_PHASES)[number];

/** Constitución en preparación. */
export interface LawDraft {
  materia: LawSubject;
  alcance: LawScope;
  redactor: CuriaPost;
  fase: DraftPhase;
  /** Trimestre en que acaba la fase en curso. */
  vence: number;
  /** `null` mientras el redactor no ha entregado. */
  calidad: DraftQuality | null;
  consultada: boolean;
}

/** Constitución promulgada: cambia las reglas hasta el final del pontificado. */
export interface EnactedLaw {
  materia: LawSubject;
  alcance: LawScope;
  turno: number;
  /** Cuánto de lo legislado se cumple de verdad, de 0 a 1. */
  fuerza: number;
  /** Trimestres de resistencia que le quedan antes de darse por aplicada. */
  resistencia: number;
}

export interface LawState {
  proyecto: LawDraft | null;
  promulgadas: EnactedLaw[];
}

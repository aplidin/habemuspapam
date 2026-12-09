import type { RegionId } from './common';

/** Prensa oficial y despachos reservados. */

export const PRESS_HEADLINES = [
  'VIAJE',
  'CONSISTORIO',
  'CRISIS',
  'EXCOMUNION',
  'RECONCILIACION',
  'AMONESTACION',
  'CREDIBILIDAD_SUBE',
  'CREDIBILIDAD_BAJA',
  'COMUNION_SUBE',
  'COMUNION_BAJA',
  'ANGELUS',
  'AUDIENCIA',
  'LITURGIA',
] as const;

export const PRESS_NOTES = [
  'VOCACIONES',
  'ORACION',
  'CARIDAD_AMPLIA',
  'MISIONES_AMPLIA',
  'NUNCIATURAS_AMPLIA',
  'ACLARACION',
  'NOMBRAMIENTOS',
  'CARTERA_ETICA',
] as const;

export const PRESS_EDITORIALS = ['UNIDAD', 'TESTIMONIO', 'MISION', 'SERENIDAD', 'CONTINUIDAD'] as const;
export type PressEditorial = (typeof PRESS_EDITORIALS)[number];

/** Lo que el diario oficial calla y solo llega por cauces reservados. */
export const PRESS_SILENCES = [
  'CREDIBILIDAD_CAE',
  'COMUNION_CAE',
  'DEFICIT',
  'RECORTES',
  'ESCANDALO',
  'FILTRACIONES',
  'CURIA_DESCONTENTA',
  'LIBERTAD_CAE',
  'TENSION_SUBE',
  'VOCACIONES_CAEN',
  'CISMA',
  'DISCOLO',
] as const;

export const PRESS_KEYS = [...PRESS_HEADLINES, ...PRESS_NOTES, ...PRESS_SILENCES] as const;
export type PressKey = (typeof PRESS_KEYS)[number];

export interface PressLine {
  clave: PressKey;
  region: RegionId | null;
}

/** Una edición de L'Osservatore Romano: lo que Roma dice en público del periodo cerrado. */
export interface Edition {
  numero: number;
  titular: PressLine;
  secundarios: PressLine[];
  editorial: PressEditorial;
  notas: PressLine[];
  /** Lo que no se publicó. No se muestra en el diario. */
  silencios: PressLine[];
}

export interface WorldSnapshot {
  /** Tamaño del Colegio, para saber si ha habido consistorio. */
  cardenales?: number;
  metrics: Record<string, number>;
  regions: Record<string, { vitalidadVocacional: number; tensionDoctrinal: number; libertadReligiosa: number }>;
}

export interface InfoState {
  edicion: Edition | null;
  /** El mundo tal como quedó al cerrar el periodo anterior. */
  previo: WorldSnapshot | null;
  /** Regiones cuyo despacho se ha descifrado en este periodo. */
  abiertos: RegionId[];
}

export const REGION_STATS = ['vitalidadVocacional', 'tensionDoctrinal', 'libertadReligiosa'] as const;
export type RegionStat = (typeof REGION_STATS)[number];

/** Despacho de una nunciatura: lo que el nuncio ve sobre el terreno. */
export interface Dispatch {
  region: RegionId;
  /** Cómo se ha movido cada indicador desde el periodo anterior: -1, 0 o 1. */
  tendencias: Record<RegionStat, number>;
  seguridad: number;
  tensionPolitica: number;
  /** Lo que el presupuesto actual hará en la región si nada cambia. */
  pronostico: { indicador: RegionStat; signo: number }[];
  /** Gesto que el nuncio aconseja; `null` si no ve urgencia. */
  consejo: string | null;
  silencios: PressLine[];
}

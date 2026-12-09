/**
 * Tipos y enumeraciones compartidos por todo el motor.
 * Las listas `as const` son la única fuente de verdad: de ellas se derivan
 * los tipos y contra ellas valida el importador de partidas.
 */

export const REGION_IDS = [
  'CELAM_LATAM',
  'SECAM_AFRICA',
  'FABC_ASIA',
  'CCEE_EUROPA',
  'USCCB_NORTEAMERICA',
  'MENA_ORIENTE_MEDIO',
  'OCEANIA',
] as const;
export type RegionId = (typeof REGION_IDS)[number];

export const LANGUAGE_IDS = [
  'la',
  'it',
  'es',
  'en',
  'fr',
  'pt',
  'de',
  'pl',
  'ar',
  'sw',
  'tl',
  'vi',
  'hi',
] as const;
export type LanguageId = (typeof LANGUAGE_IDS)[number];

/** Valor entero o decimal acotado a 0-100. */
export type Percent = number;

/** Atributo de personaje acotado a 1-10. */
export type AttributeScore = number;

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

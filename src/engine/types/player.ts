import type { AttributeScore, LanguageId, Percent, RegionId } from './common';
import type { PapalArms } from './heraldry';

export const BACKGROUNDS = [
  'PERIPHERY_PASTOR',
  'CURIA_PREFECT',
  'DIPLOMAT',
  'THEOLOGIAN',
] as const;
export type Background = (typeof BACKGROUNDS)[number];

export const RESIDENCES = ['PALACIO_APOSTOLICO', 'SANTA_MARTA'] as const;
export type Residence = (typeof RESIDENCES)[number];

export const PLAYER_AGE_MIN = 64;
export const PLAYER_AGE_MAX = 78;

export interface PlayerAttributes {
  pastoral: AttributeScore;
  gobierno: AttributeScore;
  diplomacia: AttributeScore;
  doctrina: AttributeScore;
}

export interface PlayerProfile {
  nombreSecular: string;
  origenRegional: RegionId;
  trasfondo: Background;
  /** Edad al abrirse la Sede Vacante (64-78). */
  edadInicial: number;
  idiomas: LanguageId[];
  atributos: PlayerAttributes;
  /** Si supera 65 durante el Cónclave, el Colegio desconfía del candidato. */
  ambicionPercibida: Percent;
  /** Libertad interior: condiciona, entre otras cosas, la Renuncia. */
  pazInterior: Percent;
  saludFisica: Percent;
  /** Se fijan en la Sala de las Lágrimas; `null` hasta entonces. */
  nombrePontificio: string | null;
  lema: string | null;
  residencia: Residence | null;
  /** Escudo pontificio, compuesto en la Sala de las Lágrimas. */
  escudo: PapalArms | null;
  /** Signos tradicionales que llevó en su primer saludo. */
  signos: string[];
}

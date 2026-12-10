import type { CuriaPost } from './world';

/** Gobierno de las personas: prefectos, cardenales díscolos y fraternidades rebeldes. */

export const MEETING_ANSWERS = ['ACEPTAR', 'RAZONAR', 'DESOIR'] as const;
export type MeetingAnswer = (typeof MEETING_ANSWERS)[number];

export interface Meeting {
  puesto: CuriaPost;
  /** Propuesta que trae el prefecto, por id. */
  propuesta: string;
}

export const MISCONDUCTS = ['FILTRA', 'POLEMIZA', 'DESAFIA'] as const;
export type Misconduct = (typeof MISCONDUCTS)[number];

export const CORRECTIONS = ['PRIVADA', 'PUBLICA', 'TOLERAR'] as const;
export type Correction = (typeof CORRECTIONS)[number];

export interface WaywardCase {
  cardinalId: string;
  motivo: Misconduct;
}

export const FRATERNITY_STEPS = ['ADVERTENCIA', 'VISITA', 'COMISARIADO', 'DIALOGO', 'EXCOMUNION'] as const;
export type FraternityStep = (typeof FRATERNITY_STEPS)[number];

export const FRATERNITY_OUTCOMES = ['RECONCILIADA', 'EXCOMULGADA', 'CISMA'] as const;
export type FraternityOutcome = (typeof FRATERNITY_OUTCOMES)[number];

export interface FraternityCase {
  /** De 0 a 100: a 100 consagran obispos sin mandato. */
  rebeldia: number;
  /** Simpatía que despiertan como perseguidos. */
  victimismo: number;
  pasos: FraternityStep[];
  /** Solo un paso por periodo. */
  actuado: boolean;
  desenlace: FraternityOutcome | null;
}

export const GOVERNANCE_EVENTS = ['AMONESTACION', 'EXCOMUNION', 'RECONCILIACION', 'CISMA', 'DISCOLO'] as const;
export type GovernanceEvent = (typeof GOVERNANCE_EVENTS)[number];

export interface GovernanceState {
  /** Prefecto que espera respuesta en la sala, si lo hay. */
  reunion: Meeting | null;
  /** Prefectos ya recibidos en este periodo. */
  reunidos: CuriaPost[];
  /** Veces que se ha aplicado ya cada propuesta: repetirla rinde menos. */
  aceptadas: Record<string, number>;
  /** Periodos seguidos sin recibir a ninguno. */
  sinReunion: number;
  discolo: WaywardCase | null;
  fraternidad: FraternityCase | null;
  /** Lo ocurrido en el periodo en curso, para la prensa. */
  sucesos: GovernanceEvent[];
  /** Propuestas aceptadas que los prefectos están ejecutando. */
  encargos: Errand[];
  /** Encargos terminados de los que el Papa aún no se ha dado por enterado. */
  informes: ErrandReport[];
  /** Últimas propuestas oídas, para que no se repitan enseguida. */
  recientes: string[];
  /** Última vez que cada prefecto despachó con el Papa y cómo iba entonces su materia. */
  vistos: Partial<Record<CuriaPost, PrefectSeen>>;
}

export type DiagnosisBand = 'bajo' | 'medio' | 'alto';

/** Cómo acaba un encargo. */
export const ERRAND_RESULTS = ['LOGRADO', 'A_MEDIAS', 'MALOGRADO'] as const;
export type ErrandResult = (typeof ERRAND_RESULTS)[number];

/** Una propuesta aceptada: el prefecto se la lleva y vuelve con el resultado. */
export interface Errand {
  puesto: CuriaPost;
  propuesta: string;
  /** Turno en que rinde cuentas. */
  vence: number;
  /** Cuánto puede dar de sí: repetir una medida rinde menos. */
  fuerza: number;
}

export interface ErrandReport {
  puesto: CuriaPost;
  propuesta: string;
  resultado: ErrandResult;
  turno: number;
}

export interface PrefectSeen {
  turno: number;
  tramo: DiagnosisBand;
  /** Suceso del que ya habló en ese despacho: no vuelve a escribir por lo mismo. */
  asunto?: string | null;
}

/** Por qué un prefecto pide audiencia por correo. */
export const PREFECT_MOTIVES = ['ESCANDALO', 'DEFICIT', 'LLAMADA', 'FRATERNIDAD', 'DISCOLO', 'REGION', 'EMPEORA', 'MEJORA', 'SILENCIO'] as const;
export type PrefectMotiveId = (typeof PREFECT_MOTIVES)[number];

export interface PrefectMotive {
  id: PrefectMotiveId;
  /** País, región o cardenal al que se refiere, si el motivo lo tiene. */
  sujeto?: string;
  /** Periodos sin despachar, para el motivo SILENCIO. */
  periodos?: number;
}

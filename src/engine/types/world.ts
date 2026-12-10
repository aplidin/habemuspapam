import type { EconomyState } from './economy';
import type { InfoState } from './info';
import type { GovernanceState } from './governance';
import type { HouseholdState } from './household';
import type { LawState } from './laws';
import type { PhoneState } from './phone';
import type { LanguageId, Percent, RegionId } from './common';
import type { PlayerProfile } from './player';

/* ---------- Máquina de estados en 3 actos ---------- */

export const ACTS = [
  'ACT_1_CONCLAVE',
  'ACT_2_HUNDRED_DAYS',
  'ACT_3_PONTIFICATE',
  'EPILOGUE',
] as const;
export type Act = (typeof ACTS)[number];

/* ---------- Métricas globales ---------- */

export const METRIC_IDS = [
  'comunionEclesial',
  'credibilidadMoral',
  'finanzasObolo',
  'cohesionCurial',
  'riesgoFiltracionVatileaks',
  'claridadDoctrinal',
] as const;
export type MetricId = (typeof METRIC_IDS)[number];
export type Metrics = Record<MetricId, Percent>;

/* ---------- Regiones ---------- */

export interface RegionState {
  vitalidadVocacional: Percent;
  tensionDoctrinal: Percent;
  libertadReligiosa: Percent;
}

/* ---------- Colegio Cardenalicio ---------- */

export const BLOCS = [
  'CONTINUISTA_LEONINO',
  'SUR_GLOBAL',
  'SINODAL',
  'CURIAL',
  'CONTEMPLATIVO',
] as const;
export type Bloc = (typeof BLOCS)[number];

export const TEMPERAMENTS = [
  'CONCILIADOR',
  'INTRANSIGENTE',
  'PRAGMATICO',
  'MISTICO',
  'AMBICIOSO',
] as const;
export type Temperament = (typeof TEMPERAMENTS)[number];

export interface CardinalPersonality {
  temperamento: Temperament;
  /** Resistencia a pactos ilícitos. */
  integridad: Percent;
  /** Capacidad de guardar un secreto; a menor valor, mayor riesgo de filtración. */
  discrecion: Percent;
  /** Retrato breve en una frase, para dosieres y diálogos. */
  rasgo: string;
}

export const PACT_KINDS = [
  'CARGO_CURIAL',
  'CAPELO_CARDENALICIO',
  'LINEA_DOCTRINAL',
  'FAVOR_FINANCIERO',
  'SEDE_EPISCOPAL',
] as const;
export type PactKind = (typeof PACT_KINDS)[number];

/** Promesa contraída durante el Cónclave que vence en el Acto II. */
export interface PactumDebt {
  id: string;
  tipo: PactKind;
  descripcion: string;
  contraidaEnTurno: number;
  /** Simonía u otro pacto prohibido por la constitución apostólica. */
  ilicita: boolean;
  saldada: boolean;
}

export interface Cardinal {
  id: string;
  nombre: string;
  /** Sede o cargo por el que se le conoce. */
  sede: string;
  region: RegionId;
  edad: number;
  bloque: Bloc;
  personalidad: CardinalPersonality;
  idiomas: LanguageId[];
  /** Electores que siguen su indicación de voto. */
  votosArrastrados: number;
  /** Disposición hacia el jugador, de -100 (hostil) a 100 (aliado). */
  afinidadJugador: number;
  pactumDebt: PactumDebt[];
}

/* ---------- Curia ---------- */

export const CURIA_POSTS = [
  'SECRETARIO_DE_ESTADO',
  'DOCTRINA_DE_LA_FE',
  'OBISPOS',
  'ECONOMIA',
  'EVANGELIZACION',
] as const;
export type CuriaPost = (typeof CURIA_POSTS)[number];

export const APPOINTMENT_STATUSES = [
  'DONEC_ALITER_PROVIDEATUR',
  'CONFIRMADO',
  'RENOVADO',
  'VACANTE',
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export interface CuriaAppointment {
  puesto: CuriaPost;
  /** Id del cardenal titular si pertenece a los 18 líderes; `null` si no. */
  titularId: string | null;
  titularNombre: string;
  lealtad: Percent;
  competencia: Percent;
  estatus: AppointmentStatus;
  /** Semanas que le faltan al titular para rendir a pleno: recién llegado, rinde menos. */
  rodaje: number;
}

/* ---------- Estado del mundo y de la partida ---------- */

export interface WorldState {
  act: Act;
  /**
   * Acto I: número de escrutinio (0 = Congregaciones Generales).
   * Acto II: semana 1-14. Acto III: trimestre transcurrido.
   */
  turn: number;
  metrics: Metrics;
  regions: Record<RegionId, RegionState>;
  collegeOfCardinals: Cardinal[];
  curiaAppointments: Record<CuriaPost, CuriaAppointment>;
}

export interface ChronicleEntry {
  act: Act;
  turn: number;
  texto: string;
}

/* ---------- Acto I: etapas previas al encierro ---------- */

export const CONCLAVE_STAGES = [
  'BRIEFING',
  'CREATION',
  'CONGREGATIONS',
  'EVE',
  'SCRUTINY',
  'SMOKE',
  'NIGHT',
  'ELECTED_OTHER',
  'TEARS',
  'HABEMUS',
] as const;
/**
 * BRIEFING: informe de la Sede Vacante. CREATION: el jugador crea a su cardenal.
 * CONGREGATIONS: prepara su intervención. EVE: vísperas del encierro.
 * SCRUTINY: el jugador deposita su papeleta. SMOKE: fumata negra y recuento.
 * NIGHT: conversaciones en Santa Marta. ELECTED_OTHER: ha sido elegido otro cardenal.
 * TEARS: Sala de las Lágrimas. HABEMUS: anuncio desde la logia.
 */
export type ConclaveStage = (typeof CONCLAVE_STAGES)[number];

export const SPEECH_DURATIONS = ['BREVE', 'MEDIDO', 'EXTENSO'] as const;
export type SpeechDuration = (typeof SPEECH_DURATIONS)[number];

export interface SpeechChoices {
  /** Pasaje elegido en cada sección: id de sección → id de opción. */
  pasajes: Record<string, string>;
  idioma: LanguageId;
  duracion: SpeechDuration;
}

export interface CardinalReaction {
  id: string;
  /** Cambio de afinidad provocado por el discurso. */
  delta: number;
  /** `false` si lo siguió por el intérprete. */
  entendio: boolean;
}

export interface SpeechReport {
  eleccion: SpeechChoices;
  reaccionBloques: Record<Bloc, number>;
  reaccionCardenales: CardinalReaction[];
  ambicionDelta: number;
  pazDelta: number;
}

/** Identificador del jugador como candidato; los cardenales usan su propio id. */
export const PLAYER_CANDIDATE = 'PLAYER';

export interface ScrutinyResult {
  turn: number;
  /** Votos por candidato (id de cardenal o PLAYER_CANDIDATE). */
  votos: Record<string, number>;
  elegido: string | null;
  votoJugador: string;
}

export const NIGHT_ACTIONS = ['ESCUCHAR', 'PEDIR_APOYO', 'RECOMENDAR', 'PACTO', 'ORAR'] as const;
export type NightAction = (typeof NIGHT_ACTIONS)[number];

export interface NightEvent {
  /** `null` cuando el jugador se retira a rezar. */
  cardinalId: string | null;
  accion: NightAction;
  exito: boolean;
  /** Candidato recomendado, si la acción fue RECOMENDAR. */
  candidato: string | null;
  /** La conversación ha trascendido. */
  filtrado: boolean;
}

export interface NightState {
  /** Conversaciones que aún caben esta noche. */
  acciones: number;
  eventos: NightEvent[];
}

export interface ConclaveState {
  stage: ConclaveStage;
  discurso: SpeechReport | null;
  /** A quién piensa votar cada líder: id de cardenal → id de candidato. */
  intenciones: Record<string, string>;
  /** Líderes atados al jugador por un pacto: ya no reconsideran. */
  comprometidos: string[];
  /** Líderes cuya intención conoce el jugador. */
  conocidos: string[];
  escrutinios: ScrutinyResult[];
  noche: NightState;
  /** Líderes que cambiaron de candidato en la última madrugada. */
  cambios: number;
  elegido: string | null;
  /** El jugador continúa la partida encarnando al cardenal elegido. */
  asumido: boolean;
}

/* ---------- Acto II: el Escritorio Pontificio ---------- */

export interface PendingDossier {
  id: string;
  /** Semana en que llegó a la bandeja. */
  llegada: number;
  /** Última semana en que puede despacharse. */
  vence: number;
}

export interface ResolvedDossier {
  id: string;
  /** Opción firmada; `null` si venció sin respuesta. */
  opcion: string | null;
  semana: number;
}

export const REPORT_KEYS = [
  'DOSIER_VENCIDO',
  'CURIA_MEJORA',
  'CURIA_EMPEORA',
  'CURIA_VACANTE',
  'CURIA_PROVISIONAL',
  'CURIA_DESLEAL',
  'DEUDA_RECLAMA',
  'FATIGA',
  'SIN_ORACION',
  'FILTRACION',
  'AUDIENCIA_DESATENDIDA',
  'CRISIS_ETAPA',
  'CRISIS_SILENCIO',
  'CRISIS_DESENLACE',
  'ASUNTO_VENCIDO',
  'REGENCIA',
  'CURIA_SOSTIENE',
  'FRAGILIDAD',
  'CUMPLEANOS',
  'ACHAQUE',
] as const;
export type ReportKey = (typeof REPORT_KEYS)[number];

/** Línea del parte semanal: la clave elige el texto y `ref` lo concreta. */
export interface ReportEntry {
  clave: ReportKey;
  ref: string | null;
}

export const DEBT_VERDICTS = ['HONRAR', 'ROMPER'] as const;
export type DebtVerdict = (typeof DEBT_VERDICTS)[number];

export interface EncyclicalState {
  tema: string | null;
  redaccion: string | null;
  alcance: string | null;
  /** Sesiones de trabajo dedicadas al borrador. */
  progreso: number;
  publicada: boolean;
}

export const CRISIS_TRACKS = ['DIPLOMATICA', 'PUBLICA', 'CANONICA'] as const;
export type CrisisTrack = (typeof CRISIS_TRACKS)[number];

export interface CrisisState {
  id: string;
  /** Avance acumulado en cada vía de resolución. */
  puntos: Record<CrisisTrack, number>;
  acciones: { semana: number; accion: string }[];
  /** El Papa ya ha movido ficha esta semana. */
  actuado: boolean;
  /** Id del desenlace; `null` mientras la crisis sigue abierta. */
  desenlace: string | null;
}

export interface HundredDaysState {
  /** Bloques de tiempo que quedan esta semana. */
  bloques: number;
  /** El Papa ha reservado tiempo para la oración esta semana. */
  oracion: boolean;
  bandeja: PendingDossier[];
  resueltos: ResolvedDossier[];
  /** Lo ocurrido al cerrar la semana anterior. */
  parte: ReportEntry[];
  /** Métricas al sentarse por primera vez, para el balance final. */
  inicio: Metrics;
  deudasHonradas: number;
  deudasRotas: number;
  /** Se han cumplido los cien días. */
  cerrado: boolean;
  /** Regiones a las que el Papa ya ha dedicado tiempo esta semana. */
  regionesAtendidas: RegionId[];
  /** Solicitud de audiencia de esta semana; `null` si no hay o ya se atendió. */
  audiencia: string | null;
  audienciasVistas: string[];
  /** Cardenales recibidos esta semana. */
  cardenalesRecibidos: string[];
  enciclica: EncyclicalState;
  crisis: CrisisState | null;
}

/* ---------- Acto III: el pontificado pleno ---------- */

/** Asunto que reclama al Papa este trimestre. */
export interface QuarterMatter {
  plantilla: string;
  /** Región a la que afecta; `null` si es un asunto de toda la Iglesia. */
  region: RegionId | null;
}

/** Viaje apostólico en curso: la rueda de prensa del avión. */
export interface TripState {
  region: RegionId;
  preguntas: string[];
  respuestas: string[];
}

/** Cardenal creado por el jugador en un consistorio. */
export interface CreatedCardinal {
  id: string;
  nombre: string;
  region: RegionId;
  bloque: Bloc;
  turno: number;
}

export const PONTIFICATE_ENDS = ['MUERTE', 'RENUNCIA'] as const;
export type PontificateEnd = (typeof PONTIFICATE_ENDS)[number];

/** Sínodo o concilio en marcha. */
export interface AssemblyState {
  id: string;
  /** Fases ya celebradas (0 a 4). */
  fase: number;
  /** Suma de la audacia de las decisiones tomadas. */
  audacia: number;
  /** Ya ha dado un paso este trimestre. */
  avanzado: boolean;
}

export const COUNCIL_OUTCOMES = ['FECUNDO', 'DIVIDIDO'] as const;
export type CouncilOutcome = (typeof COUNCIL_OUTCOMES)[number];

export interface PontificateState {
  /** Bloques de tiempo que quedan este trimestre. */
  bloques: number;
  /** Bloques con que empezó el trimestre: menguan con la salud y la edad. */
  bloquesTotales: number;
  oracion: boolean;
  asunto: QuarterMatter | null;
  /** Último asunto planteado, para no repetirlo dos trimestres seguidos. */
  ultimoAsunto: string | null;
  parte: ReportEntry[];
  viaje: TripState | null;
  /** Ya ha viajado este trimestre. */
  viajeHecho: boolean;
  viajes: { region: RegionId; turno: number }[];
  /** Ya ha celebrado consistorio este año. */
  consistorioHecho: boolean;
  creados: CreatedCardinal[];
  /** La Curia gobierna en nombre de un Papa que ya no llega a todo. */
  regente: boolean;
  /** Autoridad espiritual que da el testimonio de la fragilidad (0-100). */
  autoridad: number;
  fin: PontificateEnd | null;
  /** Métricas al empezar el Acto III, para el balance. */
  inicio: Metrics;
  asamblea: AssemblyState | null;
  /** Sínodos (y concilio) ya clausurados. */
  asambleasCelebradas: string[];
  concilio: CouncilOutcome | null;
}

/* ---------- Epílogo ---------- */

export const SUCCESSION_LINES = ['CONTINUIDAD', 'TRANSICION', 'RUPTURA'] as const;
export type SuccessionLine = (typeof SUCCESSION_LINES)[number];

export const CAUSE_VERDICTS = ['ABIERTA', 'EN_ESPERA', 'NINGUNA'] as const;
export type CauseVerdict = (typeof CAUSE_VERDICTS)[number];

/** Línea de la crónica: la clave elige el texto y `ref` lo concreta. */
export interface ChronicleLine {
  clave: string;
  ref: string | null;
}

export interface EpilogueState {
  sucesor: { nombre: string; bloque: Bloc; linea: SuccessionLine; propio: boolean };
  /** Peso de cada bloque en el cónclave siguiente, en tanto por ciento. */
  reparto: Record<Bloc, number>;
  cronica: ChronicleLine[];
  causa: CauseVerdict;
}

export interface GameState {
  /** `null` hasta que el jugador crea a su cardenal elector. */
  player: PlayerProfile | null;
  world: WorldState;
  conclave: ConclaveState;
  /** `null` hasta que el Papa se sienta por primera vez al escritorio. */
  hundredDays: HundredDaysState | null;
  /** `null` hasta que comienza el Acto III. */
  pontificate: PontificateState | null;
  /** `null` hasta que el pontificado ha terminado y se abre la crónica. */
  epilogo: EpilogueState | null;
  /** Hacienda de la Santa Sede; `null` hasta que el Papa abre los libros por primera vez. */
  economy: EconomyState | null;
  /** Prensa oficial y despachos; `null` hasta el primer cierre de periodo. */
  info: InfoState | null;
  /** Prefectos, díscolos y fraternidades; `null` hasta que hace falta. */
  gobierno: GovernanceState | null;
  /** Casa Pontificia; `null` hasta que el Papa la usa por primera vez. */
  casa: HouseholdState | null;
  /** La línea directa con los jefes de Estado. `null` hasta que se usa por primera vez. */
  telefono: PhoneState | null;
  /** Constituciones apostólicas. `null` hasta que el Papa inicia la primera. */
  leyes: LawState | null;
  /** Semilla del generador pseudoaleatorio: hace reproducible cada partida. */
  rngSeed: number;
  chronicle: ChronicleEntry[];
}

/* ---------- Contenido narrativo (lo aporta src/data) ---------- */

export interface ConclaveConfig {
  totalElectores: number;
  /** Fracción necesaria para la elección válida. */
  mayoriaRequerida: number;
  umbralAmbicion: Percent;
}

export interface GlossaryEntry {
  id: string;
  termino: string;
  /** Lengua de origen del término, para marcarlo correctamente. */
  lengua: 'la' | 'it' | 'de' | 'es';
  definicion: string;
}


import type { DraftQuality, LawScope, LawSubject } from './laws';
import type { BudgetLevel, BudgetLine, LedgerKey, Portfolio, Reform } from './economy';
import type { Correction, DiagnosisBand, FraternityOutcome, FraternityStep, Misconduct } from './governance';
import type { PapalArms, PapalCrest } from './heraldry';
import type { Advisor, Confession, GuardLevel, Incident, Popemobile } from './household';
import type { LanguageId, RegionId } from './common';
import type { Background, PlayerAttributes, Residence } from './player';
import type {
  Bloc,
  Cardinal,
  CrisisTrack,
  ConclaveConfig,
  CuriaAppointment,
  CuriaPost,
  MetricId,
  Metrics,
  PactKind,
  RegionState,
  SpeechDuration,
  Temperament,
} from './world';

/* ---------- Creación del cardenal elector ---------- */

export interface BackgroundDef {
  id: Background;
  nombre: string;
  descripcion: string;
  /** Atributos de partida (1-10) antes de repartir puntos libres. */
  atributos: PlayerAttributes;
  idiomasFijos: LanguageId[];
  /** Idiomas adicionales que el jugador puede elegir. */
  idiomasLibres: number;
  ambicion: number;
  pazInterior: number;
  /** Simpatía o recelo de partida de cada bloque hacia este perfil. */
  afinidadBloques: Partial<Record<Bloc, number>>;
}

export interface OriginDef {
  region: RegionId;
  lenguasMaternas: LanguageId[];
}

/** Tramo de edad: se aplica el primero cuyo `hasta` no se supere. */
export interface AgeBand {
  hasta: number;
  salud: number;
  ambicion: number;
  pazInterior: number;
  nota: string;
}

export interface CreationContent {
  puntosLibres: number;
  trasfondos: BackgroundDef[];
  origenes: OriginDef[];
  edades: AgeBand[];
  afinidad: {
    mismaRegion: number;
    porIdiomaComun: number;
    maxIdiomasComunes: number;
    sinIdiomaComun: number;
  };
}

/** Lo que el jugador decide en el asistente de creación. */
export interface CardinalDraft {
  nombreSecular: string;
  edad: number;
  origenRegional: RegionId;
  trasfondo: Background;
  lenguaMaterna: LanguageId;
  idiomasElegidos: LanguageId[];
  /** Puntos libres añadidos a cada atributo. */
  puntos: PlayerAttributes;
}

/* ---------- Discurso en las Congregaciones Generales ---------- */

export interface SpeechOption {
  id: string;
  titulo: string;
  /** El pasaje tal como se pronuncia. */
  texto: string;
  bloques: Partial<Record<Bloc, number>>;
  /** Atributo que da fuerza al pasaje: a más valor, mejor acogida. */
  atributo?: keyof PlayerAttributes;
  ambicion?: number;
  pazInterior?: number;
  /** Trasfondos para los que este pasaje nace de la propia experiencia. */
  convicciones?: Background[];
  /** Si coincide con el trasfondo del orador, suena a candidatura. */
  autorretrato?: Background;
}

export interface SpeechSection {
  id: string;
  titulo: string;
  pregunta: string;
  opciones: SpeechOption[];
}

export interface SpeechDurationDef {
  id: SpeechDuration;
  nombre: string;
  descripcion: string;
  /** Multiplicador de la acogida favorable. */
  alcance: number;
  ambicion: number;
  bloques: Partial<Record<Bloc, number>>;
}

export interface SpeechContent {
  secciones: SpeechSection[];
  duraciones: SpeechDurationDef[];
  /** Fracción del efecto que llega a quien escucha por el intérprete. */
  factorInterprete: number;
  ambicionAutorretrato: number;
  pazPorConviccion: number;
  pazSinConviccion: number;
  /** Cuánto pesa una ofensa según el temperamento de quien escucha. */
  agravio: Partial<Record<Temperament, number>>;
}

/* ---------- Cónclave: votaciones y noches ---------- */

export interface PactOffer {
  tipo: PactKind;
  /** Lo que el jugador promete, tal como quedará anotado en la deuda. */
  descripcion: string;
  /** Simonía en sentido estricto: cargos, capelos o dinero a cambio del voto. */
  ilicita: boolean;
}

export interface ConclaveRules {
  accionesPorNoche: number;
  /** Probabilidad de que un seguidor vote lo que indica su líder. */
  lealtadSeguidores: number;
  /** Afinidad a partir de la cual un líder entra ya decidido por el jugador. */
  umbralAdhesionInicial: number;
  /** Simpatía de cada bloque (fila) hacia un candidato de otro bloque (columna). */
  compat: Record<Bloc, Record<Bloc, number>>;
  inercia: number;
  orgulloBase: number;
  orgullo: Partial<Record<Temperament, number>>;
  /** Peso de cada voto ya obtenido: base y aumento por escrutinio (cansancio). */
  pesoMomentoBase: number;
  pesoMomentoPorTurno: number;
  pesoAfinidad: number;
  /** Fracción del empuje del jugador que los demás líderes dan por buena. */
  receloAlFavorito: number;
  castigoAmbicion: number;
  /** Votos mínimos para que un candidato se considere viable. */
  votosViables: number;
  /** Desde este escrutinio solo cuentan los dos más votados. */
  balotajeDesde: number;
  /** Desde este escrutinio el Colegio cierra filas con el más votado. */
  cierreDesde: number;
  noche: {
    votoPropioPaz: number;
    sinLengua: number;
    escuchar: { afinidad: number; porPastoral: number };
    pedir: {
      umbral: number;
      porDiplomacia: number;
      porVoto: number;
      ambicion: number;
      ambicionFallo: number;
      afinidadExito: number;
      afinidadFallo: number;
    };
    recomendar: { umbral: number; porDiplomacia: number; ambicion: number; pazInterior: number };
    pacto: {
      integridadMaxima: number;
      pazInterior: number;
      ambicion: number;
      rechazoAfinidad: number;
      rechazoAmbicion: number;
    };
    orar: { pazInterior: number; ambicion: number };
    /** Por debajo de esta discreción, el cardenal lo cuenta. */
    discrecionMinima: number;
    filtracionAmbicion: number;
    filtracionRiesgo: number;
  };
  pactos: Record<Bloc, PactOffer>;
}

/* ---------- Aceptación: Sala de las Lágrimas ---------- */

/** Consecuencia de una decisión: lo que mueve en la Iglesia y en el Papa. */
export interface Effect {
  metrics?: Partial<Metrics>;
  /** Cambio de afinidad de los cardenales de cada bloque. */
  bloques?: Partial<Record<Bloc, number>>;
  regiones?: Partial<Record<RegionId, Partial<RegionState>>>;
  pazInterior?: number;
  saludFisica?: number;
  /** Cambio de lealtad de todos los jefes de dicasterio. */
  curiaLealtad?: number;
}

export type AccessionEffect = Effect;

export interface PapalNameDef extends AccessionEffect {
  id: string;
  /** Nombre con su ordinal; vacío en la opción de nombre inédito. */
  nombre: string;
  evocacion: string;
  /** El jugador escribe el nombre. */
  libre?: boolean;
}

export interface MottoDef extends AccessionEffect {
  id: string;
  lema: string;
  traduccion: string;
}

export interface ResidenceDef extends AccessionEffect {
  id: Residence;
  nombre: string;
  descripcion: string;
}

export interface BlessingDef extends AccessionEffect {
  id: string;
  titulo: string;
  texto: string;
}

/** Signo tradicional que el elegido puede llevar o dejar al salir a la logia. */
export interface PapalSignDef extends AccessionEffect {
  id: string;
  nombre: string;
  descripcion: string;
}

export interface AccessionContent {
  /** Vestiduras y signos del primer saludo. */
  signos: PapalSignDef[];
  /** Lo que se lee si el elegido sale sin ninguno de ellos. */
  sinSignos: AccessionEffect;
  /** Lo que dice de un Papa el timbre de su escudo. */
  timbres: Record<PapalCrest, AccessionEffect>;
  nombres: PapalNameDef[];
  lemas: MottoDef[];
  residencias: ResidenceDef[];
  bendiciones: BlessingDef[];
  /** Trayectoria que se atribuye al elegido de cada bloque si el jugador lo encarna. */
  espiritu: Record<Bloc, Background>;
  /** Simpatía extra de quienes votaban al elegido cuando el jugador lo encarna. */
  gratitudElectores: number;
}

export interface AccessionChoices {
  nombreId: string;
  /** Solo se usa si el nombre elegido es libre. */
  nombrePropio: string;
  lemaId: string;
  residencia: Residence;
  bendicionId: string;
  /** Escudo que el elegido compone para su pontificado. */
  escudo: PapalArms;
  /** Signos tradicionales con los que sale a la logia. */
  signos: string[];
}

/* ---------- Acto II: dosieres, Curia y deudas ---------- */

export interface DossierOption {
  id: string;
  titulo: string;
  texto: string;
  efecto: Effect;
}

export interface DossierDef {
  id: string;
  titulo: string;
  /** Quién lo envía. */
  remitente: string;
  texto: string;
  /** Semanas entre las que puede llegar. */
  desde: number;
  hasta: number;
  /** Semanas de margen para responder. */
  plazo: number;
  /** Llega siempre en su primera semana posible. */
  fijo?: boolean;
  condicion?: { deudas?: boolean; filtracionMinima?: number };
  opciones: DossierOption[];
  /** Lo que ocurre si vence sin respuesta. */
  siSeIgnora: Effect;
}

/** Efecto de saldar o romper una promesa del Cónclave. */
export interface DebtSettlement extends Effect {
  afinidadAcreedor?: number;
  /** Cambio de afinidad del bloque al que pertenece el acreedor. */
  bloqueAcreedor?: number;
}

export interface DeskRules {
  semanas: number;
  bloquesPorSemana: number;
  /** Dosieres que llegan cada semana (índice 0 = semana 1). */
  llegadas: number[];
  oracion: Effect;
  descanso: Effect;
  /** Paz interior que se pierde en una semana sin oración. */
  sinOracionPaz: number;
  desgaste: {
    /** Salud que cuesta cada semana de gobierno. */
    base: number;
    /** Bloques trabajados a partir de los cuales la semana agota. */
    semanaLlena: number;
    fatiga: number;
    edadFragil: number;
    extraEdad: number;
  };
  curia: {
    confirmar: { lealtad: number; cohesion: number };
    relevo: {
      afinidadCesado: number;
      cohesion: number;
      rodaje: number;
      penalizacionRodaje: number;
      lealtadBase: number;
      lealtadPorAfinidad: number;
      aptitudBase: number;
      aptitudPorIntegridad: number;
    };
    /** Lealtad que pierde cada semana un titular mantenido en provisional. */
    provisionalLealtad: number;
    metricaPorPuesto: Record<CuriaPost, MetricId>;
    /** Cada cuántas semanas se nota la mano de cada prefecto. */
    cadencia: number;
    competenciaAlta: number;
    competenciaBaja: number;
    vacante: number;
    lealtadDesleal: number;
    riesgoDesleal: number;
    /** Idoneidad de cada bloque para cada dicasterio. */
    encaje: Record<CuriaPost, Partial<Record<Bloc, number>>>;
  };
  deudas: {
    /** Semana a partir de la cual los acreedores empiezan a reclamar. */
    plazo: number;
    afinidadSemanal: number;
    riesgoSemanal: number;
    liquidacion: Record<PactKind, Record<'HONRAR' | 'ROMPER', DebtSettlement>>;
  };
  filtracion: { umbral: number; credibilidad: number; alivio: number };
  /** Audiencia con un cardenal llamado por el Papa. */
  audienciaCardenal: { afinidad: number; porPastoral: number; lealtad: number };
}

/* ---------- Acto II: mundo, audiencias, encíclica y crisis ---------- */

export interface RegionActionDef {
  id: string;
  titulo: string;
  texto: string;
  /** Talento del Papa que da fuerza al gesto. */
  atributo: keyof PlayerAttributes;
  /** Lo que mueve en la región atendida. */
  efectoRegion: Partial<RegionState>;
  /** Coste o efecto fuera de la región. */
  efecto: Effect;
}

export interface AudienceDef {
  id: string;
  visitante: string;
  texto: string;
  desde: number;
  hasta: number;
  opciones: DossierOption[];
  siNoSeRecibe: Effect;
}

export interface EncyclicalThemeDef {
  id: string;
  /** Título en latín, por sus primeras palabras. */
  titulo: string;
  asunto: string;
  texto: string;
  atributo: keyof PlayerAttributes;
  efecto: Effect;
}

export interface EncyclicalChoiceDef {
  id: string;
  titulo: string;
  texto: string;
  efecto: Effect;
  /** Multiplica el efecto del tema (solo en las opciones de alcance). */
  intensidad?: number;
}

export interface EncyclicalContent {
  /** Sesiones de trabajo necesarias para promulgarla. */
  sesiones: number;
  /** Sesión a partir de la cual hay que haber decidido quién la redacta. */
  umbralRedaccion: number;
  /** Sesión a partir de la cual hay que haber decidido su alcance. */
  umbralAlcance: number;
  temas: EncyclicalThemeDef[];
  redacciones: EncyclicalChoiceDef[];
  alcances: EncyclicalChoiceDef[];
}

export interface CrisisStageDef {
  semana: number;
  titulo: string;
  texto: string;
}

export interface CrisisActionDef {
  id: string;
  via: CrisisTrack;
  titulo: string;
  texto: string;
  /** Primera semana en que está disponible. */
  desde: number;
  bloques: number;
  puntos: number;
  atributo?: keyof PlayerAttributes;
  /** El resultado depende también del Secretario de Estado. */
  usaSecretario?: boolean;
  unaVez?: boolean;
  efecto: Effect;
}

export interface CrisisOutcomeDef {
  id: string;
  /** Vía que conduce a este desenlace; `null` para el desenlace por defecto. */
  via: CrisisTrack | null;
  titulo: string;
  texto: string;
  efecto: Effect;
}

export interface CrisisDef {
  id: string;
  titulo: string;
  region: RegionId;
  desde: number;
  hasta: number;
  /** Puntos que una vía necesita para decidir el desenlace. */
  umbral: number;
  etapas: CrisisStageDef[];
  acciones: CrisisActionDef[];
  desenlaces: CrisisOutcomeDef[];
  /** Lo que cuesta una semana de crisis sin mover ficha. */
  silencio: Effect;
  /** Deterioro de cada semana que la crisis sigue abierta. */
  desgaste: Effect;
}

/* ---------- Acto III: el pontificado pleno ---------- */

export interface MatterOption {
  id: string;
  titulo: string;
  texto: string;
  efecto: Effect;
  /** Lo que mueve en la región afectada, si el asunto es regional. */
  efectoRegion?: Partial<RegionState>;
}

/** Plantilla de asunto trimestral: se instancia sobre la región o métrica que peor va. */
export interface MatterTemplate {
  id: string;
  /** Qué problema la desencadena. */
  motivo: keyof RegionState | MetricId;
  titulo: string;
  /** Admite {region}. */
  texto: string;
  opciones: MatterOption[];
  siSeIgnora: Effect;
  siSeIgnoraRegion?: Partial<RegionState>;
}

export interface PressQuestion {
  id: string;
  pregunta: string;
  opciones: DossierOption[];
}

export interface CardinalCandidate {
  id: string;
  nombre: string;
  sede: string;
  region: RegionId;
  bloque: Bloc;
}

export interface PontificateRules {
  bloquesBase: number;
  bloquesMinimos: number;
  /** Bloques que se pierden por debajo de cada nivel de salud. */
  mermaSalud: { bajo: number; menos: number }[];
  /** Bloques que se pierden a partir de cierta edad. */
  mermaEdad: { desde: number; menos: number };
  /** Salud que cuesta cada trimestre, más el extra del tramo de edad alcanzado. */
  desgaste: { base: number; tramos: { edad: number; extra: number }[] };
  /** La salud no puede superar un techo que baja con cada año cumplido. */
  techoSalud: { desde: number; porAnio: number };
  /** Achaques: probabilidad trimestral que crece con la edad, y lo que cuestan. */
  achaque: { desde: number; porAnio: number; salud: number };
  /** Lo que el simple paso del tiempo desgasta cada trimestre. */
  erosion: Effect;
  oracion: Effect;
  descanso: Effect;
  sinOracionPaz: number;
  viaje: {
    bloques: number;
    salud: number;
    edadFragil: number;
    saludExtra: number;
    preguntas: number;
    atributo: keyof PlayerAttributes;
    efectoRegion: Partial<RegionState>;
  };
  consistorio: {
    bloques: number;
    maximo: number;
    afinidadBloque: number;
    vitalidadRegion: number;
  };
  regencia: { bloquesMaximos: number; lealtadMinima: number; efecto: Effect };
  fragilidad: {
    salud: number;
    edad: number;
    autoridad: number;
    umbral: number;
    efecto: Effect;
  };
  /** Por debajo de este valor, una métrica o indicador regional es un problema. */
  umbralProblema: number;
}

/* ---------- Sínodos, concilio, renuncia y epílogo ---------- */

export interface AssemblyDef {
  id: string;
  titulo: string;
  texto: string;
  /** Es un concilio ecuménico: solo cabe uno por pontificado. */
  concilio?: boolean;
  /** Bloques y salud que cuesta cada paso. */
  bloques: number;
  salud: number;
  /** Multiplica el efecto de clausura. */
  escala: number;
  efecto: Effect;
}

export interface AssemblyOption extends DossierOption {
  /** Positiva abre; negativa acota. */
  audacia: number;
}

export interface AssemblyPhaseDef {
  titulo: string;
  texto: string;
  opciones: AssemblyOption[];
}

export interface AssemblyContent {
  temas: AssemblyDef[];
  fases: AssemblyPhaseDef[];
  /** Cuánto amplía (o reduce) el fruto cada punto de audacia. */
  porAudacia: number;
  /** Coste por cada punto de audacia positiva o negativa acumulada. */
  audaz: Effect;
  cauto: Effect;
  concilio: { umbralComunion: number; fecundo: Effect; dividido: Effect };
}

export interface EpilogueRules {
  /** Paz interior mínima para renunciar en libertad. */
  renunciaPazMinima: number;
  edadElector: number;
  /** Electores afines que representa cada cardenal creado por el jugador. */
  votosPorCreado: number;
  /** Fracción de seguidores que pierde cada líder heredado por año transcurrido. */
  desgasteSeguidores: number;
  /** Afinidad media del bloque vencedor que separa continuidad, transición y ruptura. */
  umbralContinuidad: number;
  umbralAlto: number;
  umbralBajo: number;
  causa: {
    base: number;
    porPaz: number;
    porCredibilidad: number;
    porAutoridad: number;
    porPactoIlicito: number;
    porDeudaHonrada: number;
    porRenuncia: number;
    abierta: number;
    espera: number;
  };
}

/* ---------- Contenido completo ---------- */

export interface ChronicleTemplates {
  sedeVacante: string;
  /** Admite la marca {nombre}. */
  llegada: string;
  discurso: string;
  encierro: string;
  /** Admite {turno}. */
  fumataNegra: string;
  /** Admite {nombre} y {turno}. */
  eleccion: string;
  /** Admite {nombre}. */
  espiritu: string;
  /** Admite {nombre}. */
  aceptacion: string;
  /** Admite {nombre}. */
  nombramiento: string;
  cienDias: string;
  /** Admite {titulo}. */
  enciclica: string;
  /** Admite {titulo}. */
  constitucion: Record<LawSubject, string>;
  crisisEstalla: string;
  /** Admite {titulo}. */
  crisisDesenlace: string;
  actoTres: string;
  viaje: string;
  /** Admite {n}. */
  consistorio: string;
  /** Admite {edad}. */
  muerte: string;
  /** Admite {titulo}. */
  convocatoria: string;
  /** Admite {titulo}. */
  clausura: string;
  /** Admite {edad}. */
  renuncia: string;
}

/** Todo lo que el motor necesita para fundar y hacer avanzar una partida. */
export interface GameContent {
  conclave: ConclaveConfig;
  initialMetrics: Metrics;
  initialRegions: Record<RegionId, RegionState>;
  cardinals: Cardinal[];
  curia: Record<CuriaPost, CuriaAppointment>;
  creation: CreationContent;
  speech: SpeechContent;
  rules: ConclaveRules;
  accession: AccessionContent;
  desk: DeskRules;
  dossiers: DossierDef[];
  regionActions: RegionActionDef[];
  audiences: AudienceDef[];
  encyclical: EncyclicalContent;
  crisis: CrisisDef;
  pontificate: PontificateRules;
  matters: MatterTemplate[];
  press: PressQuestion[];
  candidates: CardinalCandidate[];
  assemblies: AssemblyContent;
  epilogue: EpilogueRules;
  economy: EconomyRules;
  info: InfoRules;
  governance: GovernanceRules;
  household: HouseholdRules;
  phone: PhoneRules;
  constitutions: ConstitutionRules;
  chronicle: ChronicleTemplates;
}

/* ---------- Hacienda ---------- */

export interface PropertyDef {
  id: string;
  nombre: string;
  lugar: string;
  descripcion: string;
  /** Valor de tasación, en millones de euros. */
  valor: number;
  /** Renta neta por semana, en millones; negativa si cuesta mantenerlo. */
  renta: number;
  /** `true` si la Santa Sede lo posee al empezar el pontificado. */
  propio: boolean;
  alVender?: Effect;
  alComprar?: Effect;
}

export interface BudgetLevelDef {
  /** Coste por semana, en millones. */
  coste: number;
  efecto: Effect;
}

export interface PortfolioDef {
  /** Rendimiento esperado por semana, en millones. */
  rendimiento: number;
  /** Cuánto puede desviarse, arriba o abajo. */
  variacion: number;
  /** Probabilidad de escándalo en cada periodo. */
  riesgoEscandalo: number;
  efecto: Effect;
  escandalo: Effect;
}

export interface EconomyRules {
  /** Millones de euros que equivalen a un punto de la hacienda. */
  millonesPorPunto: number;
  /** Semanas de cuentas que pesa cada periodo. */
  escala: { semana: number; trimestre: number };
  /** En el Acto II, las consecuencias del presupuesto llegan cada tantas semanas. */
  cadenciaEfectos: number;
  ingresos: { oboloBase: number; diocesisBase: number; museos: number };
  pensiones: number;
  lineas: Record<BudgetLine, Record<BudgetLevel, BudgetLevelDef>>;
  carteras: Record<Portfolio, PortfolioDef>;
  /** Lo que ocurre cuando hay déficit y ya no quedan reservas: nóminas que no se pagan. */
  quiebra: Effect;
  /** Parte de la tasación que se cobra al vender con prisa. */
  descuentoVenta: number;
  /** Reserva mínima, en puntos, que debe quedar tras una compra. */
  reservaMinima: number;
  inmuebles: PropertyDef[];
  reformas: Record<Reform, ReformDef>;
  /** Con auditoría externa, parte del riesgo de escándalo de la cartera que queda. */
  auditoriaFactorEscandalo: number;
  credito: {
    /** Millones de cada tramo que se pide o se devuelve. */
    tramo: number;
    maximo: number;
    /** Interés por semana de cuentas, sobre la deuda viva. */
    interesSemanal: number;
    alPedir: Effect;
    alLiquidar: Effect;
  };
  saneamientoPensiones: { coste: number; ahorroSemanal: number; efecto: Effect };
  /** Periodos que guarda el historial de cuentas. */
  historial: number;
}

export interface ReformDef {
  /** Cambios semanales en el libro: suben ingresos o gastos según la línea. */
  ajustes: { clave: LedgerKey; semanal: number }[];
  alActivar: Effect;
  alRetirar: Effect;
  /** Consecuencia que se repite mientras la medida siga en vigor. */
  efecto: Effect;
}

/* ---------- Prensa y despachos ---------- */

export interface InfoRules {
  /** Despachos que se descifran por periodo según el presupuesto de nunciaturas. */
  despachosPorNivel: Record<BudgetLevel, number>;
  /** Fuerza extra de un gesto o un viaje cuando se ha leído el despacho de la región. */
  bonoInformado: number;
  /** Cambio de una métrica que merece titular. */
  umbralTitular: number;
  /** Cambio de un indicador regional que el diario calla. */
  umbralRegional: number;
  umbralPersecucion: number;
  umbralFiltraciones: number;
  umbralCuria: number;
  /** Daño mínimo de un indicador para que el nuncio aconseje actuar. */
  umbralConsejo: number;
}

/* ---------- Gobierno de las personas ---------- */

export interface PrefectProposal {
  id: string;
  titulo: string;
  texto: string;
  /** Lo que el propio prefecto admite que puede salir mal. */
  advertencia: string;
  efecto: Effect;
  /** Cómo debe ir su materia para que la proponga; sin ello, la propone siempre. */
  cuando?: DiagnosisBand[];
}

export interface PrefectBrief {
  /** Talento del Papa que permite discutirle con criterio. */
  atributo: keyof PlayerAttributes;
  /** Lo que dice de su cartera según vaya mal, regular o bien. */
  diagnostico: { bajo: string; medio: string; alto: string };
  /** De qué pie cojea: se lee cuando su lealtad es baja. */
  sesgo: string;
  propuestas: PrefectProposal[];
}

export interface CorrectionDef {
  titulo: string;
  texto: string;
  bloques: number;
  efecto: Effect;
  /** Cambio de afinidad del cardenal corregido y de su bloque. */
  afinidad: number;
  bloque: number;
}

export interface FraternityStepDef {
  titulo: string;
  texto: string;
  rebeldia: number;
  victimismo: number;
  efecto: Effect;
  /** Paso que debe haberse dado antes. */
  requiere?: FraternityStep;
}

export interface GovernanceRules {
  reuniones: {
    /** Una propuesta aceptada se convierte en un encargo con plazo y resultado incierto. */
    encargos: {
      plazo: { semana: number; trimestre: number };
      /** Peso de la competencia y de la lealtad en la nota del prefecto, de 0 a 100. */
      pesoCompetencia: number;
      pesoLealtad: number;
      /** Nota a partir de la cual empieza a ser probable el éxito, y lo que hace falta sumar para asegurarlo. */
      logrado: { desde: number; tramo: number; minimo: number; maximo: number; factor: number };
      /** Nota por debajo de la cual empieza a ser probable el fracaso. */
      malogrado: { hasta: number; tramo: number; minimo: number; maximo: number; factor: number; lealtad: number };
      aMedias: number;
      /** Propuestas recientes que no se repiten. */
      memoria: number;
      /** Informes sin leer que se conservan. */
      informes: number;
    };
    /** Cuándo escribe un prefecto al Papa para pedir audiencia. */
    correo: {
      /** Periodos que calla tras haber despachado. */
      descanso: { semana: number; trimestre: number };
      /** Periodos sin despachar a partir de los cuales reclama audiencia. */
      silencio: { semana: number; trimestre: number };
      /** Vitalidad vocacional por debajo de la cual escribe Evangelización. */
      vocaciones: number;
      /** Rebeldía de la fraternidad a partir de la cual escribe Doctrina de la Fe. */
      rebeldia: number;
      /** Cierres seguidos en déficit que alarman al prefecto de Economía. */
      deficits: number;
    };
    lealtad: { ACEPTAR: number; RAZONAR: number; DESOIR: number };
    cohesionPorDesoir: number;
    /** Lo que gana la cohesión al cerrar un periodo en que se ha recibido a algún prefecto. */
    cohesionPorRecibir: number;
    /** Talento mínimo para rebatir a un prefecto sin que lo tome como desprecio. */
    talentoParaRazonar: number;
    /** Periodos sin recibir a nadie que la Curia tolera. */
    periodosSinReunion: number;
    cohesionPorIgnorar: number;
    /** Por debajo de esta lealtad, el prefecto barre para casa. */
    lealtadSesgo: number;
    costeSesgo: Effect;
  };
  prefectos: Record<CuriaPost, PrefectBrief>;
  discolos: {
    probabilidad: { semana: number; trimestre: number };
    /** Solo se rebelan quienes miran al Papa con esta afinidad o menos. */
    afinidadMaxima: number;
    motivos: Record<Misconduct, { texto: string; siSeIgnora: Effect }>;
    correcciones: Record<Correction, CorrectionDef>;
  };
  fraternidad: {
    nombre: string;
    presentacion: string;
    /** Semana del Acto II a partir de la cual estalla el caso. */
    desdeSemana: number;
    rebeldiaInicial: number;
    /** Rebeldía a partir de la cual su carta llega como urgente. */
    umbralUrgente: number;
    escalada: number;
    victimismoAlto: number;
    costeVictimismo: Effect;
    pasos: Record<FraternityStep, FraternityStepDef>;
    desenlaces: Record<FraternityOutcome, { titulo: string; texto: string; efecto: Effect }>;
  };
}

/* ---------- Casa Pontificia ---------- */

export interface DonationDef {
  id: string;
  titulo: string;
  texto: string;
  /** Coste en miles de euros, del dinero personal del Papa. */
  coste: number;
  /** `true` si nadie sabrá quién lo pagó. */
  anonima: boolean;
  efecto: Effect;
}

export interface ConstitutionRules {
  /** Constituciones que caben en un pontificado. */
  maximo: number;
  /** Trimestres que deben pasar entre una promulgación y el inicio de la siguiente. */
  espaciado: number;
  /** Trimestres que tarda la redacción según el alcance. */
  plazo: Record<LawScope, number>;
  fuerza: Record<LawScope, number>;
  calidad: Record<DraftQuality, number>;
  /** Lo que cuesta que el borrador se filtre. */
  filtracion: Effect;
  consulta: { factor: number; resistencia: number; efecto: Effect };
  resistencia: { trimestres: Record<LawScope, number>; efecto: Effect; umbralAutoridad: number; desgaste: number };
  archivar: Effect;
  materias: {
    CURIA: {
      alPromulgar: Effect;
      /** Cambio en la probabilidad de que un encargo salga bien o se malogre, a plena fuerza. */
      encargoLogrado: number;
      encargoMalogrado: number;
      /** Cambio en la lealtad a partir de la cual un prefecto antepone su dicasterio. */
      sesgo: number;
    };
    HACIENDA: {
      alPromulgar: Effect;
      /** Cambio proporcional del gasto de estructura, del rendimiento de la cartera y del riesgo de escándalo. */
      estructura: number;
      cartera: number;
      escandalo: number;
    };
  };
}

export interface PhoneCountryDef {
  id: string;
  region: RegionId;
  /** Trato inicial con su mandatario, de 0 a 100. */
  trato: number;
}

export interface PhoneRules {
  paises: PhoneCountryDef[];
  /** Libertad religiosa por debajo de la cual el país entra en la agenda. */
  umbralDificultad: number;
  /** Trato por debajo del cual el país entra en la agenda aunque la región aguante. */
  umbralTrato: number;
  /** Libertad religiosa por debajo de la cual el mandatario puede llamar. */
  umbralGrave: number;
  probEntrante: { semana: number; trimestre: number };
  /** Trato que se gana solo por descolgar cuando llaman. */
  bonoDescolgar: number;
  firmeza: { efecto: Effect; trato: number; umbralRepresalia: number; represalia: number; respeto: number };
  negociar: {
    base: number;
    porTrato: number;
    porSecretario: number;
    informado: number;
    exito: { efecto: Effect; trato: number; libertad: number };
    fracaso: { efecto: Effect; trato: number };
    /** Periodos hasta que vence lo pactado. */
    plazo: { semana: number; trimestre: number };
    cumple: { base: number; porTrato: number; trato: number; libertad: number };
    incumple: { efecto: Effect; trato: number; libertad: number };
  };
  gesto: { efecto: Effect; trato: number; libertad: number };
  ignorada: { efecto: Effect; trato: number; libertad: number };
  registro: number;
}

export interface HouseholdRules {
  /** Asignación personal, en miles de euros por semana. */
  asignacionSemanal: number;
  peculioInicial: number;
  donaciones: DonationDef[];
  /** Coste por semana, en millones, y efecto periódico de cada opción de seguridad. */
  papamovil: Record<Popemobile, { coste: number; efecto: Effect; riesgo: number }>;
  guardia: Record<GuardLevel, { coste: number; efecto: Effect; riesgo: number }>;
  atentado: {
    /** Probabilidad de incidente por periodo. */
    base: { semana: number; trimestre: number };
    /** Lo que suma un viaje a una región sin libertad religiosa. */
    porViajePeligroso: number;
    libertadPeligrosa: number;
    efectos: Record<Incident, Effect>;
  };
  asesores: Record<Advisor, { coste: number; efecto: Effect; ve: MetricId[] }>;
  revision: { bloques: number; efecto: Effect };
  confesiones: Record<Confession, { bloques: number; efecto: Effect }>;
  ejercicios: { bloques: number; efecto: Effect };
}

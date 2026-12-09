import type {
  Bloc,
  CuriaPost,
  LanguageId,
  MetricId,
  PlayerAttributes,
  RegionId,
  Temperament,
} from '@engine/types';

/** Nombres visibles de las enumeraciones del motor. */

export const regionShortLabels: Record<RegionId, string> = {
  CELAM_LATAM: 'América Latina',
  SECAM_AFRICA: 'África',
  FABC_ASIA: 'Asia',
  CCEE_EUROPA: 'Europa',
  USCCB_NORTEAMERICA: 'América del Norte',
  MENA_ORIENTE_MEDIO: 'Oriente Medio',
  OCEANIA: 'Oceanía',
};

export const regionLabels: Record<RegionId, { nombre: string; organismo: string }> = {
  CELAM_LATAM: { nombre: 'América Latina y el Caribe', organismo: 'CELAM' },
  SECAM_AFRICA: { nombre: 'África y Madagascar', organismo: 'SECAM' },
  FABC_ASIA: { nombre: 'Asia', organismo: 'FABC' },
  CCEE_EUROPA: { nombre: 'Europa', organismo: 'CCEE' },
  USCCB_NORTEAMERICA: { nombre: 'Norteamérica', organismo: 'USCCB' },
  MENA_ORIENTE_MEDIO: { nombre: 'Oriente Medio y Norte de África', organismo: 'Iglesias orientales' },
  OCEANIA: { nombre: 'Oceanía', organismo: 'FCBCO' },
};

export const blocLabels: Record<Bloc, { nombre: string; divisa: string }> = {
  CONTINUISTA_LEONINO: {
    nombre: 'Continuistas leoninos',
    divisa: 'Completar la obra de León XIV sin sobresaltos.',
  },
  SUR_GLOBAL: {
    nombre: 'Sur Global',
    divisa: 'El centro de gravedad de la Iglesia ya no está en Europa.',
  },
  SINODAL: {
    nombre: 'Sinodales',
    divisa: 'Reformar las estructuras escuchando a todo el Pueblo de Dios.',
  },
  CURIAL: {
    nombre: 'Curiales',
    divisa: 'Roma necesita gobierno, no experimentos.',
  },
  CONTEMPLATIVO: {
    nombre: 'Contemplativos',
    divisa: 'Antes que estrategias, oración y claridad doctrinal.',
  },
};

export const curiaPostLabels: Record<CuriaPost, string> = {
  SECRETARIO_DE_ESTADO: 'Secretaría de Estado',
  DOCTRINA_DE_LA_FE: 'Doctrina de la Fe',
  OBISPOS: 'Obispos',
  ECONOMIA: 'Economía',
  EVANGELIZACION: 'Evangelización',
};

export const metricLabels: Record<MetricId, { nombre: string; sujeto: string }> = {
  comunionEclesial: { nombre: 'Comunión eclesial', sujeto: 'La unidad entre las Iglesias' },
  credibilidadMoral: { nombre: 'Credibilidad moral', sujeto: 'La autoridad moral de la Sede' },
  finanzasObolo: { nombre: 'Finanzas y Óbolo', sujeto: 'La hacienda de la Santa Sede' },
  cohesionCurial: { nombre: 'Cohesión curial', sujeto: 'La lealtad de la Curia' },
  riesgoFiltracionVatileaks: { nombre: 'Riesgo de filtraciones', sujeto: 'El peligro de filtraciones' },
  claridadDoctrinal: { nombre: 'Claridad doctrinal', sujeto: 'La claridad de la doctrina' },
};

export const languageLabels: Record<LanguageId, string> = {
  la: 'Latín',
  it: 'Italiano',
  es: 'Español',
  en: 'Inglés',
  fr: 'Francés',
  pt: 'Portugués',
  de: 'Alemán',
  pl: 'Polaco',
  ar: 'Árabe',
  sw: 'Suajili',
  tl: 'Tagalo',
  vi: 'Vietnamita',
  hi: 'Hindi',
};

export const attributeLabels: Record<keyof PlayerAttributes, { nombre: string; glosa: string }> = {
  pastoral: { nombre: 'Pastoral', glosa: 'Cercanía con los fieles y con el clero.' },
  gobierno: { nombre: 'Gobierno', glosa: 'Mando, nombramientos y control de la Curia.' },
  diplomacia: { nombre: 'Diplomacia', glosa: 'Trato con Estados, medios y otras confesiones.' },
  doctrina: { nombre: 'Doctrina', glosa: 'Autoridad teológica y claridad de magisterio.' },
};

/** Lo que cada bloque espera oír en las Congregaciones Generales. */
export const blocExpectations: Record<Bloc, string> = {
  CONTINUISTA_LEONINO: 'Quieren oír que nadie deshará lo hecho. Les inquieta cualquier palabra que suene a ruptura.',
  SUR_GLOBAL: 'Quieren oír hablar de sus Iglesias jóvenes y pobres, y de una Roma que escuche más de lo que dicta.',
  SINODAL: 'Quieren reformas con nombre y fecha. Desconfían de quien pide claridad doctrinal antes que escucha.',
  CURIAL: 'Quieren a alguien que respete la casa. Toda crítica a la Curia la toman como personal.',
  CONTEMPLATIVO: 'Quieren oír hablar de Dios antes que de estructuras. La palabra «proceso» les fatiga.',
};

/** Comentario de pasillo de un cardenal según su temperamento. */
export const temperamentRemarks: Record<Temperament, { favorable: string; adverso: string }> = {
  CONCILIADOR: {
    favorable: '«Ha hablado para todos. Eso no abunda.»',
    adverso: '«No dudo de su buena fe, pero ha abierto heridas sin necesidad.»',
  },
  INTRANSIGENTE: {
    favorable: '«Por fin alguien dice las cosas por su nombre.»',
    adverso: '«He oído lo suficiente. No cuente con mi voto.»',
  },
  PRAGMATICO: {
    favorable: '«Sabe lo que quiere y cuánto cuesta. Tomo nota.»',
    adverso: '«Bonitas palabras. Habrá que ver quién paga la cuenta.»',
  },
  MISTICO: {
    favorable: '«Hablaba como quien ha rezado antes de hablar.»',
    adverso: '«Mucha estrategia. Me ha faltado Dios en sus palabras.»',
  },
  AMBICIOSO: {
    favorable: '«Un hombre con quien se puede hablar. Lo buscaré esta noche.»',
    adverso: '«Se ha retratado él solo. Mejor para los demás.»',
  },
};

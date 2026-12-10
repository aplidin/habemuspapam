import type { PhoneRules } from '@engine/types';
import type { PortraitSpec } from './heraldry';

/**
 * El teléfono blanco. Los países son reales; los mandatarios y los episodios
 * son inventados y no retratan a ningún gobernante ni gobierno concreto.
 */
export const phone: PhoneRules = {
  paises: [
    { id: 'nicaragua', region: 'CELAM_LATAM', trato: 22 },
    { id: 'mexico', region: 'CELAM_LATAM', trato: 55 },
    { id: 'nigeria', region: 'SECAM_AFRICA', trato: 58 },
    { id: 'congo', region: 'SECAM_AFRICA', trato: 42 },
    { id: 'china', region: 'FABC_ASIA', trato: 25 },
    { id: 'india', region: 'FABC_ASIA', trato: 40 },
    { id: 'francia', region: 'CCEE_EUROPA', trato: 50 },
    { id: 'estados-unidos', region: 'USCCB_NORTEAMERICA', trato: 48 },
    { id: 'irak', region: 'MENA_ORIENTE_MEDIO', trato: 60 },
    { id: 'australia', region: 'OCEANIA', trato: 52 },
  ],
  umbralDificultad: 60,
  umbralTrato: 35,
  umbralGrave: 38,
  probEntrante: { semana: 0.3, trimestre: 0.75 },
  bonoDescolgar: 3,
  firmeza: {
    efecto: { metrics: { credibilidadMoral: 2, claridadDoctrinal: 1 } },
    trato: -12,
    umbralRepresalia: 35,
    represalia: -4,
    respeto: 1,
  },
  negociar: {
    base: 0.2,
    porTrato: 0.006,
    porSecretario: 0.002,
    informado: 0.15,
    exito: { efecto: { metrics: { credibilidadMoral: -2 } }, trato: 5, libertad: 6 },
    fracaso: { efecto: { metrics: { riesgoFiltracionVatileaks: 1 } }, trato: -4 },
    plazo: { semana: 3, trimestre: 1 },
    cumple: { base: 0.35, porTrato: 0.006, trato: 4, libertad: 4 },
    incumple: { efecto: { metrics: { credibilidadMoral: -1 } }, trato: -10, libertad: -5 },
  },
  gesto: { efecto: { metrics: { comunionEclesial: 1 } }, trato: 8, libertad: 1 },
  ignorada: { efecto: { metrics: { credibilidadMoral: -2 } }, trato: -8, libertad: -3 },
  registro: 8,
};

export interface LeaderDossier {
  pais: string;
  /** Nombre inventado del mandatario. */
  nombre: string;
  cargo: string;
  retrato: PortraitSpec;
  /** Color de fondo del retrato. */
  fondo: string;
  /** De qué va el frente abierto, en una frase. */
  asunto: string;
  /** Lo que dice cuando el Papa llama. */
  saludo: string;
  /** Lo que dice cuando llama él por algo grave. */
  urgente: string;
}

export const leaderDossiers: Record<string, LeaderDossier> = {
  nicaragua: {
    pais: 'Nicaragua',
    nombre: 'Rolando Arauz Mejía',
    cargo: 'Presidente',
    retrato: { piel: 3, pelo: 'corto', color: 'gris', barba: 'ninguna', gafas: false, complexion: 'ancha' },
    fondo: '#3B5B7A',
    asunto: 'Religiosos expulsados y una universidad católica clausurada.',
    saludo: 'Santidad, aquí nadie persigue a la Iglesia. Se aplica la ley a quien hace política desde el púlpito.',
    urgente: 'Santidad, uno de sus obispos ha vuelto a hablar contra el Gobierno. Si no lo saca usted del país, lo haré yo.',
  },
  mexico: {
    pais: 'México',
    nombre: 'Leticia Barragán Osuna',
    cargo: 'Presidenta',
    retrato: { piel: 3, pelo: 'lleno', color: 'negro', barba: 'ninguna', gafas: false, complexion: 'fina' },
    fondo: '#2F6B4F',
    asunto: 'Sacerdotes asesinados en territorios del crimen organizado.',
    saludo: 'Santo Padre, compartimos el dolor. Le pido tiempo y que sus obispos no hablen de Estado fallido.',
    urgente: 'Santo Padre, han matado a dos jesuitas en la sierra. Necesito que la Iglesia no convierta el funeral en un mitin.',
  },
  nigeria: {
    pais: 'Nigeria',
    nombre: 'Chukwuma Adeyemi-Bello',
    cargo: 'Presidente',
    retrato: { piel: 6, pelo: 'corto', color: 'entrecano', barba: 'corta', gafas: true, complexion: 'media' },
    fondo: '#3F6B3A',
    asunto: 'Ataques a parroquias en el norte y secuestros de seminaristas.',
    saludo: 'Santidad, mis soldados mueren defendiendo a sus fieles. Le ruego que sus obispos no hablen de genocidio.',
    urgente: 'Santidad, han asaltado un seminario esta madrugada. Antes de que hable la prensa, quería que lo supiera por mí.',
  },
  congo: {
    pais: 'República Democrática del Congo',
    nombre: 'Jean-Baptiste Ilunga Kasongo',
    cargo: 'Presidente',
    retrato: { piel: 6, pelo: 'calvo', color: 'negro', barba: 'ninguna', gafas: false, complexion: 'ancha' },
    fondo: '#7A5A2B',
    asunto: 'Los obispos han cuestionado el recuento electoral.',
    saludo: 'Santidad, sus obispos cuentan votos mejor que mi comisión electoral, y eso aquí es un problema.',
    urgente: 'Santidad, la conferencia episcopal va a publicar sus actas mañana. Si lo hace, no respondo de la calle.',
  },
  china: {
    pais: 'China',
    nombre: 'Zhao Wenming',
    cargo: 'Presidente',
    retrato: { piel: 2, pelo: 'corto', color: 'negro', barba: 'ninguna', gafas: true, complexion: 'media' },
    fondo: '#7A2B2B',
    asunto: 'Obispos ordenados sin mandato pontificio.',
    saludo: 'Santidad, el acuerdo provisional funciona. Los nombramientos son un asunto interno que resolvemos con armonía.',
    urgente: 'Santidad, la semana próxima se consagrará un obispo en Shanghái. Sería deseable que Roma lo reconociera a tiempo.',
  },
  india: {
    pais: 'India',
    nombre: 'Raghav Deshmukh',
    cargo: 'Primer ministro',
    retrato: { piel: 4, pelo: 'lleno', color: 'blanco', barba: 'corta', gafas: false, complexion: 'media' },
    fondo: '#B0692A',
    asunto: 'Leyes estatales contra las conversiones y escuelas católicas inspeccionadas.',
    saludo: 'Santidad, la India protege todas las religiones. Las leyes solo castigan la conversión por engaño.',
    urgente: 'Santidad, hay disturbios ante una escuela de misioneras en Madhya Pradesh. Conviene que nadie exagere lo ocurrido.',
  },
  francia: {
    pais: 'Francia',
    nombre: 'Hélène Marchand-Lacroix',
    cargo: 'Presidenta de la República',
    retrato: { piel: 1, pelo: 'lleno', color: 'castano', barba: 'ninguna', gafas: false, complexion: 'fina' },
    fondo: '#2F4E8A',
    asunto: 'Una ley obligaría a los confesores a denunciar lo oído en confesión.',
    saludo: 'Santo Padre, ninguna norma está por encima de las leyes de la República. Ni siquiera el sigilo.',
    urgente: 'Santo Padre, la Asamblea vota mañana el texto sobre el secreto de confesión. Aún puedo retirar un artículo.',
  },
  'estados-unidos': {
    pais: 'Estados Unidos',
    nombre: 'Daniel R. Whitcombe',
    cargo: 'Presidente',
    retrato: { piel: 1, pelo: 'lleno', color: 'gris', barba: 'ninguna', gafas: false, complexion: 'media' },
    fondo: '#274472',
    asunto: 'Albergues católicos para migrantes sin fondos federales y obispos divididos.',
    saludo: 'Santidad, respeto su opinión sobre la frontera. También la de los obispos que opinan lo contrario.',
    urgente: 'Santidad, vamos a cerrar tres albergues de Cáritas en Texas. Prefiero que lo sepa por mí antes del anuncio.',
  },
  irak: {
    pais: 'Irak',
    nombre: 'Karim al-Hassani',
    cargo: 'Primer ministro',
    retrato: { piel: 3, pelo: 'corto', color: 'negro', barba: 'corta', gafas: false, complexion: 'media' },
    fondo: '#5E6B3A',
    asunto: 'Los cristianos de la llanura de Nínive siguen marchándose.',
    saludo: 'Santidad, los cristianos son hijos de esta tierra. Ayúdeme a que tengan motivos para quedarse.',
    urgente: 'Santidad, una milicia ha ocupado casas de familias cristianas en Qaraqosh. Necesito su voz y su paciencia.',
  },
  australia: {
    pais: 'Australia',
    nombre: 'Margaret Ellery',
    cargo: 'Primera ministra',
    retrato: { piel: 1, pelo: 'corto', color: 'blanco', barba: 'ninguna', gafas: true, complexion: 'media' },
    fondo: '#2B6B73',
    asunto: 'Los estados exigen romper el sigilo de confesión en casos de abusos.',
    saludo: 'Santidad, tras lo que destapó la comisión real, aquí nadie entiende que un sacerdote calle.',
    urgente: 'Santidad, un sacerdote de Queensland va a juicio por no declarar. El país entero está mirando a Roma.',
  },
};

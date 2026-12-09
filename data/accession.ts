import type { AccessionContent } from '@engine/types';

/**
 * La Sala de las Lágrimas: nombre, lema, residencia y primera bendición.
 * Un nombre pontificio es un programa de gobierno en una sola palabra.
 */
export const accession: AccessionContent = {
  gratitudElectores: 20,
  espiritu: {
    CONTINUISTA_LEONINO: 'DIPLOMAT',
    SUR_GLOBAL: 'PERIPHERY_PASTOR',
    SINODAL: 'PERIPHERY_PASTOR',
    CURIAL: 'CURIA_PREFECT',
    CONTEMPLATIVO: 'THEOLOGIAN',
  },

  nombres: [
    {
      id: 'leon',
      nombre: 'León XV',
      evocacion:
        'Continuidad sin fisuras con tu predecesor. Tranquiliza a quienes temían un giro y decepciona a quienes lo esperaban.',
      metrics: { comunionEclesial: 4, cohesionCurial: 3 },
      bloques: { CONTINUISTA_LEONINO: 12, CURIAL: 3, SINODAL: -4 },
    },
    {
      id: 'francisco',
      nombre: 'Francisco II',
      evocacion:
        'Los pobres, las periferias, la reforma. El Sur lo celebra; parte de la Curia y del episcopado norteamericano lo lee como una advertencia.',
      metrics: { credibilidadMoral: 5, cohesionCurial: -5 },
      bloques: { SUR_GLOBAL: 8, SINODAL: 10, CURIAL: -8, CONTEMPLATIVO: -6 },
      regiones: {
        CELAM_LATAM: { vitalidadVocacional: 4 },
        USCCB_NORTEAMERICA: { tensionDoctrinal: 6 },
      },
    },
    {
      id: 'benedicto',
      nombre: 'Benedicto XVII',
      evocacion:
        'Liturgia, razón y fe. Consuela a quienes pedían claridad e inquieta a quienes ven en ella una marcha atrás.',
      metrics: { comunionEclesial: -2, cohesionCurial: 2, claridadDoctrinal: 4 },
      bloques: { CONTEMPLATIVO: 12, CURIAL: 4, SINODAL: -10 },
      regiones: {
        CCEE_EUROPA: { tensionDoctrinal: 5, vitalidadVocacional: 2 },
        SECAM_AFRICA: { tensionDoctrinal: -3 },
      },
    },
    {
      id: 'juan-pablo',
      nombre: 'Juan Pablo III',
      evocacion:
        'El Papa viajero que plantó cara a los imperios. Promete una Santa Sede con voz propia ante los Estados, y gobiernos que tomarán nota.',
      metrics: { credibilidadMoral: 3, comunionEclesial: 2 },
      bloques: { CONTINUISTA_LEONINO: 4, CONTEMPLATIVO: 6, SUR_GLOBAL: 4, SINODAL: -5 },
      regiones: {
        CCEE_EUROPA: { vitalidadVocacional: 3 },
        FABC_ASIA: { libertadReligiosa: -4 },
      },
    },
    {
      id: 'juan',
      nombre: 'Juan XXIV',
      evocacion:
        'El nombre del Papa que abrió las ventanas y convocó un concilio. Nadie lo elige sin querer decir algo.',
      metrics: { credibilidadMoral: 3, cohesionCurial: -4, comunionEclesial: 1 },
      bloques: { SINODAL: 12, SUR_GLOBAL: 3, CURIAL: -6, CONTEMPLATIVO: -8 },
      regiones: { CCEE_EUROPA: { tensionDoctrinal: 4 } },
    },
    {
      id: 'pablo',
      nombre: 'Pablo VII',
      evocacion:
        'El Papa del diálogo paciente y de las reformas llevadas con mano curial. Un nombre de equilibrio que no entusiasma ni alarma.',
      metrics: { cohesionCurial: 4, comunionEclesial: 2 },
      bloques: { CURIAL: 8, CONTINUISTA_LEONINO: 5, SUR_GLOBAL: 2 },
    },
    {
      id: 'pio',
      nombre: 'Pío XIII',
      evocacion:
        'Una Iglesia que enseña y no negocia. Para unos, la roca; para otros, un muro. La prensa ya está escribiendo titulares.',
      metrics: { comunionEclesial: -6, credibilidadMoral: -2, cohesionCurial: 3 },
      bloques: { CONTEMPLATIVO: 14, CURIAL: 5, SINODAL: -16, SUR_GLOBAL: -2, CONTINUISTA_LEONINO: -5 },
      regiones: {
        CCEE_EUROPA: { tensionDoctrinal: 10 },
        USCCB_NORTEAMERICA: { tensionDoctrinal: 8 },
      },
    },
    {
      id: 'inedito',
      nombre: '',
      libre: true,
      evocacion:
        'Un nombre que ningún Papa ha llevado. Sin herencia que honrar ni traicionar: el mundo no sabrá qué esperar, y la Curia tampoco.',
      metrics: { credibilidadMoral: 2, cohesionCurial: -3 },
      bloques: { SUR_GLOBAL: 4, CURIAL: -4 },
    },
  ],

  lemas: [
    {
      id: 'ut-unum-sint',
      lema: 'Ut unum sint',
      traduccion: 'Que todos sean uno.',
      metrics: { comunionEclesial: 3 },
    },
    {
      id: 'veritas-in-caritate',
      lema: 'Veritas in caritate',
      traduccion: 'La verdad en la caridad.',
      bloques: { CONTEMPLATIVO: 3, SINODAL: 1 },
    },
    {
      id: 'pauperes-evangelizantur',
      lema: 'Pauperes evangelizantur',
      traduccion: 'A los pobres se les anuncia el Evangelio.',
      metrics: { credibilidadMoral: 3 },
      bloques: { SUR_GLOBAL: 3 },
    },
    {
      id: 'servus-servorum',
      lema: 'Servus servorum Dei',
      traduccion: 'Siervo de los siervos de Dios.',
      pazInterior: 5,
    },
    {
      id: 'duc-in-altum',
      lema: 'Duc in altum',
      traduccion: 'Rema mar adentro.',
      bloques: { CONTINUISTA_LEONINO: 2, SUR_GLOBAL: 2 },
      regiones: { FABC_ASIA: { vitalidadVocacional: 2 }, SECAM_AFRICA: { vitalidadVocacional: 2 } },
    },
  ],

  signos: [
    {
      id: 'muceta',
      nombre: 'La muceta roja',
      descripcion:
        'La esclavina de terciopelo sobre la sotana blanca. Benedicto XVI la llevó; Francisco la dejó en la percha y desde entonces es una declaración.',
      metrics: { cohesionCurial: 2, claridadDoctrinal: 1 },
      bloques: { CONTEMPLATIVO: 4, CURIAL: 3, SINODAL: -3 },
    },
    {
      id: 'estola',
      nombre: 'La estola bordada',
      descripcion:
        'La estola pontificia con los apóstoles Pedro y Pablo, puesta para bendecir. Dice que el que habla no es un hombre, sino un oficio.',
      metrics: { comunionEclesial: 1 },
      bloques: { CONTEMPLATIVO: 3, CONTINUISTA_LEONINO: 1, SUR_GLOBAL: -1 },
    },
    {
      id: 'zapatos',
      nombre: 'Los zapatos rojos',
      descripcion:
        'El rojo de la sangre de los mártires, según la tradición; el lujo de un príncipe, según los titulares. Nadie los ve desde la plaza, pero todos sabrán que los llevas.',
      metrics: { credibilidadMoral: -2 },
      bloques: { CONTEMPLATIVO: 3, CURIAL: 2, SUR_GLOBAL: -3, SINODAL: -2 },
    },
  ],
  sinSignos: {
    metrics: { credibilidadMoral: 2 },
    bloques: { SUR_GLOBAL: 2, SINODAL: 2, CONTEMPLATIVO: -4, CURIAL: -1 },
  },
  timbres: {
    TIARA: {
      metrics: { comunionEclesial: -2, cohesionCurial: 2 },
      bloques: { CONTEMPLATIVO: 5, CURIAL: 3, SINODAL: -5, SUR_GLOBAL: -2 },
    },
    MITRA: {
      metrics: { comunionEclesial: 1, claridadDoctrinal: -1 },
      bloques: { SINODAL: 3, CONTINUISTA_LEONINO: 2, CONTEMPLATIVO: -3 },
    },
  },

  residencias: [
    {
      id: 'PALACIO_APOSTOLICO',
      nombre: 'El Palacio Apostólico',
      descripcion:
        'El apartamento de los Papas, sobre la plaza. La Curia recupera a su vecino y sus filtros; el mundo ve a un Papa tras los muros.',
      metrics: { cohesionCurial: 5, credibilidadMoral: -3, riesgoFiltracionVatileaks: -4 },
    },
    {
      id: 'SANTA_MARTA',
      nombre: 'La Casa Santa Marta',
      descripcion:
        'Una habitación de residencia, comedor común y puerta abierta. Cercanía que el pueblo entiende y la Curia padece: demasiados oídos en los pasillos.',
      metrics: { credibilidadMoral: 5, cohesionCurial: -4, riesgoFiltracionVatileaks: 4 },
    },
  ],

  bendiciones: [
    {
      id: 'silencio',
      titulo: 'Pedir la oración del pueblo',
      texto:
        'Antes de bendecir, te inclinas y pides a la plaza que rece por ti en silencio. Cien mil personas callan.',
      metrics: { credibilidadMoral: 4 },
      pazInterior: 4,
    },
    {
      id: 'solemne',
      titulo: 'La fórmula solemne en latín',
      texto:
        'Estola, muceta y la bendición tal como la dieron tus predecesores. Ni una palabra de más: la liturgia habla por ti.',
      metrics: { cohesionCurial: 3, comunionEclesial: 1 },
      bloques: { CONTEMPLATIVO: 5, CURIAL: 4, SINODAL: -3 },
    },
    {
      id: 'periferias',
      titulo: 'Unas palabras para los que sufren',
      texto:
        'Improvisas un saludo a los pueblos en guerra y a los cristianos perseguidos, y nombras sus países uno a uno. Algunas cancillerías no lo olvidarán.',
      metrics: { credibilidadMoral: 3 },
      bloques: { SUR_GLOBAL: 6, CURIAL: -3 },
      regiones: { MENA_ORIENTE_MEDIO: { vitalidadVocacional: 3, libertadReligiosa: -2 } },
    },
  ],
};

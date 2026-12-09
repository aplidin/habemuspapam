import type { DeskRules } from '@engine/types';

/** Reglas del Escritorio Pontificio: tiempo, Curia, deudas y desgaste. */
export const desk: DeskRules = {
  semanas: 14,
  bloquesPorSemana: 6,
  llegadas: [2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1],

  oracion: { pazInterior: 6 },
  descanso: { saludFisica: 4 },
  sinOracionPaz: -3,
  desgaste: { base: 1, semanaLlena: 5, fatiga: 2, edadFragil: 75, extraEdad: 1 },

  curia: {
    confirmar: { lealtad: 15, cohesion: 2 },
    relevo: {
      afinidadCesado: -15,
      cohesion: -4,
      rodaje: 3,
      penalizacionRodaje: 15,
      lealtadBase: 55,
      lealtadPorAfinidad: 0.5,
      aptitudBase: 45,
      aptitudPorIntegridad: 0.15,
    },
    provisionalLealtad: -2,
    metricaPorPuesto: {
      SECRETARIO_DE_ESTADO: 'cohesionCurial',
      DOCTRINA_DE_LA_FE: 'claridadDoctrinal',
      OBISPOS: 'credibilidadMoral',
      ECONOMIA: 'finanzasObolo',
      EVANGELIZACION: 'comunionEclesial',
    },
    cadencia: 2,
    competenciaAlta: 78,
    competenciaBaja: 55,
    vacante: -2,
    lealtadDesleal: 35,
    riesgoDesleal: 2,
    encaje: {
      SECRETARIO_DE_ESTADO: { CURIAL: 22, CONTINUISTA_LEONINO: 18, SUR_GLOBAL: 8, SINODAL: 8, CONTEMPLATIVO: 4 },
      DOCTRINA_DE_LA_FE: { CONTEMPLATIVO: 24, CURIAL: 16, CONTINUISTA_LEONINO: 10, SUR_GLOBAL: 10, SINODAL: 6 },
      OBISPOS: { CURIAL: 18, SUR_GLOBAL: 16, SINODAL: 14, CONTINUISTA_LEONINO: 14, CONTEMPLATIVO: 10 },
      ECONOMIA: { CONTINUISTA_LEONINO: 18, SINODAL: 18, CURIAL: 14, SUR_GLOBAL: 6, CONTEMPLATIVO: 4 },
      EVANGELIZACION: { SUR_GLOBAL: 24, CONTINUISTA_LEONINO: 16, SINODAL: 14, CONTEMPLATIVO: 12, CURIAL: 6 },
    },
  },

  deudas: {
    plazo: 4,
    afinidadSemanal: -4,
    riesgoSemanal: 2,
    liquidacion: {
      CARGO_CURIAL: {
        HONRAR: { metrics: { credibilidadMoral: -3 }, afinidadAcreedor: 10 },
        ROMPER: {
          metrics: { cohesionCurial: -5, riesgoFiltracionVatileaks: 8 },
          pazInterior: 4,
          afinidadAcreedor: -35,
        },
      },
      CAPELO_CARDENALICIO: {
        HONRAR: {
          metrics: { credibilidadMoral: -4 },
          bloques: { CURIAL: -3 },
          afinidadAcreedor: 10,
          bloqueAcreedor: 4,
        },
        ROMPER: {
          metrics: { riesgoFiltracionVatileaks: 6 },
          pazInterior: 3,
          afinidadAcreedor: -30,
          bloqueAcreedor: -4,
        },
      },
      FAVOR_FINANCIERO: {
        HONRAR: {
          metrics: { finanzasObolo: -6, credibilidadMoral: -5 },
          pazInterior: -4,
          afinidadAcreedor: 10,
        },
        ROMPER: {
          metrics: { finanzasObolo: 2, riesgoFiltracionVatileaks: 10 },
          pazInterior: 5,
          afinidadAcreedor: -35,
        },
      },
      LINEA_DOCTRINAL: {
        HONRAR: { metrics: { comunionEclesial: -3 }, afinidadAcreedor: 8, bloqueAcreedor: 8 },
        ROMPER: {
          metrics: { riesgoFiltracionVatileaks: 3 },
          pazInterior: 2,
          afinidadAcreedor: -25,
          bloqueAcreedor: -6,
        },
      },
      SEDE_EPISCOPAL: {
        HONRAR: { metrics: { credibilidadMoral: -3 }, afinidadAcreedor: 10 },
        ROMPER: {
          metrics: { riesgoFiltracionVatileaks: 5 },
          pazInterior: 3,
          afinidadAcreedor: -30,
        },
      },
    },
  },

  filtracion: { umbral: 70, credibilidad: -6, alivio: -20 },
  audienciaCardenal: { afinidad: 5, porPastoral: 0.5, lealtad: 8 },
};

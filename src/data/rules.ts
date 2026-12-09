import type { ConclaveRules } from '@engine/types';

/** Reglas numéricas del Cónclave: votaciones, madrugadas y noches en Santa Marta. */
export const rules: ConclaveRules = {
  accionesPorNoche: 2,
  lealtadSeguidores: 0.85,
  umbralAdhesionInicial: 38,

  // Fila: bloque del elector. Columna: bloque del candidato.
  compat: {
    CONTINUISTA_LEONINO: { CONTINUISTA_LEONINO: 20, SUR_GLOBAL: 6, SINODAL: 2, CURIAL: 8, CONTEMPLATIVO: -4 },
    SUR_GLOBAL: { CONTINUISTA_LEONINO: 6, SUR_GLOBAL: 20, SINODAL: 4, CURIAL: -8, CONTEMPLATIVO: 8 },
    SINODAL: { CONTINUISTA_LEONINO: 4, SUR_GLOBAL: 6, SINODAL: 20, CURIAL: -12, CONTEMPLATIVO: -14 },
    CURIAL: { CONTINUISTA_LEONINO: 8, SUR_GLOBAL: -8, SINODAL: -12, CURIAL: 20, CONTEMPLATIVO: 6 },
    CONTEMPLATIVO: { CONTINUISTA_LEONINO: -2, SUR_GLOBAL: 8, SINODAL: -14, CURIAL: 6, CONTEMPLATIVO: 20 },
  },
  inercia: 8,
  orgulloBase: 4,
  orgullo: { AMBICIOSO: 14, MISTICO: 0 },
  pesoMomentoBase: 0.3,
  pesoMomentoPorTurno: 0.14,
  pesoAfinidad: 0.65,
  // «Quien entra Papa, sale cardenal»: el empuje del jugador convence menos.
  receloAlFavorito: 0.6,
  castigoAmbicion: 40,
  votosViables: 5,
  balotajeDesde: 8,
  cierreDesde: 11,

  noche: {
    votoPropioPaz: -3,
    sinLengua: -15,
    escuchar: { afinidad: 6, porPastoral: 0.5 },
    pedir: {
      umbral: 40,
      porDiplomacia: 2,
      porVoto: 0.4,
      ambicion: 3,
      ambicionFallo: 5,
      afinidadExito: 5,
      afinidadFallo: -5,
    },
    recomendar: { umbral: 40, porDiplomacia: 2, ambicion: -4, pazInterior: 2 },
    pacto: {
      integridadMaxima: 72,
      pazInterior: -10,
      ambicion: 3,
      rechazoAfinidad: -20,
      rechazoAmbicion: 10,
    },
    orar: { pazInterior: 6, ambicion: -3 },
    discrecionMinima: 56,
    filtracionAmbicion: 5,
    filtracionRiesgo: 6,
  },

  // Lo que cada bloque acepta a cambio de su voto. Toda promesa que ate al
  // elegido está prohibida; las de cargos, capelos o dinero son simonía.
  pactos: {
    CURIAL: {
      tipo: 'CARGO_CURIAL',
      descripcion: 'Mantenerlo al frente de un dicasterio durante todo el pontificado.',
      ilicita: true,
    },
    CONTINUISTA_LEONINO: {
      tipo: 'FAVOR_FINANCIERO',
      descripcion: 'No auditar las fundaciones que sostienen sus obras diocesanas.',
      ilicita: true,
    },
    SUR_GLOBAL: {
      tipo: 'CAPELO_CARDENALICIO',
      descripcion: 'Dos capelos para su región en el primer consistorio.',
      ilicita: true,
    },
    SINODAL: {
      tipo: 'LINEA_DOCTRINAL',
      descripcion: 'Convocar en el primer año un sínodo sobre el gobierno de la Iglesia.',
      ilicita: false,
    },
    CONTEMPLATIVO: {
      tipo: 'LINEA_DOCTRINAL',
      descripcion: 'Publicar un documento que reafirme la doctrina sin matices.',
      ilicita: false,
    },
  },
};

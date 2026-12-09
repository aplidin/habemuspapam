import type {
  ConclaveConfig,
  CuriaAppointment,
  CuriaPost,
  Metrics,
  RegionId,
  RegionState,
} from '@engine/types';

/** Reglas del Cónclave. */
export const conclave: ConclaveConfig = {
  totalElectores: 133,
  mayoriaRequerida: 2 / 3,
  umbralAmbicion: 65,
};

/** La Iglesia que deja León XIV. */
export const initialMetrics: Metrics = {
  comunionEclesial: 54,
  credibilidadMoral: 48,
  finanzasObolo: 37,
  cohesionCurial: 45,
  riesgoFiltracionVatileaks: 30,
  claridadDoctrinal: 52,
};

export const initialRegions: Record<RegionId, RegionState> = {
  CELAM_LATAM: { vitalidadVocacional: 46, tensionDoctrinal: 42, libertadReligiosa: 68 },
  SECAM_AFRICA: { vitalidadVocacional: 86, tensionDoctrinal: 38, libertadReligiosa: 49 },
  FABC_ASIA: { vitalidadVocacional: 70, tensionDoctrinal: 30, libertadReligiosa: 34 },
  CCEE_EUROPA: { vitalidadVocacional: 18, tensionDoctrinal: 72, libertadReligiosa: 84 },
  USCCB_NORTEAMERICA: { vitalidadVocacional: 34, tensionDoctrinal: 78, libertadReligiosa: 82 },
  MENA_ORIENTE_MEDIO: { vitalidadVocacional: 40, tensionDoctrinal: 22, libertadReligiosa: 16 },
  OCEANIA: { vitalidadVocacional: 30, tensionDoctrinal: 50, libertadReligiosa: 88 },
};

/**
 * Los jefes de dicasterio cesan con la muerte del Papa; estos son los
 * titulares salientes que el nuevo Pontífice podrá mantener «donec aliter
 * provideatur», confirmar o relevar.
 */
export const curia: Record<CuriaPost, CuriaAppointment> = {
  SECRETARIO_DE_ESTADO: {
    puesto: 'SECRETARIO_DE_ESTADO',
    titularId: 'ferrandi',
    titularNombre: 'Matteo Ferrandi',
    lealtad: 50,
    competencia: 88,
    estatus: 'DONEC_ALITER_PROVIDEATUR',
    rodaje: 0,
  },
  DOCTRINA_DE_LA_FE: {
    puesto: 'DOCTRINA_DE_LA_FE',
    titularId: 'echeverria',
    titularNombre: 'Ignacio Echeverría Lasa',
    lealtad: 55,
    competencia: 82,
    estatus: 'DONEC_ALITER_PROVIDEATUR',
    rodaje: 0,
  },
  OBISPOS: {
    puesto: 'OBISPOS',
    titularId: 'bellucci',
    titularNombre: 'Giancarlo Bellucci',
    lealtad: 35,
    competencia: 76,
    estatus: 'DONEC_ALITER_PROVIDEATUR',
    rodaje: 0,
  },
  ECONOMIA: {
    puesto: 'ECONOMIA',
    titularId: 'hartigan',
    titularNombre: 'Michael Hartigan',
    lealtad: 60,
    competencia: 80,
    estatus: 'DONEC_ALITER_PROVIDEATUR',
    rodaje: 0,
  },
  EVANGELIZACION: {
    puesto: 'EVANGELIZACION',
    titularId: 'santos-ilagan',
    titularNombre: 'Rafael Santos Ilagan',
    lealtad: 62,
    competencia: 70,
    estatus: 'DONEC_ALITER_PROVIDEATUR',
    rodaje: 0,
  },
};

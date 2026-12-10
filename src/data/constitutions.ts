import type { ConstitutionRules } from '@engine/types';

/** Constituciones apostólicas. Los títulos latinos son inventados. */
export const constitutions: ConstitutionRules = {
  maximo: 2,
  espaciado: 8,
  plazo: { PRUDENTE: 1, FONDO: 2 },
  fuerza: { PRUDENTE: 0.6, FONDO: 1 },
  calidad: { SOLIDO: 1, AGUADO: 0.7, FILTRADO: 0.85 },
  filtracion: { metrics: { riesgoFiltracionVatileaks: 5, cohesionCurial: -3 }, bloques: { CURIAL: -3 } },
  consulta: { factor: 0.85, resistencia: -1, efecto: { metrics: { comunionEclesial: 3, cohesionCurial: 2 }, bloques: { SINODAL: 2 } } },
  resistencia: {
    trimestres: { PRUDENTE: 1, FONDO: 3 },
    efecto: { metrics: { cohesionCurial: -2 }, bloques: { CURIAL: -2 } },
    umbralAutoridad: 35,
    desgaste: 0.75,
  },
  archivar: { metrics: { credibilidadMoral: -2, cohesionCurial: 1 } },
  materias: {
    CURIA: {
      alPromulgar: { metrics: { cohesionCurial: -6, comunionEclesial: 4, credibilidadMoral: 3 }, bloques: { CURIAL: -5, SINODAL: 3, SUR_GLOBAL: 2 }, curiaLealtad: -3 },
      encargoLogrado: 0.18,
      encargoMalogrado: -0.12,
      sesgo: -12,
    },
    HACIENDA: {
      alPromulgar: { metrics: { credibilidadMoral: 6, cohesionCurial: -5, riesgoFiltracionVatileaks: -3 }, bloques: { CURIAL: -4 } },
      estructura: -0.15,
      cartera: -0.12,
      escandalo: -0.7,
    },
  },
};

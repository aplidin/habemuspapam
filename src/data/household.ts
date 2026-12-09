import type { HouseholdRules } from '@engine/types';

/**
 * Casa Pontificia. Las cifras y las obras son de ficción: en este juego el Papa
 * recibe una asignación personal de la que dispone a su criterio.
 */
export const household: HouseholdRules = {
  asignacionSemanal: 2.5,
  peculioInicial: 10,

  donaciones: [
    {
      id: 'deuda-familia',
      titulo: 'Pagar la deuda de una familia',
      texto: 'Una carta llegada a Santa Marta: un desahucio en dos semanas. Lo pagas sin firma. Nadie lo sabrá nunca.',
      coste: 5,
      anonima: true,
      efecto: { pazInterior: 4 },
    },
    {
      id: 'facturas-barrio',
      titulo: 'La luz de un edificio ocupado',
      texto: 'Cuatrocientas personas sin corriente en un inmueble de Roma. Mandas al limosnero a pagar la factura, y la prensa se entera.',
      coste: 8,
      anonima: false,
      efecto: { metrics: { credibilidadMoral: 2 }, bloques: { SUR_GLOBAL: 1, CURIAL: -1 } },
    },
    {
      id: 'pozo-sahel',
      titulo: 'Un pozo en el Sahel',
      texto: 'Agua para tres aldeas y la misión que las atiende.',
      coste: 12,
      anonima: false,
      efecto: { regiones: { SECAM_AFRICA: { vitalidadVocacional: 2 } }, bloques: { SUR_GLOBAL: 2 } },
    },
    {
      id: 'becas-seminaristas',
      titulo: 'Becas para seminaristas sin medios',
      texto: 'Veinte jóvenes de Asia podrán terminar sus estudios. Les escribes tú mismo.',
      coste: 15,
      anonima: false,
      efecto: { regiones: { FABC_ASIA: { vitalidadVocacional: 3 } }, pazInterior: 1 },
    },
    {
      id: 'comedor-columnata',
      titulo: 'Un comedor junto a la columnata',
      texto: 'Cenas calientes para quienes duermen bajo los soportales de San Pedro. Algunos prelados opinan que afea la plaza.',
      coste: 20,
      anonima: false,
      efecto: { metrics: { credibilidadMoral: 3 }, pazInterior: 2, bloques: { CONTEMPLATIVO: -1 } },
    },
    {
      id: 'ambulancia',
      titulo: 'Una ambulancia para una zona de guerra',
      texto: 'Tu antiguo papamóvil, convertido en clínica pediátrica móvil para una diócesis de Oriente Medio.',
      coste: 30,
      anonima: false,
      efecto: {
        metrics: { credibilidadMoral: 3, comunionEclesial: 1 },
        regiones: { MENA_ORIENTE_MEDIO: { vitalidadVocacional: 2 } },
      },
    },
  ],

  papamovil: {
    ABIERTO: { coste: 0, efecto: {}, riesgo: 1 },
    BLINDADO: { coste: 0.05, efecto: { metrics: { credibilidadMoral: -1 }, bloques: { SUR_GLOBAL: -1 } }, riesgo: 0.3 },
  },
  guardia: {
    ORDINARIA: { coste: 0, efecto: {}, riesgo: 1 },
    REFORZADA: {
      coste: 0.25,
      efecto: { metrics: { riesgoFiltracionVatileaks: -2, cohesionCurial: -1 } },
      riesgo: 0.5,
    },
  },
  atentado: {
    base: { semana: 0.006, trimestre: 0.035 },
    porViajePeligroso: 0.09,
    libertadPeligrosa: 40,
    efectos: {
      ATENTADO: { saludFisica: -20, pazInterior: -6, metrics: { credibilidadMoral: 4, comunionEclesial: 3 } },
      SUSTO: { saludFisica: -2, pazInterior: -2, metrics: { credibilidadMoral: 1 } },
    },
  },

  asesores: {
    ECONOMISTA: {
      coste: 0.1,
      efecto: { bloques: { CURIAL: -1 } },
      ve: ['finanzasObolo'],
    },
    COMUNICACION: {
      coste: 0.1,
      efecto: { bloques: { CURIAL: -1 } },
      ve: ['credibilidadMoral', 'comunionEclesial'],
    },
    CANONISTA: {
      coste: 0.1,
      efecto: { metrics: { cohesionCurial: -1 } },
      ve: ['cohesionCurial', 'riesgoFiltracionVatileaks', 'claridadDoctrinal'],
    },
  },

  revision: { bloques: 1, efecto: { saludFisica: 5, metrics: { riesgoFiltracionVatileaks: 1 } } },
  confesiones: {
    PENITENTE: { bloques: 1, efecto: { pazInterior: 7 } },
    CONFESOR: { bloques: 1, efecto: { pazInterior: 3, metrics: { credibilidadMoral: 1 } } },
  },
  ejercicios: { bloques: 2, efecto: { pazInterior: 12, saludFisica: 3, metrics: { cohesionCurial: -1 } } },
};

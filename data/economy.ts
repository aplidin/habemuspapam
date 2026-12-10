import type { EconomyRules } from '@engine/types';

/**
 * Hacienda de la Santa Sede. Las cifras son de ficción, a escala de las reales:
 * un presupuesto que arrastra déficit y un patrimonio que da menos de lo que parece.
 * Los inmuebles están inventados.
 */
export const economy: EconomyRules = {
  millonesPorPunto: 5,
  escala: { semana: 1, trimestre: 6 },
  cadenciaEfectos: 3,
  ingresos: { oboloBase: 1, diocesisBase: 0.6, museos: 1.6 },
  pensiones: 0.7,

  lineas: {
    ESTRUCTURA: {
      AUSTERO: { coste: 2.4, efecto: { metrics: { cohesionCurial: -2 }, curiaLealtad: -1 } },
      ORDINARIO: { coste: 3, efecto: {} },
      GENEROSO: { coste: 3.5, efecto: { metrics: { cohesionCurial: 1 } } },
    },
    NUNCIATURAS: {
      AUSTERO: {
        coste: 0.6,
        efecto: {
          regiones: {
            MENA_ORIENTE_MEDIO: { libertadReligiosa: -1 },
            FABC_ASIA: { libertadReligiosa: -1 },
            SECAM_AFRICA: { libertadReligiosa: -1 },
          },
        },
      },
      ORDINARIO: { coste: 0.9, efecto: {} },
      GENEROSO: {
        coste: 1.2,
        efecto: {
          regiones: {
            MENA_ORIENTE_MEDIO: { libertadReligiosa: 1 },
            FABC_ASIA: { libertadReligiosa: 1 },
            SECAM_AFRICA: { libertadReligiosa: 1 },
          },
        },
      },
    },
    MISIONES: {
      AUSTERO: {
        coste: 0.6,
        efecto: {
          regiones: {
            SECAM_AFRICA: { vitalidadVocacional: -1 },
            FABC_ASIA: { vitalidadVocacional: -1 },
            OCEANIA: { vitalidadVocacional: -1 },
            CELAM_LATAM: { vitalidadVocacional: -1 },
          },
          bloques: { SUR_GLOBAL: -1 },
        },
      },
      ORDINARIO: { coste: 1, efecto: {} },
      GENEROSO: {
        coste: 1.5,
        efecto: {
          regiones: {
            SECAM_AFRICA: { vitalidadVocacional: 1 },
            FABC_ASIA: { vitalidadVocacional: 1 },
            OCEANIA: { vitalidadVocacional: 1 },
            CELAM_LATAM: { vitalidadVocacional: 1 },
          },
        },
      },
    },
    CARIDAD: {
      AUSTERO: { coste: 0.4, efecto: { metrics: { credibilidadMoral: -2 } } },
      ORDINARIO: { coste: 0.8, efecto: {} },
      GENEROSO: { coste: 1.4, efecto: { metrics: { credibilidadMoral: 1 } } },
    },
  },

  carteras: {
    PRUDENTE: { rendimiento: 0.3, variacion: 0.05, riesgoEscandalo: 0, efecto: {}, escandalo: {} },
    ETICA: {
      rendimiento: 0.15,
      variacion: 0.1,
      riesgoEscandalo: 0,
      efecto: { metrics: { credibilidadMoral: 1 } },
      escandalo: {},
    },
    AGRESIVA: {
      rendimiento: 0.9,
      variacion: 1.4,
      riesgoEscandalo: 0.07,
      efecto: {},
      escandalo: { metrics: { credibilidadMoral: -6, riesgoFiltracionVatileaks: 6 }, bloques: { SUR_GLOBAL: -2 } },
    },
  },

  quiebra: { metrics: { cohesionCurial: -3, credibilidadMoral: -2 }, curiaLealtad: -2 },
  descuentoVenta: 0.9,
  reservaMinima: 10,

  reformas: {
    AUDITORIA: {
      ajustes: [{ clave: 'AUDITORIA', semanal: 0.2 }],
      alActivar: { metrics: { cohesionCurial: -3, credibilidadMoral: 2 }, curiaLealtad: -1 },
      alRetirar: { metrics: { credibilidadMoral: -4, riesgoFiltracionVatileaks: 3 } },
      efecto: { metrics: { riesgoFiltracionVatileaks: -1 } },
    },
    CUENTAS_OPACAS: {
      ajustes: [{ clave: 'CARTERA', semanal: -0.25 }],
      alActivar: { metrics: { credibilidadMoral: 4, riesgoFiltracionVatileaks: -3 }, bloques: { CURIAL: -3 } },
      alRetirar: { metrics: { credibilidadMoral: -5, riesgoFiltracionVatileaks: 4 } },
      efecto: {},
    },
    CONGELAR_PLANTILLA: {
      ajustes: [{ clave: 'ESTRUCTURA', semanal: -0.4 }],
      alActivar: { metrics: { cohesionCurial: -2 } },
      alRetirar: { metrics: { cohesionCurial: 1 } },
      efecto: { metrics: { cohesionCurial: -1 } },
    },
    ENTRADAS_MUSEOS: {
      ajustes: [{ clave: 'MUSEOS', semanal: 0.4 }],
      alActivar: { metrics: { credibilidadMoral: -1 } },
      alRetirar: {},
      efecto: { metrics: { credibilidadMoral: -1 } },
    },
    CAMPANA_OBOLO: {
      ajustes: [{ clave: 'OBOLO', semanal: 0.35 }],
      alActivar: { bloques: { SUR_GLOBAL: -1 } },
      alRetirar: {},
      efecto: { metrics: { comunionEclesial: -1 }, bloques: { SUR_GLOBAL: -1 } },
    },
  },
  auditoriaFactorEscandalo: 0.3,
  credito: {
    tramo: 25,
    maximo: 75,
    interesSemanal: 0.008,
    alPedir: { metrics: { credibilidadMoral: -2, riesgoFiltracionVatileaks: 1 } },
    alLiquidar: { metrics: { credibilidadMoral: 2, cohesionCurial: 1 } },
  },
  saneamientoPensiones: { coste: 30, ahorroSemanal: 0.3, efecto: { metrics: { cohesionCurial: 3 }, curiaLealtad: 1 } },
  historial: 12,

  inmuebles: [
    {
      id: 'conciliazione',
      nombre: 'Palazzo de Via della Conciliazione',
      lugar: 'Roma',
      descripcion: 'Arrendado a una cadena hotelera. Es la renta más segura que tiene la Sede.',
      valor: 60,
      renta: 0.5,
      propio: true,
    },
    {
      id: 'londres',
      nombre: 'Edificio de oficinas en Kensington',
      lugar: 'Londres',
      descripcion:
        'Comprado hace años a través de intermediarios que nadie sabe explicar del todo. Rinde bien; cada auditoría encuentra algo.',
      valor: 110,
      renta: 0.6,
      propio: true,
      alVender: { metrics: { credibilidadMoral: 3, riesgoFiltracionVatileaks: -4 }, bloques: { CURIAL: -2 } },
    },
    {
      id: 'paris',
      nombre: 'Apartamentos del bulevar Saint-Michel',
      lugar: 'París',
      descripcion: 'Legado de una benefactora en los años treinta. Alquileres de mercado.',
      valor: 45,
      renta: 0.35,
      propio: true,
    },
    {
      id: 'lacio',
      nombre: 'Fincas agrícolas de Santa Maria di Galeria',
      lugar: 'Lacio',
      descripcion: 'Olivos, pastos y una cooperativa que apenas cubre gastos.',
      valor: 25,
      renta: 0.1,
      propio: true,
    },
    {
      id: 'empleados',
      nombre: 'Viviendas de alquiler reducido para empleados',
      lugar: 'Roma',
      descripcion:
        'Cuatrocientos pisos para familias de empleados vaticanos, a un tercio del precio de mercado. Venderlos es echar a la calle a quienes sostienen la casa.',
      valor: 70,
      renta: 0.15,
      propio: true,
      alVender: { metrics: { cohesionCurial: -5, credibilidadMoral: -3 }, curiaLealtad: -3 },
    },
    {
      id: 'castel',
      nombre: 'Villas pontificias de la colina de Albano',
      lugar: 'Castelli Romani',
      descripcion:
        'La residencia de verano, hoy museo y jardines abiertos al público. Los tradicionales la consideran intocable.',
      valor: 90,
      renta: 0.2,
      propio: true,
      alVender: { metrics: { cohesionCurial: -2 }, bloques: { CONTEMPLATIVO: -4, CURIAL: -2, SUR_GLOBAL: 2 } },
    },
    {
      id: 'periferia',
      nombre: 'Bloque de viviendas sociales en Tor Bella Monaca',
      lugar: 'Roma',
      descripcion: 'Ciento veinte pisos para familias sin techo. No dará dinero nunca; dará otra cosa.',
      valor: 30,
      renta: 0.03,
      propio: false,
      alComprar: { metrics: { credibilidadMoral: 4 }, bloques: { SUR_GLOBAL: 2, SINODAL: 1 } },
      alVender: { metrics: { credibilidadMoral: -5 } },
    },
    {
      id: 'milan',
      nombre: 'Edificio comercial de Porta Nuova',
      lugar: 'Milán',
      descripcion: 'Oficinas alquiladas a bancos y consultoras. Una inversión sin historia y con buena renta.',
      valor: 55,
      renta: 0.5,
      propio: false,
    },
    {
      id: 'hospital',
      nombre: 'Hospital pediátrico en quiebra',
      lugar: 'Roma',
      descripcion:
        'Una congregación ya no puede sostenerlo y pide que la Sede se haga cargo. Pierde dinero cada semana y cura a niños cada día.',
      valor: 40,
      renta: -0.3,
      propio: false,
      alComprar: { metrics: { credibilidadMoral: 5, comunionEclesial: 2 } },
      alVender: { metrics: { credibilidadMoral: -6 } },
    },
    {
      id: 'peregrinos',
      nombre: 'Casa de peregrinos junto al santuario',
      lugar: 'Lourdes',
      descripcion: 'Trescientas camas, llenas de mayo a octubre. Renta modesta y estable.',
      valor: 35,
      renta: 0.3,
      propio: false,
    },
  ],
};

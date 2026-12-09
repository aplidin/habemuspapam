import type { AssemblyContent, EpilogueRules } from '@engine/types';

/**
 * Sínodos y concilio. Los cuatro pasos son comunes; cada tema aporta el
 * fruto de la clausura, que crece o mengua con la audacia acumulada.
 */
export const assemblies: AssemblyContent = {
  porAudacia: 0.12,
  audaz: {
    metrics: { comunionEclesial: -1 },
    regiones: { CCEE_EUROPA: { tensionDoctrinal: 1 }, USCCB_NORTEAMERICA: { tensionDoctrinal: 1 } },
  },
  cauto: { metrics: { credibilidadMoral: -1 } },
  concilio: {
    umbralComunion: 50,
    fecundo: {
      metrics: { comunionEclesial: 10, credibilidadMoral: 8 },
      regiones: {
        CCEE_EUROPA: { tensionDoctrinal: -8, vitalidadVocacional: 4 },
        USCCB_NORTEAMERICA: { tensionDoctrinal: -8 },
        SECAM_AFRICA: { vitalidadVocacional: 4 },
        CELAM_LATAM: { vitalidadVocacional: 4 },
      },
      pazInterior: 8,
    },
    dividido: {
      metrics: { comunionEclesial: -12, cohesionCurial: -6 },
      bloques: { CONTEMPLATIVO: -8, SINODAL: -4 },
      regiones: {
        CCEE_EUROPA: { tensionDoctrinal: 10 },
        USCCB_NORTEAMERICA: { tensionDoctrinal: 10 },
      },
      pazInterior: -8,
    },
  },

  temas: [
    {
      id: 'jovenes',
      titulo: 'Sínodo sobre los jóvenes y la vocación',
      texto: 'Por qué una generación entera se ha ido, y qué tendría que oír para volver.',
      bloques: 1,
      salud: 0,
      escala: 1,
      efecto: {
        metrics: { credibilidadMoral: 3 },
        regiones: {
          CCEE_EUROPA: { vitalidadVocacional: 4 },
          USCCB_NORTEAMERICA: { vitalidadVocacional: 4 },
          CELAM_LATAM: { vitalidadVocacional: 3 },
          OCEANIA: { vitalidadVocacional: 3 },
        },
      },
    },
    {
      id: 'gobierno',
      titulo: 'Sínodo sobre el gobierno de la Iglesia',
      texto: 'Quién decide, quién es consultado y quién rinde cuentas. La Curia lo sigue con lupa.',
      bloques: 1,
      salud: 0,
      escala: 1,
      efecto: {
        metrics: { comunionEclesial: 4, credibilidadMoral: 3, cohesionCurial: -3 },
        bloques: { SINODAL: 6, SUR_GLOBAL: 3, CURIAL: -5 },
      },
    },
    {
      id: 'familia',
      titulo: 'Sínodo sobre la familia',
      texto: 'Matrimonio, divorciados, situaciones que la norma no previó. El tema que más divide.',
      bloques: 1,
      salud: 0,
      escala: 1,
      efecto: {
        metrics: { credibilidadMoral: 4, comunionEclesial: -1 },
        bloques: { SINODAL: 4, CONTEMPLATIVO: -4 },
        regiones: { SECAM_AFRICA: { tensionDoctrinal: 4 }, CELAM_LATAM: { vitalidadVocacional: 3 } },
      },
    },
    {
      id: 'mision',
      titulo: 'Sínodo sobre la misión',
      texto: 'Una Iglesia que crece en el Sur y se apaga en el Norte se pregunta a quién envía y adónde.',
      bloques: 1,
      salud: 0,
      escala: 1,
      efecto: {
        metrics: { comunionEclesial: 3 },
        bloques: { SUR_GLOBAL: 6, CONTINUISTA_LEONINO: 3 },
        regiones: {
          SECAM_AFRICA: { vitalidadVocacional: 4 },
          FABC_ASIA: { vitalidadVocacional: 4, libertadReligiosa: 2 },
          MENA_ORIENTE_MEDIO: { vitalidadVocacional: 3 },
        },
      },
    },
    {
      id: 'concilio',
      titulo: 'Concilio Ecuménico',
      texto:
        'Todos los obispos del mundo reunidos en Roma. El último fue hace más de medio siglo y aún se discute qué quiso decir. Puede renovar la Iglesia o partirla, y te costará la salud.',
      concilio: true,
      bloques: 2,
      salud: 3,
      escala: 2.2,
      efecto: {
        metrics: { credibilidadMoral: 5, comunionEclesial: 3 },
        bloques: { SINODAL: 5, SUR_GLOBAL: 4, CURIAL: -4 },
        regiones: {
          SECAM_AFRICA: { vitalidadVocacional: 3 },
          FABC_ASIA: { vitalidadVocacional: 3 },
          CELAM_LATAM: { vitalidadVocacional: 3 },
        },
      },
    },
  ],

  fases: [
    {
      titulo: 'La consulta',
      texto: 'Antes de reunir a los obispos hay que decidir a quién se escucha.',
      opciones: [
        {
          id: 'todos',
          titulo: 'Consultar a todos los bautizados',
          texto: 'Cada parroquia del mundo responde. Llegan millones de páginas, y entre ellas, cosas que nadie se atrevía a decir.',
          audacia: 2,
          efecto: { metrics: { comunionEclesial: 1, riesgoFiltracionVatileaks: 2 }, bloques: { CURIAL: -2 } },
        },
        {
          id: 'conferencias',
          titulo: 'Consultar a las conferencias episcopales',
          texto: 'Los obispos resumen lo que oyen en sus Iglesias. Ordenado y filtrado.',
          audacia: 0,
          efecto: { metrics: { cohesionCurial: 1 } },
        },
        {
          id: 'roma',
          titulo: 'Un cuestionario elaborado en Roma',
          texto: 'Preguntas cerradas con respuestas previsibles. Nadie se lleva sorpresas, ni las da.',
          audacia: -2,
          efecto: { bloques: { CURIAL: 2, SINODAL: -3 } },
        },
      ],
    },
    {
      titulo: 'El documento de trabajo',
      texto: 'De la consulta sale el texto que guiará la asamblea. Lo que no entre en él no se discutirá.',
      opciones: [
        {
          id: 'incomodo',
          titulo: 'Recoger todo, también lo incómodo',
          texto: 'El texto dice lo que se ha oído, sin limar. Algunos obispos anuncian que no lo votarán.',
          audacia: 2,
          efecto: { bloques: { SINODAL: 3, CONTEMPLATIVO: -3 } },
        },
        {
          id: 'equilibrado',
          titulo: 'Un texto equilibrado',
          texto: 'Cada tema con sus matices y sus contrapesos. Largo, prudente, aceptable para casi todos.',
          audacia: 0,
          efecto: { metrics: { comunionEclesial: 1 } },
        },
        {
          id: 'acotado',
          titulo: 'Dejar fuera lo discutible',
          texto: 'Lo que divide queda para otra ocasión. Quienes lo propusieron se sienten burlados.',
          audacia: -2,
          efecto: { metrics: { credibilidadMoral: -1 }, bloques: { CONTEMPLATIVO: 3, SINODAL: -3 } },
        },
      ],
    },
    {
      titulo: 'La asamblea',
      texto: 'Un mes en Roma. Queda por decidir quién se sienta en el aula y quién vota.',
      opciones: [
        {
          id: 'voto-laicos',
          titulo: 'Dar voto a laicos y a mujeres',
          texto: 'Por primera vez no votan solo obispos. La fotografía del aula da la vuelta al mundo.',
          audacia: 2,
          efecto: { metrics: { credibilidadMoral: 2 }, bloques: { SINODAL: 4, CONTEMPLATIVO: -4 } },
        },
        {
          id: 'debate-libre',
          titulo: 'Debate libre, voto de los obispos',
          texto: 'Todos hablan; deciden los sucesores de los apóstoles. La fórmula conocida.',
          audacia: 0,
          efecto: { metrics: { comunionEclesial: 1 } },
        },
        {
          id: 'puerta-cerrada',
          titulo: 'Sesiones a puerta cerrada',
          texto: 'Sin prensa y con el texto final encauzado desde la presidencia. Lo que pasa dentro se filtra igual.',
          audacia: -2,
          efecto: { metrics: { cohesionCurial: 2, credibilidadMoral: -2, riesgoFiltracionVatileaks: 3 } },
        },
      ],
    },
    {
      titulo: 'La clausura',
      texto: 'La asamblea ha votado sus propuestas. Ahora te toca a ti decir qué haces con ellas.',
      opciones: [
        {
          id: 'ley',
          titulo: 'Asumirlas y darles fuerza de ley',
          texto: 'Lo aprobado pasa a ser norma de la Iglesia. No hay vuelta atrás, para bien o para mal.',
          audacia: 2,
          efecto: { bloques: { SINODAL: 3, CONTEMPLATIVO: -3 }, pazInterior: -1 },
        },
        {
          id: 'espiritu',
          titulo: 'Acoger el espíritu y dejar aplicar a cada Iglesia',
          texto: 'Un texto que anima sin mandar. Cada obispo hará con él lo que crea.',
          audacia: 0,
          efecto: { metrics: { comunionEclesial: 1 } },
        },
        {
          id: 'disciplina',
          titulo: 'Agradecer el trabajo y reafirmar lo vigente',
          texto: 'Todo sigue como estaba, ahora con más énfasis. Muchos se preguntan para qué se les convocó.',
          audacia: -2,
          efecto: { metrics: { credibilidadMoral: -2 }, bloques: { SINODAL: -5, CONTEMPLATIVO: 4 } },
        },
      ],
    },
  ],
};

/** Reglas del final: renuncia, cónclave siguiente y causa de canonización. */
export const epilogue: EpilogueRules = {
  renunciaPazMinima: 60,
  edadElector: 80,
  votosPorCreado: 4,
  desgasteSeguidores: 0.06,
  umbralContinuidad: 15,
  umbralAlto: 62,
  umbralBajo: 38,
  causa: {
    base: 12,
    porPaz: 0.3,
    porCredibilidad: 0.35,
    porAutoridad: 0.2,
    porPactoIlicito: -14,
    porDeudaHonrada: -6,
    porRenuncia: 4,
    abierta: 62,
    espera: 44,
  },
};

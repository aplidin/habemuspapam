import type { SpeechContent } from '@engine/types';

/**
 * La intervención del jugador en las Congregaciones Generales.
 * Cada pasaje agrada a unos y enfría a otros: no hay discurso que contente a todos.
 */
export const speech: SpeechContent = {
  factorInterprete: 0.5,
  ambicionAutorretrato: 8,
  pazPorConviccion: 3,
  pazSinConviccion: -6,
  agravio: { INTRANSIGENTE: 1.3, CONCILIADOR: 0.7 },

  secciones: [
    {
      id: 'diagnostico',
      titulo: 'El diagnóstico',
      pregunta: '¿Qué herida de la Iglesia nombras primero?',
      opciones: [
        {
          id: 'fe-apagada',
          titulo: 'La fe que se apaga',
          texto:
            'Venerables hermanos: hay naciones enteras donde ya nadie pregunta por Dios. No nos persiguen; nos ignoran. Y a veces temo que nos hayamos acostumbrado.',
          bloques: { CONTEMPLATIVO: 10, SUR_GLOBAL: 4, SINODAL: -5 },
          atributo: 'doctrina',
          convicciones: ['THEOLOGIAN'],
        },
        {
          id: 'credibilidad',
          titulo: 'La credibilidad rota',
          texto:
            'Venerables hermanos: no nos creen. Los abusos encubiertos y las cuentas sin aclarar hablan más alto que nuestras homilías. Mientras no haya verdad, no habrá misión.',
          bloques: { SINODAL: 9, SUR_GLOBAL: 3, CONTINUISTA_LEONINO: 2, CURIAL: -9 },
          atributo: 'gobierno',
          convicciones: ['CURIA_PREFECT'],
        },
        {
          id: 'division',
          titulo: 'La división entre hermanos',
          texto:
            'Venerables hermanos: nos hemos partido en bandos que ya no rezan juntos. Se acusa de hereje al que duda y de cobarde al que espera. Una casa así no evangeliza a nadie.',
          bloques: { CONTINUISTA_LEONINO: 9, CURIAL: 4, CONTEMPLATIVO: -3, SINODAL: -2 },
          atributo: 'diplomacia',
          convicciones: ['DIPLOMAT'],
        },
        {
          id: 'periferias',
          titulo: 'Los pobres olvidados',
          texto:
            'Venerables hermanos: la mayoría de los católicos vive hoy lejos de aquí, y es pobre. Sus obispos esperan meses una respuesta de Roma. Ellos son la Iglesia; nosotros, su servicio.',
          bloques: { SUR_GLOBAL: 10, SINODAL: 5, CURIAL: -4, CONTEMPLATIVO: -2 },
          atributo: 'pastoral',
          convicciones: ['PERIPHERY_PASTOR'],
        },
      ],
    },
    {
      id: 'rumbo',
      titulo: 'El rumbo',
      pregunta: '¿Qué pides al próximo pontificado?',
      opciones: [
        {
          id: 'consolidar',
          titulo: 'Consolidar lo sembrado',
          texto:
            'León XIV dejó procesos abiertos que aún no han dado fruto. No es hora de empezar de nuevo, sino de terminar lo empezado, con paciencia y sin sobresaltos.',
          bloques: { CONTINUISTA_LEONINO: 12, CURIAL: 5, SINODAL: -6, SUR_GLOBAL: -2 },
          atributo: 'gobierno',
          convicciones: ['DIPLOMAT', 'CURIA_PREFECT'],
        },
        {
          id: 'reformar-curia',
          titulo: 'Reformar la Curia',
          texto:
            'La Curia debe servir a los obispos, no gobernarlos. Pido menos decisiones tomadas aquí y más confianza en las conferencias episcopales, que conocen su tierra.',
          bloques: { SINODAL: 12, SUR_GLOBAL: 6, CURIAL: -12, CONTEMPLATIVO: -5 },
          atributo: 'gobierno',
          convicciones: ['PERIPHERY_PASTOR'],
        },
        {
          id: 'claridad',
          titulo: 'Claridad doctrinal',
          texto:
            'El pueblo fiel tiene derecho a saber qué enseña la Iglesia. Pido un magisterio que no necesite notas a pie de página: que nuestro sí sea sí, y nuestro no, no.',
          bloques: { CONTEMPLATIVO: 12, SUR_GLOBAL: 5, CURIAL: 3, SINODAL: -10 },
          atributo: 'doctrina',
          convicciones: ['THEOLOGIAN'],
        },
        {
          id: 'mision',
          titulo: 'Una Iglesia en salida',
          texto:
            'Hemos dedicado demasiadas energías a discutir entre nosotros. Pido una Iglesia que salga: menos documentos y más misioneros, menos Roma y más Evangelio.',
          bloques: { SUR_GLOBAL: 11, CONTINUISTA_LEONINO: 3, CURIAL: -7 },
          atributo: 'pastoral',
          convicciones: ['PERIPHERY_PASTOR'],
        },
      ],
    },
    {
      id: 'retrato',
      titulo: 'El retrato',
      pregunta: '¿Cómo describes al Papa que hace falta?',
      opciones: [
        {
          id: 'pastor',
          titulo: 'Un pastor',
          texto:
            'Necesitamos un pastor antes que un administrador: alguien que haya enterrado a sus fieles y bautizado a sus hijos, y que no haya olvidado sus rostros.',
          bloques: { SUR_GLOBAL: 6, SINODAL: 6, CURIAL: -6 },
          atributo: 'pastoral',
          autorretrato: 'PERIPHERY_PASTOR',
        },
        {
          id: 'gobernante',
          titulo: 'Un hombre de gobierno',
          texto:
            'Necesitamos a alguien que conozca esta casa por dentro. La santidad no basta para gobernar: hace falta saber qué puertas abrir y cuáles cerrar.',
          bloques: { CURIAL: 9, CONTINUISTA_LEONINO: 4, SINODAL: -5 },
          atributo: 'gobierno',
          autorretrato: 'CURIA_PREFECT',
        },
        {
          id: 'puente',
          titulo: 'Un constructor de puentes',
          texto:
            'Necesitamos a alguien que sepa sentarse ante los poderosos sin temerlos ni halagarlos. Pontífice significa eso: el que tiende puentes.',
          bloques: { CONTINUISTA_LEONINO: 7, CURIAL: 3, CONTEMPLATIVO: -4 },
          atributo: 'diplomacia',
          autorretrato: 'DIPLOMAT',
        },
        {
          id: 'maestro',
          titulo: 'Un maestro de la fe',
          texto:
            'Necesitamos un maestro. En tiempos de confusión, Pedro confirma a sus hermanos en la fe: esa es su primera tarea, y ninguna otra la sustituye.',
          bloques: { CONTEMPLATIVO: 9, SUR_GLOBAL: 2, SINODAL: -5 },
          atributo: 'doctrina',
          autorretrato: 'THEOLOGIAN',
        },
        {
          id: 'silencio',
          titulo: 'No me corresponde decirlo',
          texto:
            'No me atrevo a trazar su retrato. Solo pido que recemos, porque el Espíritu ya lo ha elegido y a nosotros nos toca no estorbar.',
          bloques: {
            CONTEMPLATIVO: 4,
            CONTINUISTA_LEONINO: 1,
            SUR_GLOBAL: 1,
            SINODAL: 1,
            CURIAL: 1,
          },
          ambicion: -8,
          pazInterior: 5,
          convicciones: ['PERIPHERY_PASTOR', 'CURIA_PREFECT', 'DIPLOMAT', 'THEOLOGIAN'],
        },
      ],
    },
  ],

  duraciones: [
    {
      id: 'BREVE',
      nombre: 'Tres minutos',
      descripcion: 'Dices lo justo y te sientas. Nadie te acusará de buscar el foco; algunos ni te recordarán.',
      alcance: 0.8,
      ambicion: -4,
      bloques: {},
    },
    {
      id: 'MEDIDO',
      nombre: 'Los cinco minutos',
      descripcion: 'El tiempo concedido a cada cardenal, ni un segundo más.',
      alcance: 1,
      ambicion: 0,
      bloques: {},
    },
    {
      id: 'EXTENSO',
      nombre: 'Nueve minutos',
      descripcion:
        'Ignoras la campanilla del Decano. El discurso cala más hondo, y también la impresión de que haces campaña.',
      alcance: 1.2,
      ambicion: 9,
      bloques: { CURIAL: -3, CONTEMPLATIVO: -2 },
    },
  ],
};

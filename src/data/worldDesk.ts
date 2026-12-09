import type { AudienceDef, CrisisDef, EncyclicalContent, RegionActionDef } from '@engine/types';

/** Gestos que el Papa puede dedicar a una región desde el mapa. */
export const regionActions: RegionActionDef[] = [
  {
    id: 'carta',
    titulo: 'Carta a sus obispos',
    texto: 'Les escribes de tu mano sobre lo que los divide. Calma las aguas doctrinales, si la carta está bien escrita.',
    atributo: 'doctrina',
    efectoRegion: { tensionDoctrinal: -5 },
    efecto: {},
  },
  {
    id: 'legado',
    titulo: 'Enviar un legado pontificio',
    texto: 'Un cardenal de tu confianza visita gobiernos y comunidades en tu nombre. Abre puertas que estaban cerradas.',
    atributo: 'diplomacia',
    efectoRegion: { libertadReligiosa: 4 },
    efecto: { metrics: { cohesionCurial: -1 } },
  },
  {
    id: 'seminarios',
    titulo: 'Sostener sus seminarios',
    texto: 'Dinero y formadores para quienes quieren ser sacerdotes. Siembra a largo plazo, con cargo a una caja escasa.',
    atributo: 'pastoral',
    efectoRegion: { vitalidadVocacional: 4 },
    efecto: { metrics: { finanzasObolo: -2 } },
  },
];

/** Quienes piden ver al Papa a solas. Llega una solicitud por semana. */
export const audiences: AudienceDef[] = [
  {
    id: 'victimas',
    visitante: 'Un grupo de víctimas de abusos',
    texto:
      'Seis personas que llevan décadas esperando que alguien en Roma las escuche. No traen abogados. Traen cartas que nadie contestó.',
    desde: 2,
    hasta: 9,
    opciones: [
      {
        id: 'escuchar',
        titulo: 'Escucharlas sin reloj',
        texto: 'Toda la tarde, sin secretarios. Pides perdón de rodillas. Lo que oyes no se olvida.',
        efecto: { metrics: { credibilidadMoral: 5 }, bloques: { SINODAL: 2 }, pazInterior: -3 },
      },
      {
        id: 'protocolo',
        titulo: 'Un encuentro breve y formal',
        texto: 'Veinte minutos, un comunicado, una foto. Salen como entraron.',
        efecto: { metrics: { credibilidadMoral: -3 } },
      },
    ],
    siNoSeRecibe: { metrics: { credibilidadMoral: -4 } },
  },
  {
    id: 'embajador',
    visitante: 'El embajador de una gran potencia',
    texto:
      'Su gobierno prepara sanciones contra un país vecino y quiere que la Santa Sede las respalde, o al menos que no las critique.',
    desde: 2,
    hasta: 13,
    opciones: [
      {
        id: 'respaldar',
        titulo: 'Darle tu respaldo',
        texto: 'Un aliado poderoso y agradecido. La Sede deja de parecer neutral.',
        efecto: {
          metrics: { finanzasObolo: 3, credibilidadMoral: -4 },
          regiones: { MENA_ORIENTE_MEDIO: { libertadReligiosa: 2 } },
        },
      },
      {
        id: 'neutral',
        titulo: 'Recordarle la neutralidad de la Sede',
        texto: 'Cortés e inamovible. El embajador toma nota; su gobierno, también.',
        efecto: { metrics: { credibilidadMoral: 2 }, regiones: { USCCB_NORTEAMERICA: { tensionDoctrinal: 2 } } },
      },
    ],
    siNoSeRecibe: { metrics: { cohesionCurial: -1 } },
  },
  {
    id: 'superiora',
    visitante: 'La superiora de una congregación misionera',
    texto:
      'Sus hermanas sostienen hospitales y escuelas donde no llega nadie más. Pide que las religiosas tengan voz donde se decide sobre ellas.',
    desde: 3,
    hasta: 13,
    opciones: [
      {
        id: 'voz',
        titulo: 'Prometer y cumplir',
        texto: 'Dos religiosas entrarán con voto en el dicasterio que las gobierna.',
        efecto: {
          bloques: { SINODAL: 4, CURIAL: -2 },
          regiones: { SECAM_AFRICA: { vitalidadVocacional: 2 } },
        },
      },
      {
        id: 'gracias',
        titulo: 'Agradecer su entrega',
        texto: 'Palabras cálidas y una bendición. Ya las había oído.',
        efecto: { bloques: { SINODAL: -2 } },
      },
    ],
    siNoSeRecibe: { bloques: { SINODAL: -1 } },
  },
  {
    id: 'fundador',
    visitante: 'El fundador de un movimiento laical',
    texto:
      'Llena estadios y seminarios, y recauda como nadie. También acumula denuncias internas por abuso de autoridad que hasta hoy nadie ha investigado.',
    desde: 3,
    hasta: 12,
    opciones: [
      {
        id: 'visita',
        titulo: 'Anunciarle una visita apostólica',
        texto: 'Se lo dices a la cara. Sale pálido, y sus benefactores se enteran esa noche.',
        efecto: { metrics: { credibilidadMoral: 3, finanzasObolo: -2 }, bloques: { CONTEMPLATIVO: -3 } },
      },
      {
        id: 'elogio',
        titulo: 'Elogiar su celo',
        texto: 'Los frutos están a la vista. Las denuncias siguen en un cajón.',
        efecto: { metrics: { finanzasObolo: 2, credibilidadMoral: -3 }, bloques: { CONTEMPLATIVO: 3 } },
      },
    ],
    siNoSeRecibe: {},
  },
  {
    id: 'enviado-ortodoxo',
    visitante: 'Un enviado del Patriarcado ortodoxo',
    texto:
      'Trae una propuesta que lleva siglos esperando: que católicos y ortodoxos celebren la Pascua el mismo día.',
    desde: 4,
    hasta: 13,
    opciones: [
      {
        id: 'estudiar',
        titulo: 'Aceptar estudiarla en serio',
        texto: 'Una comisión mixta con fecha de entrega. Habrá quien lo llame capitulación.',
        efecto: { metrics: { comunionEclesial: 3, credibilidadMoral: 2 }, bloques: { CONTEMPLATIVO: -2 } },
      },
      {
        id: 'cortesia',
        titulo: 'Agradecerla con cortesía',
        texto: 'Intercambio de regalos y buenos deseos. El calendario sigue como estaba.',
        efecto: { metrics: { comunionEclesial: 1 } },
      },
    ],
    siNoSeRecibe: { metrics: { comunionEclesial: -2 } },
  },
  {
    id: 'banquero',
    visitante: 'El presidente de un banco de inversión',
    texto:
      'Ofrece gestionar el patrimonio de la Sede con rentabilidades que tus administradores no han visto nunca. No explica del todo cómo.',
    desde: 4,
    hasta: 13,
    opciones: [
      {
        id: 'aceptar',
        titulo: 'Confiarle una parte',
        texto: 'Las cuentas mejoran en un trimestre. Mejor no preguntar por los fondos.',
        efecto: { metrics: { finanzasObolo: 5, riesgoFiltracionVatileaks: 3, credibilidadMoral: -2 } },
      },
      {
        id: 'declinar',
        titulo: 'Declinar la oferta',
        texto: 'La Iglesia no necesita ser rica, le dices. Tu ecónomo suspira.',
        efecto: { metrics: { credibilidadMoral: 1 } },
      },
    ],
    siNoSeRecibe: {},
  },
  {
    id: 'teologo',
    visitante: 'Un teólogo sancionado hace veinte años',
    texto:
      'Le retiraron la cátedra por un libro que hoy se cita en los sínodos. Tiene ochenta y cuatro años y pide morir en paz con la Iglesia.',
    desde: 5,
    hasta: 13,
    opciones: [
      {
        id: 'rehabilitar',
        titulo: 'Rehabilitarle',
        texto: 'Se levanta la sanción. Para unos, justicia tardía; para otros, la doctrina a merced de las modas.',
        efecto: { metrics: { comunionEclesial: -1 }, bloques: { SINODAL: 5, CONTEMPLATIVO: -5 } },
      },
      {
        id: 'carta',
        titulo: 'Mantener la sanción, con una carta personal',
        texto: 'El juicio sobre el libro no cambia; el afecto por el hombre, sí. No es lo que venía a buscar.',
        efecto: { bloques: { CONTEMPLATIVO: 2, SINODAL: -3 }, pazInterior: -1 },
      },
    ],
    siNoSeRecibe: { bloques: { SINODAL: -2 } },
  },
  {
    id: 'jovenes',
    visitante: 'Delegados de la juventud católica',
    texto:
      'Veinte jóvenes de veinte países. Preguntan sin rodeos por qué sus amigos ya no pisan una iglesia y qué piensas hacer tú.',
    desde: 2,
    hasta: 12,
    opciones: [
      {
        id: 'encuentro',
        titulo: 'Convocar un encuentro mundial',
        texto: 'Un millón de jóvenes en dos años. Caro, agotador y, a veces, decisivo para una generación.',
        efecto: {
          metrics: { finanzasObolo: -3, credibilidadMoral: 3 },
          regiones: { CELAM_LATAM: { vitalidadVocacional: 2 }, FABC_ASIA: { vitalidadVocacional: 2 } },
        },
      },
      {
        id: 'bendicion',
        titulo: 'Bendición y fotografía',
        texto: 'Sonrisas para el álbum. Ellos esperaban una respuesta.',
        efecto: { metrics: { credibilidadMoral: -1 } },
      },
    ],
    siNoSeRecibe: { metrics: { credibilidadMoral: -1 } },
  },
  {
    id: 'decano-nuncios',
    visitante: 'El decano de los nuncios',
    texto:
      'Cuarenta años de servicio diplomático. Viene a decirte que los informes de las nunciaturas llegan a Roma y nadie los lee.',
    desde: 3,
    hasta: 13,
    opciones: [
      {
        id: 'reforma',
        titulo: 'Reformar el servicio diplomático',
        texto: 'Relevos, nuevas prioridades y un despacho que responda. La Secretaría de Estado lo vive como una intromisión.',
        efecto: {
          metrics: { cohesionCurial: -3 },
          regiones: { MENA_ORIENTE_MEDIO: { libertadReligiosa: 2 }, FABC_ASIA: { libertadReligiosa: 2 } },
        },
      },
      {
        id: 'tranquilizar',
        titulo: 'Tranquilizarle',
        texto: 'Le aseguras que todo se lee. Los dos sabéis que no.',
        efecto: { metrics: { cohesionCurial: 2 } },
      },
    ],
    siNoSeRecibe: {},
  },
  {
    id: 'madre',
    visitante: 'La madre de un sacerdote encarcelado',
    texto:
      'Ha cruzado medio mundo con una fotografía de su hijo. No pide nada concreto. Solo quiere saber si el Papa conoce su nombre.',
    desde: 6,
    hasta: 13,
    opciones: [
      {
        id: 'prometer',
        titulo: 'Prometerle que hablarás de él',
        texto: 'Lo harás en la próxima audiencia general. Su carcelero también te oirá.',
        efecto: {
          metrics: { credibilidadMoral: 3 },
          regiones: { FABC_ASIA: { libertadReligiosa: -2 } },
          pazInterior: 2,
        },
      },
      {
        id: 'rezar',
        titulo: 'Rezar con ella, sin promesas',
        texto: 'Un rosario juntos en tu capilla. No puedes decirle lo que quiere oír.',
        efecto: { metrics: { credibilidadMoral: 1 }, pazInterior: -2 },
      },
    ],
    siNoSeRecibe: { pazInterior: -3 },
  },
];

/** El proyecto de la primera encíclica: tema, redacción, alcance. */
export const encyclical: EncyclicalContent = {
  sesiones: 6,
  umbralRedaccion: 2,
  umbralAlcance: 4,
  temas: [
    {
      id: 'pobres',
      titulo: 'Pauperes semper',
      asunto: 'Los pobres en el centro de la Iglesia',
      texto: 'Una Iglesia pobre y para los pobres. La leerán con esperanza en el Sur y con calculadora entre los donantes.',
      atributo: 'pastoral',
      efecto: {
        metrics: { credibilidadMoral: 6, finanzasObolo: -2 },
        bloques: { SUR_GLOBAL: 6, SINODAL: 3, CURIAL: -3 },
        regiones: { CELAM_LATAM: { vitalidadVocacional: 3 }, SECAM_AFRICA: { vitalidadVocacional: 2 } },
      },
    },
    {
      id: 'verdad',
      titulo: 'Lumen veritatis',
      asunto: 'La verdad de la fe en tiempos de confusión',
      texto: 'Qué cree la Iglesia y por qué no puede dejar de creerlo. Dará certezas a muchos y cerrará debates que otros querían abiertos.',
      atributo: 'doctrina',
      efecto: {
        metrics: { comunionEclesial: -2 },
        bloques: { CONTEMPLATIVO: 8, CURIAL: 3, SINODAL: -7 },
        regiones: { CCEE_EUROPA: { tensionDoctrinal: 4 }, SECAM_AFRICA: { tensionDoctrinal: -3 } },
      },
    },
    {
      id: 'paz',
      titulo: 'Pacem relinquo',
      asunto: 'La paz y la libertad religiosa',
      texto: 'Una palabra a los gobiernos sobre la guerra y sobre el derecho a creer. Las cancillerías la leerán entre líneas.',
      atributo: 'diplomacia',
      efecto: {
        metrics: { credibilidadMoral: 4 },
        bloques: { CONTINUISTA_LEONINO: 4, SUR_GLOBAL: 2 },
        regiones: { MENA_ORIENTE_MEDIO: { libertadReligiosa: 4 }, FABC_ASIA: { libertadReligiosa: 3 } },
      },
    },
    {
      id: 'comunion',
      titulo: 'In unum corpus',
      asunto: 'La comunión y el gobierno compartido de la Iglesia',
      texto: 'Cómo decide una Iglesia que quiere caminar junta. Quien gobierna desde Roma la leerá como una enmienda.',
      atributo: 'gobierno',
      efecto: {
        metrics: { comunionEclesial: 5, cohesionCurial: -3 },
        bloques: { SINODAL: 7, CURIAL: -6, CONTEMPLATIVO: -4 },
      },
    },
  ],
  redacciones: [
    {
      id: 'dicasterio',
      titulo: 'Confiarla a Doctrina de la Fe',
      texto: 'El cauce de siempre. Saldrá impecable, y sonará a ellos más que a ti.',
      efecto: { metrics: { cohesionCurial: 3 }, bloques: { CURIAL: 2 } },
    },
    {
      id: 'expertos',
      titulo: 'Convocar a teólogos de los cinco continentes',
      texto: 'Voces que Roma no suele oír. También borradores circulando por demasiadas manos.',
      efecto: {
        metrics: { comunionEclesial: 2, cohesionCurial: -2, riesgoFiltracionVatileaks: 3 },
        bloques: { SUR_GLOBAL: 2 },
      },
    },
    {
      id: 'propia',
      titulo: 'Escribirla de tu puño y letra',
      texto: 'Noches en vela ante el cuaderno. Será tuya de la primera línea a la última.',
      efecto: { metrics: { credibilidadMoral: 2 }, pazInterior: 5, saludFisica: -3 },
    },
  ],
  alcances: [
    {
      id: 'prudente',
      titulo: 'Un texto medido',
      texto: 'Nadie podrá acusarte de dividir. Pocos la citarán dentro de un año.',
      intensidad: 0.75,
      efecto: { metrics: { comunionEclesial: 1 } },
    },
    {
      id: 'profetico',
      titulo: 'Un texto que incomode',
      texto: 'Sin atenuantes ni notas al pie. Marcará tu pontificado, para bien y para mal.',
      intensidad: 1.3,
      efecto: { metrics: { credibilidadMoral: 2, cohesionCurial: -2 } },
    },
  ],
};

/**
 * La gran crisis del Acto II. Tarkistán es un país de ficción.
 * Tres vías, seis semanas y una sola jugada por semana.
 */
export const crisis: CrisisDef = {
  id: 'tarkistan',
  titulo: 'La crisis de Tarkistán',
  region: 'FABC_ASIA',
  desde: 5,
  hasta: 10,
  umbral: 10,
  etapas: [
    {
      semana: 5,
      titulo: 'El estallido',
      texto:
        'De madrugada, la policía de Tarkistán detiene a dos obispos y clausura el seminario nacional. El gobierno los acusa de «servir a una potencia extranjera» y anuncia que denuncia el concordato. La nunciatura amanece rodeada.',
    },
    {
      semana: 7,
      titulo: 'Los obispos del régimen',
      texto:
        'El gobierno presenta a tres sacerdotes afines como obispos de una «Iglesia nacional» y fija la fecha de su consagración, sin tu mandato. Los fieles preguntan a quién deben obedecer.',
    },
    {
      semana: 9,
      titulo: 'El ultimátum',
      texto:
        'Tarkistán da diez días. O la Santa Sede reconoce a los nuevos obispos, o los dos detenidos serán juzgados por traición. La pena prevista es de veinte años.',
    },
  ],
  acciones: [
    {
      id: 'canal-reservado',
      via: 'DIPLOMATICA',
      titulo: 'Abrir un canal reservado',
      texto: 'El Secretario de Estado negocia lejos de los focos. Mientras dure, Roma calla en público.',
      desde: 5,
      bloques: 1,
      puntos: 3,
      atributo: 'diplomacia',
      usaSecretario: true,
      efecto: { metrics: { credibilidadMoral: -1 } },
    },
    {
      id: 'mediador',
      via: 'DIPLOMATICA',
      titulo: 'Pedir la mediación de un tercer país',
      texto: 'Un gobierno con influencia sobre Tarkistán se ofrece a mediar. Cobrará el favor algún día.',
      desde: 6,
      bloques: 2,
      puntos: 5,
      atributo: 'diplomacia',
      efecto: { metrics: { cohesionCurial: 1 } },
    },
    {
      id: 'concesiones',
      via: 'DIPLOMATICA',
      titulo: 'Ofrecer concesiones',
      texto: 'El gobierno podrá vetar candidatos al episcopado. Salva a los detenidos y sienta un precedente.',
      desde: 9,
      bloques: 1,
      puntos: 6,
      unaVez: true,
      efecto: { metrics: { comunionEclesial: -3, credibilidadMoral: -3 }, pazInterior: -3 },
    },
    {
      id: 'angelus',
      via: 'PUBLICA',
      titulo: 'Nombrarlos en el Ángelus',
      texto: 'Sus nombres ante la plaza y las cámaras de medio mundo. El régimen responderá.',
      desde: 5,
      bloques: 1,
      puntos: 3,
      atributo: 'pastoral',
      efecto: { metrics: { credibilidadMoral: 2 }, regiones: { FABC_ASIA: { libertadReligiosa: -2 } } },
    },
    {
      id: 'jornada',
      via: 'PUBLICA',
      titulo: 'Jornada mundial de oración y ayuno',
      texto: 'Todas las diócesis del mundo, el mismo día, por la Iglesia de Tarkistán.',
      desde: 6,
      bloques: 2,
      puntos: 5,
      atributo: 'pastoral',
      efecto: { metrics: { comunionEclesial: 2, credibilidadMoral: 1 } },
    },
    {
      id: 'embajadores',
      via: 'PUBLICA',
      titulo: 'Convocar al cuerpo diplomático',
      texto: 'Ciento ochenta embajadores escuchan tu denuncia. Algunos gobiernos preferirían no haber sido invitados.',
      desde: 8,
      bloques: 1,
      puntos: 4,
      atributo: 'diplomacia',
      unaVez: true,
      efecto: { metrics: { credibilidadMoral: 2, cohesionCurial: -1 } },
    },
    {
      id: 'in-pectore',
      via: 'CANONICA',
      titulo: 'Crear un cardenal in pectore',
      texto: 'Uno de los obispos libres será cardenal en secreto. Si te ocurre algo, la Iglesia de Tarkistán no quedará huérfana.',
      desde: 5,
      bloques: 1,
      puntos: 4,
      unaVez: true,
      efecto: { pazInterior: 2 },
    },
    {
      id: 'facultades',
      via: 'CANONICA',
      titulo: 'Dar facultades al clero clandestino',
      texto: 'Sacerdotes sin obispo podrán confirmar, absolver y casar sin pedir permiso a nadie. Una Iglesia preparada para resistir.',
      desde: 6,
      bloques: 1,
      puntos: 3,
      atributo: 'doctrina',
      efecto: { metrics: { comunionEclesial: 1 }, regiones: { FABC_ASIA: { vitalidadVocacional: 2 } } },
    },
    {
      id: 'excomunion',
      via: 'CANONICA',
      titulo: 'Declarar la excomunión',
      texto: 'Quien consagre o sea consagrado sin mandato queda fuera de la comunión. No hay palabra más grave, ni camino de vuelta fácil.',
      desde: 7,
      bloques: 1,
      puntos: 6,
      atributo: 'doctrina',
      unaVez: true,
      efecto: {
        metrics: { comunionEclesial: -2 },
        bloques: { CONTEMPLATIVO: 4, SINODAL: -2 },
        regiones: { FABC_ASIA: { libertadReligiosa: -4 } },
      },
    },
  ],
  desenlaces: [
    {
      id: 'acuerdo',
      via: 'DIPLOMATICA',
      titulo: 'Un acuerdo sin vencedores',
      texto:
        'Los dos obispos salen de prisión y del país en el mismo avión. El concordato se renegocia con cláusulas que no se publican. La Iglesia de Tarkistán sigue abierta; sobre lo que ha costado, Roma no hará declaraciones.',
      efecto: {
        metrics: { credibilidadMoral: -3, cohesionCurial: 3 },
        bloques: { CURIAL: 4, SUR_GLOBAL: -3 },
        regiones: { FABC_ASIA: { libertadReligiosa: 8 } },
      },
    },
    {
      id: 'cesion',
      via: 'PUBLICA',
      titulo: 'El régimen cede',
      texto:
        'Con medio mundo mirando, Tarkistán retira los cargos «por razones humanitarias» y aplaza sin fecha las consagraciones. Nadie sabe cuánto durará la tregua, pero hoy las campanas suenan.',
      efecto: {
        metrics: { credibilidadMoral: 7, comunionEclesial: 3 },
        bloques: { SUR_GLOBAL: 5, CURIAL: -2 },
        regiones: { FABC_ASIA: { libertadReligiosa: 5 } },
      },
    },
    {
      id: 'catacumbas',
      via: 'CANONICA',
      titulo: 'Una Iglesia en las catacumbas',
      texto:
        'Los obispos son condenados y la «Iglesia nacional» ocupa las catedrales. Pero en casas y sótanos, sacerdotes con tus facultades siguen celebrando, y los fieles saben perfectamente quién es quién.',
      efecto: {
        metrics: { comunionEclesial: 4, credibilidadMoral: 3 },
        bloques: { CONTEMPLATIVO: 5, SUR_GLOBAL: 3 },
        regiones: { FABC_ASIA: { libertadReligiosa: -6, vitalidadVocacional: 6 } },
      },
    },
    {
      id: 'ruptura',
      via: null,
      titulo: 'La ruptura',
      texto:
        'Veinte años de condena para cada uno. Los obispos del régimen toman posesión entre aplausos organizados. Roma no negoció lo bastante, no gritó lo bastante ni preparó a los suyos para resistir. La Iglesia de Tarkistán se queda sola.',
      efecto: {
        metrics: { credibilidadMoral: -7, comunionEclesial: -4 },
        regiones: { FABC_ASIA: { libertadReligiosa: -10, vitalidadVocacional: -5 } },
        pazInterior: -6,
      },
    },
  ],
  silencio: { metrics: { credibilidadMoral: -2 } },
  desgaste: { regiones: { FABC_ASIA: { libertadReligiosa: -2 } } },
};

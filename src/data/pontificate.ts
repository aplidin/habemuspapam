import type {
  CardinalCandidate,
  MatterTemplate,
  PontificateRules,
  PressQuestion,
} from '@engine/types';

/** Reglas del Acto III: tiempo, envejecimiento, viajes, consistorios y regencia. */
export const pontificate: PontificateRules = {
  bloquesBase: 6,
  bloquesMinimos: 2,
  mermaSalud: [
    { bajo: 50, menos: 1 },
    { bajo: 35, menos: 2 },
    { bajo: 20, menos: 3 },
  ],
  mermaEdad: { desde: 83, menos: 1 },
  techoSalud: { desde: 66, porAnio: 5 },
  achaque: { desde: 70, porAnio: 0.015, salud: 14 },
  // La hacienda ya no se erosiona aquí: su déficit lo llevan las cuentas de cada trimestre.
  erosion: { metrics: { comunionEclesial: -1, cohesionCurial: -1, claridadDoctrinal: -2 } },
  desgaste: {
    base: 3,
    tramos: [
      { edad: 75, extra: 1 },
      { edad: 80, extra: 2 },
      { edad: 85, extra: 4 },
    ],
  },
  oracion: { pazInterior: 6 },
  descanso: { saludFisica: 3 },
  sinOracionPaz: -3,
  viaje: {
    bloques: 3,
    salud: 4,
    edadFragil: 78,
    saludExtra: 3,
    preguntas: 3,
    atributo: 'pastoral',
    efectoRegion: { vitalidadVocacional: 5, libertadReligiosa: 2, tensionDoctrinal: -2 },
  },
  consistorio: { bloques: 2, maximo: 4, afinidadBloque: 3, vitalidadRegion: 1 },
  regencia: {
    bloquesMaximos: 4,
    lealtadMinima: 45,
    efecto: { metrics: { cohesionCurial: -2, riesgoFiltracionVatileaks: 3 }, curiaLealtad: -2 },
  },
  fragilidad: {
    salud: 50,
    edad: 82,
    autoridad: 8,
    umbral: 40,
    efecto: { metrics: { credibilidadMoral: 1, comunionEclesial: 1 } },
  },
  umbralProblema: 45,
};

/**
 * Asuntos trimestrales. Cada plantilla se aplica a la región o al frente
 * que peor va; {region} se sustituye por el nombre de la región.
 */
export const matters: MatterTemplate[] = [
  {
    id: 'seminarios-vacios',
    motivo: 'vitalidadVocacional',
    titulo: 'Seminarios vacíos',
    texto:
      'Los obispos de {region} cierran seminarios por falta de candidatos. Hay diócesis donde la edad media del clero supera los setenta años y parroquias que ya solo abren para los funerales.',
    opciones: [
      {
        id: 'agrupar',
        titulo: 'Agrupar diócesis y parroquias',
        texto: 'Menos estructuras, mejor atendidas. Cada iglesia que se cierra es un pueblo que se siente abandonado.',
        efecto: { metrics: { finanzasObolo: 2, comunionEclesial: -2 } },
        efectoRegion: { vitalidadVocacional: 1 },
      },
      {
        id: 'laicos',
        titulo: 'Confiar parroquias a laicos formados',
        texto: 'Catequistas y matrimonios al frente de comunidades. Funciona, y abre preguntas que no todos quieren oír.',
        efecto: { bloques: { SINODAL: 3, CONTEMPLATIVO: -3 } },
        efectoRegion: { vitalidadVocacional: 4, tensionDoctrinal: 2 },
      },
      {
        id: 'misioneros',
        titulo: 'Enviar sacerdotes de Iglesias jóvenes',
        texto: 'África y Asia devuelven la misión que un día recibieron. No siempre son bien acogidos.',
        efecto: { bloques: { SUR_GLOBAL: 2 } },
        efectoRegion: { vitalidadVocacional: 3 },
      },
    ],
    siSeIgnora: { metrics: { comunionEclesial: -1 } },
    siSeIgnoraRegion: { vitalidadVocacional: -4 },
  },
  {
    id: 'disputa-doctrinal',
    motivo: 'tensionDoctrinal',
    titulo: 'Obispos enfrentados',
    texto:
      'En {region}, dos grupos de obispos se acusan en público de traicionar la fe, cada uno con sus teólogos y sus medios. Ambos piden que Roma hable, convencidos de que hablará a su favor.',
    opciones: [
      {
        id: 'visita',
        titulo: 'Llamarlos a Roma',
        texto: 'Una semana juntos, rezando y discutiendo a puerta cerrada. Nadie sale vencedor, que es de lo que se trata.',
        efecto: { metrics: { comunionEclesial: 2 } },
        efectoRegion: { tensionDoctrinal: -5 },
      },
      {
        id: 'definir',
        titulo: 'Zanjar la cuestión con un documento',
        texto: 'Roma ha hablado. Una mitad lo celebra; la otra obedece sin convencerse, o ni eso.',
        efecto: { metrics: { comunionEclesial: -2 }, bloques: { CONTEMPLATIVO: 3, SINODAL: -3 } },
        efectoRegion: { tensionDoctrinal: -8 },
      },
      {
        id: 'tiempo',
        titulo: 'Dejar que madure',
        texto: 'Hay disputas que solo cura el tiempo. Otras, mientras tanto, se enquistan.',
        efecto: { pazInterior: -1 },
        efectoRegion: { tensionDoctrinal: 2 },
      },
    ],
    siSeIgnora: { metrics: { comunionEclesial: -2 } },
    siSeIgnoraRegion: { tensionDoctrinal: 5 },
  },
  {
    id: 'iglesia-perseguida',
    motivo: 'libertadReligiosa',
    titulo: 'Cristianos bajo presión',
    texto:
      'Llegan de {region} informes de templos cerrados, catequistas detenidos y leyes que convierten la misa en delito. Los obispos del lugar piden prudencia; las familias de los presos, que hables.',
    opciones: [
      {
        id: 'denunciar',
        titulo: 'Denunciarlo en público',
        texto: 'Tu voz llega donde no llega ningún diplomático. También la represalia.',
        efecto: { metrics: { credibilidadMoral: 3 } },
        efectoRegion: { libertadReligiosa: -2, vitalidadVocacional: 2 },
      },
      {
        id: 'negociar',
        titulo: 'Negociar con discreción',
        texto: 'Pequeñas concesiones a cambio de silencio. Lo que la tradición diplomática llama realismo.',
        efecto: { metrics: { credibilidadMoral: -2 } },
        efectoRegion: { libertadReligiosa: 5 },
      },
      {
        id: 'sostener',
        titulo: 'Sostener a la Iglesia local en silencio',
        texto: 'Dinero, facultades y oración. Sin titulares; quizá sin resultados visibles.',
        efecto: { metrics: { finanzasObolo: -2 } },
        efectoRegion: { vitalidadVocacional: 3, libertadReligiosa: 1 },
      },
    ],
    siSeIgnora: { metrics: { credibilidadMoral: -2 } },
    siSeIgnoraRegion: { libertadReligiosa: -4 },
  },
  {
    id: 'caja-vacia',
    motivo: 'finanzasObolo',
    titulo: 'La caja no llega a fin de año',
    texto:
      'El ecónomo te presenta las cuentas sin adornos: con los ingresos actuales, la Santa Sede no cubre sus gastos. Habrá que elegir qué se deja de pagar.',
    opciones: [
      {
        id: 'recortar-curia',
        titulo: 'Recortar la Curia',
        texto: 'Menos dicasterios, menos sueldos. Quienes se quedan trabajan con miedo.',
        efecto: { metrics: { finanzasObolo: 7, cohesionCurial: -5 }, curiaLealtad: -5 },
      },
      {
        id: 'vender',
        titulo: 'Vender patrimonio',
        texto: 'Inmuebles y colecciones que nadie visita. Lo vendido no vuelve.',
        efecto: { metrics: { finanzasObolo: 8, credibilidadMoral: 1 }, bloques: { CURIAL: -3 } },
      },
      {
        id: 'pedir',
        titulo: 'Pedir ayuda a las Iglesias ricas',
        texto: 'Alemania y Estados Unidos pagan, como siempre. Y, como siempre, esperan ser escuchadas.',
        efecto: {
          metrics: { finanzasObolo: 6 },
          regiones: { USCCB_NORTEAMERICA: { tensionDoctrinal: 2 }, CCEE_EUROPA: { tensionDoctrinal: 2 } },
        },
      },
    ],
    siSeIgnora: { metrics: { finanzasObolo: -5, cohesionCurial: -2 } },
  },
  {
    id: 'escandalo',
    motivo: 'credibilidadMoral',
    titulo: 'Nadie os cree',
    texto:
      'Una encuesta mundial sitúa la confianza en la Iglesia en su mínimo histórico. Los periódicos ya no publican escándalos nuevos: les basta con recordar los antiguos.',
    opciones: [
      {
        id: 'archivos',
        titulo: 'Abrir los archivos',
        texto: 'Historiadores independientes tendrán acceso a todo. Saldrán cosas que preferirías no saber.',
        efecto: { metrics: { credibilidadMoral: 6, cohesionCurial: -4, riesgoFiltracionVatileaks: 3 } },
      },
      {
        id: 'penitencia',
        titulo: 'Un acto público de penitencia',
        texto: 'El Papa de rodillas ante las víctimas, en directo. Un gesto no repara, pero dice algo.',
        efecto: { metrics: { credibilidadMoral: 4 }, pazInterior: 2, bloques: { CURIAL: -2 } },
      },
      {
        id: 'obras',
        titulo: 'Que hablen las obras',
        texto: 'Hospitales, escuelas, comedores. La Iglesia que nadie fotografía. Tarda en notarse.',
        efecto: { metrics: { credibilidadMoral: 2, finanzasObolo: -2 } },
      },
    ],
    siSeIgnora: { metrics: { credibilidadMoral: -4 } },
  },
  {
    id: 'curia-rota',
    motivo: 'cohesionCurial',
    titulo: 'Guerra de despachos',
    texto:
      'Dos dicasterios se desautorizan mutuamente por escrito. Los expedientes viajan de mesa en mesa sin que nadie los firme, y todos dicen actuar en tu nombre.',
    opciones: [
      {
        id: 'reunir',
        titulo: 'Reunir a los jefes de dicasterio',
        texto: 'Una mañana entera, sin secretarios. Les recuerdas a quién sirven.',
        efecto: { metrics: { cohesionCurial: 5 }, curiaLealtad: 3 },
      },
      {
        id: 'reformar',
        titulo: 'Redistribuir competencias',
        texto: 'Un decreto aclara quién decide qué. Los que pierden atribuciones no te lo perdonan.',
        efecto: { metrics: { cohesionCurial: 7 }, curiaLealtad: -4, bloques: { CURIAL: -3 } },
      },
      {
        id: 'ignorar-pelea',
        titulo: 'Decidir tú cada expediente',
        texto: 'Si no se ponen de acuerdo, firmas tú. Tu mesa se llena y tu salud lo paga.',
        efecto: { metrics: { cohesionCurial: 2 }, saludFisica: -3 },
      },
    ],
    siSeIgnora: { metrics: { cohesionCurial: -4, riesgoFiltracionVatileaks: 3 } },
  },
  {
    id: 'topos',
    motivo: 'riesgoFiltracionVatileaks',
    titulo: 'Papeles que salen',
    texto:
      'Un periodista te hace llegar, por cortesía, fotocopias de documentos de tu propio despacho. Los publicará en un mes. Alguien muy cercano los está sacando.',
    opciones: [
      {
        id: 'gendarmeria',
        titulo: 'Investigar a fondo',
        texto: 'La Gendarmería registra despachos y teléfonos. Encontrará al culpable, y sembrará desconfianza.',
        efecto: { metrics: { riesgoFiltracionVatileaks: -14, cohesionCurial: -4 }, curiaLealtad: -3 },
      },
      {
        id: 'adelantarse',
        titulo: 'Publicarlos tú antes',
        texto: 'Lo que el Papa hace público deja de ser un secreto robado. Algunos contenidos escuecen.',
        efecto: { metrics: { riesgoFiltracionVatileaks: -8, credibilidadMoral: 2, cohesionCurial: -2 } },
      },
      {
        id: 'perdonar',
        titulo: 'Hablar a solas con los sospechosos',
        texto: 'Les miras a los ojos y no acusas a nadie. Quizá baste. Quizá no.',
        efecto: { metrics: { riesgoFiltracionVatileaks: -4 }, pazInterior: 2 },
      },
    ],
    siSeIgnora: { metrics: { riesgoFiltracionVatileaks: 6 } },
  },
];

/** Preguntas de la prensa en el avión papal. En cada viaje salen tres. */
export const press: PressQuestion[] = [
  {
    id: 'celibato',
    pregunta: '«Santidad, ¿se plantea permitir la ordenación de hombres casados donde faltan sacerdotes?»',
    opciones: [
      {
        id: 'abierta',
        titulo: '«La puerta no está cerrada»',
        texto: 'Es una disciplina, no un dogma, y lo dices. Esta noche abre todos los telediarios.',
        efecto: { bloques: { SINODAL: 4, CONTEMPLATIVO: -5 }, metrics: { comunionEclesial: -2 } },
      },
      {
        id: 'cerrada',
        titulo: '«El celibato es un don para la Iglesia»',
        texto: 'Claro y sin matices. Quienes esperaban otra cosa dejan de esperar.',
        efecto: { bloques: { CONTEMPLATIVO: 4, SINODAL: -4 } },
      },
      {
        id: 'evasiva',
        titulo: '«Es una cuestión que merece oración»',
        texto: 'No dices nada. Los periodistas escriben que no has dicho nada.',
        efecto: { metrics: { credibilidadMoral: -1 } },
      },
    ],
  },
  {
    id: 'abusos',
    pregunta: '«¿Por qué sigue en su puesto un obispo condenado por encubrir abusos?»',
    opciones: [
      {
        id: 'cesar',
        titulo: '«No seguirá. Lo decido aquí»',
        texto: 'Una destitución anunciada a diez mil metros. Justa, y sin el proceso debido.',
        efecto: { metrics: { credibilidadMoral: 5, cohesionCurial: -3 }, bloques: { CURIAL: -3 } },
      },
      {
        id: 'proceso',
        titulo: '«Hay un proceso en curso»',
        texto: 'Es verdad, y suena a excusa.',
        efecto: { metrics: { credibilidadMoral: -3 } },
      },
      {
        id: 'perdon',
        titulo: '«Pido perdón por la lentitud»',
        texto: 'No resuelves el caso, pero no te escondes detrás de él.',
        efecto: { metrics: { credibilidadMoral: 2 }, pazInterior: -1 },
      },
    ],
  },
  {
    id: 'guerra',
    pregunta: '«¿Condena usted por su nombre al gobierno que ha iniciado esta guerra?»',
    opciones: [
      {
        id: 'nombre',
        titulo: 'Nombrar al agresor',
        texto: 'Lo dices con todas las letras. Su embajador ante la Santa Sede es llamado a consultas.',
        efecto: { metrics: { credibilidadMoral: 4 }, regiones: { MENA_ORIENTE_MEDIO: { libertadReligiosa: -3 } } },
      },
      {
        id: 'ambos',
        titulo: '«Toda guerra es una derrota»',
        texto: 'Condenas la guerra, no a nadie. Las víctimas lo oyen como equidistancia.',
        efecto: { metrics: { credibilidadMoral: -2, cohesionCurial: 1 } },
      },
      {
        id: 'mediar',
        titulo: '«La Santa Sede se ofrece a mediar»',
        texto: 'No condenas para poder sentarte con todos. Nadie ha aceptado todavía.',
        efecto: { bloques: { CONTINUISTA_LEONINO: 2 }, regiones: { MENA_ORIENTE_MEDIO: { libertadReligiosa: 1 } } },
      },
    ],
  },
  {
    id: 'mujeres',
    pregunta: '«¿Habrá mujeres diáconos durante su pontificado?»',
    opciones: [
      {
        id: 'estudio',
        titulo: '«He pedido que se estudie sin prejuicios»',
        texto: 'Prometes un estudio serio. Te lo recordarán en cada viaje.',
        efecto: { bloques: { SINODAL: 3, CONTEMPLATIVO: -3 } },
      },
      {
        id: 'no',
        titulo: '«La Iglesia no se siente autorizada»',
        texto: 'La respuesta de tus predecesores, con tus palabras.',
        efecto: { bloques: { CONTEMPLATIVO: 3, CURIAL: 2, SINODAL: -4 }, metrics: { credibilidadMoral: -1 } },
      },
      {
        id: 'servicio',
        titulo: 'Hablar de lo que ya hacen',
        texto: 'Recuerdas que sostienen media Iglesia. La periodista insiste; cambias de tema.',
        efecto: { metrics: { credibilidadMoral: -1 } },
      },
    ],
  },
  {
    id: 'dinero',
    pregunta: '«¿Puede garantizar que ni un euro del Óbolo acaba en inversiones opacas?»',
    opciones: [
      {
        id: 'garantia',
        titulo: '«Lo garantizo»',
        texto: 'Rotundo. Si mañana aparece una sola, el titular está escrito.',
        efecto: { metrics: { credibilidadMoral: 3, riesgoFiltracionVatileaks: 4 } },
      },
      {
        id: 'honesto',
        titulo: '«No puedo garantizarlo todavía»',
        texto: 'La verdad desnuda. Los donantes la agradecen menos que los periodistas.',
        efecto: { metrics: { credibilidadMoral: 2, finanzasObolo: -2 } },
      },
      {
        id: 'tecnico',
        titulo: 'Remitir al ecónomo',
        texto: 'No es asunto para un avión, dices. Lo es.',
        efecto: { metrics: { credibilidadMoral: -2 } },
      },
    ],
  },
  {
    id: 'salud',
    pregunta: '«Se le ve cansado, Santidad. ¿Ha pensado en renunciar?»',
    opciones: [
      {
        id: 'broma',
        titulo: 'Reírte',
        texto: '«Se gobierna con la cabeza, no con las rodillas». El avión ríe contigo.',
        efecto: { metrics: { cohesionCurial: 1 }, pazInterior: 1 },
      },
      {
        id: 'posible',
        titulo: '«Es una puerta que mi predecesor dejó abierta»',
        texto: 'No dices que no. En Roma, esta noche, se hacen cuentas.',
        efecto: { metrics: { cohesionCurial: -3, credibilidadMoral: 1 } },
      },
      {
        id: 'cruz',
        titulo: '«De la cruz no se baja»',
        texto: 'Seguirás hasta el final. Quien esperaba tu relevo se resigna, o se impacienta.',
        efecto: { bloques: { CONTEMPLATIVO: 2 }, metrics: { cohesionCurial: 1 }, pazInterior: -1 },
      },
    ],
  },
  {
    id: 'migrantes',
    pregunta: '«¿Qué dice a los gobiernos católicos que cierran sus fronteras?»',
    opciones: [
      {
        id: 'duro',
        titulo: '«Quien levanta muros no es cristiano»',
        texto: 'La frase da la vuelta al mundo. Varios presidentes se dan por aludidos.',
        efecto: {
          metrics: { credibilidadMoral: 3 },
          bloques: { SUR_GLOBAL: 3 },
          regiones: { CCEE_EUROPA: { tensionDoctrinal: 3 }, USCCB_NORTEAMERICA: { tensionDoctrinal: 3 } },
        },
      },
      {
        id: 'equilibrio',
        titulo: '«Acoger con prudencia»',
        texto: 'El deber de acoger y el derecho a ordenar. Todos encuentran su media frase.',
        efecto: { metrics: { comunionEclesial: 1 } },
      },
      {
        id: 'obispos',
        titulo: '«Eso corresponde a los obispos de cada país»',
        texto: 'Devuelves la pregunta a las Iglesias locales. Ellas esperaban tu respaldo.',
        efecto: { bloques: { SUR_GLOBAL: -2 }, metrics: { credibilidadMoral: -1 } },
      },
    ],
  },
  {
    id: 'sucesor',
    pregunta: '«¿Está usted eligiendo cardenales para asegurar a su sucesor?»',
    opciones: [
      {
        id: 'espiritu',
        titulo: '«Al sucesor lo elige el Espíritu Santo»',
        texto: 'La respuesta de manual. Nadie en el avión la apunta.',
        efecto: { metrics: { credibilidadMoral: -1 } },
      },
      {
        id: 'franco',
        titulo: '«Elijo pastores, y sí, pienso en el futuro»',
        texto: 'Admites lo que todos saben. Los que no han recibido el capelo sacan conclusiones.',
        efecto: { metrics: { credibilidadMoral: 2, cohesionCurial: -2 } },
      },
      {
        id: 'universal',
        titulo: '«Quiero un Colegio que se parezca a la Iglesia»',
        texto: 'Menos Roma y más mundo. El Sur te lo agradece; la Curia cuenta sillas.',
        efecto: { bloques: { SUR_GLOBAL: 3, CURIAL: -3 } },
      },
    ],
  },
  {
    id: 'ciencia',
    pregunta: '«¿Qué opina de que la inteligencia artificial sustituya a los confesores?»',
    opciones: [
      {
        id: 'humor',
        titulo: '«Una máquina no puede pedir perdón por ti»',
        texto: 'Breve y certera. La citan hasta los que no creen.',
        efecto: { metrics: { credibilidadMoral: 2 } },
      },
      {
        id: 'documento',
        titulo: 'Anunciar un documento sobre el tema',
        texto: 'Te comprometes a una reflexión de fondo. Otra tarea para una mesa ya llena.',
        efecto: { metrics: { credibilidadMoral: 1 }, pazInterior: -1 },
      },
      {
        id: 'alarma',
        titulo: 'Advertir contra la idolatría de la técnica',
        texto: 'Un aviso severo. Los jóvenes que te escuchan por el móvil sonríen.',
        efecto: { bloques: { CONTEMPLATIVO: 2 }, metrics: { credibilidadMoral: -1 } },
      },
    ],
  },
];

/**
 * Obispos que pueden recibir el capelo en un consistorio.
 * Todos son personajes de ficción.
 */
export const candidates: CardinalCandidate[] = [
  { id: 'c-sosa', nombre: 'Julián Sosa Peralta', sede: 'Arzobispo de Tegucigalpa', region: 'CELAM_LATAM', bloque: 'SUR_GLOBAL' },
  { id: 'c-arruda', nombre: 'Tiago Arruda Lima', sede: 'Arzobispo de Belém', region: 'CELAM_LATAM', bloque: 'SINODAL' },
  { id: 'c-quintero', nombre: 'Fernando Quintero Ávila', sede: 'Arzobispo de Guadalajara', region: 'CELAM_LATAM', bloque: 'CONTINUISTA_LEONINO' },
  { id: 'c-nwosu', nombre: 'Chidi Nwosu', sede: 'Arzobispo de Abuya', region: 'SECAM_AFRICA', bloque: 'SUR_GLOBAL' },
  { id: 'c-diallo', nombre: 'Mamadou Diallo', sede: 'Arzobispo de Conakri', region: 'SECAM_AFRICA', bloque: 'CONTEMPLATIVO' },
  { id: 'c-otieno', nombre: 'Peter Otieno Wafula', sede: 'Arzobispo de Kisumu', region: 'SECAM_AFRICA', bloque: 'CONTINUISTA_LEONINO' },
  { id: 'c-kim', nombre: 'Andrew Kim Dae-ho', sede: 'Arzobispo de Daegu', region: 'FABC_ASIA', bloque: 'CONTINUISTA_LEONINO' },
  { id: 'c-fernando', nombre: 'Ranjith Fernando', sede: 'Arzobispo de Kandy', region: 'FABC_ASIA', bloque: 'SUR_GLOBAL' },
  { id: 'c-reyes', nombre: 'Lorenzo Reyes Dimaculangan', sede: 'Arzobispo de Cebú', region: 'FABC_ASIA', bloque: 'SINODAL' },
  { id: 'c-rossi', nombre: 'Paolo Rossetti', sede: 'Arzobispo de Turín', region: 'CCEE_EUROPA', bloque: 'CURIAL' },
  { id: 'c-novak', nombre: 'Tomáš Novák', sede: 'Arzobispo de Olomouc', region: 'CCEE_EUROPA', bloque: 'CONTEMPLATIVO' },
  { id: 'c-lefevre', nombre: 'Étienne Lefèvre', sede: 'Arzobispo de Burdeos', region: 'CCEE_EUROPA', bloque: 'SINODAL' },
  { id: 'c-murphy', nombre: 'Daniel Murphy', sede: 'Arzobispo de Seattle', region: 'USCCB_NORTEAMERICA', bloque: 'SINODAL' },
  { id: 'c-kowalski', nombre: 'Robert Kowalski', sede: 'Arzobispo de Detroit', region: 'USCCB_NORTEAMERICA', bloque: 'CONTEMPLATIVO' },
  { id: 'c-tremblay', nombre: 'Marc Tremblay', sede: 'Arzobispo de Quebec', region: 'USCCB_NORTEAMERICA', bloque: 'CONTINUISTA_LEONINO' },
  { id: 'c-khoury', nombre: 'Elias Khoury', sede: 'Arzobispo de Alepo', region: 'MENA_ORIENTE_MEDIO', bloque: 'CONTEMPLATIVO' },
  { id: 'c-mansour', nombre: 'Boutros Mansour', sede: 'Vicario apostólico de Arabia', region: 'MENA_ORIENTE_MEDIO', bloque: 'SUR_GLOBAL' },
  { id: 'c-sabbagh', nombre: 'Georges Sabbagh', sede: 'Obispo de Jerusalén de los latinos', region: 'MENA_ORIENTE_MEDIO', bloque: 'CONTINUISTA_LEONINO' },
  { id: 'c-walker', nombre: 'James Walker', sede: 'Arzobispo de Brisbane', region: 'OCEANIA', bloque: 'CONTINUISTA_LEONINO' },
  { id: 'c-kaupa', nombre: 'John Kaupa', sede: 'Arzobispo de Port Moresby', region: 'OCEANIA', bloque: 'SUR_GLOBAL' },
  { id: 'c-marino', nombre: 'Vincenzo Marino', sede: 'Secretario para las Relaciones con los Estados', region: 'CCEE_EUROPA', bloque: 'CURIAL' },
  { id: 'c-ibanez', nombre: 'Rodrigo Ibáñez Soler', sede: 'Prefecto de la Signatura Apostólica', region: 'CCEE_EUROPA', bloque: 'CURIAL' },
];

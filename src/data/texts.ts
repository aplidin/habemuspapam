/**
 * Textos de interfaz y narrativa de las pantallas ya construidas.
 * Los términos del glosario se marcan con `[[id|texto visible]]`.
 */

export const titleTexts = {
  antetitulo: 'Apostolica Sedes Vacans',
  emblema: 'Emblema de la Sede Vacante: las llaves bajo el umbráculo',
  titulo: 'Habemus Papam',
  subtitulo: 'Después de León XIV',
  proemio:
    'León XIV ha muerto. Roma entra en [[sede-vacante|Sede Vacante]] y ciento treinta y tres cardenales se preparan para el [[conclave|Cónclave]]. Uno de ellos eres tú. Cuando la [[fumata]] sea blanca, alguien tendrá que cargar con las llaves.',
  archivo: 'Archivo de partidas',
  archivoNota:
    'Tres ranuras, guardadas en este dispositivo. El juego guarda solo al cerrar cada turno.',
  ranuraVacia: 'Ninguna crónica escrita todavía.',
  cita: 'Tu es Petrus, et super hanc petram aedificabo Ecclesiam meam.',
  citaFuente: 'Mt 16, 18',
} as const;

export const thresholdTexts = {
  escena:
    'Las puertas de los aposentos pontificios, cerradas con una cinta púrpura y un sello de lacre.',
  boton: 'Romper el sello',
  abriendo: 'Se abren las puertas…',
} as const;

export const antechamberTexts = {
  antetitulo: 'Sede Vacante',
  titulo: 'La Iglesia que hereda el elegido',
  proemio:
    'El [[camarlengo|Camarlengo]] ha sellado los apartamentos papales. Antes del [[extra-omnes|Extra omnes]], este es el informe reservado que circula entre los cardenales: el estado de la Iglesia que el próximo Papa tendrá que gobernar.',
  siguiente:
    'Mañana se abren las [[congregaciones-generales|Congregaciones Generales]]. Antes, el Colegio tiene que saber quién eres.',
  continuar: 'Presentarte ante el Colegio',
  colegio: 'El Colegio Cardenalicio',
  curia: 'La Curia saliente',
  curiaNota:
    'Los prefectos han cesado con la muerte del Papa. El elegido decidirá si los mantiene [[donec-aliter-provideatur|donec aliter provideatur]].',
  regiones: 'Las siete regiones',
  estado: 'Estado de la Sede',
} as const;

export const creationTexts = {
  antetitulo: 'Sede Vacante · Llegada a Roma',
  titulo: 'El cardenal elector',
  proemio:
    'Ciento treinta y tres hombres entrarán en la Sixtina. Uno eres tú. Lo que has sido hasta hoy decide cómo te miran los demás.',
  pasos: ['Identidad', 'Trayectoria', 'Talentos', 'Lenguas', 'Juramento'],
  nombre: 'Nombre y apellidos',
  nombreAyuda: 'Tu nombre secular. El pontificio, si llega, se elige en la Sala de las Lágrimas.',
  nombreEjemplo: 'p. ej., Tomás Aranda Villar',
  edad: 'Edad',
  origen: 'Iglesia de origen',
  lenguaMaterna: 'Lengua materna',
  trasfondo: '¿Qué has sido antes de este cónclave?',
  talentos: 'Reparte tus talentos',
  talentosAyuda:
    'Tu trayectoria fija el punto de partida. Los puntos restantes son lo que has cultivado por tu cuenta.',
  lenguas: 'Las lenguas que hablas',
  lenguasAyuda:
    'En Santa Marta no hay intérpretes. Con quien no compartas lengua, apenas podrás hablar; y un discurso traducido pierde la mitad de su fuerza.',
  resumen: 'Así entras en el Cónclave',
  resumenAyuda: 'Repasa tu ficha. Una vez ante el Colegio, no podrás cambiarla.',
  confirmar: 'Entrar en las Congregaciones',
  ficha: 'Ficha del cardenal',
  sinNombre: 'Cardenal sin nombre',
} as const;

export const congregationsTexts = {
  antetitulo: 'Sede Vacante · Congregaciones Generales',
  titulo: 'Cinco minutos en el Aula',
  proemio:
    'En el [[aula-sinodo|Aula del Sínodo]], cada cardenal dispone de cinco minutos para decir qué Iglesia ve y qué Papa hace falta. Nadie se postula: está mal visto. Pero todos escuchan para saber a quién votar, y recuerdan que quien entra [[papabile|papabile]] suele salir cardenal.',
  aula: 'Lo que el Aula espera',
  aulaNota: 'Tus secretarios han sondeado los pasillos. Esto es lo que cada grupo quiere oír.',
  componer: 'Tu intervención',
  idioma: '¿En qué lengua hablas?',
  duracion: '¿Cuánto tiempo tomas?',
  borrador: 'El borrador',
  borradorVacio: 'Elige un pasaje de cada parte para ver tu intervención completa.',
  pronunciar: 'Pedir la palabra',
  confirmarTitulo: 'Pedir la palabra',
  confirmarTexto:
    'El [[decano|Decano]] te concederá el turno. Lo que digas ante el Colegio no podrá retirarse.',
  confirmarBoton: 'Pronunciar el discurso',
} as const;

export const eveTexts = {
  antetitulo: 'Sede Vacante · Vísperas del Cónclave',
  titulo: 'Ecos en los pasillos',
  proemio:
    'Has vuelto a tu asiento. Nadie aplaude en las Congregaciones; las respuestas llegan después, en los corredores y en las sobremesas.',
  bloques: 'Cómo te han escuchado',
  voces: 'Lo que se comenta',
  tu: 'Lo que el discurso ha hecho contigo',
  interprete: 'Lo siguió por el intérprete.',
  siguiente:
    'Mañana, tras la misa [[pro-eligendo|Pro eligendo Pontifice]], se cerrarán las puertas de la Sixtina. Hasta la fumata blanca no habrá más mundo que ese.',
  continuar: 'Entrar en el Cónclave',
  reaccionBloque: [
    { hasta: -10, texto: 'murmuran en los bancos' },
    { hasta: -3, texto: 'cruzan miradas en silencio' },
    { hasta: 3, texto: 'escuchan sin inmutarse' },
    { hasta: 10, texto: 'asienten con discreción' },
    { hasta: 1000, texto: 'asienten abiertamente' },
  ],
  apoyo: [
    { hasta: 9, texto: 'Nadie pronuncia todavía tu nombre.' },
    { hasta: 29, texto: 'Tu nombre empieza a circular en voz baja.' },
    { hasta: 54, texto: 'Ya te cuentan entre los papables.' },
    { hasta: 1000, texto: 'Entras en el Cónclave como uno de los favoritos, y eso tiene un precio.' },
  ],
  ambicion: {
    sube: 'Has llamado la atención. Más de uno cree que has hecho campaña.',
    baja: 'Nadie ha visto en ti a un candidato que se ofrece. Eso tranquiliza al Colegio.',
    igual: 'Nadie te tiene por más ambicioso que ayer.',
  },
  paz: {
    sube: 'Has dicho lo que piensas. Duermes en paz.',
    baja: 'Has dicho lo que querían oír, no lo que crees. Te cuesta conciliar el sueño.',
    igual: 'Vuelves a Santa Marta con el ánimo de siempre.',
  },
} as const;

export const draftIssueTexts = {
  NOMBRE: 'Escribe tu nombre (entre 2 y 60 caracteres).',
  EDAD: 'La edad debe estar entre 64 y 78 años.',
  ORIGEN: 'Elige tu Iglesia de origen.',
  LENGUA_MATERNA: 'Elige una lengua materna de tu región.',
  IDIOMAS: 'Has elegido más lenguas de las que tu trayectoria permite.',
  PUNTOS: 'Has repartido más talentos de los disponibles.',
} as const;

export const chronicle = {
  sedeVacante: 'Muere León XIV. El Camarlengo constata la Sede Vacante.',
  llegada: 'El cardenal {nombre} llega a Roma para las Congregaciones Generales.',
  discurso: 'Toma la palabra ante el Colegio en las Congregaciones Generales.',
  encierro: 'Extra omnes. Se cierran las puertas de la Capilla Sixtina.',
  fumataNegra: 'Escrutinio {turno}: fumata negra.',
  eleccion: 'Escrutinio {turno}: fumata blanca. Es elegido {nombre}.',
  espiritu: 'La crónica continúa desde los ojos del elegido, {nombre}.',
  aceptacion: 'Acepta la elección y toma el nombre de {nombre}.',
  nombramiento: 'Llama a {nombre} a dirigir un dicasterio de la Curia.',
  cienDias: 'Se cumplen los primeros cien días del pontificado.',
  enciclica: 'Promulga su primera encíclica, «{titulo}».',
  constitucion: {
    CURIA: 'El Papa promulga la constitución apostólica «In Servitium Petri», que reforma la Curia romana.',
    HACIENDA: 'El Papa promulga la constitución apostólica «Rationem Reddere», que reordena la hacienda de la Santa Sede.',
  },
  crisisEstalla: 'Estalla {titulo}.',
  crisisDesenlace: 'La crisis de Tarkistán termina: {titulo}.',
  actoTres: 'Pasados los cien días, comienza el gobierno ordinario de la Iglesia.',
  viaje: 'Emprende un viaje apostólico.',
  consistorio: 'Celebra consistorio y crea {n} cardenales.',
  muerte: 'Muere a los {edad} años. La Sede queda vacante.',
  convocatoria: 'Convoca: {titulo}.',
  clausura: 'Clausura: {titulo}.',
  renuncia: 'A los {edad} años renuncia al ministerio petrino. La Sede queda vacante.',
} as const;

export const scrutinyTexts = {
  antetitulo: 'Capilla Sixtina · Escrutinio {turno}',
  titulo: 'Eligo in Summum Pontificem',
  proemio:
    'Bajo el Juicio Final, cada cardenal escribe un nombre, dobla la papeleta y la lleva al altar. El voto es secreto; lo que no es secreto es quién va reuniendo apoyos. Hacen falta {necesarios} votos de {electores}.',
  papeleta: 'Tu papeleta',
  papeletaNota: 'Escribe un nombre, disimulando la letra. Nadie sabrá a quién has votado.',
  tuMismo: 'Tu propio nombre',
  tuMismoNota: 'Está permitido. Solo tú sabrás que lo hiciste.',
  otro: 'Otro cardenal',
  depositar: 'Depositar la papeleta',
  suenan: 'Los nombres que suenan',
  suenanNota: 'Aún no hay recuento. Esto es lo que se dice en los corredores.',
  anterior: 'El recuento de ayer',
  sinCambios: 'Esta madrugada nadie ha cambiado de parecer.',
  cambios: {
    uno: 'Se dice que esta madrugada un cardenal influyente ha cambiado de candidato.',
    varios: 'Se dice que esta madrugada {n} cardenales influyentes han cambiado de candidato.',
  },
  balotaje:
    'El Cónclave se alarga. Desde hoy solo cuentan los dos nombres más votados; sigue haciendo falta la misma mayoría.',
  cierre: 'El Colegio está exhausto. Hoy los cardenales cierran filas con el más votado.',
  ambicionAlta:
    'Demasiados te ven ya como un hombre que busca la tiara. Mientras dure esa impresión, tu nombre resta en vez de sumar.',
} as const;

export const smokeTexts = {
  antetitulo: 'Capilla Sixtina · Escrutinio {turno}',
  titulo: 'Fumata negra',
  proemio:
    'Los escrutadores leen en voz alta cada papeleta y la ensartan con aguja e hilo. Nadie alcanza los dos tercios. Las papeletas arden en la estufa y la plaza, bajo la lluvia, vuelve a esperar.',
  recuento: 'El recuento',
  faltan: 'Al más votado le faltan {n} votos.',
  tuVoto: 'Tu papeleta fue para {nombre}.',
  continuar: 'Volver a Santa Marta',
} as const;

export const nightTexts = {
  antetitulo: 'Casa Santa Marta · Noche {turno}',
  titulo: 'Lo que no se dice en la Sixtina',
  proemio:
    'Cena en silencio, pasillos largos, puertas entornadas. En [[santa-marta|Santa Marta]] no hay teléfonos ni periódicos: solo ciento treinta y tres hombres y lo que se dicen en voz baja. La noche da para dos conversaciones.',
  acciones: { cero: 'La noche no da para más.', uno: 'Te queda una conversación.', varias: 'Te quedan {n} conversaciones.' },
  colegio: 'Los cardenales',
  bitacora: 'Esta noche',
  bitacoraVacia: 'Aún no has llamado a ninguna puerta.',
  orar: 'Retirarte a rezar',
  orarNota: 'Ocupa el lugar de una conversación.',
  amanecer: 'Esperar al amanecer',
  lenguaComun: 'Habláis en {lengua}.',
  sinLengua: 'Sin lengua común: os entendéis a medias.',
  teApoya: 'Piensa votarte.',
  comprometido: 'Atado a ti por un pacto.',
  intencion: 'Piensa votar a {nombre}.',
  intencionPropia: 'Mantiene su propia candidatura.',
  visitado: 'Ya habéis hablado esta noche.',
  elegirCandidato: '¿A quién le recomiendas?',
  opciones: {
    ESCUCHAR: {
      titulo: 'Escucharle',
      texto: 'Le preguntas por su diócesis y por lo que teme. Sabrás a quién piensa votar, y te mirará mejor.',
    },
    PEDIR_APOYO: {
      titulo: 'Pedirle su voto',
      texto: 'Sin rodeos. Si confía en ti, lo tendrás; si no, habrás confirmado que haces campaña.',
    },
    RECOMENDAR: {
      titulo: 'Recomendarle a otro',
      texto: 'Hablas en favor de otro cardenal. Nadie sospecha de quien pide el voto para un tercero.',
    },
    PACTO: {
      titulo: 'Ofrecerle un pacto',
      texto: 'Su voto y el de los suyos, a cambio de una promesa. Está prohibido, obliga en conciencia a poco y pesa mucho.',
    },
    ORAR: { titulo: 'Rezar', texto: '' },
  },
  bloqueos: {
    SIN_ACCIONES: 'La noche no da para más.',
    YA_VISITADO: 'Ya habéis hablado esta noche.',
    SIN_LENGUA: 'Sin una lengua común no hay matiz posible para un acuerdo así.',
    YA_COMPROMETIDO: 'Ya está atado a ti por un pacto.',
    YA_TE_APOYA: 'Ya piensa votarte.',
  },
  pactoOferta: 'Lo que te pedirá: {promesa}',
  resultados: {
    ESCUCHAR: {
      exito: '{nombre} agradece que alguien pregunte en vez de pedir. Os despedís con más confianza que antes.',
      fracaso: '',
    },
    PEDIR_APOYO: {
      exito: '{nombre} te mira un largo rato y asiente: «Mañana escribiré su nombre».',
      fracaso: '{nombre} cambia de tema con cortesía. No ha dicho que no, pero no escribirá tu nombre.',
    },
    RECOMENDAR: {
      exito: '{nombre} reconsidera: «Si usted lo ve así, votaré a {candidato}».',
      fracaso: '{nombre} te escucha hablar de {candidato} sin dejarse convencer.',
    },
    PACTO: {
      exito: '{nombre} te estrecha la mano. No hay nada escrito, pero los dos sabéis lo que se ha prometido.',
      fracaso: '{nombre} se levanta: «Voy a olvidar que hemos tenido esta conversación». No la olvidará.',
    },
    ORAR: {
      exito: 'Cierras la puerta y rezas vísperas a solas. Por una hora, el Cónclave queda fuera.',
      fracaso: '',
    },
  },
  filtrado: 'Antes del desayuno, media Santa Marta conoce la conversación.',
} as const;

export const electedOtherTexts = {
  antetitulo: 'Capilla Sixtina · Escrutinio {turno}',
  titulo: 'Fumata blanca',
  proemio:
    'El último escrutador lee el nombre que completa los dos tercios, y no es el tuyo. El [[decano|Decano]] se acerca al elegido: «¿Aceptas tu elección canónica como Sumo Pontífice?». Tú aplaudes con los demás.',
  elegido: 'El elegido',
  recuento: 'El recuento final',
  dilema:
    'Tu cónclave ha terminado, pero la crónica no tiene por qué. Puedes seguirla desde los ojos del nuevo Papa: su biografía, sus lenguas, sus aliados y sus adversarios pasarán a ser los tuyos.',
  asumir: 'Asumir el espíritu del elegido',
  asumirNota: 'Las promesas que hiciste en Santa Marta mueren contigo: el elegido no las hereda.',
} as const;

export const tearsTexts = {
  antetitulo: 'Sala de las Lágrimas',
  titulo: 'Accepto',
  proemio:
    'Has dicho que aceptas. Te dejan solo en la [[sala-lagrimas|Sala de las Lágrimas]], ante tres sotanas blancas de tallas distintas. Antes de salir a la logia tienes que decidir quién vas a ser.',
  proemioAsumido:
    'Ahora eres {nombre}. Has dicho que aceptas, y te dejan solo en la [[sala-lagrimas|Sala de las Lágrimas]], ante tres sotanas blancas de tallas distintas. Antes de salir a la logia tienes que decidir quién vas a ser.',
  nombre: '1. El nombre',
  nombrePregunta: '«¿Con qué nombre quieres ser llamado?»',
  nombreLibre: 'Un nombre inédito',
  nombreLibreCampo: 'Escribe el nombre',
  nombreLibreEjemplo: 'p. ej., Tomás I',
  nombreLibreAyuda: 'Entre 2 y 30 caracteres, con su ordinal si lo quieres.',
  lema: '2. El lema',
  lemaPregunta: 'Las palabras que irán bajo tu escudo.',
  escudo: '3. El escudo',
  escudoPregunta:
    'Todo Papa compone su escudo antes de la misa de inicio: el blasón es suyo; las llaves de san Pedro, del oficio.',
  escudoHeredado:
    'Partes del escudo que llevabas como cardenal. El capelo y las borlas dejan sitio a las llaves; el blasón puedes conservarlo o cambiarlo.',
  escudoDescripcion: 'Tu escudo pontificio',
  escudoSinLema: 'Tu lema irá aquí',
  escudoIlegible: 'La figura tiene el mismo color que el fondo y no se distingue. Cambia uno de los dos.',
  timbre: 'Sobre el escudo',
  timbres: {
    MITRA: { nombre: 'Mitra', nota: 'La de un obispo entre obispos, como en los escudos papales desde 2005. Agrada a quienes piden colegialidad; decepciona a los tradicionales.' },
    TIARA: { nombre: 'Tiara', nota: 'La triple corona: magisterio, gobierno y santificación. Afirma la autoridad doctrinal de Pedro y alarma a quienes temen una restauración.' },
  },
  particion: 'División del campo',
  particiones: { pleno: 'Liso', partido: 'Partido', cortado: 'Cortado', jefe: 'Con jefe', bordura: 'Con bordura' },
  campo: 'Color del campo',
  segundo: 'Segundo color',
  mueble: 'Figura',
  metal: 'Color de la figura',
  signos: '4. Los signos',
  signosPregunta:
    'En la percha cuelgan la muceta y la estola; en el suelo, los zapatos rojos. Los últimos papas han ido dejando algunos. Lo que te pongas, o lo que dejes, será lo primero que el mundo lea de ti.',
  signosNinguno:
    'Sin ninguno saldrás solo con la sotana blanca: la plaza lo leerá como sencillez; los más tradicionales, como una ruptura.',
  residencia: '5. La residencia',
  residenciaPregunta: '¿Dónde vivirá el Papa?',
  bendicion: '6. La primera bendición',
  bendicionPregunta: 'La cortina de la logia se abrirá en unos minutos. ¿Qué verá la plaza?',
  confirmar: 'Salir a la logia',
  incompleto: 'Te falta decidir: {faltan}.',
  faltas: { NOMBRE: 'el nombre', LEMA: 'el lema', RESIDENCIA: 'la residencia', BENDICION: 'la bendición', ESCUDO: 'un escudo que se lea', SIGNOS: 'los signos' },
} as const;

export const habemusTexts = {
  antetitulo: 'Logia de las Bendiciones',
  escudo: 'Escudo pontificio',
  signos: 'Saliste a la logia con {lista}.',
  sinSignos: 'Saliste a la logia solo con la sotana blanca.',
  titulo: 'Habemus Papam',
  anuncio: 'Annuntio vobis gaudium magnum: habemus Papam.',
  proemio:
    'El cardenal protodiácono pronuncia tu nombre ante la plaza. Sales a la logia. La bendición [[urbi-et-orbi|Urbi et Orbi]] es lo primero que haces como Papa.',
  papa: 'El Papa',
  antes: 'en el siglo, {nombre}',
  conclave: 'Cómo fue el Cónclave',
  escrutinios: { uno: 'Elegido en el primer escrutinio.', varios: 'Elegido en el escrutinio {n}.' },
  asumido: 'Entraste en la Sixtina como otro hombre. La Iglesia te conocerá por este nombre.',
  deudas: 'Lo que debes',
  sinDeudas: 'No has prometido nada a nadie. Empiezas con las manos libres.',
  deudasNota: 'Nadie más lo sabe. Ellos sí, y vendrán a cobrarlo.',
  simonia: 'simonía',
  capitulacion: 'capitulación',
  continuar: 'Comenzar el pontificado',
} as const;

export const hundredDaysTexts = {
  antetitulo: 'Acto II · Los primeros cien días',
  titulo: 'El Escritorio Pontificio',
  proemio:
    'Primera mañana. Sobre la mesa hay dosieres lacrados, una lista de audiencias y la Curia entera esperando saber si sigue en su puesto. Tienes catorce semanas para que el mundo sepa qué Papa eres.',
  estado: 'La Iglesia que recibes',
  deudas: 'Promesas pendientes del Cónclave',
  sinDeudas: 'Ninguna. Nadie puede reclamarte nada.',
  curia: 'La Curia',
  vacante: 'Sede vacante',
  siguiente: 'Nadie te ha explicado cómo se hace esto. A ninguno de tus predecesores se lo explicaron tampoco.',
  continuar: 'Sentarte al escritorio',
} as const;

export const deskTexts = {
  antetitulo: 'Acto II · Semana {semana} de {total}',
  titulo: 'El Escritorio Pontificio',
  proemio:
    'Cada semana tiene seis bloques de tiempo y más asuntos de los que caben. Lo que no firmes vencerá solo; lo que firmes llevará tu nombre.',
  pestanas: {
    dosieres: 'Dosieres',
    mundo: 'Mundo',
    audiencias: 'Audiencias',
    enciclica: 'Encíclica',
    hacienda: 'Hacienda',
    breviario: 'Breviario',
  },
  bloques: { cero: 'No te queda tiempo esta semana.', uno: 'Te queda 1 bloque de tiempo.', varios: 'Te quedan {n} bloques de tiempo.' },

  bandeja: 'Bandeja de dosieres lacrados',
  bandejaVacia: 'La bandeja está vacía. No durará.',
  venceHoy: 'Vence esta semana',
  vence: { uno: 'Vence la semana que viene', varios: 'Vence en {n} semanas' },
  abrir: 'Romper el lacre',
  firmar: 'Firmar',
  sinTiempo: 'No te queda tiempo esta semana para estudiarlo.',
  dejar: 'Dejarlo en la bandeja',

  curia: 'La Curia',
  curiaNota:
    'Cinco despachos sostienen el gobierno. Puedes dejar a sus titulares [[donec-aliter-provideatur|donec aliter provideatur]], confirmarlos o relevarlos; nada de eso sale gratis.',
  estatus: {
    DONEC_ALITER_PROVIDEATUR: 'Provisional',
    CONFIRMADO: 'Confirmado por ti',
    RENOVADO: 'Nombrado por ti',
    VACANTE: 'Sin titular',
  },
  rodaje: { uno: 'Aún se está haciendo con el despacho: le falta 1 semana.', varios: 'Aún se está haciendo con el despacho: le faltan {n} semanas.' },
  decidir: 'Decidir',
  cubrir: 'Cubrir la vacante',
  confirmar: 'Confirmarle en el cargo',
  confirmarNota: 'Sabe a qué atenerse y te lo agradece. Con él confirmas también su manera de hacer las cosas.',
  relevar: 'Relevarle',
  relevarNota:
    'El cesado no lo olvidará, la Curia se inquieta y el nuevo tardará tres semanas en rendir.',
  nombrar: 'Nombrar a un cardenal',
  nombrarNota: 'El nuevo titular tardará tres semanas en hacerse con el despacho.',
  candidato: '¿A quién llamas?',
  candidatoLinea: '{nombre} · {bloque} · lealtad {lealtad}, aptitud {aptitud}',
  ejecutar: 'Firmar el nombramiento',
  mantener: 'No tocar nada',

  deudas: 'Promesas del Cónclave',
  deudasNota: 'Lo que prometiste en Santa Marta. Desde la cuarta semana, cada acreedor te lo recordará a su manera.',
  sinDeudas: 'No debes nada a nadie.',
  deudaCargo:
    'Se cumple confirmándole o nombrándole al frente de un dicasterio. Si le relevas, la rompes.',
  honrar: 'Cumplir',
  romper: 'Romper',
  honrarTitulo: 'Cumplir lo prometido',
  honrarTexto:
    'Le darás lo que pactasteis. Él quedará satisfecho; la Iglesia pagará el precio de un favor que no eligió.',
  romperTitulo: 'Romper la promesa',
  romperTexto:
    'Le harás saber que el Papa no se debe a nadie. Tu conciencia descansa; él hablará, y no solo contigo.',

  breviario: 'Breviario y agenda',
  orar: 'Reservar tiempo de oración',
  orarNota: 'Una mañana sin audiencias ante el sagrario. Una semana sin ella se nota.',
  oracionHecha: 'Esta semana ya has rezado; hacerlo de nuevo te seguirá serenando.',
  descansar: 'Descansar',
  descansarNota: 'Una tarde sin papeles. El cuerpo lo agradece.',
  parte: 'Parte de la semana pasada',
  parteVacio: 'Nada que reseñar.',
  partePrimera: 'Es tu primera semana. Todo está por hacer.',
  iglesia: 'Estado de la Iglesia',
  papa: 'El Papa',
  cerrar: 'Cerrar la semana',
  cerrarTitulo: 'Cerrar la semana {semana}',
  cerrarVencen: 'Estos dosieres vencerán sin tu firma:',
  cerrarSobran: { uno: 'Te queda 1 bloque de tiempo sin usar.', varios: 'Te quedan {n} bloques de tiempo sin usar.' },
  cerrarConfirmar: 'Cerrar la semana',
  cerrarSeguir: 'Seguir trabajando',

  informe: {
    DOSIER_VENCIDO: '«{ref}» ha vencido sin tu firma. Otros han decidido por ti.',
    CURIA_MEJORA: '{ref}: el buen hacer de su prefecto empieza a notarse.',
    CURIA_EMPEORA: '{ref}: el despacho no da abasto y los errores se acumulan.',
    CURIA_VACANTE: '{ref} sigue sin titular. Los asuntos se amontonan sin firma.',
    CURIA_PROVISIONAL:
      'Los prefectos que siguen en provisional no saben a qué atenerse, y su lealtad se resiente.',
    CURIA_DESLEAL: '{ref}: su titular habla de ti fuera del despacho más de lo prudente.',
    DEUDA_RECLAMA: '{ref} te ha hecho llegar un recordatorio de lo que le prometiste.',
    FATIGA: 'Has trabajado sin descanso. El cuerpo te lo ha cobrado.',
    SIN_ORACION: 'No has encontrado tiempo para rezar. Lo notas.',
    FILTRACION:
      'Un escándalo estalla en la prensa con documentos salidos del Vaticano. Después del estruendo, por un tiempo, todos callan.',
    AUDIENCIA_DESATENDIDA: '{ref}: se fue sin que le recibieras.',
    CRISIS_ETAPA: 'Tarkistán: {ref}. Los detalles te esperan en el mapa.',
    CRISIS_SILENCIO: 'Tarkistán: Roma no ha movido ficha esta semana, y se ha notado.',
    CRISIS_DESENLACE: 'Tarkistán: {ref}.',
    ASUNTO_VENCIDO: '«{ref}»: el trimestre ha pasado sin que decidieras. Las cosas han seguido su curso, a peor.',
    REGENCIA:
      'Ya no llegas a todo, y la Curia no te es leal: gobierna en tu nombre lo que tú no alcanzas a ver.',
    CURIA_SOSTIENE: 'Ya no llegas a todo, pero una Curia leal sostiene el gobierno sin suplantarte.',
    FRAGILIDAD:
      'El mundo ve a un Papa frágil que no se esconde. Tu palabra pesa hoy más que cuando tenías fuerzas.',
    CUMPLEANOS: 'Cumples {ref} años.',
    ACHAQUE: 'Una mala noche, una caída, unos días en el hospital. El cuerpo ha dado un aviso serio.',
  },
} as const;

export const balanceTexts = {
  antetitulo: 'Acto II · Los cien días se han cumplido',
  titulo: 'Balance de los cien días',
  proemio:
    'Catorce semanas. Los periódicos publican hoy su primer juicio sobre tu pontificado; el tuyo propio es más difícil de escribir.',
  iglesia: 'La Iglesia, cien días después',
  mejor: 'mejor que el día en que llegaste',
  peor: 'peor que el día en que llegaste',
  igual: 'como el día en que llegaste',
  gobierno: 'Tu manera de gobernar',
  firmados: { uno: 'Firmaste 1 dosier.', varios: 'Firmaste {n} dosieres.' },
  vencidos: { cero: 'Ninguno venció sin respuesta.', uno: '1 venció sin respuesta.', varios: '{n} vencieron sin respuesta.' },
  honradas: { uno: 'Cumpliste 1 promesa del Cónclave.', varios: 'Cumpliste {n} promesas del Cónclave.' },
  rotas: { uno: 'Rompiste 1.', varios: 'Rompiste {n}.' },
  pendientes: { uno: 'Sigues debiendo 1.', varios: 'Sigues debiendo {n}.' },
  sinPromesas: 'No llegaste con promesas, o ya no queda ninguna pendiente.',
  curia: 'La Curia que has formado',
  papa: 'El Papa',
  enciclica: {
    publicada: 'Promulgaste tu primera encíclica, «{titulo}».',
    borrador: 'Tu primera encíclica, «{titulo}», sigue en borrador.',
    nada: 'No llegaste a empezar tu primera encíclica.',
  },
  crisis: 'Tarkistán: {titulo}.',
  sinCrisis: 'En estos cien días no hubo ninguna gran crisis internacional.',
  siguiente:
    'Los cien días han terminado. Lo que viene ya no se mide en semanas: se mide en años, y en lo que el cuerpo aguante.',
  continuar: 'Comenzar el pontificado pleno',
} as const;

export const worldTexts = {
  mapa: 'El mundo desde Roma',
  mapaAlt: 'Mapa del mundo con las siete regiones de la Iglesia',
  mapaLeyenda: 'El color de cada región señala lo que más preocupa en ella. Toca una para verla de cerca.',
  mapaNota: 'Siete Iglesias, siete relojes distintos. Puedes dedicar un bloque a cada región, una vez por semana.',
  atendida: 'Ya le has dedicado tiempo esta semana.',
  vitalidad: 'Vitalidad vocacional',
  tension: 'Tensión doctrinal',
  libertad: 'Libertad religiosa',
  cortos: { vitalidad: 'Vocaciones', tension: 'Tensión', libertad: 'Libertad' },
  actuar: 'Dedicarle un bloque',
  cerrar: 'Volver al mapa',
  talento: 'Depende de tu {atributo}',

  crisisSemana: 'Semana {n} de {total} de la crisis',
  vias: { DIPLOMATICA: 'Vía diplomática', PUBLICA: 'Vía pública', CANONICA: 'Vía canónica' },
  avance: ['sin abrir', 'incipiente', 'encaminada', 'madura'],
  viasNota:
    'Solo una vía madura decidirá el desenlace. Repartirse entre las tres es no llegar con ninguna.',
  mover: 'Mover ficha',
  yaActuaste: 'Ya has movido ficha esta semana. Tarkistán tiene ahora la palabra.',
  bloques: { uno: '1 bloque', varios: '{n} bloques' },
  bloqueos: {
    AUN_NO: 'Todavía no se dan las circunstancias.',
    YA_HECHA: 'Ya lo has hecho.',
    YA_ACTUASTE: 'Ya has movido ficha esta semana.',
    SIN_TIEMPO: 'No te queda tiempo suficiente esta semana.',
  },
  desenlace: 'Desenlace',
  aviso: 'Crisis abierta en Tarkistán',
} as const;

export const audienceTexts = {
  titulo: 'Audiencias privadas',
  nadie: 'Nadie espera esta semana en la antecámara.',
  espera: 'Espera en la antecámara',
  recibir: 'Recibirle',
  noRecibir: 'Que siga esperando',
  cardenal: 'Llamar a un cardenal',
  cardenalNota:
    'Una hora a solas, sin agenda. Mejora el trato y, si dirige un dicasterio, su lealtad.',
  cardenalElegir: '¿A quién llamas?',
  cardenalLlamar: 'Recibirle a solas',
  prefecto: 'prefecto',
} as const;

export const encyclicalTexts = {
  titulo: 'Proyecto de primera encíclica',
  sinTema:
    'La primera encíclica de un Papa es su programa. Elige de qué hablará; después no podrás cambiarlo.',
  elegirTema: 'Fijar el tema',
  progreso: 'Borrador: {hechas} de {total} sesiones de trabajo.',
  trabajar: 'Trabajar en el borrador',
  redaccion: '¿Quién la redacta?',
  redaccionNota: 'El borrador ha tomado forma. Antes de seguir tienes que decidir de quién será la pluma.',
  alcance: '¿Hasta dónde llega?',
  alcanceNota: 'El texto está casi cerrado. Queda decidir el tono con que saldrá al mundo.',
  decidir: 'Decidir',
  lista: 'El texto está terminado. Falta tu firma y la fecha.',
  promulgar: 'Promulgar la encíclica',
  promulgada: 'Promulgada. Ya no es tuya: es de quienes la lean.',
  pluma: 'Redacción',
  tono: 'Alcance',
} as const;

export const pontTexts = {
  antetitulo: 'Acto III · Año {anio}, trimestre {trimestre} · {edad} años',
  titulo: 'El pontificado',
  proemio:
    'Ya no hay urgencia de recién llegado. Hay trimestres que se parecen, un cuerpo que envejece y una pregunta que nadie te hace en voz alta: qué Iglesia dejarás.',
  pestanas: { asunto: 'Gobierno', viajes: 'Viajes', colegio: 'Colegio', curia: 'Curia', hacienda: 'Hacienda', breviario: 'Breviario' },
  bloques: {
    cero: 'No te queda tiempo este trimestre.',
    uno: 'Te queda 1 bloque de tiempo.',
    varios: 'Te quedan {n} bloques de tiempo.',
  },
  merma: 'La salud y los años te dejan {n} bloques por trimestre, de los seis de antes.',
  regente: 'Curia Regente: otros gobiernan en tu nombre.',

  asunto: 'El asunto del trimestre',
  sinAsunto: 'Nada más reclama tu firma este trimestre.',
  toda: 'toda la Iglesia',
  firmar: 'Firmar',

  viajes: 'Viajes apostólicos',
  viajesNota:
    'Un viaje ocupa {bloques} bloques y te cuesta salud, más cuanto mayor eres. A la vuelta, en el avión, la prensa hace tres preguntas.',
  viajeHecho: 'Ya has viajado este trimestre.',
  viajeSinTiempo: 'No te queda tiempo para un viaje este trimestre.',
  destino: '¿Adónde vas?',
  partir: 'Emprender el viaje',
  visitas: { cero: 'Aún no la has visitado.', uno: 'La has visitado 1 vez.', varios: 'La has visitado {n} veces.' },
  coste: 'Hoy un viaje te cuesta {salud} de salud.',

  avionAntetitulo: 'Vuelo de regreso · {region}',
  avionTitulo: 'La rueda de prensa del avión',
  avionProemio:
    'Setenta periodistas, un pasillo estrecho y ningún texto preparado. Lo que digas aquí será titular antes de aterrizar.',
  pregunta: 'Pregunta {n} de {total}',
  responder: 'Responder',

  colegio: 'El Colegio Cardenalicio',
  colegioNota:
    'Un consistorio al año, de uno a cuatro capelos. Los cardenales que crees elegirán a tu sucesor: cada nombre es un voto en un cónclave que no verás.',
  consistorioHecho: 'Ya has celebrado consistorio este año.',
  sinCandidatos: 'No quedan obispos maduros para el capelo.',
  convocar: 'Celebrar consistorio',
  elegidos: { cero: 'Elige de uno a cuatro.', uno: '1 elegido.', varios: '{n} elegidos.' },
  creados: 'Cardenales que has creado',
  ninguno: 'Aún no has creado ningún cardenal.',
  herencia: 'El Colegio que heredaste',

  breviario: 'Breviario y agenda',
  orar: 'Reservar tiempo de oración',
  orarNota: 'Unos días de retiro. Un trimestre sin oración se nota.',
  oracionHecha: 'Este trimestre ya has rezado; hacerlo de nuevo te seguirá serenando.',
  descansar: 'Descansar',
  parte: 'Parte del trimestre pasado',
  parteVacio: 'Nada que reseñar.',
  partePrimero: 'Empieza el tiempo ordinario de tu pontificado.',
  autoridad: 'Autoridad espiritual',
  techo: 'A tu edad, ningún descanso te devolverá más salud que esta: {nivel}.',
  cerrar: 'Cerrar el trimestre',
  cerrarTitulo: 'Cerrar el trimestre',
  cerrarAsunto: 'Queda un asunto sin tu firma: «{titulo}».',
  cerrarConfirmar: 'Cerrar el trimestre',
  cerrarSeguir: 'Seguir trabajando',
} as const;

export const vacantTexts = {
  antetitulo: 'Sede Vacante',
  titulo: 'El Papa ha muerto',
  proemio:
    'El [[camarlengo|Camarlengo]] pronuncia tres veces tu nombre de bautismo y no respondes. Se rompe el Anillo del Pescador. Las campanas de San Pedro doblan a muerto, y la Iglesia vuelve a esperar.',
  pontificado: 'Tu pontificado',
  duracion: { uno: 'Gobernaste la Iglesia durante 1 año.', varios: 'Gobernaste la Iglesia durante {n} años.' },
  edad: 'Moriste a los {edad} años.',
  viajes: { cero: 'No hiciste ningún viaje apostólico.', uno: 'Hiciste 1 viaje apostólico.', varios: 'Hiciste {n} viajes apostólicos.' },
  creados: { cero: 'No creaste ningún cardenal.', uno: 'Creaste 1 cardenal.', varios: 'Creaste {n} cardenales.' },
  iglesia: 'La Iglesia que dejas',
  mejor: 'mejor que al terminar tus cien días',
  peor: 'peor que al terminar tus cien días',
  igual: 'como al terminar tus cien días',
  colegio: 'Quienes elegirán a tu sucesor',
  siguiente:
    'Tu pontificado ha terminado. Lo que hiciste con él ya no te pertenece: pertenece a los que vienen.',
  continuar: 'Ver lo que vino después',
  renunciaTitulo: 'Declaratio',
  renunciaProemio:
    'Ante los cardenales reunidos en consistorio lees, en latín, que tus fuerzas ya no bastan para el ministerio de Pedro. Algunos no entienden lo que oyen hasta que alguien, al fondo, empieza a llorar. Dejas el anillo sobre la mesa. La Sede queda vacante, y tú sigues vivo para verlo.',
  edadRenuncia: 'Renunciaste a los {edad} años.',
} as const;

export const synodTexts = {
  titulo: 'Sínodo',
  nota:
    'Un sínodo son cuatro pasos, uno por trimestre como mucho: consulta, documento, asamblea y clausura. Lo que decidas en cada uno lo hará más audaz o más cauto, y su fruto dependerá de ello.',
  convocar: 'Convocar',
  elegir: '¿Qué convocas?',
  sinTemas: 'Ya has celebrado todas las asambleas posibles.',
  enMarcha: 'En marcha',
  paso: 'Paso {n} de {total}: {titulo}',
  decidir: 'Decidir este paso',
  espera: 'Ya has dado un paso este trimestre. El siguiente tendrá que esperar.',
  coste: { uno: 'Cada paso ocupa 1 bloque.', varios: 'Cada paso ocupa {n} bloques y te cuesta salud.' },
  celebradas: 'Ya clausurados',
  concilio: { FECUNDO: 'El concilio dio fruto.', DIVIDIDO: 'El concilio dejó a la Iglesia dividida.' },
} as const;

export const resignTexts = {
  titulo: 'La renuncia',
  nota:
    'Un Papa puede renunciar si lo hace libremente. Nadie puede pedírselo ni aceptárselo: basta con que lo declare.',
  boton: 'Renunciar al ministerio petrino',
  sinPaz:
    'No tienes hoy la libertad interior que una renuncia exige. Sería una huida, y lo sabrías. Antes necesitas paz.',
  dialogo: 'Declaratio',
  dialogoTexto:
    'Dejarás de ser Papa en el momento en que lo declares. No hay vuelta atrás. Otro será elegido mientras tú sigues vivo, y tendrás que aprender a callar.',
  confirmar: 'Leer la Declaratio',
  cancelar: 'Seguir en la sede',
} as const;

export const epilogueTexts = {
  antetitulo: 'Epílogo · Veinticinco años después',
  titulo: 'El juicio de la historia',
  proemio:
    'Un historiador abre tu expediente en el Archivo Apostólico. Han pasado veinticinco años. Los que te eligieron han muerto casi todos; quedan los documentos, las consecuencias y lo que se cuenta de ti.',
  conclave: 'El cónclave que te sucedió',
  sucesor: 'Fue elegido {nombre}, de los {bloque}.',
  propio: 'Tú mismo le habías dado el capelo.',
  heredado: 'Ya era cardenal cuando tú llegaste.',
  reparto: 'Así estaba el Colegio que dejaste',
  cronica: 'La crónica',
  causa: 'La causa',
  causas: {
    ABIERTA:
      'A los cinco años de tu muerte, tu diócesis de origen pidió abrir la causa. Roma la admitió sin objeciones. Los testigos hablan de un hombre que gobernó sin deber nada a nadie y que rezaba más de lo que mandaba. Hoy se te llama Siervo de Dios.',
    EN_ESPERA:
      'Hay quien ha pedido abrir tu causa. Roma no ha dicho que no; ha dicho que conviene esperar. En los archivos hay luces suficientes y alguna sombra que nadie ha querido remover todavía.',
    NINGUNA:
      'Nadie ha pedido abrir tu causa. No es un reproche: de la mayoría de los Papas se recuerda el gobierno, no la santidad. Quienes conocen lo que se prometió en Santa Marta, o lo que quedó sin hacer, prefieren no insistir.',
  },
  lineas: {
    FIN_MUERTE: 'Gobernó la Iglesia durante {ref} años, hasta su muerte.',
    FIN_RENUNCIA:
      'Gobernó la Iglesia durante {ref} años y renunció por propia voluntad, cosa que entonces todavía sorprendía.',
    COMUNION_ALTA: 'Dejó una Iglesia más unida de lo que nadie esperaba tras el cónclave que le eligió.',
    COMUNION_MEDIA: 'Mantuvo unida a la Iglesia, que no era poco, sin cerrar ninguna de sus heridas.',
    COMUNION_BAJA:
      'Bajo su pontificado las divisiones se hicieron públicas. Hubo diócesis que dejaron de nombrarle en la misa.',
    CREDIBILIDAD_ALTA: 'Devolvió a la Sede una autoridad moral que se daba por perdida.',
    CREDIBILIDAD_MEDIA: 'Se le escuchaba con respeto, y se le creía a medias.',
    CREDIBILIDAD_BAJA:
      'Los escándalos y las filtraciones marcaron sus años. Cuando hablaba, el mundo ya miraba hacia otro lado.',
    FINANZAS_ALTA: 'Saneó unas cuentas que heredó en ruinas.',
    FINANZAS_BAJA: 'Dejó la hacienda de la Sede peor de lo que la encontró, y a su sucesor, la factura.',
    REGION_FLORECE: 'Donde más se le recuerda es en {ref}, que floreció en sus años.',
    REGION_SE_APAGA: 'En {ref}, en cambio, la Iglesia siguió apagándose.',
    ENCICLICA: 'Su encíclica «{ref}» todavía se cita.',
    CRISIS_ACUERDO: 'En Tarkistán negoció un acuerdo que salvó vidas y del que nunca quiso hablar.',
    CRISIS_CESION: 'En Tarkistán alzó la voz hasta que el régimen cedió. Fue su hora más alta.',
    CRISIS_CATACUMBAS:
      'En Tarkistán no pudo salvar las catedrales, pero dejó una Iglesia clandestina que aún resiste.',
    CRISIS_RUPTURA: 'En Tarkistán llegó tarde a todo. Los obispos presos murieron en la cárcel.',
    SINODO: 'Convocó y clausuró un sínodo.',
    SINODOS: 'Convocó y clausuró {ref} sínodos.',
    CONCILIO_FECUNDO:
      'Convocó un concilio ecuménico contra el parecer de casi todos, y el concilio renovó la Iglesia.',
    CONCILIO_DIVIDIDO:
      'Convocó un concilio ecuménico que la Iglesia no estaba en condiciones de celebrar. Sus documentos se siguen disputando.',
    VIAJERO: 'Hizo {ref} viajes apostólicos, aun cuando ya le costaba caminar.',
    REGENCIA: 'En sus últimos años gobernaron otros en su nombre, y no siempre a su favor.',
    FRAGILIDAD: 'Viejo y enfermo, no se escondió. Muchos dicen que fue entonces cuando más enseñó.',
    SUCESOR_CONTINUIDAD: 'Su sucesor, {ref}, continuó su obra.',
    SUCESOR_TRANSICION: 'Su sucesor, {ref}, ni continuó su obra ni la deshizo.',
    SUCESOR_RUPTURA: 'Su sucesor, {ref}, fue elegido para corregirle, y lo hizo.',
  },
  fin: 'Fin de la crónica. Puedes empezar otro pontificado desde el título.',
} as const;

export const sheetTexts = {
  abrir: 'Ver la ficha de {nombre}',
  cerrar: 'Cerrar',
  anios: 'años',
  titulo: 'Iglesia en Roma',
  escudo: 'Escudo',
  trayectoria: 'Trayectoria',
  lenguas: 'Lenguas',
  teMira: 'Te mira',
  deudas: 'Lo que le has prometido',
} as const;

export const economyTexts = {
  titulo: 'La hacienda de la Santa Sede',
  nota: 'Los libros que te entrega la Secretaría para la Economía. Lo que decidas aquí se nota al cerrar las cuentas.',
  reservas: 'Reservas',
  millones: '{n} M€',
  periodo: { semana: 'esta semana', trimestre: 'este trimestre' },
  prevision: 'Previsión de {periodo}',
  ultimo: 'Últimas cuentas cerradas',
  ingresos: 'Ingresos',
  gastos: 'Gastos',
  saldo: 'Saldo',
  deficit: 'A este ritmo, las reservas menguan.',
  quiebra: 'No quedan reservas. Si las cuentas cierran en rojo, habrá nóminas sin pagar, y la Curia y la calle lo sabrán.',
  superavit: 'A este ritmo, las reservas crecen.',
  escandalo:
    'Un diario financiero ha publicado en qué estaba invertido el dinero del Óbolo. Nadie en Roma recuerda haberlo autorizado.',
  lineasLibro: {
    OBOLO: 'Óbolo de San Pedro',
    DIOCESIS: 'Aportaciones de las diócesis',
    MUSEOS: 'Museos Vaticanos',
    RENTAS: 'Rentas de inmuebles',
    CARTERA: 'Rendimiento del IOR',
    ESTRUCTURA: 'Curia, sueldos y edificios',
    NUNCIATURAS: 'Nunciaturas',
    MISIONES: 'Misiones',
    CARIDAD: 'Caridad del Papa',
    PENSIONES: 'Fondo de pensiones',
    SEGURIDAD: 'Seguridad del Papa y del Vaticano',
    ASESORES: 'Asesores laicos',
    AUDITORIA: 'Auditoría externa',
    DEUDA: 'Intereses del crédito',
  },
  librosNota: {
    OBOLO: 'Sube y baja con la credibilidad moral de la Sede.',
    DIOCESIS: 'Depende de la comunión: las Iglesias que desconfían de Roma pagan tarde.',
  },
  presupuesto: 'El presupuesto',
  presupuestoNota:
    'Cada partida puede recortarse, mantenerse o ampliarse. El dinero se nota enseguida; las consecuencias, a las pocas semanas.',
  niveles: { AUSTERO: 'Recortar', ORDINARIO: 'Mantener', GENEROSO: 'Ampliar' },
  lineas: {
    ESTRUCTURA: {
      nombre: 'Curia, sueldos y edificios',
      AUSTERO: 'Congelas plantillas y cierras oficinas. La Curia lo vive como un castigo y la lealtad se resiente.',
      ORDINARIO: 'La máquina sigue como está: cara, lenta y en paz.',
      GENEROSO: 'Subes sueldos y cubres vacantes. La Curia te lo agradece; las cuentas, no.',
    },
    NUNCIATURAS: {
      nombre: 'Nunciaturas',
      AUSTERO: 'Cierras sedes y compartes nuncios. Donde la Iglesia está acosada, se queda sin quien hable por ella.',
      ORDINARIO: 'La red diplomática se mantiene.',
      GENEROSO: 'Refuerzas las nunciaturas difíciles. La libertad religiosa mejora despacio allí donde más falta hace.',
    },
    MISIONES: {
      nombre: 'Misiones',
      AUSTERO: 'Menos becas de seminario y menos ayuda a las Iglesias jóvenes. Las vocaciones del Sur lo pagan, y sus cardenales lo anotan.',
      ORDINARIO: 'Las Iglesias jóvenes reciben lo de siempre.',
      GENEROSO: 'Más seminarios, más catequistas, más pozos. Las vocaciones crecen en el Sur.',
    },
    CARIDAD: {
      nombre: 'Caridad del Papa',
      AUSTERO: 'La Limosnería reparte menos. Lo sabrá la gente antes que los periódicos.',
      ORDINARIO: 'La Limosnería atiende a quien llama a la puerta.',
      GENEROSO: 'Duchas, comedores y ayuda de emergencia en nombre del Papa. La credibilidad crece poco a poco.',
    },
  },
  cartera: 'IOR',
  carteraNombre: 'Istituto per le Opere di Religione',
  carteraNota:
    'El banco del Vaticano, en el torreón de Nicolás V. Custodia e invierte el dinero que la Sede no gasta. Solo puedes cambiar su política de inversión una vez por periodo.',
  carteraPolitica: 'Política de inversión',
  carteraCambiada: 'Ya has cambiado la política de inversión en este periodo.',
  carteras: {
    PRUDENTE: { nombre: 'Prudente', nota: 'Deuda pública y depósitos. Rinde poco y no da titulares.' },
    ETICA: {
      nombre: 'Ética',
      nota: 'Solo fondos con criterios de doctrina social: ni armas, ni juego, ni farmacéuticas dudosas. Rinde menos y da ejemplo.',
    },
    AGRESIVA: {
      nombre: 'Agresiva',
      nota: 'Fondos de alto riesgo a través de gestores externos. Puede tapar el déficit o agrandarlo, y algún día alguien preguntará dónde estaba el dinero.',
    },
  },
  patrimonio: 'El patrimonio inmobiliario',
  patrimonioNota: 'Una operación por periodo, y cada una te cuesta un bloque de tiempo.',
  enVenta: 'En venta',
  enVentaNota: 'Lo que hoy podría comprar la Sede.',
  tasacion: 'Tasado en {valor}',
  renta: 'Renta: {renta} por semana',
  coste: 'Cuesta {renta} por semana',
  vender: 'Vender por {precio}',
  comprar: 'Comprar por {precio}',
  confirmarVenta: 'Vender {nombre}',
  confirmarCompra: 'Comprar {nombre}',
  confirmarVentaTexto: 'Cobrarás {precio} y perderás su renta. No podrás hacer otra operación hasta el próximo periodo.',
  confirmarCompraTexto: 'Pagarás {precio} de las reservas. No podrás hacer otra operación hasta el próximo periodo.',
  cancelar: 'Dejarlo',
  bloqueos: {
    SIN_TIEMPO: 'No te queda tiempo para cerrar una operación.',
    YA_OPERADO: 'Ya has cerrado una operación en este periodo.',
    SIN_FONDOS: 'Las reservas no dan para esta compra.',
  },
  sinInmuebles: 'La Sede ya no tiene inmuebles que vender.',
  sinMercado: 'No hay nada en venta.',
} as const;

export const osservatoreTexts = {
  cabecera: "L'Osservatore Romano",
  subtitulo: 'Giornale quotidiano politico religioso',
  divisa: 'Unicuique suum · Non praevalebunt',
  numero: 'Año {anio} · n.º {numero}',
  vacio: 'La primera edición de tu pontificado saldrá cuando cierres el periodo.',
  aviso:
    'Es el diario oficial: cuenta lo que Roma quiere decir de sí misma. Lo que calla llega, si llega, por los despachos de las nunciaturas.',
  editorial: 'Editorial',
  notas: 'En la Iglesia y en el mundo',
  titulares: {
    VIAJE: 'El Santo Padre, peregrino en {region}',
    CONSISTORIO: 'El Papa crea nuevos cardenales para la Iglesia universal',
    CRISIS: 'La Santa Sede sigue con atención y oración los acontecimientos de Tarkistán',
    EXCOMUNION: 'Decreto de la Santa Sede: declarada la excomunión de los obispos consagrados sin mandato',
    RECONCILIACION: 'Vuelve a la plena comunión una fraternidad sacerdotal',
    AMONESTACION: 'Nota de la Sala Stampa sobre unas declaraciones de un miembro del Colegio',
    CREDIBILIDAD_SUBE: 'La palabra del Papa encuentra eco más allá de la Iglesia',
    CREDIBILIDAD_BAJA: 'El Santo Padre invita a los fieles a no dejarse turbar',
    COMUNION_SUBE: 'Signos de unidad entre las Iglesias particulares',
    COMUNION_BAJA: 'El Papa llama a custodiar la comunión con Pedro',
    ANGELUS: 'En el Ángelus, el Papa pide rezar por la paz',
    AUDIENCIA: 'Audiencia general: la esperanza que no defrauda',
    LITURGIA: 'El Santo Padre preside la Eucaristía en la basílica vaticana',
    VOCACIONES: 'Los seminarios de {region} vuelven a quedarse pequeños',
    ORACION: 'Jornada de oración por los cristianos de {region}',
    CARIDAD_AMPLIA: 'La Limosnería Apostólica amplía su ayuda a los más pobres',
    MISIONES_AMPLIA: 'Nuevos fondos para las Iglesias jóvenes y sus seminarios',
    NUNCIATURAS_AMPLIA: 'La Santa Sede refuerza su presencia diplomática',
    ACLARACION: 'Nota de la Sala Stampa sobre la gestión del patrimonio',
    NOMBRAMIENTOS: 'Nombramientos y renuncias en diversas diócesis',
    CARTERA_ETICA: 'Las inversiones de la Sede, sujetas a la doctrina social',
    CREDIBILIDAD_CAE: '',
    COMUNION_CAE: '',
    DEFICIT: '',
    RECORTES: '',
    ESCANDALO: '',
    FILTRACIONES: '',
    CURIA_DESCONTENTA: '',
    LIBERTAD_CAE: '',
    TENSION_SUBE: '',
    VOCACIONES_CAEN: '',
    CISMA: '',
    DISCOLO: '',
  },
  editoriales: {
    UNIDAD:
      'La comunión no es uniformidad, sino sinfonía. Estos días la Iglesia ha vuelto a mostrar que la diversidad de sus voces cabe en una sola profesión de fe.',
    TESTIMONIO:
      'El mundo escucha a los maestros solo cuando son testigos. Los gestos de estos días dicen más que muchos documentos, y han sido entendidos.',
    MISION:
      'La Iglesia existe para evangelizar. Quien la mira desde las periferias la ve más joven y más viva de lo que suele contarse en Europa.',
    SERENIDAD:
      'No es tiempo de inquietud, sino de confianza. La barca de Pedro ha conocido otras tempestades, y quien lleva el timón no está solo.',
    CONTINUIDAD:
      'El trabajo de la Sede Apostólica prosigue con el ritmo sereno de siempre: audiencias, nombramientos y la oración diaria por la Iglesia entera.',
  },
} as const;

export const dispatchTexts = {
  titulo: 'Despachos de las nunciaturas',
  nota: 'Informes cifrados de tus nuncios. La Secretaría de Estado solo alcanza a descifrar unos pocos; con más presupuesto para las nunciaturas, serían más.',
  cupo: { cero: 'No se pueden descifrar más despachos en este periodo.', uno: 'Puedes descifrar 1 despacho más.', varios: 'Puedes descifrar {n} despachos más.' },
  abrir: 'Descifrar',
  abrirAria: 'Descifrar el despacho de {region}',
  cifrado: 'Cifrado',
  informado: 'Con este despacho leído, lo que hagas en la región en este periodo tendrá más efecto.',
  seguridad: 'Seguridad de los fieles',
  tensionPolitica: 'Tensión política',
  indicadores: { vitalidadVocacional: 'Vocaciones', tensionDoctrinal: 'Tensión doctrinal', libertadReligiosa: 'Libertad religiosa' },
  tendencia: { sube: 'en aumento', baja: 'en descenso', igual: 'sin cambios' },
  pronostico: 'Con el presupuesto actual',
  pronosticoLinea: { sube: '{indicador} irá a más.', baja: '{indicador} irá a menos.' },
  sinPronostico: 'El presupuesto actual no cambiará nada aquí.',
  consejo: 'El nuncio aconseja',
  sinConsejo: 'El nuncio no ve nada urgente.',
  silencios: "Lo que L'Osservatore no ha publicado",
  reservado: 'Nota reservada de la Secretaría de Estado',
  reservadoVacio: 'El diario no ha callado nada de alcance general.',
  callado: {
    CREDIBILIDAD_CAE: 'La credibilidad de la Sede ha caído; el diario lo ha convertido en una llamada a la serenidad.',
    COMUNION_CAE: 'Varias conferencias episcopales están molestas con Roma. El titular sobre la comunión es por eso.',
    DEFICIT: 'Las últimas cuentas se cerraron en rojo.',
    RECORTES: 'Los recortes del presupuesto no han salido en ninguna página.',
    ESCANDALO: 'La «nota sobre el patrimonio» responde a una investigación periodística sobre las inversiones.',
    FILTRACIONES: 'Hay documentos reservados circulando fuera de los muros.',
    CURIA_DESCONTENTA: 'En los dicasterios se habla abiertamente contra el gobierno del Papa.',
    LIBERTAD_CAE: 'La situación de los cristianos ha empeorado. Roma ha preferido no decirlo.',
    TENSION_SUBE: 'La división doctrinal ha crecido entre obispos y fieles.',
    VOCACIONES_CAEN: 'Los seminarios se han vaciado más de lo que admiten las estadísticas oficiales.',
    CISMA: 'La fraternidad rebelde ha consagrado obispos sin mandato. El diario no le ha dedicado una línea.',
    DISCOLO: 'Un cardenal ha desafiado al Papa en público y no ha habido respuesta. En el Colegio se comenta.',
  },
} as const;

export const governanceTexts = {
  reuniones: 'Reuniones con los prefectos',
  reunionesNota:
    'Recibir a un prefecto te cuesta un bloque. Trae un diagnóstico, una propuesta y su propio interés. Si no recibes a ninguno durante mucho tiempo, la Curia lo toma como desprecio.',
  recibir: 'Recibir',
  recibirAria: 'Recibir al prefecto de {puesto}',
  bloqueos: {
    VACANTE: 'El puesto está vacante.',
    DE_ENCARGO: 'Está ocupado con el encargo que le diste.',
    YA_RECIBIDO: 'Ya lo has recibido en este periodo.',
    EN_SALA: 'Hay otro prefecto esperando tu respuesta.',
    SIN_TIEMPO: 'No te queda tiempo.',
  },
  enSala: '{nombre} está en tu despacho',
  diagnostico: 'Su diagnóstico',
  propone: 'Lo que propone',
  advierte: 'Lo que él mismo advierte',
  competencia: 'Su competencia es {nivel}. Si se lo encargas, {resultado}.',
  resultado: { alto: 'lo más probable es que lo saque adelante', medio: 'puede salir bien, a medias o torcerse', bajo: 'hay un riesgo serio de que lo malogre' },
  plazo: { semana: 'Rendirá cuentas en {n} semanas.', trimestre: 'Rendirá cuentas el próximo trimestre.' },
  encargos: 'Encargos en marcha',
  encargo: { semana: '{puesto}: «{titulo}». Rinde cuentas la semana {n}.', trimestre: '{puesto}: «{titulo}». Rinde cuentas el trimestre {n}.' },
  informes: 'Informes por leer',
  enterado: 'Enterado',
  resultados: {
    LOGRADO: 'Encargo cumplido. Ha salido mejor de lo que prometía.',
    A_MEDIAS: 'Encargo cumplido a medias: algo más de la mitad de lo prometido, con todos sus costes en proporción.',
    MALOGRADO: 'El encargo se ha malogrado. No queda nada de lo bueno y sí lo que él mismo temía:',
  },
  repetida: 'Ya has encargado esta medida antes: repetirla dará menos fruto.',
  sesgado: 'Su lealtad es dudosa: aceptar lo que trae tiene un coste que no figura en el papel.',
  respuestas: {
    ACEPTAR: { titulo: 'Encargárselo', nota: 'Se lo lleva y vuelve con el resultado. Sale reforzado y te lo agradecerá; mientras tanto no podrás recibirlo.' },
    RAZONAR: { titulo: 'Rechazarla con razones', nota: 'Le explicas por qué no. Lo encaja, porque sabes de qué hablas.' },
    DESOIR: { titulo: 'Despedirlo sin más', nota: 'Le das las gracias y cambias de tema. Lo sabrá toda la Curia antes de la cena.' },
  },
  sinCriterio: 'No dominas esta materia lo bastante para rebatirle con autoridad.',
  ignorados: { uno: 'Llevas un periodo sin recibir a ningún prefecto.', varios: 'Llevas {n} periodos sin recibir a ningún prefecto.' },
  discolo: 'Un cardenal rompe filas',
  discoloTexto: 'El cardenal {nombre} {motivo}.',
  discoloNota: 'Si cierras el periodo sin responder, será como dejarlo pasar, y todos lo verán.',
  corregir: 'Responder así',
  sinTiempo: 'No te queda tiempo para esto.',
  fraternidad: 'Una fraternidad en rebeldía',
  rebeldia: 'Su desafío es',
  victimismo: 'La simpatía que despiertan como perseguidos es',
  pasosDados: 'Pasos dados',
  ningunPaso: 'Roma no ha dicho nada todavía.',
  yaActuado: 'Ya has dado un paso en este periodo. Ahora les toca a ellos.',
  escalada: 'Cada periodo que Roma calla, se acercan a consagrar obispos por su cuenta.',
  darPaso: 'Dar este paso',
  bloqueosPaso: {
    CERRADO: 'El caso está cerrado.',
    YA_ACTUADO: 'Ya has actuado en este periodo.',
    SIN_TIEMPO: 'No te queda tiempo.',
    FALTA_PASO: 'El derecho exige antes una monición canónica.',
    YA_DADO: 'Este paso ya está dado.',
  },
  desenlace: 'Desenlace',
} as const;

export const householdTexts = {
  titulo: 'Casa Pontificia',
  nota: 'Lo que no es gobierno, sino vida: tu dinero, tu seguridad, tu salud, tu alma y quién te habla al oído.',
  peculio: 'Tu dinero personal',
  peculioNota: 'Recibes una asignación de {mes} al mes. No es de la Sede: es tuyo, y puedes darlo.',
  saldo: 'Tienes {saldo}.',
  miles: '{n} €',
  obras: 'Obras de tu bolsillo',
  dar: 'Dar {coste}',
  darAria: 'Dar {coste} para: {titulo}',
  sinFondos: 'No te alcanza todavía.',
  anonima: 'Anónima',
  publica: 'Se sabrá',
  repetida: { uno: 'Ya lo has hecho 1 vez: repetirlo conmueve menos.', varios: 'Ya lo has hecho {n} veces: repetirlo conmueve menos.' },
  seguridad: 'Seguridad',
  seguridadNota: 'Protegerte cuesta dinero a la Sede y distancia con la gente. No protegerte puede costar más.',
  riesgo: 'Los servicios de seguridad consideran que el riesgo de un atentado en este periodo es',
  papamovil: 'El papamóvil',
  papamoviles: {
    ABIERTO: { nombre: 'Abierto', nota: 'Sin cristal. La gente te toca y cualquiera puede acercarse.' },
    BLINDADO: { nombre: 'Blindado', nota: 'Cristal antibalas. Estás a salvo y lejos: un Papa tras el vidrio convence menos.' },
  },
  guardia: 'Gendarmería y Guardia Suiza',
  guardias: {
    ORDINARIA: { nombre: 'Dispositivo ordinario', nota: 'El de siempre. Las puertas del Vaticano siguen siendo porosas.' },
    REFORZADA: {
      nombre: 'Dispositivo reforzado',
      nota: 'Más agentes, controles y cámaras. Menos papeles que salen y menos riesgo, pero la Curia se siente vigilada.',
    },
  },
  incidentes: {
    ATENTADO:
      'Un hombre ha disparado contra ti entre la multitud. Has sobrevivido. El mundo entero reza por el Papa, y tu cuerpo no volverá a ser el mismo.',
    SUSTO: 'Un hombre ha disparado contra el papamóvil. El cristal ha aguantado. No has dormido en tres noches.',
  },
  salud: 'Salud y vida espiritual',
  revision: { titulo: 'Revisión médica', nota: 'Una mañana en el Gemelli. Tu salud mejora, y en Roma nada que pase en un hospital queda en secreto.' },
  confesiones: {
    PENITENTE: { titulo: 'Confesarte', nota: 'De rodillas ante tu confesor, como cualquiera. Nada da tanta paz.' },
    CONFESOR: { titulo: 'Confesar en San Pedro', nota: 'Te sientas en un confesionario de la basílica sin avisar. Quien entra no sabe a quién encuentra.' },
  },
  ejercicios: { titulo: 'Ejercicios espirituales', nota: 'Una semana de silencio fuera de Roma. Vuelves otro; el gobierno, mientras tanto, espera.' },
  hacer: 'Hacerlo',
  bloqueos: { YA_HECHO: 'Ya lo has hecho en este periodo.', SIN_TIEMPO: 'No te queda tiempo.' },
  bloques: { uno: '1 bloque', varios: '{n} bloques' },
  asesores: 'Asesores laicos',
  asesoresNota:
    'Expertos de fuera, pagados por la Sede. Con ellos verás, antes de firmar un dosier o un asunto, hacia dónde moverá lo que cada uno entiende. A la Curia no le gusta que el Papa escuche a seglares.',
  asesor: {
    ECONOMISTA: { nombre: 'Una economista', ve: 'Prevé el efecto sobre la hacienda.' },
    COMUNICACION: { nombre: 'Un experto en comunicación', ve: 'Prevé el efecto sobre la credibilidad y la comunión.' },
    CANONISTA: { nombre: 'Una canonista', ve: 'Prevé el efecto sobre la cohesión curial, las filtraciones y la claridad doctrinal.' },
  },
  contratado: 'A tu servicio',
  preve: 'Tus asesores prevén',
  sube: '{indicador} sube',
  baja: '{indicador} baja',
} as const;

export const devTexts = {
  titulo: 'Sacristía secreta',
  nota: 'Menú de desarrollo. Nada de lo que hay aquí forma parte del juego: úsalo para probar o para jugar sin límites.',
  dios: 'Modo dios',
  diosNota: 'Tras cada decisión y cada cierre, todo vuelve a estar a tu favor: indicadores, salud, tiempo, Curia, Colegio y regiones.',
  diosActivo: 'Modo dios activo',
  grupos: {
    favor: 'A tu favor',
    hacienda: 'Hacienda y límites',
    tiempo: 'Tiempo',
    provocar: 'Provocar, para probar',
  },
  acciones: {
    indicadores: 'Todos los indicadores al máximo',
    salud: 'Salud y paz interior a 100',
    curia: 'Curia leal y competente',
    colegio: 'Colegio a tu favor',
    mundo: 'Regiones en calma',
    lios: 'Quitar al díscolo y reconciliar a la fraternidad',
    tesoro: 'Reservas al máximo y sin deuda',
    bolsa: 'Añadir 100 000 € a tu dinero',
    limites: 'Quitar los límites de este periodo',
    despachos: 'Descifrar todos los despachos',
    tiempo: 'Recuperar todos los bloques',
    joven: 'Rejuvenecer diez años al Papa',
    discolo: 'Hacer que un cardenal rompa filas',
    fraternidad: 'Abrir el expediente de la fraternidad',
    telefono: 'Hacer sonar el teléfono blanco',
  },
  cerrarPeriodo: { semana: 'Cerrar la semana ahora', trimestre: 'Cerrar el trimestre ahora' },
  conclave: {
    chimenea: 'La chimenea de la Sixtina',
    titulo: 'La chimenea te escucha',
    nota: 'Trucos del cónclave. No forman parte del juego.',
    soplo: { titulo: 'El Espíritu sopla a tu favor', nota: 'Todos los líderes pasan a votarte y arrastran a los suyos. Saldrás elegido en la próxima votación.' },
    acepto: { titulo: 'Acepto', nota: 'Elegido ahora mismo, por unanimidad. Pasas directamente a la Sala de las Lágrimas.' },
    hecho: 'Hecho. Vota y mira la chimenea.',
  },
  estado: 'Estado de la partida',
  estadoLinea: '{acto} · turno {turno} · semilla {semilla} · guardado v{version}',
  copiar: 'Copiar la partida (JSON)',
  copiado: 'Copiada al portapapeles.',
  sinPortapapeles: 'No se pudo copiar aquí: usa «Exportar» en la pantalla de título.',
  ajustar: 'Ajustar un indicador',
  aplicar: 'Aplicar',
  hecho: 'Hecho.',
  cerrar: 'Cerrar',
  secreto: 'Breviario',
} as const;

export const mailTexts = {
  marca: 'Vaticano Web Mail',
  abrir: 'Correo',
  abrirAria: { cero: 'Abrir el correo: nada pendiente', uno: 'Abrir el correo: 1 mensaje pendiente', varios: 'Abrir el correo: {n} mensajes pendientes' },
  bandeja: 'Bandeja de entrada',
  resumen: { cero: 'Nada espera respuesta.', uno: '1 mensaje espera respuesta.', varios: '{n} mensajes esperan respuesta.' },
  filtros: { todos: 'Todos', pendientes: 'Pendientes', urgentes: 'Urgentes' },
  vacio: 'No hay mensajes con ese filtro.',
  volver: 'Bandeja',
  cerrar: 'Cerrar el correo',
  urgente: 'Urgente',
  pendiente: 'Sin responder',
  leido: 'Leído',
  de: 'De',
  para: 'Para: Su Santidad',
  respondido: 'Respondido. El mensaje ha salido de la bandeja.',
  remitentes: {
    nunciatura: 'Nunciatura apostólica · {region}',
    redaccion: 'Redacción de L’Osservatore Romano',
    secretaria: 'Secretaría de Estado',
    vacante: 'Sede del dicasterio (vacante)',
  },
  asuntos: {
    discolo: { FILTRA: 'Reservado: una filtración con firma', POLEMIZA: 'Una entrevista que debe leer', DESAFIA: 'Desafío abierto a una decisión suya' },
    fraternidad: 'Sobre la consagración de obispos',
    fraternidadEspera: 'Acuse de recibo: aguardan el próximo paso de Roma',
    asunto: 'Para su firma: {titulo}',
    audiencia: 'Solicito audiencia · {puesto}',
    enSala: 'Espera en la antecámara: {titulo}',
    despacho: 'Despacho reservado · {region}',
    diario: 'Edición de hoy: {titular}',
    constitucion: 'El texto de «{titulo}» está sobre su mesa',
    informe: { LOGRADO: 'Cumplido: {titulo}', A_MEDIAS: 'A medias: {titulo}', MALOGRADO: 'Malogrado: {titulo}' },
  },
  avances: {
    fraternidadEspera: 'Ya has movido ficha en este periodo.',
    cifrado: 'Cifrado. Descifrarlo consume uno de tus despachos del periodo.',
    sinCupo: 'Cifrado. No quedan despachos por descifrar en este periodo.',
    descifrado: 'Descifrado. Informe del nuncio disponible.',
    diario: 'Lo que Roma dice en público del periodo cerrado.',
  },
  motivos: {
    ESCANDALO: { asunto: 'Urgente: el escándalo de las inversiones', linea: 'La prensa tiene ya los nombres de la operación fallida. Necesito instrucciones antes de que hable nadie más.' },
    DEFICIT: { asunto: '{n} cierres seguidos en números rojos', linea: 'Llevamos {n} periodos gastando más de lo que entra. A este ritmo habrá que tocar algo que duela.' },
    LLAMADA: { asunto: 'Tras la llamada con {sujeto}', linea: 'La conversación con {sujeto} ha dejado cabos sueltos en las cancillerías. Conviene que fijemos la posición de la Santa Sede.' },
    FRATERNIDAD: { asunto: 'La Fraternidad no va a esperar', linea: 'Los informes hablan de consagraciones inminentes. Cada semana sin respuesta de Roma se lee como permiso.' },
    DISCOLO: { asunto: 'Sobre el cardenal {sujeto}', linea: 'Lo que ha hecho el cardenal {sujeto} corre ya por las conferencias episcopales. Los obispos miran cómo responde Su Santidad.' },
    REGION: { asunto: 'Las vocaciones se hunden en {sujeto}', linea: 'Los seminarios de {sujeto} se están vaciando. Si no enviamos gente y medios ahora, dentro de diez años no habrá a quién enviar.' },
    EMPEORA: { asunto: '{materia}: la situación ha empeorado', linea: 'Desde nuestro último despacho las cosas han ido a peor, y no quiero que se entere por otros.' },
    MEJORA: { asunto: '{materia}: hay una ocasión que aprovechar', linea: 'Desde nuestro último despacho el viento ha cambiado a favor. Es el momento de pedir más.' },
    SILENCIO: { asunto: 'Llevo {n} {periodos} sin despachar con Su Santidad', linea: 'Hace {n} {periodos} que mi dicasterio trabaja sin oír su voz. Los asuntos se acumulan.' },
  },
  periodos: { semana: 'semanas', trimestre: 'trimestres' },
  audiencia: {
    saludo: 'Santidad:',
    cierre: 'Le ruego me reciba cuando lo estime oportuno.',
    nota: 'Recibirlo ocupa tu tiempo y solo puedes atender a un prefecto a la vez.',
    recibir: 'Recibir en audiencia',
  },
  descifrar: 'Descifrar el despacho',
} as const;

export const sceneTexts = {
  escena: 'El despacho del Papa',
  ayuda: 'Toca un objeto del despacho para trabajar en él.',
  volver: 'Despacho',
  irA: 'Sitios del despacho',
  atajos: {
    titulo: 'Atajos de teclado',
    cerrar: 'cerrar el periodo',
    tecla: 'Intro',
    correo: 'correo',
    hacienda: 'hacienda',
  },
  cierre: {
    espera: 'Antes de cerrar, en el despacho te espera:',
    nada: 'No queda nada pendiente en el despacho.',
    correo: 'Correo',
    suena: 'está sonando',
  },
  salir: {
    titulo: '¿Salir al archivo de partidas?',
    texto: 'La partida se guarda tal como está y podrás retomarla cuando quieras.',
    seguir: 'Seguir jugando',
    confirmar: 'Guardar y salir',
  },
  pendiente: 'pendiente',
  pendientes: '{n} pendientes',
  lugares: {
    ordenador: 'Ordenador',
    cartas: 'Cartas',
    cuaderno: 'Cuaderno',
    mapa: 'Mapa',
    silla: 'Audiencias',
    diario: 'Diario',
    crucifijo: 'Oración',
    puerta: 'Curia',
    telefono: 'Teléfono',
  },
  ordenador: {
    titulo: 'Ordenador del Papa',
    escritorio: 'Aplicaciones',
    volver: 'Aplicaciones',
    apps: {
      correo: { titulo: 'Correo', nota: 'Vaticano Web Mail' },
      hacienda: { titulo: 'Hacienda', nota: 'Cuentas de la Santa Sede e IOR' },
      banca: { titulo: 'Mi cuenta', nota: 'El peculio personal del Papa' },
      seguridad: { titulo: 'Seguridad', nota: 'Gendarmería y papamóvil' },
    },
  },
  titulos: {
    dosieres: 'Dosieres lacrados',
    asunto: 'El asunto del trimestre',
    enciclica: 'La encíclica',
    sinodo: 'El Sínodo',
    mundo: 'El mundo desde Roma',
    viajes: 'Viajes apostólicos',
    audiencias: 'Audiencias',
    curia: 'La Curia romana',
    colegio: 'Curia y Colegio cardenalicio',
    diario: 'L’Osservatore Romano',
    sinodo2: 'Sínodo y constituciones',
    oracion: 'Oración y breviario',
    telefono: 'Teléfono blanco',
  },
  tarjeta: { banco: 'IOR', lema: 'Istituto per le Opere di Religione', titular: 'Santo Padre', aria: 'Tarjeta del IOR a nombre del Santo Padre' },
} as const;

export const bankTexts = {
  marca: 'IOR',
  submarca: 'Banca de la Santa Sede',
  cuenta: 'Cuenta de reservas · Santa Sede',
  pestanas: { resumen: 'Resumen', presupuesto: 'Presupuesto', inversiones: 'Inversión', patrimonio: 'Inmuebles', saneamiento: 'Sanear' },
  reservas: 'Reservas',
  saldoPrevisto: { semana: 'Saldo previsto de la semana', trimestre: 'Saldo previsto del trimestre' },
  deuda: 'Crédito pendiente',
  sinDeuda: 'Sin deuda',
  aguante: {
    titulo: 'Autonomía',
    crece: 'Las reservas crecen',
    periodos: { semana: '{n} semanas', trimestre: '{n} trimestres' },
    nota: 'Lo que duran las reservas a este ritmo.',
  },
  evolucion: 'Reservas al cierre de cada periodo',
  flujos: 'Ingresos y gastos por periodo',
  desglose: { ingresos: 'De dónde viene el dinero', gastos: 'En qué se va' },
  prevision: 'Previsión',
  periodo: { semana: 'Sem. {n}', trimestre: 'Trim. {n}' },
  hoy: 'Hoy',
  sinHistorial: 'Las gráficas se irán dibujando a medida que cierres periodos.',
  verTabla: 'Ver las cuentas en tabla',
  ultimas: 'Últimas cuentas cerradas',
  porPeriodo: { semana: 'por semana', trimestre: 'por trimestre' },
  saneamiento: {
    titulo: 'Medidas de saneamiento',
    nota: 'Solo puedes poner o retirar una medida por periodo, y te cuesta un bloque de tiempo. El efecto en las cuentas es inmediato; el resto se nota con las semanas.',
    activa: 'En vigor',
    activar: 'Poner en vigor',
    retirar: 'Retirar',
    bloqueos: { YA_REFORMADO: 'Ya has cambiado una medida en este periodo.', SIN_TIEMPO: 'No te queda tiempo para tramitarla.' },
    medidas: {
      AUDITORIA: {
        nombre: 'Auditoría externa permanente',
        nota: 'Una firma independiente revisa cada dicasterio. Cuesta dinero y enfada a la Curia, pero corta filtraciones y hace mucho menos probable un escándalo de inversiones. Retirarla se lee como que hay algo que esconder.',
      },
      CUENTAS_OPACAS: {
        nombre: 'Cerrar las cuentas opacas del IOR',
        nota: 'Fuera los clientes que nadie sabe explicar. El banco rinde menos y la vieja guardia curial no te lo perdona; la credibilidad sube de golpe. Reabrirlas sería un titular.',
      },
      CONGELAR_PLANTILLA: {
        nombre: 'Congelar contrataciones',
        nota: 'No se cubre ninguna vacante. Ahorra cada periodo y desgasta la cohesión de la Curia mientras dure.',
      },
      ENTRADAS_MUSEOS: {
        nombre: 'Subir las entradas de los Museos',
        nota: 'Ingreso seguro y constante. La imagen de una Iglesia que cobra más por ver a Miguel Ángel va restando credibilidad poco a poco.',
      },
      CAMPANA_OBOLO: {
        nombre: 'Campaña mundial del Óbolo',
        nota: 'Una colecta extraordinaria en todas las diócesis. Entra dinero, pero las Iglesias pobres sienten que Roma pide más de lo que da: la comunión y el Sur global se resienten.',
      },
    },
    credito: {
      titulo: 'Línea de crédito',
      nota: 'Tramos de {tramo}, hasta {maximo}. Dinero hoy a cambio de intereses cada periodo; pedirlo cuesta credibilidad y saldarlo entero la devuelve. Una operación por periodo.',
      interes: 'Intereses: {importe} {periodo}',
      pedir: 'Pedir {tramo}',
      devolver: 'Devolver {tramo}',
      bloqueos: {
        YA_FINANCIADO: 'Ya has movido el crédito en este periodo.',
        TOPE: 'Has agotado la línea de crédito.',
        SIN_DEUDA: 'No hay nada que devolver.',
        SIN_FONDOS: 'Las reservas no dan para devolver un tramo.',
      },
    },
    pensiones: {
      titulo: 'Recapitalizar el fondo de pensiones',
      nota: 'Un pago único de {coste} que tapa el agujero del fondo. Ahorra {ahorro} {periodo} para siempre y la Curia respira: sus pensiones ya no dependen de cada presupuesto. Cuesta un bloque de tiempo.',
      hacer: 'Pagar {coste}',
      bloqueos: { HECHO: 'El fondo ya está saneado.', SIN_TIEMPO: 'No te queda tiempo para tramitarlo.', SIN_FONDOS: 'Las reservas no dan para este pago.' },
    },
  },
} as const;

export const phoneTexts = {
  intro: 'La línea directa con los jefes de Estado. Aquí no se informa ni se predica: se negocia con quien manda.',
  nota: 'Puedes hacer una llamada por periodo y te cuesta un bloque de tiempo. Si llaman ellos, descolgar no te cuesta nada; no descolgar, sí.',
  sonido: { activar: 'Activar el timbre', silenciar: 'Silenciar el timbre' },
  entrante: 'Llamada entrante',
  entranteAviso: 'Si cierras el periodo sin descolgar, se tomará como un desaire.',
  agenda: 'Frentes abiertos',
  sinFrentes: 'Ningún gobierno le da hoy un problema grave a la Iglesia. El teléfono descansa.',
  llamar: 'Llamar',
  colgar: 'Colgar sin llamar',
  decir: 'Decir esto',
  trato: 'Trato',
  tratos: { hostil: 'hostil', frio: 'frío', correcto: 'correcto', cordial: 'cordial' },
  libertad: 'Libertad religiosa en la región',
  informado: 'Has leído el despacho del nuncio: negocias sabiendo más.',
  bloqueos: { YA_LLAMASTE: 'Ya has hecho tu llamada de este periodo.', SIN_TIEMPO: 'No te queda tiempo para una llamada.' },
  posturas: {
    FIRMEZA: { titulo: 'Firmeza', nota: 'Dices lo que la Iglesia piensa, sin adornos. Ganas credibilidad y claridad; el trato se enfría y un gobierno hostil puede cobrárselo a los fieles.' },
    NEGOCIAR: { titulo: 'Negociar', nota: 'Pides algo concreto a cambio de discreción. Si sale, mejora la libertad religiosa y queda un compromiso por cumplir; tu credibilidad paga el silencio.' },
    GESTO: { titulo: 'Un gesto', nota: 'Ni cedes ni chocas: ofreces mediación o ayuda. Poco efecto hoy, mejor trato para la próxima llamada.' },
  },
  probabilidad: { alta: 'Probabilidad de acuerdo: alta', media: 'Probabilidad de acuerdo: media', baja: 'Probabilidad de acuerdo: baja' },
  compromisos: 'Compromisos pendientes',
  compromiso: { semana: '{pais}: debe cumplir antes de la semana {n}.', trimestre: '{pais}: debe cumplir antes del trimestre {n}.' },
  registro: 'Últimas llamadas',
  resultados: {
    FIRME: '{nombre} encaja el reproche. El trato se enfría, pero te respeta.',
    FIRME_REPRESALIA: '{nombre} cuelga molesto. Los fieles de allí lo notarán.',
    ACUERDO: 'Acuerdo con {nombre}: cede en lo que pedías y tú guardas silencio. Falta ver si cumple.',
    SIN_ACUERDO: '{nombre} no cede, y alguien ha contado que lo intentaste.',
    GESTO: '{nombre} agradece el gesto. No cambia casi nada hoy, pero volverá a coger el teléfono.',
    IGNORADA: 'No descolgaste a {nombre}. Lo ha tomado como un desaire.',
    CUMPLE: '{nombre} ha cumplido lo pactado.',
    INCUMPLE: '{nombre} ha incumplido lo pactado.',
  },
} as const;

export const lawTexts = {
  titulo: 'Constituciones apostólicas',
  intro: 'Una encíclica enseña; una constitución legisla. Lo que promulgues aquí cambia las reglas hasta el final de tu pontificado.',
  limite: 'Caben dos en un pontificado, con al menos dos años entre una y otra.',
  materias: {
    CURIA: {
      nombre: 'In Servitium Petri',
      asunto: 'Reforma de la Curia romana',
      cambia: 'Los dicasterios se profesionalizan: los encargos salen bien más a menudo y se malogran menos, y la lealtad dudosa de un prefecto pesa menos.',
      cuesta: 'Al promulgarla: cae la cohesión curial, la vieja guardia se revuelve y los prefectos pierden lealtad. Ganan la comunión y la credibilidad.',
    },
    HACIENDA: {
      nombre: 'Rationem Reddere',
      asunto: 'Una sola autoridad económica sobre toda la Santa Sede y el IOR',
      cambia: 'Baja para siempre el gasto de estructura y el riesgo de escándalo en las inversiones casi desaparece; a cambio, la cartera rinde algo menos.',
      cuesta: 'Al promulgarla: sube la credibilidad y bajan las filtraciones; la Curia pierde cohesión y el bloque curial te lo apunta.',
    },
  },
  alcances: {
    PRUDENTE: { titulo: 'Reforma prudente', nota: 'Se redacta en un trimestre. Cambia poco más de la mitad y encuentra un trimestre de resistencia.' },
    FONDO: { titulo: 'Reforma de fondo', nota: 'Se redacta en dos trimestres. Lo cambia todo y encuentra tres trimestres de resistencia.' },
  },
  materia: 'Sobre qué legislas',
  alcance: 'Con qué alcance',
  redactor: 'Quién la redacta',
  redactorNota: 'Un redactor capaz y leal entrega un texto sólido. Uno mediocre lo entrega aguado; uno desleal, filtrado.',
  pronostico: { alto: 'texto sólido casi seguro', medio: 'puede llegar aguado', bajo: 'riesgo serio de filtración' },
  iniciar: 'Encargar la redacción',
  bloqueos: {
    FUERA_DE_TIEMPO: 'Las constituciones se preparan durante el pontificado.',
    EN_CURSO: 'Ya hay una constitución en preparación.',
    LIMITE: 'Has promulgado las dos constituciones que caben en un pontificado.',
    ESPACIADO: 'La Iglesia aún digiere la anterior: podrás legislar de nuevo dentro de {n} {trimestres}.',
    SIN_TIEMPO: 'No te queda tiempo este trimestre.',
  },
  enRedaccion: '{redactor} está redactando «{titulo}». Entregará el texto el trimestre {n}.',
  enConsulta: 'Los cardenales estudian «{titulo}». Sus pareceres llegarán el trimestre {n}.',
  texto: 'El texto está sobre tu mesa',
  calidades: {
    SOLIDO: 'El texto es sólido: dice lo que querías y no deja resquicios.',
    AGUADO: 'El texto llega aguado: cada dicasterio ha limado lo que le afectaba.',
    FILTRADO: 'El texto se ha filtrado antes de llegar a tu mesa. La prensa lo ha publicado y la Curia ya está en pie de guerra.',
  },
  consultada: 'Los cardenales la han estudiado: sale más suave, y con menos enemigos.',
  prevision: 'Si la promulgas hoy entrará en vigor {fuerza} y encontrará {n} {trimestres} de resistencia.',
  previsionSinResistencia: 'Si la promulgas hoy entrará en vigor {fuerza}, sin resistencia apreciable.',
  fuerzas: { plena: 'con plena fuerza', notable: 'con fuerza notable', rebajada: 'rebajada', minima: 'casi como papel mojado' },
  consultar: 'Someterla a consulta de los cardenales',
  consultarNota: 'Tarda un trimestre más. Sale algo más suave, mejora la comunión y quita un trimestre de resistencia.',
  promulgar: 'Promulgarla',
  archivar: 'Archivar el proyecto',
  archivarNota: 'Renuncias a esta constitución. Se sabrá que no te atreviste.',
  promulgadas: 'Constituciones promulgadas',
  estado: {
    resistencia: 'Rige {fuerza}. Le quedan {n} {trimestres} de resistencia.',
    vigor: 'Aplicada. Rige {fuerza}.',
  },
  trimestre: { uno: 'trimestre', varios: 'trimestres' },
  autoridad: 'Con tu autoridad tan baja, cada trimestre de resistencia le resta fuerza.',
} as const;

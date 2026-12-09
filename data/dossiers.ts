import type { DossierDef } from '@engine/types';

/**
 * Dosieres lacrados del Acto II. Cada uno pide una firma y ninguna opción
 * sale gratis: lo que se gana en un frente se paga en otro.
 */
export const dossiers: DossierDef[] = [
  {
    id: 'homilia-inicio',
    titulo: 'La homilía de inicio de pontificado',
    remitente: 'Oficina de las Celebraciones Litúrgicas',
    texto:
      'El domingo celebras en la plaza la misa de inicio del ministerio petrino. Medio mundo la verá. La homilía fijará la primera imagen de tu pontificado.',
    desde: 1,
    hasta: 1,
    plazo: 1,
    fijo: true,
    opciones: [
      {
        id: 'misericordia',
        titulo: 'Centrarla en la misericordia',
        texto: 'Una Iglesia que sale al encuentro antes de preguntar. Emociona a muchos; otros esperaban oír más doctrina.',
        efecto: { metrics: { credibilidadMoral: 3 }, bloques: { SINODAL: 4, SUR_GLOBAL: 2, CONTEMPLATIVO: -3 } },
      },
      {
        id: 'verdad',
        titulo: 'Centrarla en la verdad de la fe',
        texto: 'Pedro confirma a sus hermanos. Clara, exigente, y para algunos, fría.',
        efecto: { metrics: { comunionEclesial: -1 }, bloques: { CONTEMPLATIVO: 5, CURIAL: 2, SINODAL: -4 } },
      },
      {
        id: 'unidad',
        titulo: 'Centrarla en la unidad',
        texto: 'Nadie sobra. No entusiasma a ningún bando, que es justo lo que pretende.',
        efecto: { metrics: { comunionEclesial: 4 }, bloques: { CONTINUISTA_LEONINO: 3 } },
      },
    ],
    siSeIgnora: { metrics: { credibilidadMoral: -3, comunionEclesial: -2 } },
  },
  {
    id: 'libros-apsa',
    titulo: 'Los libros que no cuadran',
    remitente: 'Secretaría para la Economía',
    texto:
      'La revisión de las cuentas del patrimonio de la Sede descubre inversiones que nadie autorizó y un agujero que alguien lleva años tapando.',
    desde: 1,
    hasta: 5,
    plazo: 2,
    opciones: [
      {
        id: 'auditoria-externa',
        titulo: 'Auditoría externa y pública',
        texto: 'Una firma independiente, con resultados publicados. La Curia lo vive como una desconfianza.',
        efecto: {
          metrics: { credibilidadMoral: 5, cohesionCurial: -5, finanzasObolo: -2, riesgoFiltracionVatileaks: -3 },
        },
      },
      {
        id: 'revision-interna',
        titulo: 'Revisión interna y reservada',
        texto: 'Se corrige sin ruido. Si algún día sale a la luz, saldrá también que lo sabías.',
        efecto: { metrics: { cohesionCurial: 2, finanzasObolo: 2, riesgoFiltracionVatileaks: 5 } },
      },
      {
        id: 'cesar-responsables',
        titulo: 'Cesar a los responsables',
        texto: 'Tres monseñores fuera en una mañana. Ejemplar y rápido; quedan sin aclarar las cuentas.',
        efecto: { metrics: { credibilidadMoral: 2, cohesionCurial: -3 }, curiaLealtad: -4 },
      },
    ],
    siSeIgnora: { metrics: { finanzasObolo: -5, riesgoFiltracionVatileaks: 5 } },
  },
  {
    id: 'obispo-encubridor',
    titulo: 'Un obispo señalado',
    remitente: 'Dicasterio para los Obispos',
    texto:
      'Una investigación periodística acusa a un obispo diocesano de haber trasladado durante años a sacerdotes denunciados. Las víctimas piden una palabra tuya.',
    desde: 2,
    hasta: 8,
    plazo: 2,
    opciones: [
      {
        id: 'renuncia',
        titulo: 'Aceptar su renuncia y abrir proceso',
        texto: 'Inmediato y público. Algunos obispos se preguntan quién será el siguiente.',
        efecto: { metrics: { credibilidadMoral: 6, comunionEclesial: -2 }, bloques: { CURIAL: -3, SINODAL: 3 } },
      },
      {
        id: 'visita',
        titulo: 'Enviar una visita apostólica',
        texto: 'Meses de investigación discreta antes de decidir. Justo con el acusado, lento para las víctimas.',
        efecto: { metrics: { credibilidadMoral: -2, cohesionCurial: 2 } },
      },
      {
        id: 'defender',
        titulo: 'Sostenerle hasta que haya sentencia',
        texto: 'Nadie es culpable por un titular de prensa. La prensa no lo verá así.',
        efecto: { metrics: { credibilidadMoral: -7, cohesionCurial: 3 }, bloques: { SINODAL: -4 } },
      },
    ],
    siSeIgnora: { metrics: { credibilidadMoral: -8 } },
  },
  {
    id: 'liturgia-antigua',
    titulo: 'El misal antiguo',
    remitente: 'Dicasterio para el Culto Divino',
    texto:
      'Comunidades de varios países piden que levantes las restricciones a la liturgia anterior al Concilio. Otros obispos advierten de que se ha convertido en bandera de una Iglesia paralela.',
    desde: 2,
    hasta: 10,
    plazo: 3,
    opciones: [
      {
        id: 'liberalizar',
        titulo: 'Levantar las restricciones',
        texto: 'Cada sacerdote podrá celebrarla. Paz para unos, alarma para otros.',
        efecto: {
          bloques: { CONTEMPLATIVO: 8, SINODAL: -6 },
          regiones: { CCEE_EUROPA: { tensionDoctrinal: 4 }, USCCB_NORTEAMERICA: { tensionDoctrinal: 3 } },
        },
      },
      {
        id: 'mantener',
        titulo: 'Mantenerlas',
        texto: 'Una sola forma de rezar para una sola Iglesia. Quienes la aman se sienten expulsados.',
        efecto: { bloques: { SINODAL: 4, CONTEMPLATIVO: -7 } },
      },
      {
        id: 'obispos',
        titulo: 'Dejarlo en manos de cada obispo',
        texto: 'Roma no decide. Habrá diócesis generosas y diócesis cerradas, y agravios en ambas.',
        efecto: { metrics: { comunionEclesial: 2 }, bloques: { CONTEMPLATIVO: -2, SINODAL: -2 } },
      },
    ],
    siSeIgnora: { metrics: { comunionEclesial: -3 } },
  },
  {
    id: 'invitacion-regimen',
    titulo: 'Una invitación con condiciones',
    remitente: 'Secretaría de Estado',
    texto:
      'Un gobierno que mantiene detenidos a varios sacerdotes ofrece recibir a un enviado tuyo y reabrir seminarios. A cambio pide que la Santa Sede deje de mencionar a los presos.',
    desde: 3,
    hasta: 9,
    plazo: 2,
    opciones: [
      {
        id: 'callar',
        titulo: 'Enviar al nuncio y guardar silencio',
        texto: 'La vida sacramental de millones vale un silencio. Los presos seguirán presos, y lo sabrás.',
        efecto: {
          metrics: { credibilidadMoral: -5 },
          regiones: { FABC_ASIA: { libertadReligiosa: 5, vitalidadVocacional: 2 } },
          pazInterior: -3,
        },
      },
      {
        id: 'denunciar',
        titulo: 'Nombrar a los presos en el Ángelus',
        texto: 'Uno a uno, desde la ventana. El gobierno cancela la invitación esa misma tarde.',
        efecto: {
          metrics: { credibilidadMoral: 5 },
          bloques: { SUR_GLOBAL: 3 },
          regiones: { FABC_ASIA: { libertadReligiosa: -6 } },
        },
      },
      {
        id: 'canal-reservado',
        titulo: 'Abrir un canal reservado',
        texto: 'Ni silencio ni denuncia: una negociación larga, sin fotos y sin garantías.',
        efecto: { metrics: { cohesionCurial: 1 }, regiones: { FABC_ASIA: { libertadReligiosa: 1 } } },
      },
    ],
    siSeIgnora: { regiones: { FABC_ASIA: { libertadReligiosa: -3 } }, metrics: { cohesionCurial: -2 } },
  },
  {
    id: 'obolo-cae',
    titulo: 'El Óbolo se desploma',
    remitente: 'Secretaría para la Economía',
    texto:
      'La colecta mundial ha caído por cuarto año. Con los ingresos actuales, la Sede no cubre sus nóminas más allá del próximo ejercicio.',
    desde: 3,
    hasta: 10,
    plazo: 2,
    opciones: [
      {
        id: 'vender',
        titulo: 'Vender patrimonio inmobiliario',
        texto: 'Palacios en Roma y Londres al mejor postor. Dinero rápido, y adiós a rentas que sostenían obras.',
        efecto: { metrics: { finanzasObolo: 8, credibilidadMoral: 1 }, bloques: { CURIAL: -5 } },
      },
      {
        id: 'recortar',
        titulo: 'Recortar la plantilla de la Curia',
        texto: 'Despidos y dicasterios fusionados. Los que se quedan trabajan con el currículum actualizado.',
        efecto: { metrics: { finanzasObolo: 5, cohesionCurial: -8 }, curiaLealtad: -8 },
      },
      {
        id: 'transparencia',
        titulo: 'Campaña de transparencia',
        texto: 'Publicar en qué se gasta cada euro y pedir con humildad. Tardará años en notarse, si se nota.',
        efecto: { metrics: { finanzasObolo: 2, credibilidadMoral: 3, cohesionCurial: -2 } },
      },
    ],
    siSeIgnora: { metrics: { finanzasObolo: -6 } },
  },
  {
    id: 'asamblea-alemana',
    titulo: 'La asamblea que no espera',
    remitente: 'Dicasterio para la Doctrina de la Fe',
    texto:
      'Una asamblea eclesial nacional ha aprobado cambios en disciplina y gobierno sin esperar a Roma. Sus obispos piden que los ratifiques; otros episcopados, que los frenes.',
    desde: 4,
    hasta: 11,
    plazo: 2,
    opciones: [
      {
        id: 'convocar',
        titulo: 'Convocar a sus obispos a Roma',
        texto: 'Una semana de conversaciones a puerta cerrada. Nadie gana, nadie rompe.',
        efecto: { metrics: { comunionEclesial: 2 }, bloques: { SINODAL: -5, CONTEMPLATIVO: 3 } },
      },
      {
        id: 'advertencia',
        titulo: 'Carta de advertencia',
        texto: 'Lo aprobado es nulo. Clara y pública. Se habla abiertamente de cisma.',
        efecto: {
          bloques: { CONTEMPLATIVO: 6, CURIAL: 2, SINODAL: -9 },
          regiones: { CCEE_EUROPA: { tensionDoctrinal: 6 } },
        },
      },
      {
        id: 'dejar-hacer',
        titulo: 'Dejar hacer',
        texto: 'Un experimento local, a ver qué enseña. Otros países toman nota y preparan el suyo.',
        efecto: {
          metrics: { comunionEclesial: -4 },
          bloques: { SINODAL: 6, CONTEMPLATIVO: -6 },
          regiones: { CCEE_EUROPA: { tensionDoctrinal: 3 } },
        },
      },
    ],
    siSeIgnora: { metrics: { comunionEclesial: -4 }, regiones: { CCEE_EUROPA: { tensionDoctrinal: 4 } } },
  },
  {
    id: 'seminarios-africa',
    titulo: 'Seminarios sin camas',
    remitente: 'Dicasterio para la Evangelización',
    texto:
      'Los seminarios de África occidental rechazan candidatos por falta de sitio y de formadores. Sus obispos piden ayuda a Roma.',
    desde: 3,
    hasta: 12,
    plazo: 3,
    opciones: [
      {
        id: 'financiar',
        titulo: 'Financiar nuevos seminarios',
        texto: 'Dinero de una Sede que no lo tiene. Es la inversión que más fruto promete.',
        efecto: {
          metrics: { finanzasObolo: -5 },
          bloques: { SUR_GLOBAL: 5 },
          regiones: { SECAM_AFRICA: { vitalidadVocacional: 5 } },
        },
      },
      {
        id: 'formadores',
        titulo: 'Enviar formadores europeos',
        texto: 'Sacerdotes de diócesis que se vacían, a enseñar donde se llenan. No todos lo reciben bien.',
        efecto: {
          bloques: { SUR_GLOBAL: -3 },
          regiones: { SECAM_AFRICA: { vitalidadVocacional: 2 }, CCEE_EUROPA: { vitalidadVocacional: -1 } },
        },
      },
      {
        id: 'hermanamiento',
        titulo: 'Hermanar diócesis ricas y pobres',
        texto: 'Que paguen las Iglesias que pueden. Los donantes querrán opinar sobre lo que pagan.',
        efecto: {
          metrics: { comunionEclesial: 3 },
          regiones: { SECAM_AFRICA: { vitalidadVocacional: 3 }, USCCB_NORTEAMERICA: { tensionDoctrinal: 2 } },
        },
      },
    ],
    siSeIgnora: { bloques: { SUR_GLOBAL: -4 }, regiones: { SECAM_AFRICA: { vitalidadVocacional: -3 } } },
  },
  {
    id: 'primera-entrevista',
    titulo: 'La prensa quiere una entrevista',
    remitente: 'Sala de Prensa de la Santa Sede',
    texto:
      'Cuarenta medios han pedido la primera entrevista. El portavoz necesita saber si el Papa habla, con quién y cómo.',
    desde: 2,
    hasta: 7,
    plazo: 2,
    opciones: [
      {
        id: 'larga',
        titulo: 'Entrevista larga a un diario laico',
        texto: 'Sin preguntas pactadas. Humana y cercana; alguna frase suelta dará la vuelta al mundo.',
        efecto: { metrics: { credibilidadMoral: 4, riesgoFiltracionVatileaks: 2 }, bloques: { CURIAL: -4 } },
      },
      {
        id: 'rueda',
        titulo: 'Rueda de prensa con texto preparado',
        texto: 'Correcta, medida, olvidable.',
        efecto: { metrics: { credibilidadMoral: 1 } },
      },
      {
        id: 'silencio',
        titulo: 'El Papa habla desde el altar',
        texto: 'Ni entrevistas ni ruedas de prensa. Los periodistas escribirán igualmente, con otras fuentes.',
        efecto: { metrics: { credibilidadMoral: -2, riesgoFiltracionVatileaks: 2 }, bloques: { CONTEMPLATIVO: 3 } },
      },
    ],
    siSeIgnora: { metrics: { credibilidadMoral: -2 } },
  },
  {
    id: 'cristianos-oriente',
    titulo: 'Los que se quedan',
    remitente: 'Dicasterio para las Iglesias Orientales',
    texto:
      'Las comunidades cristianas de Oriente Medio pierden familias cada mes. Sus patriarcas temen ser la última generación y piden un gesto.',
    desde: 4,
    hasta: 12,
    plazo: 3,
    opciones: [
      {
        id: 'colecta',
        titulo: 'Llamamiento y colecta mundial',
        texto: 'Una jornada de oración y una colecta extraordinaria en todas las diócesis.',
        efecto: {
          metrics: { credibilidadMoral: 3, finanzasObolo: -3 },
          regiones: { MENA_ORIENTE_MEDIO: { vitalidadVocacional: 4 } },
        },
      },
      {
        id: 'mediacion',
        titulo: 'Mediación reservada con los gobiernos',
        texto: 'Garantías para las minorías a cambio de trato con quienes las oprimen.',
        efecto: { regiones: { MENA_ORIENTE_MEDIO: { libertadReligiosa: 5 } }, pazInterior: -2 },
      },
      {
        id: 'acoger',
        titulo: 'Acoger refugiados en casas de la Sede',
        texto: 'Conventos y residencias vaticanas abiertos a familias. Salva vidas y acelera el éxodo.',
        efecto: {
          metrics: { credibilidadMoral: 5, finanzasObolo: -4, cohesionCurial: -2 },
          regiones: { MENA_ORIENTE_MEDIO: { vitalidadVocacional: -2 } },
        },
      },
    ],
    siSeIgnora: { regiones: { MENA_ORIENTE_MEDIO: { vitalidadVocacional: -4 } } },
  },
  {
    id: 'cuenta-incomoda',
    titulo: 'Una cuenta incómoda',
    remitente: 'Instituto para las Obras de Religión',
    texto:
      'Una fiscalía europea pide información sobre cuentas del banco vaticano vinculadas a un intermediario detenido. Entre los titulares hay una fundación piadosa con padrinos poderosos.',
    desde: 5,
    hasta: 12,
    plazo: 2,
    opciones: [
      {
        id: 'cooperar',
        titulo: 'Cerrar las cuentas y cooperar',
        texto: 'Toda la documentación a la fiscalía. Más de un monseñor pierde el sueño.',
        efecto: {
          metrics: { credibilidadMoral: 6, finanzasObolo: -4, riesgoFiltracionVatileaks: -4 },
          bloques: { CURIAL: -6 },
        },
      },
      {
        id: 'regularizar',
        titulo: 'Regularizar con discreción',
        texto: 'Se invita a la fundación a llevarse su dinero. Ningún papel sale del Vaticano.',
        efecto: { metrics: { finanzasObolo: 2, riesgoFiltracionVatileaks: 7 }, pazInterior: -3 },
      },
      {
        id: 'informe',
        titulo: 'Pedir un informe antes de decidir',
        texto: 'Prudente. La fiscalía interpreta el retraso a su manera.',
        efecto: { metrics: { credibilidadMoral: -2, riesgoFiltracionVatileaks: 2 } },
      },
    ],
    siSeIgnora: { metrics: { credibilidadMoral: -5, riesgoFiltracionVatileaks: 6 } },
  },
  {
    id: 'mujeres-gobierno',
    titulo: 'Quién puede gobernar',
    remitente: 'Consejo de Cardenales',
    texto:
      'Varias conferencias episcopales piden que mujeres laicas y religiosas dirijan dicasterios. La norma lo permite; la costumbre, no.',
    desde: 5,
    hasta: 13,
    plazo: 3,
    opciones: [
      {
        id: 'nombrar',
        titulo: 'Nombrar mujeres en puestos de gobierno',
        texto: 'Tres nombramientos en un mismo día. Histórico para unos, provocación para otros.',
        efecto: {
          metrics: { credibilidadMoral: 3 },
          bloques: { SINODAL: 7, CONTEMPLATIVO: -5, CURIAL: -4 },
        },
      },
      {
        id: 'comision',
        titulo: 'Crear una comisión de estudio',
        texto: 'La cuarta sobre el asunto. Nadie espera ya sus conclusiones.',
        efecto: { metrics: { comunionEclesial: 1 }, bloques: { SINODAL: -3 } },
      },
      {
        id: 'praxis',
        titulo: 'Mantener la praxis',
        texto: 'El gobierno va unido al orden sagrado. Coherente, y cada vez más difícil de explicar.',
        efecto: { metrics: { credibilidadMoral: -2 }, bloques: { CONTEMPLATIVO: 3, CURIAL: 2, SINODAL: -6 } },
      },
    ],
    siSeIgnora: { bloques: { SINODAL: -3 } },
  },
  {
    id: 'filtracion-prensa',
    titulo: 'Documentos en un semanario',
    remitente: 'Cuerpo de Gendarmería',
    texto:
      'Un semanario italiano publica borradores sacados de tu propia mesa. Solo una docena de personas tuvo acceso a ellos.',
    desde: 3,
    hasta: 14,
    plazo: 2,
    condicion: { filtracionMinima: 36 },
    opciones: [
      {
        id: 'investigar',
        titulo: 'Investigación de la Gendarmería',
        texto: 'Interrogatorios, registros de despachos, correos revisados. Encontrarán a alguien.',
        efecto: { metrics: { riesgoFiltracionVatileaks: -10, cohesionCurial: -5 }, curiaLealtad: -4 },
      },
      {
        id: 'discurso',
        titulo: 'Hablar a la Curia en conciencia',
        texto: 'Los reúnes y les hablas de la murmuración como pecado. Algunos se sonrojan.',
        efecto: { metrics: { riesgoFiltracionVatileaks: -3, cohesionCurial: 2 } },
      },
      {
        id: 'ignorar',
        titulo: 'No darle importancia',
        texto: 'Los papeles decían lo que piensas. Quien filtra aprende que no pasa nada.',
        efecto: { metrics: { riesgoFiltracionVatileaks: 5 }, pazInterior: 2 },
      },
    ],
    siSeIgnora: { metrics: { riesgoFiltracionVatileaks: 6 } },
  },
  {
    id: 'ternas-atrasadas',
    titulo: 'Cuarenta diócesis sin obispo',
    remitente: 'Dicasterio para los Obispos',
    texto:
      'Las ternas se acumulan desde la enfermedad de León XIV. El prefecto trae su lista de candidatos, ordenada y lista para firmar.',
    desde: 2,
    hasta: 9,
    plazo: 2,
    opciones: [
      {
        id: 'firmar',
        titulo: 'Firmar las ternas tal como vienen',
        texto: 'Cuarenta sedes cubiertas en un mes, con los hombres que eligió el dicasterio.',
        efecto: { metrics: { comunionEclesial: 2, cohesionCurial: 3 }, bloques: { SINODAL: -2, SUR_GLOBAL: -2 } },
      },
      {
        id: 'devolver',
        titulo: 'Devolverlas: pastores, no gestores',
        texto: 'Pides nombres nuevos, con olor a parroquia. El dicasterio lo toma como una enmienda a la totalidad.',
        efecto: { metrics: { cohesionCurial: -3 }, bloques: { SUR_GLOBAL: 4, SINODAL: 4, CURIAL: -5 } },
      },
      {
        id: 'consultar',
        titulo: 'Consultar antes a cada diócesis',
        texto: 'Sacerdotes y laicos opinan sobre su futuro obispo. Más legítimo, mucho más lento.',
        efecto: { metrics: { comunionEclesial: -1, credibilidadMoral: 2 }, bloques: { SINODAL: 6, CURIAL: -6 } },
      },
    ],
    siSeIgnora: { metrics: { comunionEclesial: -4 } },
  },
  {
    id: 'medico-pontificio',
    titulo: 'El parte del arquiatra',
    remitente: 'Dirección de Sanidad e Higiene',
    texto:
      'Tu médico ha visto los análisis y la agenda, y no le gusta ninguna de las dos cosas. Recomienda dos semanas de actividad reducida.',
    desde: 6,
    hasta: 13,
    plazo: 2,
    opciones: [
      {
        id: 'reposo',
        titulo: 'Obedecer al médico',
        texto: 'Audiencias canceladas y despacho a media jornada. La Curia decide sola unos días, y le coge el gusto.',
        efecto: { saludFisica: 9, metrics: { cohesionCurial: -2 } },
      },
      {
        id: 'tratamiento',
        titulo: 'Tratamiento sin parar',
        texto: 'Pastillas y la agenda intacta. El médico firma su desacuerdo por escrito.',
        efecto: { saludFisica: 3, pazInterior: -2 },
      },
    ],
    siSeIgnora: { saludFisica: -5 },
  },
  {
    id: 'exodo-latinoamerica',
    titulo: 'Bancos vacíos en el continente católico',
    remitente: 'Consejo Episcopal Latinoamericano',
    texto:
      'En una generación, varios países de América Latina dejarán de ser de mayoría católica. Los obispos piden una respuesta a la altura.',
    desde: 5,
    hasta: 13,
    plazo: 3,
    opciones: [
      {
        id: 'mision',
        titulo: 'Convocar una misión continental',
        texto: 'Parroquia a parroquia, casa a casa, durante tres años. Cara y agotadora.',
        efecto: {
          metrics: { finanzasObolo: -3 },
          bloques: { SUR_GLOBAL: 3 },
          regiones: { CELAM_LATAM: { vitalidadVocacional: 5 } },
        },
      },
      {
        id: 'sinodo-regional',
        titulo: 'Un sínodo para la región',
        texto: 'Escuchar antes de actuar. Aflorarán propuestas que Roma no podrá aceptar.',
        efecto: {
          bloques: { SINODAL: 5, CONTEMPLATIVO: -2 },
          regiones: { CELAM_LATAM: { vitalidadVocacional: 2, tensionDoctrinal: 3 } },
        },
      },
      {
        id: 'carta',
        titulo: 'Una carta pastoral',
        texto: 'Palabras de aliento firmadas por ti. Se leerá en las misas del domingo.',
        efecto: { regiones: { CELAM_LATAM: { vitalidadVocacional: 1 } } },
      },
    ],
    siSeIgnora: { regiones: { CELAM_LATAM: { vitalidadVocacional: -4 } } },
  },
  {
    id: 'donantes-americanos',
    titulo: 'Los que pagan piden cuentas',
    remitente: 'Nunciatura Apostólica en Washington',
    texto:
      'Grandes donantes norteamericanos condicionan sus aportaciones a que aclares tu línea doctrinal. Los obispos del país, divididos, miran a ver qué haces.',
    desde: 6,
    hasta: 14,
    plazo: 2,
    opciones: [
      {
        id: 'recibir',
        titulo: 'Recibir a los donantes',
        texto: 'Una audiencia privada y cordial. Sale en la prensa quién entró y cuánto da.',
        efecto: {
          metrics: { finanzasObolo: 6, credibilidadMoral: -4 },
          regiones: { USCCB_NORTEAMERICA: { tensionDoctrinal: -2 } },
        },
      },
      {
        id: 'unidad',
        titulo: 'Carta a los obispos del país',
        texto: 'Les pides que resuelvan en casa lo que airean en televisión. Los donantes esperan.',
        efecto: {
          metrics: { comunionEclesial: 2 },
          regiones: { USCCB_NORTEAMERICA: { tensionDoctrinal: -4 } },
        },
      },
      {
        id: 'rechazar',
        titulo: 'Rechazar la presión en público',
        texto: 'La doctrina no se compra. Aplausos en medio mundo, y un agujero en el presupuesto.',
        efecto: {
          metrics: { credibilidadMoral: 4, finanzasObolo: -5 },
          regiones: { USCCB_NORTEAMERICA: { tensionDoctrinal: 4 } },
        },
      },
    ],
    siSeIgnora: { metrics: { finanzasObolo: -3 }, regiones: { USCCB_NORTEAMERICA: { tensionDoctrinal: 3 } } },
  },
  {
    id: 'islas-oceania',
    titulo: 'Diócesis bajo el agua',
    remitente: 'Federación de Conferencias Episcopales de Oceanía',
    texto:
      'Parroquias enteras del Pacífico se trasladan tierra adentro por la subida del mar. Sus obispos piden que el Papa hable antes de la próxima cumbre internacional.',
    desde: 7,
    hasta: 14,
    plazo: 2,
    opciones: [
      {
        id: 'mensaje',
        titulo: 'Un mensaje duro a los gobiernos',
        texto: 'Con nombres de países y cifras. Quienes creen que la Iglesia no debe opinar de esto lo dirán.',
        efecto: {
          metrics: { credibilidadMoral: 4 },
          bloques: { CONTEMPLATIVO: -3, SUR_GLOBAL: 2 },
          regiones: { OCEANIA: { vitalidadVocacional: 4 }, USCCB_NORTEAMERICA: { tensionDoctrinal: 3 } },
        },
      },
      {
        id: 'ayuda',
        titulo: 'Ayuda material a las diócesis',
        texto: 'Dinero para reconstruir iglesias y escuelas en tierra firme.',
        efecto: { metrics: { finanzasObolo: -3 }, regiones: { OCEANIA: { vitalidadVocacional: 3 } } },
      },
      {
        id: 'nota',
        titulo: 'Una nota diplomática',
        texto: 'La Santa Sede «sigue con preocupación». Nadie se ofende; nadie lo lee.',
        efecto: { regiones: { OCEANIA: { vitalidadVocacional: -1 } } },
      },
    ],
    siSeIgnora: { regiones: { OCEANIA: { vitalidadVocacional: -4 } } },
  },
  {
    id: 'visita-acreedor',
    titulo: 'Una visita fuera de agenda',
    remitente: 'Prefectura de la Casa Pontificia',
    texto:
      'Un cardenal pide verte a solas, sin secretarios. No dice para qué. Tú lo sabes: en Santa Marta le prometiste algo.',
    desde: 2,
    hasta: 12,
    plazo: 2,
    condicion: { deudas: true },
    opciones: [
      {
        id: 'recibir',
        titulo: 'Recibirle y ganar tiempo',
        texto: 'Buenas palabras y ninguna fecha. Sale sonriendo, y cuenta los días.',
        efecto: { pazInterior: -3, metrics: { riesgoFiltracionVatileaks: 2 } },
      },
      {
        id: 'negar',
        titulo: 'No recibirle',
        texto: 'El Papa no tiene deudas. Esa noche cena con periodistas.',
        efecto: { metrics: { riesgoFiltracionVatileaks: 6, cohesionCurial: -3 }, pazInterior: 2 },
      },
    ],
    siSeIgnora: { metrics: { riesgoFiltracionVatileaks: 4 } },
  },
  {
    id: 'causa-martir',
    titulo: 'Un mártir reciente',
    remitente: 'Dicasterio de las Causas de los Santos',
    texto:
      'Un catequista asesinado hace tres años por negarse a abandonar su aldea ya es venerado como santo por su pueblo. Piden que dispenses los plazos de la causa.',
    desde: 4,
    hasta: 14,
    plazo: 3,
    opciones: [
      {
        id: 'acelerar',
        titulo: 'Dispensar los plazos',
        texto: 'La Iglesia reconoce pronto lo que el pueblo ya sabe. El gobierno del país lo toma como una acusación.',
        efecto: {
          metrics: { credibilidadMoral: 2 },
          bloques: { SUR_GLOBAL: 5 },
          regiones: { FABC_ASIA: { libertadReligiosa: -3, vitalidadVocacional: 3 } },
        },
      },
      {
        id: 'ordinario',
        titulo: 'Seguir el proceso ordinario',
        texto: 'Cinco años de espera, como manda la norma. Los santos no tienen prisa.',
        efecto: { bloques: { CONTEMPLATIVO: 2, CURIAL: 2, SUR_GLOBAL: -2 } },
      },
    ],
    siSeIgnora: { bloques: { SUR_GLOBAL: -3 } },
  },
];

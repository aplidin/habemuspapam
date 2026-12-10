import type { GovernanceRules } from '@engine/types';

/**
 * Prefectos, cardenales díscolos y la fraternidad rebelde.
 * La fraternidad es de ficción; cualquier parecido con grupos reales es coincidencia.
 */
export const governance: GovernanceRules = {
  reuniones: {
    encargos: {
      plazo: { semana: 2, trimestre: 1 },
      pesoCompetencia: 0.6,
      pesoLealtad: 0.4,
      logrado: { desde: 25, tramo: 70, minimo: 0.08, maximo: 0.85, factor: 1.2 },
      malogrado: { hasta: 55, tramo: 90, minimo: 0.05, maximo: 0.5, factor: 0.7, lealtad: -3 },
      aMedias: 0.6,
      memoria: 4,
      informes: 6,
    },
    correo: {
      descanso: { semana: 2, trimestre: 1 },
      silencio: { semana: 5, trimestre: 2 },
      vocaciones: 30,
      rebeldia: 60,
      deficits: 3,
    },
    lealtad: { ACEPTAR: 4, RAZONAR: -1, DESOIR: -3 },
    cohesionPorDesoir: -2,
    cohesionPorRecibir: 1,
    talentoParaRazonar: 6,
    periodosSinReunion: 2,
    cohesionPorIgnorar: -1,
    lealtadSesgo: 45,
    costeSesgo: { metrics: { riesgoFiltracionVatileaks: 1, cohesionCurial: -1 } },
  },

  prefectos: {
    SECRETARIO_DE_ESTADO: {
      atributo: 'diplomacia',
      diagnostico: {
        bajo: 'Santidad, la Curia trabaja contra sí misma. Cada dicasterio defiende su ventanilla y nadie responde de nada.',
        medio: 'La máquina funciona, Santidad, pero a su ritmo y no al suyo.',
        alto: 'La Curia rema en una dirección. No recuerdo haberlo visto antes.',
      },
      sesgo: 'Todo lo que propone pasa, casualmente, por la Secretaría de Estado.',
      propuestas: [
        {
          id: 'coordinacion',
          titulo: 'Que todo pase por la Secretaría de Estado',
          texto: 'Una reunión semanal de prefectos presidida por él, y ningún documento sale sin su visto bueno.',
          advertencia: 'Los dicasterios lo vivirán como una tutela. Y yo tendré más poder del que quizá le convenga darme.',
          efecto: { metrics: { cohesionCurial: 5, riesgoFiltracionVatileaks: -3, comunionEclesial: -2 }, bloques: { CURIAL: 2, SINODAL: -2 } },
        },
        {
          id: 'concordatos',
          titulo: 'Reabrir las negociaciones con los gobiernos difíciles',
          texto: 'Acuerdos discretos sobre nombramientos de obispos allí donde la Iglesia vive vigilada.',
          advertencia: 'Los fieles que resisten lo llamarán rendición, y no les faltará razón del todo.',
          efecto: {
            regiones: { FABC_ASIA: { libertadReligiosa: 4 }, MENA_ORIENTE_MEDIO: { libertadReligiosa: 3 } },
            metrics: { credibilidadMoral: -3 },
            bloques: { SUR_GLOBAL: -2 },
          },
        },
        {
          id: 'nuncios',
          titulo: 'Renovar a los nuncios más veteranos',
          texto: 'Doce nunciaturas cambian de titular: diplomáticos jóvenes, con idiomas y sin deudas con nadie.',
          advertencia: 'Los que salen conocen a medio mundo, y medio mundo los escuchará quejarse.',
          cuando: ['medio', 'alto'],
          efecto: { metrics: { credibilidadMoral: 3, cohesionCurial: -2, riesgoFiltracionVatileaks: 2 }, bloques: { CURIAL: -2, SUR_GLOBAL: 2 } },
        },
        {
          id: 'pesquisa-filtraciones',
          titulo: 'Una investigación interna sobre las filtraciones',
          texto: 'La Gendarmería revisa accesos, correos y agendas de los despachos de donde salen los documentos.',
          advertencia: 'Si no encontramos a nadie, habremos humillado a todos para nada.',
          cuando: ['bajo', 'medio'],
          efecto: { metrics: { riesgoFiltracionVatileaks: -6, cohesionCurial: -3 }, curiaLealtad: -1 },
        },
        {
          id: 'consejo-cardenales',
          titulo: 'Un consejo de cardenales para reformar la Curia',
          texto: 'Nueve cardenales de los cinco continentes revisan competencias y proponen fusionar dicasterios.',
          advertencia: 'Tardarán, discutirán en público y acabarán proponiendo suprimir mi despacho.',
          efecto: { metrics: { comunionEclesial: 4, cohesionCurial: -3 }, bloques: { SINODAL: 3, SUR_GLOBAL: 2, CURIAL: -3 } },
        },
      ],
    },
    DOCTRINA_DE_LA_FE: {
      atributo: 'doctrina',
      diagnostico: {
        bajo: 'Santidad, cada obispo predica su propio catecismo. Los fieles ya no saben qué enseña la Iglesia.',
        medio: 'La doctrina se sostiene, pero hay demasiadas preguntas sin respuesta de Roma.',
        alto: 'Lo que enseña la Iglesia se entiende. Ahora el riesgo es que se entienda como dureza.',
      },
      sesgo: 'Ve herejías donde otros solo ven preguntas.',
      propuestas: [
        {
          id: 'nota-doctrinal',
          titulo: 'Una nota doctrinal que zanje las ambigüedades',
          texto: 'Un documento breve, con preguntas y respuestas, sobre los puntos que dividen a las conferencias episcopales.',
          advertencia: 'Quien esperaba otra respuesta dirá que Roma ha dejado de escuchar.',
          efecto: {
            metrics: { claridadDoctrinal: 6, comunionEclesial: -3 },
            bloques: { CONTEMPLATIVO: 3, SINODAL: -4 },
            regiones: { CCEE_EUROPA: { tensionDoctrinal: 3 } },
          },
        },
        {
          id: 'examen-teologos',
          titulo: 'Examinar a tres teólogos que enseñan contra el Magisterio',
          texto: 'Procedimiento reservado, con derecho de defensa. Si no rectifican, perderán la cátedra.',
          advertencia: 'Se sabrá. Siempre se sabe, y la prensa los convertirá en mártires.',
          efecto: { metrics: { claridadDoctrinal: 4, credibilidadMoral: -2, riesgoFiltracionVatileaks: 3 }, bloques: { SINODAL: -3, CURIAL: 2 } },
        },
        {
          id: 'catecismo-jovenes',
          titulo: 'Un catecismo breve para jóvenes',
          texto: 'Cien preguntas, lenguaje llano y edición digital gratuita en cuarenta lenguas.',
          advertencia: 'Los teólogos dirán que es simple; los rigoristas, que es blando. Tendrán razón los dos.',
          cuando: ['bajo', 'medio'],
          efecto: { metrics: { claridadDoctrinal: 4, comunionEclesial: 2, finanzasObolo: -2 }, bloques: { CONTEMPLATIVO: -1 } },
        },
        {
          id: 'dialogo-facultades',
          titulo: 'Abrir un diálogo con las facultades de teología',
          texto: 'Un encuentro anual en Roma, sin procesos ni actas reservadas, para escuchar antes de corregir.',
          advertencia: 'Habrá quien vea debilidad, y quien aproveche el micrófono.',
          cuando: ['alto'],
          efecto: { metrics: { comunionEclesial: 4, claridadDoctrinal: -3, credibilidadMoral: 2 }, bloques: { SINODAL: 3, CONTEMPLATIVO: -3 } },
        },
        {
          id: 'liturgia-antigua',
          titulo: 'Regular de una vez la liturgia antigua',
          texto: 'Normas claras sobre quién puede celebrar con el misal anterior, dónde y con permiso de quién.',
          advertencia: 'Hagamos lo que hagamos, alguien se sentirá expulsado de su propia casa.',
          efecto: {
            metrics: { claridadDoctrinal: 3, comunionEclesial: -2 },
            bloques: { CONTEMPLATIVO: -4, SINODAL: 2 },
            regiones: { USCCB_NORTEAMERICA: { tensionDoctrinal: 3 } },
          },
        },
      ],
    },
    OBISPOS: {
      atributo: 'gobierno',
      diagnostico: {
        bajo: 'Santidad, hay diócesis que llevan dos años vacantes y obispos que deberían haber renunciado hace cinco.',
        medio: 'Los nombramientos salen, aunque no siempre a tiempo ni siempre acertados.',
        alto: 'Tenemos buenos pastores donde hacen falta. Eso tarda una generación en notarse.',
      },
      sesgo: 'Sus ternas se parecen mucho a su propia promoción de seminario.',
      propuestas: [
        {
          id: 'renuncias',
          titulo: 'Aceptar de una vez las renuncias pendientes',
          texto: 'Veinte obispos cuestionados dejan su sede antes de Pascua, sin comunicado y sin homenaje.',
          advertencia: 'Algunos tienen amigos en esta casa, y no olvidarán quién firmó.',
          efecto: { metrics: { credibilidadMoral: 6, cohesionCurial: -3 }, bloques: { CURIAL: -3, SUR_GLOBAL: 1 } },
        },
        {
          id: 'laicos-consulta',
          titulo: 'Consultar a laicos antes de cada nombramiento',
          texto: 'Las ternas llegarán a Roma con el parecer de los consejos pastorales de cada diócesis.',
          advertencia: 'Los nombramientos tardarán el doble, y habrá campañas.',
          efecto: { metrics: { comunionEclesial: 4, claridadDoctrinal: -2 }, bloques: { SINODAL: 4, CONTEMPLATIVO: -3 } },
        },
        {
          id: 'visitas-apostolicas',
          titulo: 'Visitas apostólicas a las diócesis con denuncias',
          texto: 'Un visitador con plenos poderes en cada diócesis donde se acumulan quejas por abusos o por dinero.',
          advertencia: 'Lo que encuentren habrá que publicarlo, y no todo será de hace treinta años.',
          cuando: ['bajo', 'medio'],
          efecto: { metrics: { credibilidadMoral: 5, riesgoFiltracionVatileaks: 2, cohesionCurial: -2 }, bloques: { CURIAL: -2 } },
        },
        {
          id: 'obispos-jovenes',
          titulo: 'Nombrar obispos más jóvenes',
          texto: 'Bajar a cuarenta y cinco años la edad habitual de las ternas y buscar párrocos antes que curiales.',
          advertencia: 'Les faltará oficio, y estarán en su sede treinta años: los errores también.',
          efecto: {
            metrics: { comunionEclesial: 3, cohesionCurial: -2 },
            regiones: { CELAM_LATAM: { vitalidadVocacional: 2 }, SECAM_AFRICA: { vitalidadVocacional: 2 } },
            bloques: { CURIAL: -2, SUR_GLOBAL: 2 },
          },
        },
        {
          id: 'fusion-diocesis',
          titulo: 'Fusionar diócesis que se han quedado sin fieles',
          texto: 'En Europa hay sedes con más canónigos que seminaristas. Unirlas ahorra y deja de fingir.',
          advertencia: 'Cada catedral que pierde a su obispo es un titular y una ciudad que se siente abandonada.',
          cuando: ['medio', 'alto'],
          efecto: {
            metrics: { finanzasObolo: 3, credibilidadMoral: 2, comunionEclesial: -3 },
            regiones: { CCEE_EUROPA: { vitalidadVocacional: -2 } },
          },
        },
      ],
    },
    ECONOMIA: {
      atributo: 'gobierno',
      diagnostico: {
        bajo: 'Santidad, pagamos las nóminas con las reservas. A este paso, no hay reservas para muchos años.',
        medio: 'Las cuentas aguantan, pero el fondo de pensiones es un agujero que nadie quiere mirar.',
        alto: 'Por primera vez en años podemos planificar en lugar de tapar.',
      },
      sesgo: 'Para él, todo lo que no cuadra en una hoja de cálculo es un despilfarro.',
      propuestas: [
        {
          id: 'auditoria',
          titulo: 'Auditoría externa de todos los dicasterios',
          texto: 'Una firma internacional revisa cada cuenta, cada fundación y cada caja B.',
          advertencia: 'Encontrarán cosas. Y quienes las escondían están en este pasillo.',
          efecto: { metrics: { finanzasObolo: 4, credibilidadMoral: 4, cohesionCurial: -5 }, curiaLealtad: -2 },
        },
        {
          id: 'pensiones',
          titulo: 'Reformar el fondo de pensiones',
          texto: 'Retrasar la jubilación de los empleados laicos y recortar las prestaciones futuras.',
          advertencia: 'Son tres mil familias, Santidad. Y votan con los pies y con la lengua.',
          efecto: { metrics: { finanzasObolo: 6, cohesionCurial: -4, credibilidadMoral: -2 } },
        },
        {
          id: 'venta-depositos',
          titulo: 'Vender obras menores de los depósitos',
          texto: 'Miles de piezas que nunca se exponen saldrían a subasta, con destino declarado a la caridad.',
          advertencia: 'Se dirá que el Papa malvende el patrimonio de la Iglesia, y la primera pieza polémica saldrá en portada.',
          cuando: ['bajo'],
          efecto: { metrics: { finanzasObolo: 6, credibilidadMoral: -3 }, bloques: { CONTEMPLATIVO: -2 } },
        },
        {
          id: 'compras-centralizadas',
          titulo: 'Centralizar las compras y los contratos',
          texto: 'Un único departamento adjudica por concurso lo que hoy contrata cada dicasterio a sus conocidos.',
          advertencia: 'Se acaban muchos favores. Los favorecidos tienen despacho aquí.',
          efecto: { metrics: { finanzasObolo: 3, riesgoFiltracionVatileaks: -2, cohesionCurial: -3 }, bloques: { CURIAL: -2 } },
        },
        {
          id: 'fondo-emergencias',
          titulo: 'Destinar el superávit a un fondo de emergencias',
          texto: 'Con las cuentas saneadas, una parte fija va cada año a catástrofes y hambrunas, con auditoría pública.',
          advertencia: 'El día que vuelvan las vacas flacas, nadie se atreverá a tocarlo.',
          cuando: ['alto'],
          efecto: { metrics: { finanzasObolo: -4, credibilidadMoral: 5, comunionEclesial: 2 }, bloques: { SUR_GLOBAL: 3 } },
        },
      ],
    },
    EVANGELIZACION: {
      atributo: 'pastoral',
      diagnostico: {
        bajo: 'Santidad, las Iglesias jóvenes sienten que Roma solo las llama para la foto.',
        medio: 'El Sur crece y nos mira. Todavía espera más de lo que recibe.',
        alto: 'Las Iglesias jóvenes ya no piden: ofrecen. Misioneros africanos atienden parroquias en Europa.',
      },
      sesgo: 'Cree que todo problema de la Iglesia se arregla con más misioneros y más dinero para los suyos.',
      propuestas: [
        {
          id: 'seminarios-sur',
          titulo: 'Un fondo para los seminarios del Sur',
          texto: 'Becas, formadores y edificios para las diócesis que tienen vocaciones y no tienen con qué formarlas.',
          advertencia: 'Sale de la misma caja que todo lo demás.',
          efecto: {
            metrics: { finanzasObolo: -4 },
            regiones: { SECAM_AFRICA: { vitalidadVocacional: 4 }, FABC_ASIA: { vitalidadVocacional: 3 } },
            bloques: { SUR_GLOBAL: 4 },
          },
        },
        {
          id: 'inculturacion',
          titulo: 'Autorizar ritos y lenguas propias en la liturgia',
          texto: 'Que cada conferencia episcopal adapte la celebración a su cultura, con una aprobación rápida de Roma.',
          advertencia: 'Los que ya creen que la liturgia se ha roto dirán que usted la ha terminado de romper.',
          efecto: {
            metrics: { claridadDoctrinal: -3, comunionEclesial: 2 },
            regiones: { SECAM_AFRICA: { vitalidadVocacional: 2 }, OCEANIA: { vitalidadVocacional: 3 }, CCEE_EUROPA: { tensionDoctrinal: 2 } },
            bloques: { SUR_GLOBAL: 3, CONTEMPLATIVO: -4 },
          },
        },
        {
          id: 'misioneros-a-europa',
          titulo: 'Enviar misioneros del Sur a Europa',
          texto: 'Sacerdotes africanos y asiáticos para parroquias europeas que llevan años sin párroco.',
          advertencia: 'Algunos obispos europeos lo sentirán como una lección. Y los del Sur, como una sangría.',
          cuando: ['medio', 'alto'],
          efecto: {
            metrics: { comunionEclesial: 3 },
            regiones: { CCEE_EUROPA: { vitalidadVocacional: 4 }, SECAM_AFRICA: { vitalidadVocacional: -2 } },
            bloques: { SUR_GLOBAL: 2 },
          },
        },
        {
          id: 'asambleas-continentales',
          titulo: 'Asambleas continentales antes de cada decisión',
          texto: 'Cada continente delibera y envía su parecer a Roma antes de que Roma hable.',
          advertencia: 'Dirán cosas distintas, y luego habrá que elegir a quién se desoye.',
          efecto: { metrics: { comunionEclesial: 5, claridadDoctrinal: -3 }, bloques: { SINODAL: 3, CONTEMPLATIVO: -2 } },
        },
        {
          id: 'mision-digital',
          titulo: 'Una misión digital para los jóvenes',
          texto: 'Un equipo propio produce contenidos en redes, con sacerdotes y laicos jóvenes y sin pedir permiso a cada paso.',
          advertencia: 'Alguno dirá una barbaridad con el sello del Vaticano, y será viral.',
          cuando: ['bajo', 'medio'],
          efecto: {
            metrics: { comunionEclesial: 2, credibilidadMoral: 2, riesgoFiltracionVatileaks: 2, finanzasObolo: -2 },
            regiones: { USCCB_NORTEAMERICA: { vitalidadVocacional: 2 }, CELAM_LATAM: { vitalidadVocacional: 2 } },
          },
        },
      ],
    },
  },

  discolos: {
    probabilidad: { semana: 0.18, trimestre: 0.4 },
    afinidadMaxima: -3,
    motivos: {
      FILTRA: {
        texto: 'ha hecho llegar a un periodista el borrador de un documento reservado, con sus propias notas al margen',
        siSeIgnora: { metrics: { riesgoFiltracionVatileaks: 5 } },
      },
      POLEMIZA: {
        texto: 'ha concedido una entrevista en la que llama «confusión» a tus últimas decisiones',
        siSeIgnora: { metrics: { comunionEclesial: -3, claridadDoctrinal: -1 } },
      },
      DESAFIA: {
        texto: 'ha firmado con otros una carta que te pide «aclarar» tu gobierno, y la ha hecho circular entre los obispos',
        siSeIgnora: { metrics: { cohesionCurial: -3 } },
      },
    },
    correcciones: {
      PRIVADA: {
        titulo: 'Corrección fraterna, a puerta cerrada',
        texto: 'Lo recibes a solas y le dices lo que piensas, sin testigos y sin comunicado. Guarda la cara; tú guardas la autoridad a medias.',
        bloques: 1,
        efecto: { metrics: { cohesionCurial: 1 } },
        afinidad: -3,
        bloque: 0,
      },
      PUBLICA: {
        titulo: 'Amonestación pública',
        texto: 'Una nota de la Sala Stampa con su nombre. Nadie volverá a dudar de quién gobierna, y su bloque no te lo perdonará pronto.',
        bloques: 1,
        efecto: { metrics: { claridadDoctrinal: 4, cohesionCurial: 2, riesgoFiltracionVatileaks: -3, comunionEclesial: -2 } },
        afinidad: -14,
        bloque: -4,
      },
      TOLERAR: {
        titulo: 'Dejarlo pasar',
        texto: 'No respondes. Evitas un mártir y enseñas a los demás cuánto cuesta desafiarte: nada.',
        bloques: 0,
        efecto: { metrics: { claridadDoctrinal: -2, cohesionCurial: -1 } },
        afinidad: 2,
        bloque: 1,
      },
    },
  },

  fraternidad: {
    nombre: 'Fraternidad Sacerdotal del Santo Sacrificio',
    presentacion:
      'Trescientos sacerdotes, seis seminarios y una red de escuelas. Rechazan la reforma litúrgica y parte del último concilio. Su superior ha anunciado que consagrará obispos propios, con mandato de Roma o sin él.',
    desdeSemana: 4,
    rebeldiaInicial: 55,
    umbralUrgente: 75,
    escalada: 9,
    victimismoAlto: 30,
    costeVictimismo: { metrics: { credibilidadMoral: -4 }, bloques: { CONTEMPLATIVO: -3 } },
    pasos: {
      ADVERTENCIA: {
        titulo: 'Monición canónica',
        texto: 'Una carta formal: si consagran sin mandato, la pena es automática. Es el primer paso que exige el derecho.',
        rebeldia: -6,
        victimismo: 0,
        efecto: { metrics: { claridadDoctrinal: 2 } },
      },
      VISITA: {
        titulo: 'Visita apostólica',
        texto: 'Envías a un cardenal a sus seminarios para escuchar y para informar. Gana tiempo y cuesta dinero.',
        rebeldia: -14,
        victimismo: -5,
        efecto: { metrics: { finanzasObolo: -1, comunionEclesial: 1 } },
      },
      COMISARIADO: {
        titulo: 'Nombrar un comisario pontificio',
        texto: 'Suspendes a su superior y pones la fraternidad bajo un delegado tuyo. Los que obedezcan se quedarán; los demás tendrán su relato de persecución.',
        rebeldia: -26,
        victimismo: 20,
        efecto: { metrics: { claridadDoctrinal: 3 }, bloques: { CONTEMPLATIVO: -3 } },
        requiere: 'ADVERTENCIA',
      },
      DIALOGO: {
        titulo: 'Ofrecer una estructura canónica propia',
        texto: 'Les concedes su liturgia y sus seminarios a cambio de que reconozcan tu autoridad. Paz a cambio de ambigüedad.',
        rebeldia: -22,
        victimismo: -10,
        efecto: { metrics: { claridadDoctrinal: -4 }, bloques: { CONTEMPLATIVO: 3, SINODAL: -4 } },
      },
      EXCOMUNION: {
        titulo: 'Declarar la excomunión',
        texto: 'El recurso extremo. La Iglesia dice con todas las letras quién está fuera, y el cisma deja de ser una amenaza para ser un hecho.',
        rebeldia: 0,
        victimismo: 0,
        efecto: {},
        requiere: 'ADVERTENCIA',
      },
    },
    desenlaces: {
      RECONCILIADA: {
        titulo: 'La fraternidad vuelve a la comunión',
        texto: 'Su superior concelebra contigo en San Pedro. No todos los suyos le han seguido, pero la herida se cierra.',
        efecto: { metrics: { comunionEclesial: 6, credibilidadMoral: 2 } },
      },
      EXCOMULGADA: {
        titulo: 'Excomunión declarada',
        texto: 'El decreto se publica a mediodía. Dos tercios de sus fieles se van con ellos; el resto llama a la puerta de las parroquias.',
        efecto: {
          metrics: { claridadDoctrinal: 8, cohesionCurial: 2, comunionEclesial: -5 },
          bloques: { CONTEMPLATIVO: -5, CURIAL: 2 },
          regiones: { CCEE_EUROPA: { tensionDoctrinal: 3 }, USCCB_NORTEAMERICA: { tensionDoctrinal: 3 } },
        },
      },
      CISMA: {
        titulo: 'Consagran obispos sin mandato',
        texto: 'Cuatro obispos, una carpa y diez mil fieles. Roma se entera por la prensa. La excomunión es automática; el cisma, un hecho que no elegiste.',
        efecto: {
          metrics: { comunionEclesial: -8, claridadDoctrinal: -5, credibilidadMoral: -3 },
          bloques: { CONTEMPLATIVO: -3, CURIAL: -3 },
          regiones: { CCEE_EUROPA: { tensionDoctrinal: 5 }, USCCB_NORTEAMERICA: { tensionDoctrinal: 4 } },
        },
      },
    },
  },
};

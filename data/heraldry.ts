/**
 * Retrato, escudo y ficha de cada cardenal.
 * Todo es de ficción: los rostros y los blasones están inventados para el juego
 * y solo siguen las reglas generales de la heráldica eclesiástica.
 */

import type { ArmsSpec, Charge, Partition, Tincture } from '@engine/types';

export type { ArmsSpec, Charge, Partition, Tincture };

export type Skin = 1 | 2 | 3 | 4 | 5 | 6;
export type Hair = 'calvo' | 'corona' | 'corto' | 'lleno';
export type HairColor = 'blanco' | 'gris' | 'entrecano' | 'castano' | 'negro';
export type Beard = 'ninguna' | 'corta' | 'larga';
export type Build = 'fina' | 'media' | 'ancha';

export interface PortraitSpec {
  piel: Skin;
  pelo: Hair;
  color: HairColor;
  barba: Beard;
  gafas: boolean;
  complexion: Build;
}

export interface CardinalDossier {
  /** Iglesia titular o diaconía en Roma. */
  titulo: string;
  lema: string;
  lemaTraduccion: string;
  trayectoria: string;
  /** Descripción del escudo en palabras llanas. */
  blason: string;
  retrato: PortraitSpec;
  escudo: ArmsSpec;
}

const p = (
  piel: Skin,
  pelo: Hair,
  color: HairColor,
  barba: Beard = 'ninguna',
  gafas = false,
  complexion: Build = 'media',
): PortraitSpec => ({ piel, pelo, color, barba, gafas, complexion });

const a = (
  particion: Partition,
  campo: Tincture,
  segundo: Tincture,
  mueble: Charge,
  metal: Tincture,
  cruz: 'doble' | 'simple' = 'doble',
): ArmsSpec => ({ particion, esmaltes: [campo, segundo], mueble, metal, cruz });

export const tinctureLabels: Record<Tincture, string> = {
  azur: 'azul',
  gules: 'rojo',
  sinople: 'verde',
  sable: 'negro',
  purpura: 'púrpura',
  oro: 'oro',
  plata: 'plata',
};

export const chargeLabels: Record<Charge, string> = {
  cruz: 'una cruz',
  estrella: 'una estrella',
  libro: 'un libro abierto',
  ancla: 'un ancla',
  ondas: 'tres ondas',
  torre: 'una torre',
  sol: 'un sol',
  barca: 'una barca',
  cedro: 'un cedro',
  monte: 'un monte de tres cimas',
  espiga: 'una espiga',
  balanza: 'una balanza',
  corazon: 'un corazón',
  llama: 'una llama',
  pez: 'un pez',
};

/** Los dieciocho cardenales que abren la partida. */
export const cardinalDossiers: Record<string, CardinalDossier> = {
  ferrandi: {
    titulo: 'Diaconía de Santa Maria in Domnica',
    lema: 'In silentio et spe',
    lemaTraduccion: 'En el silencio y la esperanza',
    trayectoria:
      'Cuarenta años en el servicio diplomático: nunciaturas en tres continentes antes de volver a Roma para dirigir la Secretaría de Estado.',
    blason: 'El libro recuerda los archivos en los que ha pasado la vida.',
    retrato: p(2, 'corona', 'gris', 'ninguna', true, 'fina'),
    escudo: a('partido', 'sable', 'gules', 'libro', 'oro'),
  },
  olmedo: {
    titulo: 'Título de San Pietro in Montorio',
    lema: 'Manete in dilectione mea',
    lemaTraduccion: 'Permaneced en mi amor',
    trayectoria:
      'Misionero en la sierra antes que obispo. León XIV lo llamaba cada domingo por la noche, y él no lo ha contado nunca en público.',
    blason: 'El sol sobre azul es el de la costa norte del Perú, donde fue párroco.',
    retrato: p(3, 'corto', 'gris', 'ninguna', false, 'media'),
    escudo: a('jefe', 'azur', 'plata', 'sol', 'oro'),
  },
  'keller-brandt': {
    titulo: 'Título de San Giovanni a Porta Latina',
    lema: 'Veritas liberabit vos',
    lemaTraduccion: 'La verdad os hará libres',
    trayectoria:
      'Catedrático de Teología Fundamental antes que obispo. Presidió el camino sinodal de su país y aún defiende cada una de sus conclusiones.',
    blason: 'La llama es la de Pentecostés: para él, el Espíritu no pide permiso.',
    retrato: p(1, 'corto', 'blanco', 'ninguna', true, 'fina'),
    escudo: a('bordura', 'plata', 'sable', 'llama', 'gules'),
  },
  okonkwo: {
    titulo: 'Título de Santa Maria in Via',
    lema: 'Messis quidem multa',
    lemaTraduccion: 'La mies es mucha',
    trayectoria:
      'Rector de seminario durante quince años. Ha ordenado a más sacerdotes que varias conferencias episcopales europeas juntas.',
    blason: 'La espiga es la mies de su lema: vocaciones que no caben en sus seminarios.',
    retrato: p(6, 'corto', 'entrecano', 'ninguna', false, 'ancha'),
    escudo: a('jefe', 'sinople', 'oro', 'espiga', 'oro'),
  },
  tran: {
    titulo: 'Título de San Crisogono',
    lema: 'Spes non confundit',
    lemaTraduccion: 'La esperanza no defrauda',
    trayectoria:
      'Pasó nueve años bajo arresto domiciliario cuando era un sacerdote joven. Aprendió italiano con un misal escondido.',
    blason: 'El monte de tres cimas evoca las colinas que rodean su ciudad.',
    retrato: p(3, 'corona', 'blanco', 'ninguna', true, 'fina'),
    escudo: a('jefe', 'azur', 'oro', 'monte', 'plata'),
  },
  'santos-ilagan': {
    titulo: 'Diaconía de San Giorgio in Velabro',
    lema: 'Gaudete in Domino semper',
    lemaTraduccion: 'Alegraos siempre en el Señor',
    trayectoria:
      'Obispo a los cuarenta y tres años y rostro de la Iglesia en la televisión de su país, hasta que León XIV se lo llevó a Roma.',
    blason: 'El sol entre azul y rojo lleva los colores de su tierra.',
    retrato: p(3, 'lleno', 'negro', 'ninguna', false, 'media'),
    escudo: a('partido', 'azur', 'gules', 'sol', 'oro'),
  },
  morel: {
    titulo: 'Título de la Santissima Trinità al Monte Pincio',
    lema: 'Ut in omnibus glorificetur Deus',
    lemaTraduccion: 'Para que en todo sea Dios glorificado',
    trayectoria:
      'Monje benedictino durante treinta años y abad de su monasterio. Aceptó la mitra por obediencia y todavía reza las horas a su tiempo.',
    blason: 'El libro es la Regla de san Benito; el lema está tomado de ella.',
    retrato: p(1, 'corona', 'blanco', 'corta', false, 'fina'),
    escudo: a('bordura', 'sable', 'oro', 'libro', 'plata'),
  },
  orourke: {
    titulo: 'Título de Santa Maria del Popolo',
    lema: 'Fidelis dispensator',
    lemaTraduccion: 'Administrador fiel',
    trayectoria:
      'Hijo de un estibador, canonista y ecónomo diocesano. Saneó las cuentas de dos diócesis en quiebra antes de llegar a la suya.',
    blason: 'La balanza alude a su lema: el administrador que da a cada uno lo suyo.',
    retrato: p(1, 'calvo', 'gris', 'ninguna', false, 'ancha'),
    escudo: a('jefe', 'sinople', 'plata', 'balanza', 'oro'),
  },
  batista: {
    titulo: 'Título de Sant’Onofrio',
    lema: 'Duc in altum',
    lemaTraduccion: 'Rema mar adentro',
    trayectoria:
      'Franciscano. Veinte años de parroquias fluviales antes de ser obispo; fue una de las voces del sínodo sobre la Amazonía.',
    blason: 'La barca es la lancha con la que recorre el río, entre el verde y el agua.',
    retrato: p(4, 'corto', 'entrecano', 'corta', false, 'media'),
    escudo: a('cortado', 'sinople', 'azur', 'barca', 'oro'),
  },
  wierzbicki: {
    titulo: 'Título de San Callisto',
    lema: 'Esto fidelis usque ad mortem',
    lemaTraduccion: 'Sé fiel hasta la muerte',
    trayectoria:
      'Ordenado en la clandestinidad. Capellán de obreros en los años duros; desde entonces desconfía de toda Iglesia cómoda.',
    blason: 'La cruz blanca sobre rojo lleva los colores de su país.',
    retrato: p(1, 'lleno', 'blanco', 'ninguna', false, 'ancha'),
    escudo: a('bordura', 'gules', 'plata', 'cruz', 'plata'),
  },
  bellucci: {
    titulo: 'Diaconía de Sant’Agata dei Goti',
    lema: 'Pasce oves meas',
    lemaTraduccion: 'Apacienta mis ovejas',
    trayectoria:
      'Entró en la Curia como minutante a los veintiocho años y no ha salido de ella. Conoce el expediente de cada obispo nombrado en dos décadas.',
    blason: 'La torre es la de su pueblo natal, en los Apeninos.',
    retrato: p(2, 'calvo', 'blanco', 'ninguna', true, 'ancha'),
    escudo: a('jefe', 'gules', 'oro', 'torre', 'plata'),
  },
  mbuyi: {
    titulo: 'Título de San Gioacchino ai Prati di Castello',
    lema: 'Beati pacifici',
    lemaTraduccion: 'Bienaventurados los que trabajan por la paz',
    trayectoria:
      'Presidió la comisión que negoció dos altos el fuego en su provincia. Ha celebrado misa en campamentos de los dos bandos.',
    blason: 'La estrella, sobre el azul del cielo y el verde de la selva, es la paz que pide.',
    retrato: p(6, 'calvo', 'gris', 'corta', true, 'media'),
    escudo: a('cortado', 'azur', 'sinople', 'estrella', 'oro'),
  },
  haddad: {
    titulo: 'Cardenal obispo sin título romano: conserva su sede patriarcal',
    lema: 'Lux in tenebris lucet',
    lemaTraduccion: 'La luz brilla en las tinieblas',
    trayectoria:
      'Monje antes que patriarca. Ha reconstruido tres veces la misma catedral y se niega a trasladar la sede fuera de la ciudad.',
    blason: 'El cedro es el de las montañas de su Iglesia.',
    retrato: p(3, 'lleno', 'blanco', 'larga', false, 'media'),
    escudo: a('jefe', 'plata', 'gules', 'cedro', 'sinople'),
  },
  tupou: {
    titulo: 'Título de Santa Paola Romana',
    lema: 'Dominus super aquas multas',
    lemaTraduccion: 'El Señor sobre las aguas caudalosas',
    trayectoria:
      'Marista. Su diócesis cabe en un puñado de islas y cada año pierde alguna parroquia bajo el agua.',
    blason: 'Las ondas son el océano que rodea y amenaza a sus islas.',
    retrato: p(5, 'lleno', 'negro', 'ninguna', false, 'ancha'),
    escudo: a('jefe', 'azur', 'gules', 'ondas', 'plata', 'simple'),
  },
  echeverria: {
    titulo: 'Diaconía de Santa Maria in Cosmedin',
    lema: 'Veritatem facientes in caritate',
    lemaTraduccion: 'Realizando la verdad en la caridad',
    trayectoria:
      'Jesuita y canonista. Juez de la Rota Romana durante doce años antes de dirigir el dicasterio para la Doctrina de la Fe.',
    blason: 'La balanza es la del juez que fue en la Rota.',
    retrato: p(2, 'corona', 'entrecano', 'ninguna', true, 'fina'),
    escudo: a('bordura', 'sable', 'oro', 'balanza', 'oro'),
  },
  dsouza: {
    titulo: 'Título de San Paolo della Croce a Corviale',
    lema: 'Nolite timere, pusillus grex',
    lemaTraduccion: 'No temáis, pequeño rebaño',
    trayectoria:
      'Párroco de pescadores antes que obispo. Dirige escuelas y hospitales donde la mayoría de alumnos y enfermos no son cristianos.',
    blason: 'El corazón rojo sobre plata habla de una Iglesia pequeña que sirve a todos.',
    retrato: p(5, 'corto', 'gris', 'ninguna', true, 'media'),
    escudo: a('jefe', 'plata', 'azur', 'corazon', 'gules'),
  },
  hartigan: {
    titulo: 'Diaconía de San Giuliano dei Fiamminghi',
    lema: 'Ambulate ut filii lucis',
    lemaTraduccion: 'Caminad como hijos de la luz',
    trayectoria:
      'Auditor de cuentas antes de entrar en el seminario, a los treinta años. León XIV le encargó abrir los libros del Vaticano y él los abrió todos.',
    blason: 'La llama es la luz de su lema: cuentas a la vista de todos.',
    retrato: p(1, 'corto', 'castano', 'ninguna', true, 'media'),
    escudo: a('bordura', 'azur', 'plata', 'llama', 'oro'),
  },
  villalba: {
    titulo: 'Título de San Roberto Bellarmino',
    lema: 'Fiat voluntas tua',
    lemaTraduccion: 'Hágase tu voluntad',
    trayectoria:
      'Rector de universidad católica y predicador de ejercicios para el clero. Coincidió con León XIV en dos sínodos y lo cita a menudo.',
    blason: 'El sol sobre celeste y plata lleva los colores de su país.',
    retrato: p(2, 'lleno', 'gris', 'ninguna', false, 'media'),
    escudo: a('cortado', 'azur', 'plata', 'sol', 'oro'),
  },
};

/** Rasgos de los obispos que pueden recibir el capelo en un consistorio. */
const candidatePortraits: Record<string, PortraitSpec> = {
  'c-sosa': p(4, 'corto', 'negro', 'ninguna', true),
  'c-arruda': p(3, 'corona', 'gris', 'corta'),
  'c-quintero': p(3, 'lleno', 'gris', 'ninguna', false, 'ancha'),
  'c-nwosu': p(6, 'corto', 'negro', 'ninguna', true),
  'c-diallo': p(6, 'calvo', 'gris', 'corta', false, 'fina'),
  'c-otieno': p(6, 'corto', 'entrecano', 'ninguna', false, 'ancha'),
  'c-kim': p(2, 'lleno', 'negro', 'ninguna', true, 'fina'),
  'c-fernando': p(5, 'corona', 'blanco'),
  'c-reyes': p(3, 'corto', 'entrecano', 'ninguna', false, 'ancha'),
  'c-rossi': p(2, 'corona', 'gris', 'ninguna', true),
  'c-novak': p(1, 'lleno', 'castano', 'corta', false, 'fina'),
  'c-lefevre': p(1, 'calvo', 'gris', 'ninguna', true, 'fina'),
  'c-murphy': p(1, 'corto', 'castano'),
  'c-kowalski': p(1, 'corona', 'blanco', 'ninguna', false, 'ancha'),
  'c-tremblay': p(1, 'lleno', 'gris', 'ninguna', true),
  'c-khoury': p(3, 'corto', 'negro', 'larga'),
  'c-mansour': p(3, 'calvo', 'gris', 'corta', true),
  'c-sabbagh': p(2, 'lleno', 'entrecano', 'corta'),
  'c-walker': p(1, 'calvo', 'blanco', 'ninguna', false, 'ancha'),
  'c-kaupa': p(5, 'lleno', 'negro', 'corta'),
  'c-marino': p(2, 'corto', 'negro', 'ninguna', true, 'fina'),
  'c-ibanez': p(2, 'corona', 'entrecano', 'ninguna', false, 'media'),
};

/** Títulos, lemas y blasones para los cardenales creados durante el pontificado. */
const TITLES = [
  'Título de San Gregorio Barbarigo alle Tre Fontane',
  'Título de Santa Maria Goretti',
  'Título de San Leone I',
  'Título de Sant’Ambrogio della Massima',
  'Título de San Giuda Taddeo Apostolo',
  'Título de Santa Maria delle Grazie a Via Trionfale',
  'Diaconía de San Lino',
  'Diaconía de Santa Maria Ausiliatrice in Via Tuscolana',
];

const MOTTOS: [string, string][] = [
  ['In te, Domine, speravi', 'En ti, Señor, he esperado'],
  ['Servus servorum', 'Siervo de los siervos'],
  ['Cor ad cor loquitur', 'El corazón habla al corazón'],
  ['Sub tuum praesidium', 'Bajo tu amparo'],
  ['Omnia in caritate', 'Todo en la caridad'],
  ['Ecce venio', 'Aquí vengo'],
  ['Misericordias Domini cantabo', 'Cantaré las misericordias del Señor'],
  ['Adveniat regnum tuum', 'Venga tu reino'],
];

const FIELDS: Tincture[] = ['azur', 'gules', 'sinople', 'sable', 'purpura'];
const CHARGES: Charge[] = ['cruz', 'estrella', 'libro', 'ancla', 'torre', 'sol', 'barca', 'espiga', 'corazon', 'llama', 'pez', 'monte'];
const PARTITIONS: Partition[] = ['pleno', 'jefe', 'bordura', 'pleno'];
const HAIRS: Hair[] = ['calvo', 'corona', 'corto', 'lleno'];
const HAIR_COLORS: HairColor[] = ['blanco', 'gris', 'entrecano'];

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(items: readonly T[], seed: number, fallback: T): T {
  return items[seed % items.length] ?? fallback;
}

/** Ficha de un cardenal: la escrita a mano o, si no existe, una estable derivada de su id. */
export function dossierOf(id: string): CardinalDossier {
  const written = cardinalDossiers[id];
  if (written) return written;

  const h = hash(id);
  const [lema, lemaTraduccion] = pick(MOTTOS, h >>> 3, ['Ecce venio', 'Aquí vengo'] as [string, string]);
  const mueble = pick(CHARGES, h >>> 7, 'cruz');
  const campo = pick(FIELDS, h >>> 11, 'azur');
  const metal: Tincture = (h >>> 15) % 2 === 0 ? 'oro' : 'plata';
  const escudo = a(pick(PARTITIONS, h >>> 17, 'pleno'), campo, metal === 'oro' ? 'plata' : 'oro', mueble, metal);
  const retrato =
    candidatePortraits[id] ??
    p(
      ((h % 6) + 1) as Skin,
      pick(HAIRS, h >>> 5, 'corto'),
      pick(HAIR_COLORS, h >>> 9, 'gris'),
      (h >>> 13) % 4 === 0 ? 'corta' : 'ninguna',
      (h >>> 19) % 2 === 0,
    );
  return {
    titulo: pick(TITLES, h >>> 21, 'Título de San Leone I'),
    lema,
    lemaTraduccion,
    trayectoria: '',
    blason: `Sobre campo ${tinctureLabels[campo]}, ${chargeLabels[mueble]} de ${tinctureLabels[metal]}.`,
    retrato,
    escudo,
  };
}

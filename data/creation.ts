import type { CreationContent } from '@engine/types';

/** Reglas y opciones del asistente de creación del cardenal elector. */
export const creation: CreationContent = {
  puntosLibres: 4,

  trasfondos: [
    {
      id: 'PERIPHERY_PASTOR',
      nombre: 'Pastor de periferia',
      descripcion:
        'Décadas en una diócesis pobre y lejana. Conoces a tu gente por su nombre; Roma apenas conoce el tuyo.',
      atributos: { pastoral: 8, gobierno: 4, diplomacia: 4, doctrina: 4 },
      idiomasFijos: [],
      idiomasLibres: 1,
      ambicion: 15,
      pazInterior: 58,
      afinidadBloques: { SUR_GLOBAL: 10, SINODAL: 8, CURIAL: -8 },
    },
    {
      id: 'CURIA_PREFECT',
      nombre: 'Prefecto de la Curia',
      descripcion:
        'Has dirigido un dicasterio. Sabes cómo se mueve un expediente, y quién lo detiene. Muchos te deben algo; otros te lo guardan.',
      atributos: { pastoral: 3, gobierno: 8, diplomacia: 5, doctrina: 4 },
      idiomasFijos: ['it', 'la'],
      idiomasLibres: 1,
      ambicion: 35,
      pazInterior: 45,
      afinidadBloques: { CURIAL: 12, CONTINUISTA_LEONINO: 5, SINODAL: -6, SUR_GLOBAL: -4 },
    },
    {
      id: 'DIPLOMAT',
      nombre: 'Diplomático pontificio',
      descripcion:
        'Una vida de nunciatura en nunciatura. Has negociado con dictadores y con santos, y no siempre supiste distinguirlos.',
      atributos: { pastoral: 4, gobierno: 4, diplomacia: 8, doctrina: 4 },
      idiomasFijos: ['it'],
      idiomasLibres: 3,
      ambicion: 30,
      pazInterior: 50,
      afinidadBloques: { CONTINUISTA_LEONINO: 8, CURIAL: 6, CONTEMPLATIVO: -6 },
    },
    {
      id: 'THEOLOGIAN',
      nombre: 'Teólogo',
      descripcion:
        'Tus libros se estudian en los seminarios. Has pasado más horas ante un texto que ante una asamblea.',
      atributos: { pastoral: 4, gobierno: 3, diplomacia: 4, doctrina: 9 },
      idiomasFijos: ['la'],
      idiomasLibres: 1,
      ambicion: 20,
      pazInterior: 60,
      afinidadBloques: { CONTEMPLATIVO: 12, CURIAL: 4, SINODAL: -8 },
    },
  ],

  origenes: [
    { region: 'CELAM_LATAM', lenguasMaternas: ['es', 'pt'] },
    { region: 'SECAM_AFRICA', lenguasMaternas: ['fr', 'en', 'sw'] },
    { region: 'FABC_ASIA', lenguasMaternas: ['tl', 'vi', 'hi', 'en'] },
    { region: 'CCEE_EUROPA', lenguasMaternas: ['it', 'es', 'fr', 'de', 'pl'] },
    { region: 'USCCB_NORTEAMERICA', lenguasMaternas: ['en', 'es', 'fr'] },
    { region: 'MENA_ORIENTE_MEDIO', lenguasMaternas: ['ar', 'fr'] },
    { region: 'OCEANIA', lenguasMaternas: ['en'] },
  ],

  edades: [
    {
      hasta: 67,
      salud: 85,
      ambicion: 6,
      pazInterior: 0,
      nota: 'Joven para un cónclave: prometes un pontificado largo, y eso inquieta a más de uno.',
    },
    {
      hasta: 71,
      salud: 75,
      ambicion: 2,
      pazInterior: 2,
      nota: 'La edad que los electores consideran prudente: ni breve ni interminable.',
    },
    {
      hasta: 75,
      salud: 64,
      ambicion: 0,
      pazInterior: 5,
      nota: 'Ya has presentado la renuncia a tu diócesis. El cuerpo empieza a pedir cuentas.',
    },
    {
      hasta: 78,
      salud: 54,
      ambicion: -4,
      pazInterior: 8,
      nota: 'Pocos te creen candidato. Un Papa de transición no asusta a nadie, y tampoco dura.',
    },
  ],

  afinidad: {
    mismaRegion: 10,
    porIdiomaComun: 2,
    maxIdiomasComunes: 3,
    sinIdiomaComun: -10,
  },
};

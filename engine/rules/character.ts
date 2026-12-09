import {
  PLAYER_AGE_MAX,
  PLAYER_AGE_MIN,
  type AgeBand,
  type BackgroundDef,
  type Cardinal,
  type CardinalDraft,
  type CreationContent,
  type GameContent,
  type GameState,
  type LanguageId,
  type PlayerAttributes,
  type PlayerProfile,
} from '../types';

/** Creación del cardenal elector: reglas puras, sin interfaz. */

export const ATTRIBUTE_KEYS = ['pastoral', 'gobierno', 'diplomacia', 'doctrina'] as const;
export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number];

export const ATTRIBUTE_MAX = 10;
export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 60;

export type DraftIssue = 'NOMBRE' | 'EDAD' | 'ORIGEN' | 'LENGUA_MATERNA' | 'IDIOMAS' | 'PUNTOS';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function backgroundOf(draft: Pick<CardinalDraft, 'trasfondo'>, creation: CreationContent): BackgroundDef {
  const found = creation.trasfondos.find((b) => b.id === draft.trasfondo);
  if (!found) throw new Error(`Trasfondo desconocido: ${draft.trasfondo}`);
  return found;
}

export function motherTonguesOf(
  draft: Pick<CardinalDraft, 'origenRegional'>,
  creation: CreationContent,
): LanguageId[] {
  return creation.origenes.find((o) => o.region === draft.origenRegional)?.lenguasMaternas ?? [];
}

export function ageBandFor(age: number, creation: CreationContent): AgeBand {
  const band = creation.edades.find((b) => age <= b.hasta) ?? creation.edades[creation.edades.length - 1];
  if (!band) throw new Error('No hay tramos de edad definidos');
  return band;
}

/** Idiomas que el cardenal ya domina sin gastar elecciones. */
export function grantedLanguages(draft: CardinalDraft, creation: CreationContent): LanguageId[] {
  return [...new Set([draft.lenguaMaterna, ...backgroundOf(draft, creation).idiomasFijos])];
}

export function draftLanguages(draft: CardinalDraft, creation: CreationContent): LanguageId[] {
  return [...new Set([...grantedLanguages(draft, creation), ...draft.idiomasElegidos])];
}

export function pointsSpent(draft: Pick<CardinalDraft, 'puntos'>): number {
  return ATTRIBUTE_KEYS.reduce((sum, key) => sum + draft.puntos[key], 0);
}

export function draftAttributes(draft: CardinalDraft, creation: CreationContent): PlayerAttributes {
  const base = backgroundOf(draft, creation).atributos;
  return {
    pastoral: base.pastoral + draft.puntos.pastoral,
    gobierno: base.gobierno + draft.puntos.gobierno,
    diplomacia: base.diplomacia + draft.puntos.diplomacia,
    doctrina: base.doctrina + draft.puntos.doctrina,
  };
}

/** Borrador en blanco para una región y un trasfondo dados. */
export function createDraft(creation: CreationContent): CardinalDraft {
  const origin = creation.origenes[0];
  const background = creation.trasfondos[0];
  const tongue = origin?.lenguasMaternas[0];
  if (!origin || !background || !tongue) throw new Error('Contenido de creación incompleto');
  return {
    nombreSecular: '',
    edad: 70,
    origenRegional: origin.region,
    trasfondo: background.id,
    lenguaMaterna: tongue,
    idiomasElegidos: [],
    puntos: { pastoral: 0, gobierno: 0, diplomacia: 0, doctrina: 0 },
  };
}

/** Problemas que impiden sentar al cardenal en el Colegio. Lista vacía: válido. */
export function inspectDraft(draft: CardinalDraft, creation: CreationContent): DraftIssue[] {
  const issues: DraftIssue[] = [];
  const name = draft.nombreSecular.trim();
  if (name.length < NAME_MIN_LENGTH || name.length > NAME_MAX_LENGTH) issues.push('NOMBRE');

  if (!Number.isInteger(draft.edad) || draft.edad < PLAYER_AGE_MIN || draft.edad > PLAYER_AGE_MAX) {
    issues.push('EDAD');
  }

  const tongues = motherTonguesOf(draft, creation);
  if (tongues.length === 0) issues.push('ORIGEN');
  else if (!tongues.includes(draft.lenguaMaterna)) issues.push('LENGUA_MATERNA');

  const background = creation.trasfondos.find((b) => b.id === draft.trasfondo);
  if (!background) return [...issues, 'IDIOMAS', 'PUNTOS'];

  const granted = grantedLanguages(draft, creation);
  const chosen = draft.idiomasElegidos;
  const repeated = new Set(chosen).size !== chosen.length || chosen.some((l) => granted.includes(l));
  if (repeated || chosen.length > background.idiomasLibres) issues.push('IDIOMAS');

  const attributes = draftAttributes(draft, creation);
  const invalidPoints = ATTRIBUTE_KEYS.some(
    (key) =>
      !Number.isInteger(draft.puntos[key]) || draft.puntos[key] < 0 || attributes[key] > ATTRIBUTE_MAX,
  );
  if (invalidPoints || pointsSpent(draft) > creation.puntosLibres) issues.push('PUNTOS');

  return issues;
}

export function buildPlayer(draft: CardinalDraft, creation: CreationContent): PlayerProfile {
  const background = backgroundOf(draft, creation);
  const band = ageBandFor(draft.edad, creation);
  return {
    nombreSecular: draft.nombreSecular.trim(),
    origenRegional: draft.origenRegional,
    trasfondo: draft.trasfondo,
    edadInicial: draft.edad,
    idiomas: draftLanguages(draft, creation),
    atributos: draftAttributes(draft, creation),
    ambicionPercibida: clamp(background.ambicion + band.ambicion, 0, 100),
    pazInterior: clamp(background.pazInterior + band.pazInterior, 0, 100),
    saludFisica: clamp(band.salud, 0, 100),
    nombrePontificio: null,
    lema: null,
    residencia: null,
    escudo: null,
    signos: [],
  };
}

/** Disposición de partida de un cardenal hacia el jugador (-100 a 100). */
export function initialAffinity(
  player: PlayerProfile,
  cardinal: Cardinal,
  creation: CreationContent,
): number {
  const rules = creation.afinidad;
  const background = creation.trasfondos.find((b) => b.id === player.trasfondo);
  const shared = cardinal.idiomas.filter((l) => player.idiomas.includes(l)).length;

  let affinity = background?.afinidadBloques[cardinal.bloque] ?? 0;
  if (cardinal.region === player.origenRegional) affinity += rules.mismaRegion;
  affinity +=
    shared === 0
      ? rules.sinIdiomaComun
      : Math.min(shared, rules.maxIdiomasComunes) * rules.porIdiomaComun;
  return clamp(Math.round(affinity), -100, 100);
}

/**
 * Sienta al cardenal del jugador en el Colegio: fija su perfil, calcula cómo
 * lo recibe cada líder y abre las Congregaciones Generales.
 */
export function seatPlayer(state: GameState, draft: CardinalDraft, content: GameContent): GameState {
  if (state.conclave.stage !== 'CREATION') throw new Error('No es momento de crear al cardenal.');
  if (inspectDraft(draft, content.creation).length > 0) throw new Error('El cardenal no es válido.');

  const player = buildPlayer(draft, content.creation);
  return {
    ...state,
    player,
    world: {
      ...state.world,
      collegeOfCardinals: state.world.collegeOfCardinals.map((cardinal) => ({
        ...cardinal,
        afinidadJugador: initialAffinity(player, cardinal, content.creation),
      })),
    },
    conclave: { ...state.conclave, stage: 'CONGREGATIONS' },
    chronicle: [
      ...state.chronicle,
      {
        act: state.world.act,
        turn: state.world.turn,
        texto: content.chronicle.llegada.replace('{nombre}', player.nombreSecular),
      },
    ],
  };
}

import {
  BLOCS,
  type Bloc,
  type Cardinal,
  type CardinalReaction,
  type GameContent,
  type GameState,
  type LanguageId,
  type PlayerProfile,
  type SpeechChoices,
  type SpeechContent,
  type SpeechDurationDef,
  type SpeechOption,
  type SpeechReport,
} from '../types';

/** Discurso en las Congregaciones Generales: reglas puras, sin interfaz. */

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Un atributo de 5 deja el pasaje como está; cada punto pesa un 8 %. */
const attributeFactor = (score: number): number => 0.6 + 0.08 * score;

export function understands(cardinal: Pick<Cardinal, 'idiomas'>, language: LanguageId): boolean {
  return cardinal.idiomas.includes(language);
}

/** Cuántos líderes seguirían el discurso sin intérprete. */
export function countUnderstanding(cardinals: readonly Cardinal[], language: LanguageId): number {
  return cardinals.filter((c) => understands(c, language)).length;
}

/** Pasajes elegidos, en el orden de las secciones; `null` si falta alguno. */
export function chosenOptions(choices: SpeechChoices, speech: SpeechContent): SpeechOption[] | null {
  const picked: SpeechOption[] = [];
  for (const section of speech.secciones) {
    const option = section.opciones.find((o) => o.id === choices.pasajes[section.id]);
    if (!option) return null;
    picked.push(option);
  }
  return picked;
}

export function isSpeechReady(
  choices: SpeechChoices,
  player: PlayerProfile,
  speech: SpeechContent,
): boolean {
  return (
    chosenOptions(choices, speech) !== null &&
    player.idiomas.includes(choices.idioma) &&
    speech.duraciones.some((d) => d.id === choices.duracion)
  );
}

/** Acogida de cada bloque antes de considerar a cada oyente en particular. */
function blocReception(
  options: readonly SpeechOption[],
  duration: SpeechDurationDef,
  player: PlayerProfile,
): Record<Bloc, number> {
  const reception = Object.fromEntries(BLOCS.map((b) => [b, 0])) as Record<Bloc, number>;
  for (const option of options) {
    const strength = option.atributo ? attributeFactor(player.atributos[option.atributo]) : 1;
    for (const bloc of BLOCS) {
      const value = option.bloques[bloc] ?? 0;
      // El oficio del orador realza lo que agrada; lo que ofende, ofende igual.
      reception[bloc] += value > 0 ? value * strength * duration.alcance : value;
    }
  }
  for (const bloc of BLOCS) reception[bloc] += duration.bloques[bloc] ?? 0;
  return reception;
}

export interface SpeechOutcome {
  report: SpeechReport;
  affinities: Map<string, number>;
  ambicionPercibida: number;
  pazInterior: number;
}

/** Calcula el efecto del discurso sin tocar el estado. */
export function evaluateSpeech(
  state: GameState,
  choices: SpeechChoices,
  speech: SpeechContent,
): SpeechOutcome {
  const { player } = state;
  if (!player) throw new Error('No hay cardenal que pronuncie el discurso.');
  const options = chosenOptions(choices, speech);
  const duration = speech.duraciones.find((d) => d.id === choices.duracion);
  if (!options || !duration || !player.idiomas.includes(choices.idioma)) {
    throw new Error('El discurso está incompleto.');
  }

  const reception = blocReception(options, duration, player);
  const affinities = new Map<string, number>();
  const reactions: CardinalReaction[] = [];

  for (const cardinal of state.world.collegeOfCardinals) {
    const entendio = understands(cardinal, choices.idioma);
    let delta = reception[cardinal.bloque];
    if (delta < 0) delta *= speech.agravio[cardinal.personalidad.temperamento] ?? 1;
    if (!entendio) delta *= speech.factorInterprete;
    const next = clamp(Math.round(cardinal.afinidadJugador + delta), -100, 100);
    affinities.set(cardinal.id, next);
    reactions.push({ id: cardinal.id, delta: next - cardinal.afinidadJugador, entendio });
  }

  const reaccionBloques = Object.fromEntries(
    BLOCS.map((bloc) => {
      const members = state.world.collegeOfCardinals.filter((c) => c.bloque === bloc);
      const total = members.reduce(
        (sum, c) => sum + (reactions.find((r) => r.id === c.id)?.delta ?? 0),
        0,
      );
      return [bloc, members.length ? Math.round(total / members.length) : 0];
    }),
  ) as Record<Bloc, number>;

  const selfPortrait = options.some((o) => o.autorretrato === player.trasfondo);
  const ambition =
    options.reduce((sum, o) => sum + (o.ambicion ?? 0), 0) +
    duration.ambicion +
    (selfPortrait ? speech.ambicionAutorretrato : 0);

  const convictions = options.filter((o) => o.convicciones?.includes(player.trasfondo)).length;
  const peace =
    options.reduce((sum, o) => sum + (o.pazInterior ?? 0), 0) +
    (convictions > 0 ? convictions * speech.pazPorConviccion : speech.pazSinConviccion);

  const ambicionPercibida = clamp(player.ambicionPercibida + ambition, 0, 100);
  const pazInterior = clamp(player.pazInterior + peace, 0, 100);

  return {
    affinities,
    ambicionPercibida,
    pazInterior,
    report: {
      eleccion: { ...choices, pasajes: { ...choices.pasajes } },
      reaccionBloques,
      reaccionCardenales: reactions,
      ambicionDelta: ambicionPercibida - player.ambicionPercibida,
      pazDelta: pazInterior - player.pazInterior,
    },
  };
}

/** Pronuncia el discurso: aplica sus efectos y abre las vísperas del Cónclave. */
export function deliverSpeech(
  state: GameState,
  choices: SpeechChoices,
  content: GameContent,
): GameState {
  if (state.conclave.stage !== 'CONGREGATIONS' || !state.player) {
    throw new Error('No es momento de tomar la palabra.');
  }
  const outcome = evaluateSpeech(state, choices, content.speech);
  return {
    ...state,
    player: {
      ...state.player,
      ambicionPercibida: outcome.ambicionPercibida,
      pazInterior: outcome.pazInterior,
    },
    world: {
      ...state.world,
      collegeOfCardinals: state.world.collegeOfCardinals.map((cardinal) => ({
        ...cardinal,
        afinidadJugador: outcome.affinities.get(cardinal.id) ?? cardinal.afinidadJugador,
      })),
    },
    conclave: { ...state.conclave, stage: 'EVE', discurso: outcome.report },
    chronicle: [
      ...state.chronicle,
      { act: state.world.act, turn: state.world.turn, texto: content.chronicle.discurso },
    ],
  };
}

/**
 * Electores que hoy mirarían con buenos ojos al jugador: cada líder bien
 * dispuesto aporta su propio voto y los que arrastra; los tibios, la mitad.
 */
export function estimateSupport(cardinals: readonly Cardinal[]): number {
  const total = cardinals.reduce((sum, cardinal) => {
    const weight = cardinal.afinidadJugador >= 35 ? 1 : cardinal.afinidadJugador >= 20 ? 0.5 : 0;
    return sum + weight * (cardinal.votosArrastrados + 1);
  }, 0);
  return Math.round(total);
}

/** Afinidad media de un bloque hacia el jugador. */
export function blocAffinity(cardinals: readonly Cardinal[], bloc: Bloc): number {
  const members = cardinals.filter((c) => c.bloque === bloc);
  if (members.length === 0) return 0;
  return Math.round(members.reduce((sum, c) => sum + c.afinidadJugador, 0) / members.length);
}

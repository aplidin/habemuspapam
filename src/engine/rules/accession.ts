import {
  CURIA_POSTS,
  PLAYER_AGE_MAX,
  PLAYER_AGE_MIN,
  PLAYER_CANDIDATE,
  ARMS_CROSSES,
  CHARGES,
  PAPAL_CRESTS,
  PARTITIONS,
  TINCTURES,
  isLegibleArms,
  type PapalArms,
  type AccessionChoices,
  type GameContent,
  type GameState,
  type PlayerProfile,
} from '../types';
import { ATTRIBUTE_KEYS, ageBandFor } from './character';
import { applyEffects } from './effects';

/** Desenlace del Cónclave: aceptación, nombre pontificio y primer día. */

export const PAPAL_NAME_MIN = 2;
export const PAPAL_NAME_MAX = 30;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export type AccessionIssue = 'NOMBRE' | 'LEMA' | 'RESIDENCIA' | 'BENDICION' | 'ESCUDO' | 'SIGNOS';

const among = (list: readonly string[], value: unknown): boolean =>
  typeof value === 'string' && list.includes(value);

/** `true` si el escudo usa el vocabulario heráldico del juego y se lee bien. */
export function isValidPapalArms(arms: PapalArms | null | undefined): arms is PapalArms {
  if (!arms || !Array.isArray(arms.esmaltes) || arms.esmaltes.length !== 2) return false;
  return (
    among(PARTITIONS, arms.particion) &&
    arms.esmaltes.every((t) => among(TINCTURES, t)) &&
    among(CHARGES, arms.mueble) &&
    among(TINCTURES, arms.metal) &&
    among(ARMS_CROSSES, arms.cruz) &&
    among(PAPAL_CRESTS, arms.timbre) &&
    isLegibleArms(arms)
  );
}

/** Nombre pontificio que resulta de la elección, ya limpio. */
export function resolvePapalName(choices: AccessionChoices, content: GameContent): string {
  const def = content.accession.nombres.find((n) => n.id === choices.nombreId);
  if (!def) return '';
  return def.libre ? choices.nombrePropio.trim().replace(/\s+/g, ' ') : def.nombre;
}

export function inspectAccession(choices: AccessionChoices, content: GameContent): AccessionIssue[] {
  const { accession } = content;
  const issues: AccessionIssue[] = [];
  const name = resolvePapalName(choices, content);
  if (name.length < PAPAL_NAME_MIN || name.length > PAPAL_NAME_MAX) issues.push('NOMBRE');
  if (!accession.lemas.some((l) => l.id === choices.lemaId)) issues.push('LEMA');
  if (!accession.residencias.some((r) => r.id === choices.residencia)) issues.push('RESIDENCIA');
  if (!accession.bendiciones.some((b) => b.id === choices.bendicionId)) issues.push('BENDICION');
  if (!isValidPapalArms(choices.escudo)) issues.push('ESCUDO');
  const signs = Array.isArray(choices.signos) ? choices.signos : null;
  const known = signs?.every((id) => accession.signos.some((s) => s.id === id)) ?? false;
  if (!signs || !known || new Set(signs).size !== signs.length) issues.push('SIGNOS');
  return issues;
}

/**
 * «Acepto». El elegido toma nombre, lema y residencia, y da su primera
 * bendición. Cada elección mueve métricas, regiones y afinidades.
 */
export function acceptElection(
  state: GameState,
  choices: AccessionChoices,
  content: GameContent,
): GameState {
  if (state.conclave.stage !== 'TEARS' || !state.player) {
    throw new Error('Nadie ha preguntado aún si aceptas.');
  }
  if (inspectAccession(choices, content).length > 0) throw new Error('Falta completar la aceptación.');

  const { accession } = content;
  const picked = [
    accession.nombres.find((n) => n.id === choices.nombreId),
    accession.lemas.find((l) => l.id === choices.lemaId),
    accession.residencias.find((r) => r.id === choices.residencia),
    accession.bendiciones.find((b) => b.id === choices.bendicionId),
    accession.timbres[choices.escudo.timbre],
    ...(choices.signos.length === 0
      ? [accession.sinSignos]
      : accession.signos.filter((s) => choices.signos.includes(s.id))),
  ].filter((effect): effect is NonNullable<typeof effect> => effect !== undefined);

  const papalName = resolvePapalName(choices, content);
  const lema = accession.lemas.find((l) => l.id === choices.lemaId)?.lema ?? null;
  const next = applyEffects(state, picked);
  if (!next.player) throw new Error('No hay elegido.');

  return {
    ...next,
    player: {
      ...next.player,
      nombrePontificio: papalName,
      lema,
      residencia: choices.residencia,
      escudo: { ...choices.escudo, esmaltes: [choices.escudo.esmaltes[0], choices.escudo.esmaltes[1]] },
      signos: accession.signos.filter((s) => choices.signos.includes(s.id)).map((s) => s.id),
    },
    conclave: { ...next.conclave, stage: 'HABEMUS' },
    chronicle: [
      ...next.chronicle,
      {
        act: next.world.act,
        turn: next.world.turn,
        texto: content.chronicle.aceptacion.replace('{nombre}', papalName),
      },
    ],
  };
}

/**
 * «Asumir el espíritu del elegido»: otro cardenal ha ganado y el jugador
 * continúa la partida en su piel. El elegido deja el Colegio y su perfil
 * se construye a partir de lo que se sabe de él.
 */
export function assumeElected(state: GameState, content: GameContent): GameState {
  const { conclave } = state;
  const elected = state.world.collegeOfCardinals.find((c) => c.id === conclave.elegido);
  if (conclave.stage !== 'ELECTED_OTHER' || !elected || conclave.elegido === PLAYER_CANDIDATE) {
    throw new Error('No hay otro elegido cuyo espíritu asumir.');
  }

  const { creation, accession, rules } = content;
  const trasfondo = accession.espiritu[elected.bloque];
  const background = creation.trasfondos.find((b) => b.id === trasfondo);
  if (!background) throw new Error('Falta la trayectoria del elegido.');
  const age = clamp(elected.edad, PLAYER_AGE_MIN, PLAYER_AGE_MAX);
  const band = ageBandFor(age, creation);

  // Un elegido con oficio: cada talento un punto por encima de su trayectoria.
  const atributos = { ...background.atributos };
  for (const key of ATTRIBUTE_KEYS) atributos[key] = clamp(atributos[key] + 1, 1, 10);

  const player: PlayerProfile = {
    nombreSecular: elected.nombre,
    origenRegional: elected.region,
    trasfondo,
    edadInicial: age,
    idiomas: [...elected.idiomas],
    atributos,
    ambicionPercibida: clamp(background.ambicion + band.ambicion, 0, 100),
    pazInterior: clamp(Math.round((background.pazInterior + elected.personalidad.integridad) / 2), 0, 100),
    saludFisica: band.salud,
    nombrePontificio: null,
    lema: null,
    residencia: null,
    escudo: null,
    signos: [],
  };

  const cardinals = state.world.collegeOfCardinals
    .filter((c) => c.id !== elected.id)
    .map((c) => {
      const voted = conclave.intenciones[c.id] === elected.id ? accession.gratitudElectores : 0;
      return {
        ...c,
        afinidadJugador: clamp(rules.compat[c.bloque][elected.bloque] + voted, -100, 100),
        // Las promesas las hizo otro hombre: el nuevo Papa no las hereda.
        pactumDebt: [],
      };
    });

  // Si dirigía un dicasterio, su puesto queda vacante.
  const curia = { ...state.world.curiaAppointments };
  for (const post of CURIA_POSTS) {
    if (curia[post].titularId === elected.id) {
      curia[post] = { ...curia[post], titularId: null, titularNombre: '', estatus: 'VACANTE', rodaje: 0 };
    }
  }

  return {
    ...state,
    player,
    world: { ...state.world, collegeOfCardinals: cardinals, curiaAppointments: curia },
    conclave: {
      ...conclave,
      stage: 'TEARS',
      elegido: PLAYER_CANDIDATE,
      asumido: true,
      comprometidos: [],
    },
    chronicle: [
      ...state.chronicle,
      {
        act: state.world.act,
        turn: state.world.turn,
        texto: content.chronicle.espiritu.replace('{nombre}', elected.nombre),
      },
    ],
  };
}

/** Tras el Urbi et Orbi comienza el Acto II: la primera de catorce semanas. */
export function beginPontificate(state: GameState): GameState {
  if (state.conclave.stage !== 'HABEMUS' || state.world.act !== 'ACT_1_CONCLAVE') {
    throw new Error('El pontificado aún no puede comenzar.');
  }
  return { ...state, world: { ...state.world, act: 'ACT_2_HUNDRED_DAYS', turn: 1 } };
}

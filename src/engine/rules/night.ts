import {
  PLAYER_CANDIDATE,
  type Cardinal,
  type GameContent,
  type GameState,
  type NightAction,
  type NightEvent,
  type PlayerProfile,
} from '../types';
import { lastTally } from './conclave';

/** Noches en Casa Santa Marta: conversaciones y pactos. Reglas puras. */

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export type NightBlock = 'SIN_ACCIONES' | 'YA_VISITADO' | 'SIN_LENGUA' | 'YA_COMPROMETIDO' | 'YA_TE_APOYA';

export interface NightOption {
  accion: NightAction;
  /** `null` si puede hacerse; si no, el motivo. */
  bloqueo: NightBlock | null;
}

export interface NightRequest {
  accion: NightAction;
  cardinalId: string | null;
  /** Candidato que se recomienda (solo RECOMENDAR). */
  candidato: string | null;
}

export function sharesLanguage(player: PlayerProfile, cardinal: Pick<Cardinal, 'idiomas'>): boolean {
  return cardinal.idiomas.some((language) => player.idiomas.includes(language));
}

const CONVERSATIONS: readonly NightAction[] = ['ESCUCHAR', 'PEDIR_APOYO', 'RECOMENDAR', 'PACTO'];

/** Qué puede intentarse esta noche con un cardenal, y por qué no lo demás. */
export function nightOptions(state: GameState, cardinalId: string): NightOption[] {
  const { player, conclave } = state;
  const cardinal = state.world.collegeOfCardinals.find((c) => c.id === cardinalId);
  if (!player || !cardinal) return [];

  const general: NightBlock | null =
    conclave.noche.acciones <= 0
      ? 'SIN_ACCIONES'
      : conclave.noche.eventos.some((e) => e.cardinalId === cardinalId)
        ? 'YA_VISITADO'
        : null;
  const committed = conclave.comprometidos.includes(cardinalId);
  const supportsPlayer = conclave.intenciones[cardinalId] === PLAYER_CANDIDATE;
  const speaks = sharesLanguage(player, cardinal);

  return CONVERSATIONS.map((accion) => {
    let bloqueo: NightBlock | null = general;
    if (!bloqueo) {
      if (accion === 'PEDIR_APOYO' && supportsPlayer) bloqueo = committed ? 'YA_COMPROMETIDO' : 'YA_TE_APOYA';
      if (accion === 'RECOMENDAR' && committed) bloqueo = 'YA_COMPROMETIDO';
      if (accion === 'PACTO') bloqueo = committed ? 'YA_COMPROMETIDO' : speaks ? null : 'SIN_LENGUA';
    }
    return { accion, bloqueo };
  });
}

/** Ejecuta una acción de la noche y devuelve el nuevo estado. */
export function performNightAction(
  state: GameState,
  request: NightRequest,
  content: GameContent,
): GameState {
  const { player, conclave } = state;
  if (conclave.stage !== 'NIGHT' || !player) throw new Error('No es de noche en Santa Marta.');
  if (conclave.noche.acciones <= 0) throw new Error('La noche no da para más.');
  const rules = content.rules.noche;
  const turn = state.world.turn;

  let ambition = player.ambicionPercibida;
  let peace = player.pazInterior;
  let leakRisk = state.world.metrics.riesgoFiltracionVatileaks;
  let cardinals = state.world.collegeOfCardinals;
  const intenciones = { ...conclave.intenciones };
  const comprometidos = [...conclave.comprometidos];
  const conocidos = new Set(conclave.conocidos);
  const event: NightEvent = {
    cardinalId: request.cardinalId,
    accion: request.accion,
    exito: true,
    candidato: null,
    filtrado: false,
  };

  if (request.accion === 'ORAR') {
    event.cardinalId = null;
    peace += rules.orar.pazInterior;
    ambition += rules.orar.ambicion;
  } else {
    const cardinal = cardinals.find((c) => c.id === request.cardinalId);
    if (!cardinal) throw new Error('Ese cardenal no está en Santa Marta.');
    const option = nightOptions(state, cardinal.id).find((o) => o.accion === request.accion);
    if (!option || option.bloqueo) throw new Error('Esa conversación no es posible esta noche.');

    const speaks = sharesLanguage(player, cardinal);
    const barrier = speaks ? 0 : rules.sinLengua;
    const indiscreet = cardinal.personalidad.discrecion < rules.discrecionMinima;
    let affinity = cardinal.afinidadJugador;
    let debts = cardinal.pactumDebt;
    conocidos.add(cardinal.id);

    const leak = () => {
      event.filtrado = true;
      ambition += rules.filtracionAmbicion;
      leakRisk += rules.filtracionRiesgo;
    };

    switch (request.accion) {
      case 'ESCUCHAR': {
        const warmth = rules.escuchar.afinidad + player.atributos.pastoral * rules.escuchar.porPastoral;
        affinity += Math.round(speaks ? warmth : warmth / 2);
        break;
      }
      case 'PEDIR_APOYO': {
        const overreach = ambition > content.conclave.umbralAmbicion ? content.rules.castigoAmbicion : 0;
        const score =
          affinity +
          player.atributos.diplomacia * rules.pedir.porDiplomacia +
          (lastTally(conclave)[PLAYER_CANDIDATE] ?? 0) * rules.pedir.porVoto +
          barrier -
          overreach;
        event.exito = score >= rules.pedir.umbral;
        ambition += rules.pedir.ambicion;
        if (event.exito) {
          intenciones[cardinal.id] = PLAYER_CANDIDATE;
          affinity += rules.pedir.afinidadExito;
        } else {
          affinity += rules.pedir.afinidadFallo;
          ambition += rules.pedir.ambicionFallo;
          if (indiscreet) leak();
        }
        break;
      }
      case 'RECOMENDAR': {
        const candidate = cardinals.find((c) => c.id === request.candidato);
        if (!candidate) throw new Error('Hay que recomendar a un cardenal concreto.');
        const score =
          affinity +
          player.atributos.diplomacia * rules.recomendar.porDiplomacia +
          content.rules.compat[cardinal.bloque][candidate.bloque] +
          barrier;
        event.candidato = candidate.id;
        event.exito = score >= rules.recomendar.umbral;
        if (event.exito) intenciones[cardinal.id] = candidate.id;
        ambition += rules.recomendar.ambicion;
        peace += rules.recomendar.pazInterior;
        break;
      }
      case 'PACTO': {
        event.exito = cardinal.personalidad.integridad <= rules.pacto.integridadMaxima;
        if (event.exito) {
          const offer = content.rules.pactos[cardinal.bloque];
          intenciones[cardinal.id] = PLAYER_CANDIDATE;
          comprometidos.push(cardinal.id);
          debts = [
            ...debts,
            {
              id: `pacto-${cardinal.id}-${turn}`,
              tipo: offer.tipo,
              descripcion: offer.descripcion,
              contraidaEnTurno: turn,
              ilicita: offer.ilicita,
              saldada: false,
            },
          ];
          peace += rules.pacto.pazInterior;
          ambition += rules.pacto.ambicion;
        } else {
          affinity += rules.pacto.rechazoAfinidad;
          ambition += rules.pacto.rechazoAmbicion;
        }
        if (indiscreet) leak();
        break;
      }
    }

    cardinals = cardinals.map((c) =>
      c.id === cardinal.id
        ? { ...c, afinidadJugador: clamp(Math.round(affinity), -100, 100), pactumDebt: debts }
        : c,
    );
  }

  return {
    ...state,
    player: {
      ...player,
      ambicionPercibida: clamp(Math.round(ambition), 0, 100),
      pazInterior: clamp(Math.round(peace), 0, 100),
    },
    world: {
      ...state.world,
      collegeOfCardinals: cardinals,
      metrics: { ...state.world.metrics, riesgoFiltracionVatileaks: clamp(leakRisk, 0, 100) },
    },
    conclave: {
      ...conclave,
      intenciones,
      comprometidos,
      conocidos: [...conocidos],
      noche: { acciones: conclave.noche.acciones - 1, eventos: [...conclave.noche.eventos, event] },
    },
  };
}

/** Deudas contraídas en el Cónclave que aún no se han saldado. */
export function pendingDebts(state: GameState): { cardinal: Cardinal; descripcion: string; ilicita: boolean }[] {
  return state.world.collegeOfCardinals.flatMap((cardinal) =>
    cardinal.pactumDebt
      .filter((debt) => !debt.saldada)
      .map((debt) => ({ cardinal, descripcion: debt.descripcion, ilicita: debt.ilicita })),
  );
}

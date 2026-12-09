import { informedFactor } from './info';
import {
  CRISIS_TRACKS,
  type AudienceDef,
  type CrisisActionDef,
  type CrisisOutcomeDef,
  type CrisisState,
  type CrisisTrack,
  type Effect,
  type EncyclicalState,
  type GameContent,
  type GameState,
  type HundredDaysState,
  type RegionId,
  type ReportEntry,
} from '../types';
import { clamp, deskOf, scaleEffect, spendBlocks, talentFactor } from './deskCore';
import { applyEffects } from './effects';
import { createRng } from './rng';

/**
 * El mundo visto desde el Escritorio: mapa regional, audiencias privadas,
 * primera encíclica y gran crisis internacional. Reglas puras.
 */

/* ---------- Ciclo semanal ---------- */

/** Lo que se pone a cero cada lunes. */
export function freshWeekState(): Pick<HundredDaysState, 'regionesAtendidas' | 'cardenalesRecibidos' | 'audiencia'> {
  return { regionesAtendidas: [], cardenalesRecibidos: [], audiencia: null };
}

function pickAudience(state: GameState, content: GameContent, desk: HundredDaysState): AudienceDef | null {
  const week = state.world.turn;
  const pool = content.audiences
    .filter((a) => week >= a.desde && week <= a.hasta && !desk.audienciasVistas.includes(a.id))
    .sort((a, b) => a.id.localeCompare(b.id));
  if (pool.length === 0) return null;
  const rng = createRng(state.rngSeed, 2000 + week);
  return pool[Math.floor(rng() * pool.length)] ?? null;
}

/**
 * Abre la semana en curso: nueva solicitud de audiencia, y la crisis
 * internacional estalla o sube de nivel si toca.
 */
export function beginWeek(state: GameState, content: GameContent, chronicle: readonly string[]): GameState {
  const desk = state.hundredDays;
  if (!desk) return state;
  const week = state.world.turn;
  const { crisis: def } = content;
  const parte: ReportEntry[] = [...desk.parte];
  const texts = [...chronicle];

  let crisis = desk.crisis ? { ...desk.crisis, actuado: false } : null;
  if (!crisis && week === def.desde) {
    crisis = {
      id: def.id,
      puntos: { DIPLOMATICA: 0, PUBLICA: 0, CANONICA: 0 },
      acciones: [],
      actuado: false,
      desenlace: null,
    };
    texts.push(content.chronicle.crisisEstalla.replace('{titulo}', def.titulo));
  }
  if (crisis && !crisis.desenlace && def.etapas.some((stage) => stage.semana === week)) {
    parte.push({ clave: 'CRISIS_ETAPA', ref: String(week) });
  }

  const audience = pickAudience(state, content, desk);
  return {
    ...state,
    hundredDays: {
      ...desk,
      ...freshWeekState(),
      parte,
      crisis,
      audiencia: audience?.id ?? null,
      audienciasVistas: audience ? [...desk.audienciasVistas, audience.id] : desk.audienciasVistas,
    },
    chronicle: [
      ...state.chronicle,
      ...texts.map((texto) => ({ act: state.world.act, turn: week, texto })),
    ],
  };
}

export interface WeekEnd {
  effects: Effect[];
  report: ReportEntry[];
  desk: Partial<HundredDaysState>;
  chronicle: string[];
}

/** Lo que el mundo cobra al cerrar la semana. No modifica el estado. */
export function endWeek(state: GameState, content: GameContent): WeekEnd {
  const desk = deskOf(state);
  const week = state.world.turn;
  const result: WeekEnd = { effects: [], report: [], desk: { audiencia: null }, chronicle: [] };

  const waiting = content.audiences.find((a) => a.id === desk.audiencia);
  if (waiting) {
    result.effects.push(waiting.siNoSeRecibe);
    result.report.push({ clave: 'AUDIENCIA_DESATENDIDA', ref: waiting.id });
  }

  const { crisis } = desk;
  if (crisis && !crisis.desenlace) {
    const def = content.crisis;
    result.effects.push(def.desgaste);
    if (!crisis.actuado) {
      result.effects.push(def.silencio);
      result.report.push({ clave: 'CRISIS_SILENCIO', ref: null });
    }
    if (week >= def.hasta) {
      const outcome = crisisOutcome(crisis, content);
      result.effects.push(outcome.efecto);
      result.report.push({ clave: 'CRISIS_DESENLACE', ref: outcome.id });
      result.desk.crisis = { ...crisis, desenlace: outcome.id };
      result.chronicle.push(content.chronicle.crisisDesenlace.replace('{titulo}', outcome.titulo));
    }
  }
  return result;
}

/* ---------- Mapa regional ---------- */

/** Dedica un bloque a una región con uno de los gestos disponibles. */
export function attendRegion(
  state: GameState,
  region: RegionId,
  actionId: string,
  content: GameContent,
): GameState {
  const desk = deskOf(state);
  const action = content.regionActions.find((a) => a.id === actionId);
  if (!action) throw new Error('Ese gesto no existe.');
  if (desk.regionesAtendidas.includes(region)) {
    throw new Error('Ya has dedicado tiempo a esa región esta semana.');
  }
  const factor = talentFactor(state, action.atributo) * informedFactor(state, region, content);
  const local = scaleEffect({ regiones: { [region]: action.efectoRegion } }, factor);
  const applied = applyEffects(spendBlocks(state), [local, action.efecto]);
  const current = deskOf(applied);
  return {
    ...applied,
    hundredDays: { ...current, regionesAtendidas: [...current.regionesAtendidas, region] },
  };
}

/* ---------- Audiencias privadas ---------- */

/** Recibe al visitante de la semana con una de las actitudes posibles. */
export function receiveAudience(state: GameState, optionId: string, content: GameContent): GameState {
  const desk = deskOf(state);
  const audience = content.audiences.find((a) => a.id === desk.audiencia);
  const option = audience?.opciones.find((o) => o.id === optionId);
  if (!audience || !option) throw new Error('No hay nadie esperando en la antecámara.');
  const applied = applyEffects(spendBlocks(state), [option.efecto]);
  return { ...applied, hundredDays: { ...deskOf(applied), audiencia: null } };
}

/** Llama a un cardenal a una audiencia a solas: mejora el trato y, si es prefecto, su lealtad. */
export function receiveCardinal(state: GameState, cardinalId: string, content: GameContent): GameState {
  const desk = deskOf(state);
  const { player } = state;
  const cardinal = state.world.collegeOfCardinals.find((c) => c.id === cardinalId);
  if (!cardinal || !player) throw new Error('Ese cardenal no está en Roma.');
  if (desk.cardenalesRecibidos.includes(cardinalId)) {
    throw new Error('Ya le has recibido esta semana.');
  }
  const rules = content.desk.audienciaCardenal;
  const warmth = Math.round(rules.afinidad + player.atributos.pastoral * rules.porPastoral);
  const spent = spendBlocks(state);
  const curia = { ...spent.world.curiaAppointments };
  for (const post of Object.keys(curia) as (keyof typeof curia)[]) {
    const seat = curia[post];
    if (seat.titularId === cardinalId) {
      curia[post] = { ...seat, lealtad: clamp(seat.lealtad + rules.lealtad, 0, 100) };
    }
  }
  const current = deskOf(spent);
  return {
    ...spent,
    world: {
      ...spent.world,
      curiaAppointments: curia,
      collegeOfCardinals: spent.world.collegeOfCardinals.map((c) =>
        c.id === cardinalId ? { ...c, afinidadJugador: clamp(c.afinidadJugador + warmth, -100, 100) } : c,
      ),
    },
    hundredDays: { ...current, cardenalesRecibidos: [...current.cardenalesRecibidos, cardinalId] },
  };
}

/* ---------- Primera encíclica ---------- */

export type EncyclicalPhase =
  | 'SIN_TEMA'
  | 'DECIDIR_REDACCION'
  | 'DECIDIR_ALCANCE'
  | 'BORRADOR'
  | 'LISTA'
  | 'PUBLICADA';

/** En qué punto está el proyecto y qué pide del Papa. */
export function encyclicalPhase(letter: EncyclicalState, content: GameContent): EncyclicalPhase {
  const rules = content.encyclical;
  if (letter.publicada) return 'PUBLICADA';
  if (!letter.tema) return 'SIN_TEMA';
  if (letter.progreso >= rules.umbralRedaccion && !letter.redaccion) return 'DECIDIR_REDACCION';
  if (letter.progreso >= rules.umbralAlcance && !letter.alcance) return 'DECIDIR_ALCANCE';
  return letter.progreso >= rules.sesiones ? 'LISTA' : 'BORRADOR';
}

export type EncyclicalDecision = 'tema' | 'redaccion' | 'alcance';

/** Fija una decisión del proyecto. No cuesta tiempo, pero no tiene vuelta atrás. */
export function decideEncyclical(
  state: GameState,
  decision: EncyclicalDecision,
  optionId: string,
  content: GameContent,
): GameState {
  const desk = deskOf(state);
  const letter = desk.enciclica;
  const phase = encyclicalPhase(letter, content);
  const expected: Record<EncyclicalDecision, EncyclicalPhase> = {
    tema: 'SIN_TEMA',
    redaccion: 'DECIDIR_REDACCION',
    alcance: 'DECIDIR_ALCANCE',
  };
  const options = {
    tema: content.encyclical.temas,
    redaccion: content.encyclical.redacciones,
    alcance: content.encyclical.alcances,
  }[decision];
  if (phase !== expected[decision] || !options.some((o) => o.id === optionId)) {
    throw new Error('Esa decisión no toca ahora.');
  }
  return { ...state, hundredDays: { ...desk, enciclica: { ...letter, [decision]: optionId } } };
}

/** Una sesión de trabajo en el borrador. Cuesta un bloque. */
export function workOnEncyclical(state: GameState, content: GameContent): GameState {
  const desk = deskOf(state);
  if (encyclicalPhase(desk.enciclica, content) !== 'BORRADOR') {
    throw new Error('El borrador no puede avanzar ahora.');
  }
  const spent = spendBlocks(state);
  const current = deskOf(spent);
  return {
    ...spent,
    hundredDays: { ...current, enciclica: { ...current.enciclica, progreso: current.enciclica.progreso + 1 } },
  };
}

/** Promulga la encíclica. Cuesta un bloque y aplica todo su efecto. */
export function publishEncyclical(state: GameState, content: GameContent): GameState {
  const desk = deskOf(state);
  const letter = desk.enciclica;
  const { temas, redacciones, alcances } = content.encyclical;
  const theme = temas.find((t) => t.id === letter.tema);
  const drafting = redacciones.find((r) => r.id === letter.redaccion);
  const reach = alcances.find((a) => a.id === letter.alcance);
  if (encyclicalPhase(letter, content) !== 'LISTA' || !theme || !drafting || !reach) {
    throw new Error('La encíclica aún no está lista.');
  }
  const strength = talentFactor(state, theme.atributo) * (reach.intensidad ?? 1);
  const applied = applyEffects(spendBlocks(state), [
    scaleEffect(theme.efecto, strength),
    drafting.efecto,
    reach.efecto,
  ]);
  const current = deskOf(applied);
  return {
    ...applied,
    hundredDays: { ...current, enciclica: { ...current.enciclica, publicada: true } },
    chronicle: [
      ...applied.chronicle,
      {
        act: applied.world.act,
        turn: applied.world.turn,
        texto: content.chronicle.enciclica.replace('{titulo}', theme.titulo),
      },
    ],
  };
}

/* ---------- Gran crisis internacional ---------- */

export type CrisisBlock = 'AUN_NO' | 'YA_HECHA' | 'YA_ACTUASTE' | 'SIN_TIEMPO';

export interface CrisisOption {
  def: CrisisActionDef;
  bloqueo: CrisisBlock | null;
}

/** Qué puede hacer el Papa esta semana ante la crisis, y por qué no lo demás. */
export function crisisOptions(state: GameState, content: GameContent): CrisisOption[] {
  const desk = state.hundredDays;
  const crisis = desk?.crisis;
  if (!desk || !crisis || crisis.desenlace) return [];
  const week = state.world.turn;
  return content.crisis.acciones.map((def) => {
    let bloqueo: CrisisBlock | null = null;
    if (week < def.desde) bloqueo = 'AUN_NO';
    else if (def.unaVez && crisis.acciones.some((a) => a.accion === def.id)) bloqueo = 'YA_HECHA';
    else if (crisis.actuado) bloqueo = 'YA_ACTUASTE';
    else if (desk.bloques < def.bloques) bloqueo = 'SIN_TIEMPO';
    return { def, bloqueo };
  });
}

/** El Papa mueve ficha en la crisis: una sola acción por semana. */
export function takeCrisisAction(state: GameState, actionId: string, content: GameContent): GameState {
  deskOf(state);
  const option = crisisOptions(state, content).find((o) => o.def.id === actionId);
  if (!option || option.bloqueo) throw new Error('Esa vía no está abierta esta semana.');
  const { def } = option;

  let factor = talentFactor(state, def.atributo);
  if (def.usaSecretario) {
    const seat = state.world.curiaAppointments.SECRETARIO_DE_ESTADO;
    const penalty = seat.rodaje > 0 ? content.desk.curia.relevo.penalizacionRodaje : 0;
    const competence = seat.estatus === 'VACANTE' ? 0 : clamp(seat.competencia - penalty, 0, 100);
    factor *= 0.75 + competence / 250;
  }
  const applied = applyEffects(spendBlocks(state, def.bloques), [def.efecto]);
  const desk = deskOf(applied);
  const crisis = desk.crisis;
  if (!crisis) throw new Error('No hay crisis abierta.');
  const next: CrisisState = {
    ...crisis,
    actuado: true,
    puntos: { ...crisis.puntos, [def.via]: crisis.puntos[def.via] + Math.round(def.puntos * factor) },
    acciones: [...crisis.acciones, { semana: applied.world.turn, accion: def.id }],
  };
  return { ...applied, hundredDays: { ...desk, crisis: next } };
}

/** Vía que hoy decidiría el desenlace, si alguna ha madurado lo bastante. */
export function leadingTrack(crisis: CrisisState, content: GameContent): CrisisTrack | null {
  let best: CrisisTrack | null = null;
  for (const track of CRISIS_TRACKS) {
    if (crisis.puntos[track] < content.crisis.umbral) continue;
    if (best === null || crisis.puntos[track] > crisis.puntos[best]) best = track;
  }
  return best;
}

/** Desenlace al que conduce el estado actual de la crisis. */
export function crisisOutcome(crisis: CrisisState, content: GameContent): CrisisOutcomeDef {
  const track = leadingTrack(crisis, content);
  const outcome =
    content.crisis.desenlaces.find((o) => o.via === track) ??
    content.crisis.desenlaces.find((o) => o.via === null);
  if (!outcome) throw new Error('La crisis no tiene desenlace por defecto.');
  return outcome;
}

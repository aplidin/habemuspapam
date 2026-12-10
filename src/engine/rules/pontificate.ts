import { settleConstitution } from './constitution';
import { settlePhone } from './phone';
import { settleHousehold } from './household';
import { flushEvents, settleGovernance } from './governance';
import { informedFactor, settleInfo } from './info';
import { settleEconomy } from './economy';
import {
  CURIA_POSTS,
  METRIC_IDS,
  REGION_IDS,
  type CardinalCandidate,
  type Effect,
  type GameContent,
  type GameState,
  type MatterTemplate,
  type MetricId,
  type PontificateState,
  type QuarterMatter,
  type RegionId,
  type RegionState,
  type ReportEntry,
} from '../types';

export { spend as spendQuarterBlocks, pontOf };
import { clamp, scaleEffect, talentFactor } from './deskCore';
import { applyEffects } from './effects';
import { createRng } from './rng';

/** Acto III: el pontificado pleno, trimestre a trimestre. Reglas puras. */

/** En estos indicadores, un valor alto es el problema. */
const HIGH_IS_BAD: ReadonlySet<string> = new Set(['tensionDoctrinal', 'riesgoFiltracionVatileaks']);

/* ---------- Tiempo y edad ---------- */

export function quarterOf(turn: number): { anio: number; trimestre: number } {
  const index = Math.max(1, turn) - 1;
  return { anio: Math.floor(index / 4) + 1, trimestre: (index % 4) + 1 };
}

/** Edad del Papa en un turno del Acto III. */
export function popeAge(state: GameState): number {
  return (state.player?.edadInicial ?? 0) + quarterOf(state.world.turn).anio - 1;
}

/** Salud máxima que el cuerpo del Papa puede alcanzar a su edad. */
export function healthCeiling(age: number, content: GameContent): number {
  const { desde, porAnio } = content.pontificate.techoSalud;
  return clamp(100 - Math.max(0, age - desde + 1) * porAnio, 0, 100);
}

/** Bloques de tiempo de que dispone el Papa según su salud y su edad. */
export function blocksFor(state: GameState, content: GameContent): number {
  const rules = content.pontificate;
  const health = state.player?.saludFisica ?? 0;
  let blocks = rules.bloquesBase;
  const loss = rules.mermaSalud.filter((step) => health < step.bajo).map((step) => step.menos);
  blocks -= loss.length > 0 ? Math.max(...loss) : 0;
  if (popeAge(state) >= rules.mermaEdad.desde) blocks -= rules.mermaEdad.menos;
  return Math.max(rules.bloquesMinimos, blocks);
}

function pontOf(state: GameState): PontificateState {
  if (state.world.act !== 'ACT_3_PONTIFICATE' || !state.pontificate || !state.player) {
    throw new Error('El pontificado pleno aún no ha comenzado.');
  }
  if (state.pontificate.fin) throw new Error('El pontificado ha terminado.');
  return state.pontificate;
}

function spend(state: GameState, blocks = 1): GameState {
  const pont = pontOf(state);
  if (pont.viaje) throw new Error('Estás de viaje: la prensa espera en el avión.');
  if (pont.bloques < blocks) throw new Error('No te queda tiempo suficiente este trimestre.');
  return { ...state, pontificate: { ...pont, bloques: pont.bloques - blocks } };
}

/* ---------- Asunto del trimestre ---------- */

/** Gravedad de un valor: cuánto se aleja, hacia lo malo, del umbral de problema. */
function severity(key: string, value: number, threshold: number): number {
  return HIGH_IS_BAD.has(key) ? value - (100 - threshold) : threshold - value;
}

/** Elige el asunto del trimestre entre lo que peor va, sin repetir el anterior. */
function pickMatter(state: GameState, content: GameContent, last: string | null): QuarterMatter | null {
  const threshold = content.pontificate.umbralProblema;
  const problems: { matter: QuarterMatter; weight: number }[] = [];
  const add = (template: MatterTemplate, region: RegionId | null, value: number) => {
    const weight = severity(template.motivo, value, threshold);
    const key = `${template.id}:${region ?? ''}`;
    if (key !== last) problems.push({ matter: { plantilla: template.id, region }, weight });
  };
  for (const template of content.matters) {
    if ((METRIC_IDS as readonly string[]).includes(template.motivo)) {
      add(template, null, state.world.metrics[template.motivo as MetricId]);
    } else {
      for (const region of REGION_IDS) {
        add(template, region, state.world.regions[region][template.motivo as keyof RegionState]);
      }
    }
  }
  if (problems.length === 0) return null;
  // De entre los cuatro frentes más graves, el azar de la partida decide cuál estalla.
  const worst = problems.sort((a, b) => b.weight - a.weight).slice(0, 4);
  const rng = createRng(state.rngSeed, 3000 + state.world.turn);
  return worst[Math.floor(rng() * worst.length)]?.matter ?? null;
}

const matterKey = (matter: QuarterMatter | null): string | null =>
  matter ? `${matter.plantilla}:${matter.region ?? ''}` : null;

function regional(region: RegionId | null, change: Partial<RegionState> | undefined): Effect {
  return region && change ? { regiones: { [region]: change } } : {};
}

/** Firma una de las opciones del asunto del trimestre. Cuesta un bloque. */
export function resolveMatter(state: GameState, optionId: string, content: GameContent): GameState {
  const pont = pontOf(state);
  const template = content.matters.find((m) => m.id === pont.asunto?.plantilla);
  const option = template?.opciones.find((o) => o.id === optionId);
  if (!pont.asunto || !template || !option) throw new Error('No hay ningún asunto pendiente.');
  const applied = applyEffects(spend(state), [
    option.efecto,
    regional(pont.asunto.region, option.efectoRegion),
  ]);
  return { ...applied, pontificate: { ...pontOf(applied), asunto: null } };
}

/* ---------- Breviario ---------- */

export function prayInQuarter(state: GameState, content: GameContent): GameState {
  const applied = applyEffects(spend(state), [content.pontificate.oracion]);
  return { ...applied, pontificate: { ...pontOf(applied), oracion: true } };
}

export function restInQuarter(state: GameState, content: GameContent): GameState {
  return applyEffects(spend(state), [content.pontificate.descanso]);
}

/* ---------- Viajes apostólicos ---------- */

/** Salud que cuesta hoy un viaje apostólico. */
export function tripHealthCost(state: GameState, content: GameContent): number {
  const rules = content.pontificate.viaje;
  return rules.salud + (popeAge(state) >= rules.edadFragil ? rules.saludExtra : 0);
}

/** Emprende un viaje: visita la región y sube al avión, donde espera la prensa. */
export function startTrip(state: GameState, region: RegionId, content: GameContent): GameState {
  const pont = pontOf(state);
  if (pont.viajeHecho) throw new Error('Ya has viajado este trimestre.');
  const rules = content.pontificate.viaje;
  const visit = scaleEffect(
    { regiones: { [region]: rules.efectoRegion } },
    talentFactor(state, rules.atributo) * informedFactor(state, region, content),
  );
  const applied = applyEffects(spend(state, rules.bloques), [
    visit,
    { saludFisica: -tripHealthCost(state, content) },
  ]);

  const rng = createRng(state.rngSeed, 4000 + state.world.turn);
  const deck = content.press
    .map((question) => ({ id: question.id, order: rng() }))
    .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id))
    .slice(0, rules.preguntas)
    .map((entry) => entry.id);

  const current = pontOf(applied);
  return {
    ...applied,
    pontificate: {
      ...current,
      viajeHecho: true,
      viaje: { region, preguntas: deck, respuestas: [] },
      viajes: [...current.viajes, { region, turno: state.world.turn }],
    },
    chronicle: [
      ...applied.chronicle,
      { act: applied.world.act, turn: applied.world.turn, texto: content.chronicle.viaje },
    ],
  };
}

/** Pregunta de prensa que toca responder; `null` si no hay rueda de prensa abierta. */
export function currentQuestionId(pont: PontificateState): string | null {
  return pont.viaje?.preguntas[pont.viaje.respuestas.length] ?? null;
}

/** Responde a la pregunta en curso. Tras la última, el avión aterriza en Roma. */
export function answerPress(state: GameState, optionId: string, content: GameContent): GameState {
  const pont = pontOf(state);
  const trip = pont.viaje;
  const question = content.press.find((q) => q.id === currentQuestionId(pont));
  const option = question?.opciones.find((o) => o.id === optionId);
  if (!trip || !question || !option) throw new Error('Nadie te ha preguntado nada.');
  const applied = applyEffects(state, [option.efecto]);
  const answers = [...trip.respuestas, optionId];
  const landed = answers.length >= trip.preguntas.length;
  return {
    ...applied,
    pontificate: { ...pontOf(applied), viaje: landed ? null : { ...trip, respuestas: answers } },
  };
}

/* ---------- Consistorios ---------- */

/** Obispos que aún pueden recibir el capelo. */
export function availableCandidates(state: GameState, content: GameContent): CardinalCandidate[] {
  const created = new Set(state.pontificate?.creados.map((c) => c.id) ?? []);
  return content.candidates.filter((c) => !created.has(c.id));
}

/** Celebra un consistorio y crea cardenales: los electores del próximo cónclave. */
export function holdConsistory(
  state: GameState,
  candidateIds: readonly string[],
  content: GameContent,
): GameState {
  const pont = pontOf(state);
  const rules = content.pontificate.consistorio;
  if (pont.consistorioHecho) throw new Error('Ya has celebrado consistorio este año.');
  const unique = [...new Set(candidateIds)];
  const available = availableCandidates(state, content);
  const chosen = unique.flatMap((id) => available.find((c) => c.id === id) ?? []);
  if (chosen.length === 0 || chosen.length !== unique.length || chosen.length > rules.maximo) {
    throw new Error(`Un consistorio crea entre 1 y ${rules.maximo} cardenales disponibles.`);
  }

  const effects: Effect[] = chosen.map((candidate) => ({
    bloques: { [candidate.bloque]: rules.afinidadBloque },
    regiones: { [candidate.region]: { vitalidadVocacional: rules.vitalidadRegion } },
  }));
  const applied = applyEffects(spend(state, rules.bloques), effects);
  const current = pontOf(applied);
  return {
    ...applied,
    pontificate: {
      ...current,
      consistorioHecho: true,
      creados: [
        ...current.creados,
        ...chosen.map((c) => ({ id: c.id, nombre: c.nombre, region: c.region, bloque: c.bloque, turno: state.world.turn })),
      ],
    },
    chronicle: [
      ...applied.chronicle,
      {
        act: applied.world.act,
        turn: applied.world.turn,
        texto: content.chronicle.consistorio.replace('{n}', String(chosen.length)),
      },
    ],
  };
}

/* ---------- Comienzo y cierre de trimestre ---------- */

function openQuarter(state: GameState, content: GameContent, base: PontificateState): GameState {
  const blocks = blocksFor(state, content);
  const matter = pickMatter(state, content, base.ultimoAsunto);
  return {
    ...state,
    pontificate: {
      ...base,
      bloques: blocks,
      bloquesTotales: blocks,
      oracion: false,
      viajeHecho: false,
      viaje: null,
      asamblea: base.asamblea ? { ...base.asamblea, avanzado: false } : null,
      asunto: matter,
      ultimoAsunto: matterKey(matter) ?? base.ultimoAsunto,
    },
  };
}

/** Termina el Acto II y comienza el pontificado pleno. */
export function beginActThree(state: GameState, content: GameContent): GameState {
  if (state.world.act !== 'ACT_2_HUNDRED_DAYS' || !state.hundredDays?.cerrado || !state.player) {
    throw new Error('Los cien días aún no han terminado.');
  }
  const next: GameState = {
    ...state,
    world: { ...state.world, act: 'ACT_3_PONTIFICATE', turn: 1 },
    chronicle: [...state.chronicle, { act: 'ACT_3_PONTIFICATE', turn: 1, texto: content.chronicle.actoTres }],
  };
  return openQuarter(next, content, {
    bloques: 0,
    bloquesTotales: 0,
    oracion: false,
    asunto: null,
    ultimoAsunto: null,
    parte: [],
    viaje: null,
    viajeHecho: false,
    viajes: [],
    consistorioHecho: false,
    creados: [],
    regente: false,
    autoridad: 0,
    fin: null,
    inicio: { ...state.world.metrics },
    asamblea: null,
    asambleasCelebradas: [],
    concilio: null,
  });
}

/** Lealtad media de los jefes de dicasterio en ejercicio. */
export function curiaLoyalty(state: GameState): number {
  const seats = CURIA_POSTS.map((post) => state.world.curiaAppointments[post]).filter(
    (seat) => seat.estatus !== 'VACANTE',
  );
  if (seats.length === 0) return 0;
  return Math.round(seats.reduce((sum, seat) => sum + seat.lealtad, 0) / seats.length);
}

/**
 * Cierra el trimestre: vence el asunto sin firmar, la Curia deja su huella o
 * toma el mando, el Papa envejece y, si el cuerpo no da más, muere.
 */
export function closeQuarter(state: GameState, content: GameContent): GameState {
  const economy = settleHousehold(state, settleEconomy(state, closeQuarterTurn(state, content), content), content);
  const governed = settleConstitution(settlePhone(state, settleGovernance(state, economy, content), content), content);
  return flushEvents(settleInfo(state, governed, content));
}

function closeQuarterTurn(state: GameState, content: GameContent): GameState {
  const pont = pontOf(state);
  if (pont.viaje) throw new Error('Antes hay que terminar la rueda de prensa.');
  const { pontificate: rules, desk } = content;
  const turn = state.world.turn;
  const age = popeAge(state);
  const report: ReportEntry[] = [];
  const effects: Effect[] = [];

  // El asunto que quedó sin firmar.
  if (pont.asunto) {
    const template = content.matters.find((m) => m.id === pont.asunto?.plantilla);
    if (template) {
      effects.push(template.siSeIgnora, regional(pont.asunto.region, template.siSeIgnoraRegion));
      report.push({ clave: 'ASUNTO_VENCIDO', ref: template.id });
    }
  }

  // La mano de cada prefecto sobre la métrica de su dicasterio.
  const curia = { ...state.world.curiaAppointments };
  for (const post of CURIA_POSTS) {
    const seat = curia[post];
    const metric = desk.curia.metricaPorPuesto[post];
    if (seat.estatus === 'VACANTE') {
      effects.push({ metrics: { [metric]: desk.curia.vacante } });
      report.push({ clave: 'CURIA_VACANTE', ref: post });
      continue;
    }
    const competence = clamp(seat.competencia - (seat.rodaje > 0 ? desk.curia.relevo.penalizacionRodaje : 0), 0, 100);
    if (competence >= desk.curia.competenciaAlta) effects.push({ metrics: { [metric]: 1 } });
    else if (competence < desk.curia.competenciaBaja) effects.push({ metrics: { [metric]: -1 } });
    if (seat.lealtad < desk.curia.lealtadDesleal) {
      effects.push({ metrics: { riesgoFiltracionVatileaks: desk.curia.riesgoDesleal } });
      report.push({ clave: 'CURIA_DESLEAL', ref: post });
    }
    curia[post] = { ...seat, rodaje: Math.max(0, seat.rodaje - 1) };
  }

  // Un Papa que ya no llega a todo: la Curia sostiene o suplanta.
  const diminished = pont.bloquesTotales <= rules.regencia.bloquesMaximos;
  const regent = diminished && curiaLoyalty(state) < rules.regencia.lealtadMinima;
  if (regent) {
    effects.push(rules.regencia.efecto);
    report.push({ clave: 'REGENCIA', ref: null });
  } else if (diminished) {
    report.push({ clave: 'CURIA_SOSTIENE', ref: null });
  }

  // El testimonio de la fragilidad da una autoridad que no da el vigor.
  const health = state.player?.saludFisica ?? 0;
  let authority = pont.autoridad;
  if (health < rules.fragilidad.salud || age >= rules.fragilidad.edad) {
    authority = clamp(authority + rules.fragilidad.autoridad, 0, 100);
    if (authority >= rules.fragilidad.umbral) {
      effects.push(rules.fragilidad.efecto);
      report.push({ clave: 'FRAGILIDAD', ref: null });
    }
  }

  // El tiempo erosiona lo que nadie cuida, y el cuerpo da avisos.
  effects.push(rules.erosion);
  const chance = Math.max(0, age - rules.achaque.desde + 1) * rules.achaque.porAnio;
  if (createRng(state.rngSeed, 5000 + turn)() < chance) {
    effects.push({ saludFisica: -rules.achaque.salud });
    report.push({ clave: 'ACHAQUE', ref: null });
  }

  // Desgaste del cuerpo y del alma.
  const extra = rules.desgaste.tramos.filter((step) => age >= step.edad).map((step) => step.extra);
  effects.push({ saludFisica: -(rules.desgaste.base + (extra.length > 0 ? Math.max(...extra) : 0)) });
  if (pont.bloquesTotales - pont.bloques >= pont.bloquesTotales && pont.bloquesTotales > 0) {
    report.push({ clave: 'FATIGA', ref: null });
    effects.push({ saludFisica: -1 });
  }
  if (!pont.oracion) {
    effects.push({ pazInterior: rules.sinOracionPaz });
    report.push({ clave: 'SIN_ORACION', ref: null });
  }

  let next = applyEffects({ ...state, world: { ...state.world, curiaAppointments: curia } }, effects);
  if (next.world.metrics.riesgoFiltracionVatileaks >= desk.filtracion.umbral) {
    next = applyEffects(next, [
      {
        metrics: {
          credibilidadMoral: desk.filtracion.credibilidad,
          riesgoFiltracionVatileaks: desk.filtracion.alivio,
        },
      },
    ]);
    report.push({ clave: 'FILTRACION', ref: null });
  }

  // Ningún descanso devuelve la salud de otra edad.
  const ceiling = healthCeiling(age, content);
  if (next.player && next.player.saludFisica > ceiling) {
    next = { ...next, player: { ...next.player, saludFisica: ceiling } };
  }

  const base: PontificateState = { ...pont, asunto: null, parte: report, regente: regent, autoridad: authority };

  if ((next.player?.saludFisica ?? 0) <= 0) {
    return {
      ...next,
      pontificate: { ...base, bloques: 0, fin: 'MUERTE' },
      chronicle: [
        ...next.chronicle,
        { act: next.world.act, turn, texto: content.chronicle.muerte.replace('{edad}', String(age)) },
      ],
    };
  }

  const advanced: GameState = { ...next, world: { ...next.world, turn: turn + 1 } };
  const newYear = quarterOf(turn + 1).trimestre === 1;
  if (newYear) report.push({ clave: 'CUMPLEANOS', ref: String(popeAge(advanced)) });
  return openQuarter(advanced, content, {
    ...base,
    parte: report,
    consistorioHecho: newYear ? false : base.consistorioHecho,
  });
}

/** Cardenales creados por el jugador, contados por bloque. */
export function createdByBloc(pont: PontificateState): Record<string, number> {
  const count: Record<string, number> = {};
  for (const cardinal of pont.creados) count[cardinal.bloque] = (count[cardinal.bloque] ?? 0) + 1;
  return count;
}

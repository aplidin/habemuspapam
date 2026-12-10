import { lawForce } from './laws';
import {
  CURIA_POSTS,
  type Cardinal,
  type Correction,
  type CuriaPost,
  type DiagnosisBand,
  type Effect,
  type FraternityCase,
  type FraternityStep,
  type GameContent,
  type GameState,
  type GovernanceEvent,
  type GovernanceState,
  type MeetingAnswer,
  type Misconduct,
  type PrefectProposal,
} from '../types';
import { assertGoverning, blocksLeft, scaleEffect, spendBlocks } from './deskCore';
import { applyEffects } from './effects';
import { createRng } from './rng';

/** Gobierno de las personas: prefectos, cardenales díscolos y fraternidades rebeldes. */

const clamp = (value: number, min = 0, max = 100): number => Math.min(max, Math.max(min, Math.round(value)));

export function govOf(state: GameState): GovernanceState {
  return (
    state.gobierno ?? {
      reunion: null,
      reunidos: [],
      aceptadas: {},
      sinReunion: 0,
      discolo: null,
      fraternidad: null,
      sucesos: [],
      encargos: [],
      informes: [],
      recientes: [],
      vistos: {},
    }
  );
}

const withGov = (state: GameState, gobierno: GovernanceState): GameState => ({ ...state, gobierno });
const note = (gov: GovernanceState, event: GovernanceEvent): GovernanceState => ({ ...gov, sucesos: [...gov.sucesos, event] });

/* ---------- Reuniones con prefectos ---------- */

export type MeetingBlock = 'VACANTE' | 'DE_ENCARGO' | 'YA_RECIBIDO' | 'EN_SALA' | 'SIN_TIEMPO';

export function meetingBlock(state: GameState, post: CuriaPost): MeetingBlock | null {
  const gov = govOf(state);
  if (state.world.curiaAppointments[post].estatus === 'VACANTE') return 'VACANTE';
  if (gov.reunion) return 'EN_SALA';
  if (gov.encargos.some((e) => e.puesto === post)) return 'DE_ENCARGO';
  if (gov.reunidos.includes(post)) return 'YA_RECIBIDO';
  if (blocksLeft(state) < 1) return 'SIN_TIEMPO';
  return null;
}

/** Tramo del diagnóstico según la métrica que el prefecto tiene a su cargo. */
export function diagnosisBand(state: GameState, post: CuriaPost, content: GameContent): DiagnosisBand {
  const value = state.world.metrics[content.desk.curia.metricaPorPuesto[post]];
  return value < 40 ? 'bajo' : value < 65 ? 'medio' : 'alto';
}

export function conveneMeeting(state: GameState, post: CuriaPost, content: GameContent, asunto: string | null = null): GameState {
  if (meetingBlock(state, post)) throw new Error('Ese prefecto no puede ser recibido ahora.');
  // Propone lo que pide el momento y no repite lo que el Papa acaba de oír.
  const all = content.governance.prefectos[post].propuestas;
  const band = diagnosisBand(state, post, content);
  const recent = govOf(state).recientes;
  const fitting = all.filter((p) => !p.cuando || p.cuando.includes(band));
  const fresh = fitting.filter((p) => !recent.includes(p.id));
  const proposals = fresh.length > 0 ? fresh : fitting.length > 0 ? fitting : all;
  const rng = createRng(state.rngSeed, 11000 + state.world.turn * 5 + CURIA_POSTS.indexOf(post));
  const proposal = proposals[Math.floor(rng() * proposals.length)] ?? proposals[0];
  if (!proposal) throw new Error('El prefecto no trae nada que proponer.');
  const spent = spendBlocks(state);
  const gov = govOf(spent);
  const seen = { turno: state.world.turn, tramo: diagnosisBand(state, post, content), asunto };
  return withGov(spent, { ...gov, reunion: { puesto: post, propuesta: proposal.id }, vistos: { ...gov.vistos, [post]: seen } });
}

export function currentProposal(state: GameState, content: GameContent): PrefectProposal | null {
  const meeting = govOf(state).reunion;
  if (!meeting) return null;
  return content.governance.prefectos[meeting.puesto].propuestas.find((p) => p.id === meeting.propuesta) ?? null;
}

/** `true` si el prefecto en la sala antepone su dicasterio a la Iglesia. */
export function isBiased(state: GameState, post: CuriaPost, content: GameContent): boolean {
  // Una Curia reformada por constitución deja menos margen a los feudos.
  const threshold = content.governance.reuniones.lealtadSesgo + content.constitutions.materias.CURIA.sesgo * lawForce(state, 'CURIA');
  return state.world.curiaAppointments[post].lealtad < threshold;
}

/** `true` si el Papa sabe lo bastante de la materia para rebatir al prefecto. */
export function canReason(state: GameState, post: CuriaPost, content: GameContent): boolean {
  const attribute = content.governance.prefectos[post].atributo;
  return (state.player?.atributos[attribute] ?? 0) >= content.governance.reuniones.talentoParaRazonar;
}

/** Periodos que tarda un prefecto en rendir cuentas de un encargo. */
export function errandTerm(state: GameState, content: GameContent): number {
  const { plazo } = content.governance.reuniones.encargos;
  return state.world.act === 'ACT_3_PONTIFICATE' ? plazo.trimestre : plazo.semana;
}

/** Probabilidad de que ese prefecto saque adelante un encargo, y de que lo malogre. */
export function errandOdds(state: GameState, post: CuriaPost, content: GameContent): { logrado: number; malogrado: number } {
  const rules = content.governance.reuniones.encargos;
  const seat = state.world.curiaAppointments[post];
  if (seat.estatus === 'VACANTE') return { logrado: 0, malogrado: 1 };
  const score = seat.competencia * rules.pesoCompetencia + seat.lealtad * rules.pesoLealtad;
  const within = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  // La constitución sobre la Curia profesionaliza los dicasterios: más aciertos, menos encargos malogrados.
  const reform = content.constitutions.materias.CURIA;
  const force = lawForce(state, 'CURIA');
  return {
    logrado: within((score - rules.logrado.desde) / rules.logrado.tramo + reform.encargoLogrado * force, rules.logrado.minimo, 0.95),
    malogrado: within((rules.malogrado.hasta - score) / rules.malogrado.tramo + reform.encargoMalogrado * force, 0.02, rules.malogrado.maximo),
  };
}

/** Lo que una medida tiene de coste: es lo único que queda cuando se malogra. */
export function downside(effect: Effect): Effect {
  const harm: Effect = {};
  const metrics = Object.entries(effect.metrics ?? {}).filter(([id, n]) => (id === 'riesgoFiltracionVatileaks' ? n > 0 : n < 0));
  if (metrics.length > 0) harm.metrics = Object.fromEntries(metrics);
  const blocs = Object.entries(effect.bloques ?? {}).filter(([, n]) => n < 0);
  if (blocs.length > 0) harm.bloques = Object.fromEntries(blocs);
  for (const [region, change] of Object.entries(effect.regiones ?? {})) {
    const bad = Object.entries(change ?? {}).filter(([key, n]) => (key === 'tensionDoctrinal' ? (n ?? 0) > 0 : (n ?? 0) < 0));
    if (bad.length > 0) harm.regiones = { ...harm.regiones, [region]: Object.fromEntries(bad) };
  }
  if ((effect.curiaLealtad ?? 0) < 0) harm.curiaLealtad = effect.curiaLealtad as number;
  return harm;
}

function loyalty(state: GameState, post: CuriaPost, change: number): GameState {
  const seat = state.world.curiaAppointments[post];
  return {
    ...state,
    world: {
      ...state.world,
      curiaAppointments: { ...state.world.curiaAppointments, [post]: { ...seat, lealtad: clamp(seat.lealtad + change) } },
    },
  };
}

function resolveMeeting(state: GameState, answer: MeetingAnswer, content: GameContent): GameState {
  const gov = govOf(state);
  const meeting = gov.reunion;
  const proposal = currentProposal(state, content);
  if (!meeting || !proposal) throw new Error('No hay ningún prefecto esperando respuesta.');
  const rules = content.governance.reuniones;
  const effects: Effect[] = [];
  // Aceptar no cambia nada todavía: el prefecto se lleva el encargo y vuelve con el resultado.
  if (answer === 'ACEPTAR' && isBiased(state, meeting.puesto, content)) effects.push(rules.costeSesgo);
  if (answer === 'DESOIR') effects.push({ metrics: { cohesionCurial: rules.cohesionPorDesoir } });
  const applied = loyalty(applyEffects(state, effects), meeting.puesto, rules.lealtad[answer]);
  const aceptadas =
    answer === 'ACEPTAR' ? { ...gov.aceptadas, [proposal.id]: (gov.aceptadas[proposal.id] ?? 0) + 1 } : gov.aceptadas;
  const encargos =
    answer === 'ACEPTAR'
      ? [
          ...gov.encargos,
          {
            puesto: meeting.puesto,
            propuesta: proposal.id,
            vence: state.world.turn + errandTerm(state, content),
            fuerza: 1 / (1 + (gov.aceptadas[proposal.id] ?? 0)),
          },
        ]
      : gov.encargos;
  const recientes = [...gov.recientes.filter((id) => id !== proposal.id), proposal.id].slice(-rules.encargos.memoria);
  return withGov(applied, { ...gov, reunion: null, reunidos: [...gov.reunidos, meeting.puesto], aceptadas, encargos, recientes });
}

/** Los encargos que vencen rinden cuentas: logrados, a medias o malogrados. */
function settleErrands(state: GameState, rng: () => number, content: GameContent): GameState {
  const rules = content.governance.reuniones.encargos;
  const turn = state.world.turn;
  let next = state;
  for (const errand of govOf(state).encargos.filter((e) => e.vence <= turn)) {
    const proposal = content.governance.prefectos[errand.puesto].propuestas.find((p) => p.id === errand.propuesta);
    const odds = errandOdds(next, errand.puesto, content);
    const roll = rng();
    const resultado = roll < odds.logrado ? 'LOGRADO' : roll > 1 - odds.malogrado ? 'MALOGRADO' : 'A_MEDIAS';
    if (proposal) {
      const effect =
        resultado === 'MALOGRADO'
          ? scaleEffect(downside(proposal.efecto), rules.malogrado.factor)
          : scaleEffect(proposal.efecto, errand.fuerza * (resultado === 'LOGRADO' ? rules.logrado.factor : rules.aMedias));
      next = applyEffects(next, [effect]);
    }
    if (resultado === 'MALOGRADO' && next.world.curiaAppointments[errand.puesto].estatus !== 'VACANTE') {
      next = loyalty(next, errand.puesto, rules.malogrado.lealtad);
    }
    const gov = govOf(next);
    next = withGov(next, {
      ...gov,
      informes: [...gov.informes, { puesto: errand.puesto, propuesta: errand.propuesta, resultado, turno: turn } as const].slice(-rules.informes),
    });
  }
  const gov = govOf(next);
  return withGov(next, { ...gov, encargos: gov.encargos.filter((e) => e.vence > turn) });
}

/** El Papa se da por enterado de un informe y lo archiva. */
export function fileReport(state: GameState, puesto: CuriaPost, propuesta: string): GameState {
  const gov = govOf(state);
  const index = gov.informes.findIndex((r) => r.puesto === puesto && r.propuesta === propuesta);
  if (index < 0) return state;
  return withGov(state, { ...gov, informes: gov.informes.filter((_, i) => i !== index) });
}

export function answerMeeting(state: GameState, answer: MeetingAnswer, content: GameContent): GameState {
  assertGoverning(state);
  const meeting = govOf(state).reunion;
  if (meeting && answer === 'RAZONAR' && !canReason(state, meeting.puesto, content)) {
    throw new Error('No dominas la materia lo bastante para rebatirle.');
  }
  return resolveMeeting(state, answer, content);
}

/* ---------- Cardenales díscolos ---------- */

export function waywardCardinal(state: GameState): Cardinal | null {
  const id = govOf(state).discolo?.cardinalId;
  return state.world.collegeOfCardinals.find((c) => c.id === id) ?? null;
}

function misconductOf(cardinal: Cardinal): Misconduct {
  if (cardinal.personalidad.discrecion < 50) return 'FILTRA';
  return cardinal.personalidad.temperamento === 'INTRANSIGENTE' ? 'POLEMIZA' : 'DESAFIA';
}

function resolveWayward(state: GameState, correction: Correction, content: GameContent): GameState {
  const gov = govOf(state);
  const cardinal = waywardCardinal(state);
  if (!gov.discolo || !cardinal) throw new Error('Ningún cardenal ha roto la línea.');
  const def = content.governance.discolos.correcciones[correction];
  const effects: Effect[] = [def.efecto, { bloques: { [cardinal.bloque]: def.bloque } }];
  if (correction === 'TOLERAR') effects.push(content.governance.discolos.motivos[gov.discolo.motivo].siSeIgnora);
  const applied = applyEffects(state, effects);
  const college = applied.world.collegeOfCardinals.map((c) =>
    c.id === cardinal.id ? { ...c, afinidadJugador: clamp(c.afinidadJugador + def.afinidad, -100, 100) } : c,
  );
  const next = { ...applied, world: { ...applied.world, collegeOfCardinals: college } };
  const cleared = { ...gov, discolo: null };
  return withGov(next, correction === 'PUBLICA' ? note(cleared, 'AMONESTACION') : cleared);
}

export function correctCardinal(state: GameState, correction: Correction, content: GameContent): GameState {
  assertGoverning(state);
  const def = content.governance.discolos.correcciones[correction];
  if (!def) throw new Error('Esa corrección no existe.');
  const ready = def.bloques > 0 ? spendBlocks(state, def.bloques) : state;
  return resolveWayward(ready, correction, content);
}

/* ---------- Fraternidades rebeldes ---------- */

export type FraternityBlock = 'CERRADO' | 'YA_ACTUADO' | 'SIN_TIEMPO' | 'FALTA_PASO' | 'YA_DADO';

export function fraternityBlock(state: GameState, step: FraternityStep, content: GameContent): FraternityBlock | null {
  const fraternity = govOf(state).fraternidad;
  if (!fraternity || fraternity.desenlace) return 'CERRADO';
  if (fraternity.actuado) return 'YA_ACTUADO';
  if (blocksLeft(state) < 1) return 'SIN_TIEMPO';
  const def = content.governance.fraternidad.pasos[step];
  if (def.requiere && !fraternity.pasos.includes(def.requiere)) return 'FALTA_PASO';
  if (step !== 'DIALOGO' && step !== 'VISITA' && fraternity.pasos.includes(step)) return 'YA_DADO';
  return null;
}

function close(
  state: GameState,
  gov: GovernanceState,
  fraternity: FraternityCase,
  outcome: NonNullable<FraternityCase['desenlace']>,
  content: GameContent,
): GameState {
  const rules = content.governance.fraternidad;
  const effects: Effect[] = [rules.desenlaces[outcome].efecto];
  // Castigar a quien el pueblo ve como víctima cuesta credibilidad.
  if (outcome === 'EXCOMULGADA' && fraternity.victimismo >= rules.victimismoAlto) effects.push(rules.costeVictimismo);
  const event: GovernanceEvent = outcome === 'EXCOMULGADA' ? 'EXCOMUNION' : outcome === 'CISMA' ? 'CISMA' : 'RECONCILIACION';
  return withGov(applyEffects(state, effects), note({ ...gov, fraternidad: { ...fraternity, desenlace: outcome } }, event));
}

export function actOnFraternity(state: GameState, step: FraternityStep, content: GameContent): GameState {
  if (fraternityBlock(state, step, content)) throw new Error('Ahora no puedes dar ese paso.');
  const def = content.governance.fraternidad.pasos[step];
  const applied = applyEffects(spendBlocks(state), [def.efecto]);
  const gov = govOf(applied);
  const current = gov.fraternidad;
  if (!current) throw new Error('No hay ninguna fraternidad en rebeldía.');
  const fraternity: FraternityCase = {
    ...current,
    rebeldia: clamp(current.rebeldia + def.rebeldia),
    victimismo: clamp(current.victimismo + def.victimismo),
    pasos: [...current.pasos, step],
    actuado: true,
  };
  if (step === 'EXCOMUNION') return close(applied, gov, fraternity, 'EXCOMULGADA', content);
  if (fraternity.rebeldia <= 0) return close(applied, gov, fraternity, 'RECONCILIADA', content);
  return withGov(applied, { ...gov, fraternidad: fraternity });
}

/* ---------- Cierre de periodo ---------- */

/** Lo que pasa con prefectos, díscolos y fraternidad cuando se acaba el periodo. */
export function settleGovernance(before: GameState, after: GameState, content: GameContent): GameState {
  const rules = content.governance;
  const quarter = before.world.act === 'ACT_3_PONTIFICATE';
  const turn = before.world.turn;
  const rng = createRng(after.rngSeed, 12000 + (quarter ? 500 : 0) + turn);
  let state = after;

  // Dejar a un prefecto esperando en la sala es desoírle.
  if (govOf(state).reunion) state = resolveMeeting(state, 'DESOIR', content);

  // Un Papa que no recibe a nadie gobierna contra la Curia.
  let gov = govOf(state);
  const ignored = gov.reunidos.length === 0 ? gov.sinReunion + 1 : 0;
  if (ignored > rules.reuniones.periodosSinReunion) {
    state = applyEffects(state, [{ metrics: { cohesionCurial: rules.reuniones.cohesionPorIgnorar } }]);
  } else if (gov.reunidos.length > 0) {
    state = applyEffects(state, [{ metrics: { cohesionCurial: rules.reuniones.cohesionPorRecibir } }]);
  }
  // A quien aún no ha despachado se le toma el pulso ahora, para notar luego si su materia cambia.
  const vistos = { ...govOf(state).vistos };
  for (const post of CURIA_POSTS) vistos[post] ??= { turno: turn, tramo: diagnosisBand(state, post, content) };
  gov = { ...govOf(state), reunidos: [], sinReunion: ignored, vistos };
  state = withGov(state, gov);

  state = settleErrands(state, rng, content);
  gov = govOf(state);

  // El díscolo al que nadie respondió se sale con la suya.
  if (gov.discolo) {
    state = resolveWayward(state, 'TOLERAR', content);
    state = withGov(state, note(govOf(state), 'DISCOLO'));
  }

  // ¿Rompe filas alguien más?
  gov = govOf(state);
  const chance = quarter ? rules.discolos.probabilidad.trimestre : rules.discolos.probabilidad.semana;
  const restless = state.world.collegeOfCardinals
    .filter((c) => c.afinidadJugador <= rules.discolos.afinidadMaxima)
    .sort((a, b) => a.afinidadJugador - b.afinidadJugador || a.id.localeCompare(b.id));
  if (rng() < chance && restless.length > 0) {
    const pick = restless[Math.floor(rng() * Math.min(3, restless.length))] ?? restless[0];
    if (pick) gov = { ...gov, discolo: { cardinalId: pick.id, motivo: misconductOf(pick) } };
  }

  // La fraternidad: estalla, y después escala si Roma calla.
  const fraternity = gov.fraternidad;
  state = withGov(state, gov);
  if (!fraternity) {
    if (quarter || turn >= rules.fraternidad.desdeSemana) {
      state = withGov(state, {
        ...gov,
        fraternidad: { rebeldia: rules.fraternidad.rebeldiaInicial, victimismo: 0, pasos: [], actuado: false, desenlace: null },
      });
    }
  } else if (!fraternity.desenlace) {
    const next: FraternityCase = {
      ...fraternity,
      rebeldia: fraternity.actuado ? fraternity.rebeldia : clamp(fraternity.rebeldia + rules.fraternidad.escalada),
      actuado: false,
    };
    state = next.rebeldia >= 100 ? close(state, gov, next, 'CISMA', content) : withGov(state, { ...gov, fraternidad: next });
  }
  return state;
}

/** Tras salir el diario, los sucesos del periodo dejan de ser noticia. */
export function flushEvents(state: GameState): GameState {
  return state.gobierno ? withGov(state, { ...state.gobierno, sucesos: [] }) : state;
}

import { settlePhone } from './phone';
import { settleHousehold } from './household';
import { flushEvents, settleGovernance } from './governance';
import { settleEconomy } from './economy';
import { settleInfo } from './info';
import {
  CURIA_POSTS,
  type Cardinal,
  type CuriaAppointment,
  type CuriaPost,
  type DebtVerdict,
  type DossierDef,
  type Effect,
  type GameContent,
  type GameState,
  type HundredDaysState,
  type PactumDebt,
  type PendingDossier,
  type ReportEntry,
} from '../types';
import { assertGoverning, clamp, deskOf, spendBlocks } from './deskCore';
import { beginWeek, endWeek, freshWeekState } from './deskWorld';
import { applyEffects } from './effects';
import { createRng } from './rng';

/** El Escritorio Pontificio: las catorce semanas del Acto II. Reglas puras. */

const unpaid = (cardinal: Cardinal): PactumDebt[] => cardinal.pactumDebt.filter((d) => !d.saldada);

function hasDebts(state: GameState): boolean {
  return state.world.collegeOfCardinals.some((c) => unpaid(c).length > 0);
}

/* ---------- Dosieres ---------- */

function eligible(dossier: DossierDef, state: GameState, week: number, seen: ReadonlySet<string>): boolean {
  if (seen.has(dossier.id) || week < dossier.desde || week > dossier.hasta) return false;
  const condition = dossier.condicion;
  if (condition?.deudas && !hasDebts(state)) return false;
  if (
    condition?.filtracionMinima !== undefined &&
    state.world.metrics.riesgoFiltracionVatileaks < condition.filtracionMinima
  ) {
    return false;
  }
  return true;
}

/** Dosieres que llegan a la bandeja al empezar una semana. */
function arrivals(state: GameState, content: GameContent, week: number, desk: HundredDaysState): PendingDossier[] {
  const count = content.desk.llegadas[week - 1] ?? 0;
  const seen = new Set([...desk.bandeja.map((d) => d.id), ...desk.resueltos.map((d) => d.id)]);
  const pool = content.dossiers.filter((d) => eligible(d, state, week, seen));
  const rng = createRng(state.rngSeed, 1000 + week);
  // Los fijos entran siempre; el resto se baraja con la semilla de la partida.
  const ordered = pool
    .map((dossier) => ({ dossier, order: dossier.fijo ? -1 : rng() }))
    .sort((a, b) => a.order - b.order || a.dossier.id.localeCompare(b.dossier.id));
  const fixed = ordered.filter((entry) => entry.dossier.fijo).length;
  return ordered.slice(0, Math.max(count, fixed)).map(({ dossier }) => ({
    id: dossier.id,
    llegada: week,
    vence: week + dossier.plazo - 1,
  }));
}

/** El Papa se sienta por primera vez al escritorio: comienza la semana 1. */
export function openDesk(state: GameState, content: GameContent): GameState {
  if (state.world.act !== 'ACT_2_HUNDRED_DAYS' || !state.player) {
    throw new Error('El pontificado aún no ha comenzado.');
  }
  if (state.hundredDays) return state;
  const desk: HundredDaysState = {
    bloques: content.desk.bloquesPorSemana,
    oracion: false,
    bandeja: [],
    resueltos: [],
    parte: [],
    inicio: { ...state.world.metrics },
    deudasHonradas: 0,
    deudasRotas: 0,
    cerrado: false,
    ...freshWeekState(),
    audienciasVistas: [],
    enciclica: { tema: null, redaccion: null, alcance: null, progreso: 0, publicada: false },
    crisis: null,
  };
  const world = { ...state.world, turn: 1 };
  const opened = { ...state, world, hundredDays: desk };
  return beginWeek(
    { ...opened, hundredDays: { ...desk, bandeja: arrivals(opened, content, 1, desk) } },
    content,
    [],
  );
}

/** Firma una de las opciones de un dosier. Cuesta un bloque. */
export function resolveDossier(
  state: GameState,
  dossierId: string,
  optionId: string,
  content: GameContent,
): GameState {
  const desk = deskOf(state);
  const dossier = content.dossiers.find((d) => d.id === dossierId);
  const option = dossier?.opciones.find((o) => o.id === optionId);
  if (!dossier || !option || !desk.bandeja.some((d) => d.id === dossierId)) {
    throw new Error('Ese dosier no está sobre la mesa.');
  }
  const spent = spendBlocks(state);
  const applied = applyEffects(spent, [option.efecto]);
  const current = deskOf(applied);
  return {
    ...applied,
    hundredDays: {
      ...current,
      bandeja: current.bandeja.filter((d) => d.id !== dossierId),
      resueltos: [...current.resueltos, { id: dossierId, opcion: optionId, semana: state.world.turn }],
    },
  };
}

/* ---------- Breviario ---------- */

export function pray(state: GameState, content: GameContent): GameState {
  const applied = applyEffects(spendBlocks(state), [content.desk.oracion]);
  return { ...applied, hundredDays: { ...deskOf(applied), oracion: true } };
}

export function rest(state: GameState, content: GameContent): GameState {
  return applyEffects(spendBlocks(state), [content.desk.descanso]);
}

/* ---------- Deudas del Cónclave ---------- */

function settle(
  state: GameState,
  cardinalId: string,
  debtId: string,
  verdict: DebtVerdict,
  content: GameContent,
): GameState {
  const creditor = state.world.collegeOfCardinals.find((c) => c.id === cardinalId);
  const debt = creditor?.pactumDebt.find((d) => d.id === debtId && !d.saldada);
  if (!creditor || !debt) throw new Error('Esa promesa ya no está pendiente.');

  const terms = content.desk.deudas.liquidacion[debt.tipo][verdict];
  const effect: Effect = {
    ...terms,
    bloques: { ...terms.bloques },
  };
  if (terms.bloqueAcreedor) {
    effect.bloques = {
      ...effect.bloques,
      [creditor.bloque]: (effect.bloques?.[creditor.bloque] ?? 0) + terms.bloqueAcreedor,
    };
  }
  const applied = applyEffects(state, [effect]);
  const desk = applied.hundredDays;
  return {
    ...applied,
    world: {
      ...applied.world,
      collegeOfCardinals: applied.world.collegeOfCardinals.map((c) =>
        c.id === cardinalId
          ? {
              ...c,
              afinidadJugador: clamp(c.afinidadJugador + (terms.afinidadAcreedor ?? 0), -100, 100),
              pactumDebt: c.pactumDebt.map((d) => (d.id === debtId ? { ...d, saldada: true } : d)),
            }
          : c,
      ),
    },
    hundredDays: desk && {
      ...desk,
      deudasHonradas: desk.deudasHonradas + (verdict === 'HONRAR' ? 1 : 0),
      deudasRotas: desk.deudasRotas + (verdict === 'ROMPER' ? 1 : 0),
    },
  };
}

/** `true` si la promesa solo puede cumplirse dándole un dicasterio al acreedor. */
export function isOfficeDebt(debt: Pick<PactumDebt, 'tipo'>): boolean {
  return debt.tipo === 'CARGO_CURIAL';
}

/** Honra o rompe una promesa del Cónclave. Cuesta un bloque. */
export function settleDebt(
  state: GameState,
  cardinalId: string,
  debtId: string,
  verdict: DebtVerdict,
  content: GameContent,
): GameState {
  const creditor = state.world.collegeOfCardinals.find((c) => c.id === cardinalId);
  const debt = creditor?.pactumDebt.find((d) => d.id === debtId && !d.saldada);
  if (debt && verdict === 'HONRAR' && isOfficeDebt(debt)) {
    throw new Error('Esa promesa se cumple confirmándole o nombrándole en un dicasterio.');
  }
  return settle(spendBlocks(state), cardinalId, debtId, verdict, content);
}

/** Salda las promesas de cargo de un cardenal según haya obtenido o perdido el puesto. */
function settleOfficeDebts(
  state: GameState,
  cardinalId: string | null,
  verdict: DebtVerdict,
  content: GameContent,
): GameState {
  if (!cardinalId) return state;
  const creditor = state.world.collegeOfCardinals.find((c) => c.id === cardinalId);
  let next = state;
  for (const debt of creditor ? unpaid(creditor).filter(isOfficeDebt) : []) {
    next = settle(next, cardinalId, debt.id, verdict, content);
  }
  return next;
}

/* ---------- Curia ---------- */

export interface PrefectCandidate {
  cardinal: Cardinal;
  lealtad: number;
  competencia: number;
}

/** Lealtad y competencia con que un cardenal llegaría a un dicasterio. */
export function assessCandidate(cardinal: Cardinal, post: CuriaPost, content: GameContent): PrefectCandidate {
  const rules = content.desk.curia.relevo;
  const fit = content.desk.curia.encaje[post][cardinal.bloque] ?? 0;
  return {
    cardinal,
    lealtad: clamp(Math.round(rules.lealtadBase + cardinal.afinidadJugador * rules.lealtadPorAfinidad), 5, 95),
    competencia: clamp(
      Math.round(rules.aptitudBase + cardinal.personalidad.integridad * rules.aptitudPorIntegridad + fit),
      20,
      95,
    ),
  };
}

/** Cardenales disponibles para un dicasterio: los que no dirigen ya otro. */
export function prefectCandidates(state: GameState, post: CuriaPost, content: GameContent): PrefectCandidate[] {
  const seated = new Set(CURIA_POSTS.map((p) => state.world.curiaAppointments[p].titularId));
  return state.world.collegeOfCardinals
    .filter((c) => !seated.has(c.id))
    .map((c) => assessCandidate(c, post, content))
    .sort((a, b) => b.competencia - a.competencia || a.cardinal.id.localeCompare(b.cardinal.id));
}

/** Confirma al titular provisional de un dicasterio. Cuesta un bloque. */
export function confirmPrefect(state: GameState, post: CuriaPost, content: GameContent): GameState {
  assertGoverning(state);
  const seat = state.world.curiaAppointments[post];
  if (seat.estatus !== 'DONEC_ALITER_PROVIDEATUR') {
    throw new Error('Solo puede confirmarse a un titular provisional.');
  }
  const rules = content.desk.curia.confirmar;
  const spent = spendBlocks(state);
  const confirmed: CuriaAppointment = {
    ...seat,
    estatus: 'CONFIRMADO',
    lealtad: clamp(seat.lealtad + rules.lealtad, 0, 100),
  };
  const next = applyEffects(
    { ...spent, world: { ...spent.world, curiaAppointments: { ...spent.world.curiaAppointments, [post]: confirmed } } },
    [{ metrics: { cohesionCurial: rules.cohesion } }],
  );
  return settleOfficeDebts(next, seat.titularId, 'HONRAR', content);
}

/** Releva al titular (o cubre la vacante) con otro cardenal. Cuesta un bloque. */
export function appointPrefect(
  state: GameState,
  post: CuriaPost,
  cardinalId: string,
  content: GameContent,
): GameState {
  assertGoverning(state);
  const candidate = prefectCandidates(state, post, content).find((c) => c.cardinal.id === cardinalId);
  if (!candidate) throw new Error('Ese cardenal no está disponible para el cargo.');
  const rules = content.desk.curia.relevo;
  const seat = state.world.curiaAppointments[post];
  const vacant = seat.estatus === 'VACANTE';
  const spent = spendBlocks(state);

  const appointed: CuriaAppointment = {
    puesto: post,
    titularId: candidate.cardinal.id,
    titularNombre: candidate.cardinal.nombre,
    lealtad: candidate.lealtad,
    competencia: candidate.competencia,
    estatus: 'RENOVADO',
    rodaje: rules.rodaje,
  };
  let next: GameState = {
    ...spent,
    world: {
      ...spent.world,
      curiaAppointments: { ...spent.world.curiaAppointments, [post]: appointed },
      // El cesado no olvida quién le quitó el despacho.
      collegeOfCardinals: spent.world.collegeOfCardinals.map((c) =>
        !vacant && c.id === seat.titularId
          ? { ...c, afinidadJugador: clamp(c.afinidadJugador + rules.afinidadCesado, -100, 100) }
          : c,
      ),
    },
    chronicle: [
      ...spent.chronicle,
      {
        act: spent.world.act,
        turn: spent.world.turn,
        texto: content.chronicle.nombramiento.replace('{nombre}', candidate.cardinal.nombre),
      },
    ],
  };
  if (!vacant) next = applyEffects(next, [{ metrics: { cohesionCurial: rules.cohesion } }]);
  next = settleOfficeDebts(next, seat.titularId, 'ROMPER', content);
  return settleOfficeDebts(next, candidate.cardinal.id, 'HONRAR', content);
}

/** Competencia real de un titular: en rodaje rinde menos. */
export function effectiveCompetence(seat: CuriaAppointment, content: GameContent): number {
  const penalty = seat.rodaje > 0 ? content.desk.curia.relevo.penalizacionRodaje : 0;
  return clamp(seat.competencia - penalty, 0, 100);
}

/* ---------- Cierre de semana ---------- */

/**
 * Cierra la semana: vencen dosieres, la Curia deja su huella, los acreedores
 * reclaman, el cuerpo pasa factura y llega el correo de la semana siguiente.
 */
export function closeWeek(state: GameState, content: GameContent): GameState {
  const economy = settleHousehold(state, settleEconomy(state, closeWeekTurn(state, content), content), content);
  return flushEvents(settleInfo(state, settlePhone(state, settleGovernance(state, economy, content), content), content));
}

function closeWeekTurn(state: GameState, content: GameContent): GameState {
  const desk = deskOf(state);
  const { desk: rules } = content;
  const week = state.world.turn;
  const report: ReportEntry[] = [];
  const effects: Effect[] = [];

  // Dosieres vencidos sin respuesta.
  const expired = desk.bandeja.filter((d) => d.vence <= week);
  for (const pending of expired) {
    const dossier = content.dossiers.find((d) => d.id === pending.id);
    if (dossier) effects.push(dossier.siSeIgnora);
    report.push({ clave: 'DOSIER_VENCIDO', ref: pending.id });
  }

  // La Curia: cada prefecto deja su huella en la métrica de su dicasterio.
  const curia = { ...state.world.curiaAppointments };
  let provisional = false;
  for (const post of CURIA_POSTS) {
    const seat = curia[post];
    const metric = rules.curia.metricaPorPuesto[post];
    if (seat.estatus === 'VACANTE') {
      effects.push({ metrics: { [metric]: rules.curia.vacante } });
      report.push({ clave: 'CURIA_VACANTE', ref: post });
      continue;
    }
    if (week % rules.curia.cadencia === 0) {
      const competence = effectiveCompetence(seat, content);
      if (competence >= rules.curia.competenciaAlta) {
        effects.push({ metrics: { [metric]: 1 } });
        report.push({ clave: 'CURIA_MEJORA', ref: post });
      } else if (competence < rules.curia.competenciaBaja) {
        effects.push({ metrics: { [metric]: -1 } });
        report.push({ clave: 'CURIA_EMPEORA', ref: post });
      }
    }
    let loyalty = seat.lealtad;
    if (seat.estatus === 'DONEC_ALITER_PROVIDEATUR') {
      loyalty = clamp(loyalty + rules.curia.provisionalLealtad, 0, 100);
      provisional = true;
    }
    if (loyalty < rules.curia.lealtadDesleal) {
      effects.push({ metrics: { riesgoFiltracionVatileaks: rules.curia.riesgoDesleal } });
      report.push({ clave: 'CURIA_DESLEAL', ref: post });
    }
    curia[post] = { ...seat, lealtad: loyalty, rodaje: Math.max(0, seat.rodaje - 1) };
  }
  if (provisional) report.push({ clave: 'CURIA_PROVISIONAL', ref: null });

  // Los acreedores del Cónclave empiezan a impacientarse.
  let cardinals = state.world.collegeOfCardinals;
  if (week >= rules.deudas.plazo) {
    cardinals = cardinals.map((cardinal) => {
      if (unpaid(cardinal).length === 0) return cardinal;
      effects.push({ metrics: { riesgoFiltracionVatileaks: rules.deudas.riesgoSemanal } });
      report.push({ clave: 'DEUDA_RECLAMA', ref: cardinal.id });
      return {
        ...cardinal,
        afinidadJugador: clamp(cardinal.afinidadJugador + rules.deudas.afinidadSemanal, -100, 100),
      };
    });
  }

  // El cuerpo y el alma del Papa.
  const worked = rules.bloquesPorSemana - desk.bloques;
  let wear = rules.desgaste.base;
  if (worked >= rules.desgaste.semanaLlena) {
    wear += rules.desgaste.fatiga;
    report.push({ clave: 'FATIGA', ref: null });
  }
  if ((state.player?.edadInicial ?? 0) >= rules.desgaste.edadFragil) wear += rules.desgaste.extraEdad;
  effects.push({ saludFisica: -wear });
  if (!desk.oracion) {
    effects.push({ pazInterior: rules.sinOracionPaz });
    report.push({ clave: 'SIN_ORACION', ref: null });
  }

  // Audiencias, crisis internacional y demás asuntos del mundo.
  const world = endWeek(state, content);
  effects.push(...world.effects);
  report.push(...world.report);

  let next = applyEffects(
    { ...state, world: { ...state.world, curiaAppointments: curia, collegeOfCardinals: cardinals } },
    effects,
  );

  // Si el riesgo de filtración se desborda, estalla un escándalo y la presión cede.
  if (next.world.metrics.riesgoFiltracionVatileaks >= rules.filtracion.umbral) {
    next = applyEffects(next, [
      {
        metrics: {
          credibilidadMoral: rules.filtracion.credibilidad,
          riesgoFiltracionVatileaks: rules.filtracion.alivio,
        },
      },
    ]);
    report.push({ clave: 'FILTRACION', ref: null });
  }

  const resueltos = [
    ...desk.resueltos,
    ...expired.map((d) => ({ id: d.id, opcion: null, semana: week })),
  ];
  const bandeja = desk.bandeja.filter((d) => d.vence > week);
  const base: HundredDaysState = {
    ...desk,
    ...world.desk,
    bandeja,
    resueltos,
    parte: report,
    oracion: false,
  };

  if (week >= rules.semanas) {
    return {
      ...next,
      hundredDays: { ...base, bloques: 0, cerrado: true },
      chronicle: [
        ...next.chronicle,
        ...world.chronicle.map((texto) => ({ act: next.world.act, turn: week, texto })),
        { act: next.world.act, turn: week, texto: content.chronicle.cienDias },
      ],
    };
  }

  const nextWeek = week + 1;
  const advanced: GameState = {
    ...next,
    world: { ...next.world, turn: nextWeek },
    hundredDays: { ...base, bloques: rules.bloquesPorSemana },
  };
  return beginWeek(
    {
      ...advanced,
      hundredDays: {
        ...base,
        bloques: rules.bloquesPorSemana,
        bandeja: [...bandeja, ...arrivals(advanced, content, nextWeek, base)],
      },
    },
    content,
    world.chronicle,
  );
}

/** Promesas del Cónclave pendientes, con su acreedor. */
export function openDebts(state: GameState): { cardinal: Cardinal; debt: PactumDebt }[] {
  return state.world.collegeOfCardinals.flatMap((cardinal) =>
    unpaid(cardinal).map((debt) => ({ cardinal, debt })),
  );
}

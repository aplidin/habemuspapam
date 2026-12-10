import {
  ACTS,
  APPOINTMENT_STATUSES,
  BACKGROUNDS,
  BLOCS,
  CAUSE_VERDICTS,
  CONCLAVE_STAGES,
  COUNCIL_OUTCOMES,
  CRISIS_TRACKS,
  CURIA_POSTS,
  REPORT_KEYS,
  LANGUAGE_IDS,
  METRIC_IDS,
  NIGHT_ACTIONS,
  PACT_KINDS,
  PLAYER_AGE_MAX,
  PLAYER_AGE_MIN,
  PONTIFICATE_ENDS,
  REGION_IDS,
  RESIDENCES,
  SAVE_FILE_FORMAT,
  ADVISORS,
  ARMS_CROSSES,
  GUARD_LEVELS,
  INCIDENTS,
  POPEMOBILES,
  BUDGET_LEVELS,
  BUDGET_LINES,
  LEDGER_KEYS,
  FRATERNITY_OUTCOMES,
  FRATERNITY_STEPS,
  GOVERNANCE_EVENTS,
  MISCONDUCTS,
  CALL_RESULTS,
  DRAFT_PHASES,
  DRAFT_QUALITIES,
  ERRAND_RESULTS,
  LAW_SCOPES,
  LAW_SUBJECTS,
  PORTFOLIOS,
  REFORMS,
  PRESS_EDITORIALS,
  PRESS_KEYS,
  CHARGES,
  PAPAL_CRESTS,
  PARTITIONS,
  TINCTURES,
  SAVE_SCHEMA_VERSION,
  SLOT_IDS,
  SPEECH_DURATIONS,
  SUCCESSION_LINES,
  TEMPERAMENTS,
  type Result,
  type SaveGame,
} from '../types';
import { migrateSave } from './migrations';

/**
 * Validación estructural de partidas importadas. Un archivo .json viene de
 * fuera del juego: nada entra en IndexedDB sin pasar por aquí.
 */

type Bag = Record<string, unknown>;

class Inspector {
  readonly errors: string[] = [];

  fail(path: string, expected: string): void {
    if (this.errors.length < 8) this.errors.push(`${path}: se esperaba ${expected}`);
  }

  object(value: unknown, path: string): Bag | null {
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) return value as Bag;
    this.fail(path, 'un objeto');
    return null;
  }

  array(value: unknown, path: string): unknown[] | null {
    if (Array.isArray(value)) return value;
    this.fail(path, 'una lista');
    return null;
  }

  text(value: unknown, path: string, maxLength = 400): void {
    if (typeof value !== 'string' || value.length > maxLength) {
      this.fail(path, `un texto de hasta ${maxLength} caracteres`);
    }
  }

  nullableText(value: unknown, path: string): void {
    if (value !== null) this.text(value, path);
  }

  bool(value: unknown, path: string): void {
    if (typeof value !== 'boolean') this.fail(path, 'verdadero o falso');
  }

  number(value: unknown, path: string, min: number, max: number, integer = false): void {
    const valid =
      typeof value === 'number' &&
      Number.isFinite(value) &&
      value >= min &&
      value <= max &&
      (!integer || Number.isInteger(value));
    if (!valid) this.fail(path, `un número${integer ? ' entero' : ''} entre ${min} y ${max}`);
  }

  oneOf(value: unknown, path: string, options: readonly (string | number)[]): void {
    if (!options.includes(value as string | number)) {
      this.fail(path, `uno de: ${options.join(', ')}`);
    }
  }

  isoDate(value: unknown, path: string): void {
    if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
      this.fail(path, 'una fecha ISO 8601');
    }
  }

  languages(value: unknown, path: string): void {
    const list = this.array(value, path);
    list?.forEach((lang, i) => this.oneOf(lang, `${path}[${i}]`, LANGUAGE_IDS));
  }
}

function inspectPlayer(v: Inspector, value: unknown, path: string): void {
  if (value === null) return;
  const p = v.object(value, path);
  if (!p) return;
  v.text(p.nombreSecular, `${path}.nombreSecular`, 80);
  v.oneOf(p.origenRegional, `${path}.origenRegional`, REGION_IDS);
  v.oneOf(p.trasfondo, `${path}.trasfondo`, BACKGROUNDS);
  v.number(p.edadInicial, `${path}.edadInicial`, PLAYER_AGE_MIN, PLAYER_AGE_MAX, true);
  v.languages(p.idiomas, `${path}.idiomas`);
  const attrs = v.object(p.atributos, `${path}.atributos`);
  if (attrs) {
    for (const key of ['pastoral', 'gobierno', 'diplomacia', 'doctrina']) {
      v.number(attrs[key], `${path}.atributos.${key}`, 1, 10);
    }
  }
  for (const key of ['ambicionPercibida', 'pazInterior', 'saludFisica']) {
    v.number(p[key], `${path}.${key}`, 0, 100);
  }
  v.nullableText(p.nombrePontificio, `${path}.nombrePontificio`);
  v.nullableText(p.lema, `${path}.lema`);
  if (p.residencia !== null) v.oneOf(p.residencia, `${path}.residencia`, RESIDENCES);
  if (!Array.isArray(p.signos) || p.signos.some((s) => typeof s !== 'string')) {
    v.oneOf(null, `${path}.signos`, ['lista de signos']);
  }
  if (p.escudo !== null) {
    const arms = v.object(p.escudo, `${path}.escudo`);
    if (arms) {
      v.oneOf(arms.particion, `${path}.escudo.particion`, PARTITIONS);
      v.oneOf(arms.mueble, `${path}.escudo.mueble`, CHARGES);
      v.oneOf(arms.metal, `${path}.escudo.metal`, TINCTURES);
      v.oneOf(arms.cruz, `${path}.escudo.cruz`, ARMS_CROSSES);
      v.oneOf(arms.timbre, `${path}.escudo.timbre`, PAPAL_CRESTS);
      const pair = Array.isArray(arms.esmaltes) && arms.esmaltes.length === 2 ? arms.esmaltes : [null, null];
      v.oneOf(pair[0], `${path}.escudo.esmaltes[0]`, TINCTURES);
      v.oneOf(pair[1], `${path}.escudo.esmaltes[1]`, TINCTURES);
    }
  }
}

function inspectLaws(v: Inspector, value: unknown, path: string): void {
  if (value === null) return;
  const laws = v.object(value, path);
  if (!laws) return;
  if (laws.proyecto !== null) {
    const draft = v.object(laws.proyecto, `${path}.proyecto`);
    if (draft) {
      v.oneOf(draft.materia, `${path}.proyecto.materia`, LAW_SUBJECTS);
      v.oneOf(draft.alcance, `${path}.proyecto.alcance`, LAW_SCOPES);
      v.oneOf(draft.redactor, `${path}.proyecto.redactor`, CURIA_POSTS);
      v.oneOf(draft.fase, `${path}.proyecto.fase`, DRAFT_PHASES);
      v.number(draft.vence, `${path}.proyecto.vence`, 0, 100000, true);
      if (draft.calidad !== null) v.oneOf(draft.calidad, `${path}.proyecto.calidad`, DRAFT_QUALITIES);
      v.bool(draft.consultada, `${path}.proyecto.consultada`);
    }
  }
  v.array(laws.promulgadas, `${path}.promulgadas`)?.forEach((item, i) => {
    const law = v.object(item, `${path}.promulgadas[${i}]`);
    if (!law) return;
    v.oneOf(law.materia, `${path}.promulgadas[${i}].materia`, LAW_SUBJECTS);
    v.oneOf(law.alcance, `${path}.promulgadas[${i}].alcance`, LAW_SCOPES);
    v.number(law.turno, `${path}.promulgadas[${i}].turno`, 0, 100000, true);
    v.number(law.fuerza, `${path}.promulgadas[${i}].fuerza`, 0, 2);
    v.number(law.resistencia, `${path}.promulgadas[${i}].resistencia`, 0, 100, true);
  });
}

function inspectPhone(v: Inspector, value: unknown, path: string): void {
  if (value === null) return;
  const phone = v.object(value, path);
  if (!phone) return;
  const trato = v.object(phone.trato, `${path}.trato`);
  if (trato) for (const [id, n] of Object.entries(trato)) v.number(n, `${path}.trato.${id}`, 0, 100);
  v.bool(phone.llamado, `${path}.llamado`);
  v.nullableText(phone.entrante, `${path}.entrante`);
  v.nullableText(phone.ultimoEntrante, `${path}.ultimoEntrante`);
  v.array(phone.compromisos, `${path}.compromisos`)?.forEach((item, i) => {
    const c = v.object(item, `${path}.compromisos[${i}]`);
    if (!c) return;
    v.text(c.pais, `${path}.compromisos[${i}].pais`);
    v.number(c.vence, `${path}.compromisos[${i}].vence`, 0, 100000);
  });
  v.array(phone.registro, `${path}.registro`)?.forEach((item, i) => {
    const r = v.object(item, `${path}.registro[${i}]`);
    if (!r) return;
    v.text(r.pais, `${path}.registro[${i}].pais`);
    v.number(r.turno, `${path}.registro[${i}].turno`, 0, 100000);
    v.oneOf(r.resultado, `${path}.registro[${i}].resultado`, CALL_RESULTS);
  });
}

function inspectHousehold(v: Inspector, value: unknown, path: string): void {
  if (value === null) return;
  const house = v.object(value, path);
  if (!house) return;
  v.number(house.peculio, `${path}.peculio`, 0, 1000000);
  const given = v.object(house.donaciones, `${path}.donaciones`);
  if (given) {
    for (const [id, times] of Object.entries(given)) v.number(times, `${path}.donaciones.${id}`, 0, 100000, true);
  }
  v.oneOf(house.papamovil, `${path}.papamovil`, POPEMOBILES);
  v.oneOf(house.guardia, `${path}.guardia`, GUARD_LEVELS);
  v.array(house.asesores, `${path}.asesores`)?.forEach((a, i) => v.oneOf(a, `${path}.asesores[${i}]`, ADVISORS));
  for (const key of ['revisionHecha', 'confesionHecha', 'ejerciciosHechos']) v.bool(house[key], `${path}.${key}`);
  if (house.incidente !== null) v.oneOf(house.incidente, `${path}.incidente`, INCIDENTS);
}

function inspectGovernance(v: Inspector, value: unknown, path: string): void {
  if (value === null) return;
  const gov = v.object(value, path);
  if (!gov) return;
  if (gov.reunion !== null) {
    const meeting = v.object(gov.reunion, `${path}.reunion`);
    if (meeting) {
      v.oneOf(meeting.puesto, `${path}.reunion.puesto`, CURIA_POSTS);
      v.text(meeting.propuesta, `${path}.reunion.propuesta`, 60);
    }
  }
  v.array(gov.reunidos, `${path}.reunidos`)?.forEach((post, i) => v.oneOf(post, `${path}.reunidos[${i}]`, CURIA_POSTS));
  v.number(gov.sinReunion, `${path}.sinReunion`, 0, 1000, true);
  v.array(gov.encargos, `${path}.encargos`)?.forEach((item, i) => {
    const errand = v.object(item, `${path}.encargos[${i}]`);
    if (!errand) return;
    v.oneOf(errand.puesto, `${path}.encargos[${i}].puesto`, CURIA_POSTS);
    v.text(errand.propuesta, `${path}.encargos[${i}].propuesta`, 60);
    v.number(errand.vence, `${path}.encargos[${i}].vence`, 0, 100000, true);
    v.number(errand.fuerza, `${path}.encargos[${i}].fuerza`, 0, 2);
  });
  v.array(gov.informes, `${path}.informes`)?.forEach((item, i) => {
    const report = v.object(item, `${path}.informes[${i}]`);
    if (!report) return;
    v.oneOf(report.puesto, `${path}.informes[${i}].puesto`, CURIA_POSTS);
    v.text(report.propuesta, `${path}.informes[${i}].propuesta`, 60);
    v.oneOf(report.resultado, `${path}.informes[${i}].resultado`, ERRAND_RESULTS);
    v.number(report.turno, `${path}.informes[${i}].turno`, 0, 100000, true);
  });
  v.array(gov.recientes, `${path}.recientes`)?.forEach((id, i) => v.text(id, `${path}.recientes[${i}]`, 60));
  const seen = v.object(gov.vistos, `${path}.vistos`);
  if (seen) {
    for (const [post, entry] of Object.entries(seen)) {
      v.oneOf(post, `${path}.vistos.${post}`, CURIA_POSTS);
      const item = v.object(entry, `${path}.vistos.${post}`);
      if (!item) continue;
      v.number(item.turno, `${path}.vistos.${post}.turno`, 0, 100000, true);
      v.oneOf(item.tramo, `${path}.vistos.${post}.tramo`, ['bajo', 'medio', 'alto']);
      if (item.asunto !== undefined) v.nullableText(item.asunto, `${path}.vistos.${post}.asunto`);
    }
  }
  const accepted = v.object(gov.aceptadas, `${path}.aceptadas`);
  if (accepted) {
    for (const [id, times] of Object.entries(accepted)) v.number(times, `${path}.aceptadas.${id}`, 0, 1000, true);
  }
  if (gov.discolo !== null) {
    const wayward = v.object(gov.discolo, `${path}.discolo`);
    if (wayward) {
      v.text(wayward.cardinalId, `${path}.discolo.cardinalId`, 60);
      v.oneOf(wayward.motivo, `${path}.discolo.motivo`, MISCONDUCTS);
    }
  }
  if (gov.fraternidad !== null) {
    const fraternity = v.object(gov.fraternidad, `${path}.fraternidad`);
    if (fraternity) {
      v.number(fraternity.rebeldia, `${path}.fraternidad.rebeldia`, 0, 100);
      v.number(fraternity.victimismo, `${path}.fraternidad.victimismo`, 0, 100);
      v.bool(fraternity.actuado, `${path}.fraternidad.actuado`);
      v.array(fraternity.pasos, `${path}.fraternidad.pasos`)?.forEach((step, i) =>
        v.oneOf(step, `${path}.fraternidad.pasos[${i}]`, FRATERNITY_STEPS),
      );
      if (fraternity.desenlace !== null) v.oneOf(fraternity.desenlace, `${path}.fraternidad.desenlace`, FRATERNITY_OUTCOMES);
    }
  }
  v.array(gov.sucesos, `${path}.sucesos`)?.forEach((event, i) => v.oneOf(event, `${path}.sucesos[${i}]`, GOVERNANCE_EVENTS));
}

function inspectPressLine(v: Inspector, value: unknown, path: string): void {
  const line = v.object(value, path);
  if (!line) return;
  v.oneOf(line.clave, `${path}.clave`, PRESS_KEYS);
  if (line.region !== null) v.oneOf(line.region, `${path}.region`, REGION_IDS);
}

function inspectInfo(v: Inspector, value: unknown, path: string): void {
  if (value === null) return;
  const info = v.object(value, path);
  if (!info) return;
  v.array(info.abiertos, `${path}.abiertos`)?.forEach((id, i) => v.oneOf(id, `${path}.abiertos[${i}]`, REGION_IDS));
  if (info.previo !== null) {
    const previo = v.object(info.previo, `${path}.previo`);
    if (previo) {
      v.object(previo.metrics, `${path}.previo.metrics`);
      v.object(previo.regions, `${path}.previo.regions`);
    }
  }
  if (info.edicion === null) return;
  const edition = v.object(info.edicion, `${path}.edicion`);
  if (!edition) return;
  v.number(edition.numero, `${path}.edicion.numero`, 1, 10000, true);
  inspectPressLine(v, edition.titular, `${path}.edicion.titular`);
  v.oneOf(edition.editorial, `${path}.edicion.editorial`, PRESS_EDITORIALS);
  for (const key of ['secundarios', 'notas', 'silencios']) {
    v.array(edition[key], `${path}.edicion.${key}`)?.forEach((entry, i) =>
      inspectPressLine(v, entry, `${path}.edicion.${key}[${i}]`),
    );
  }
}

function inspectLedger(v: Inspector, value: unknown, path: string): void {
  const ledger = v.object(value, path);
  if (!ledger) return;
  for (const side of ['ingresos', 'gastos']) {
    v.array(ledger[side], `${path}.${side}`)?.forEach((entry, i) => {
      const line = v.object(entry, `${path}.${side}[${i}]`);
      if (!line) return;
      v.oneOf(line.clave, `${path}.${side}[${i}].clave`, LEDGER_KEYS);
      v.number(line.importe, `${path}.${side}[${i}].importe`, -100000, 100000);
    });
  }
  v.number(ledger.saldo, `${path}.saldo`, -100000, 100000);
  v.bool(ledger.escandalo, `${path}.escandalo`);
}

function inspectEconomy(v: Inspector, value: unknown, path: string): void {
  if (value === null) return;
  const eco = v.object(value, path);
  if (!eco) return;
  const budget = v.object(eco.presupuesto, `${path}.presupuesto`);
  if (budget) {
    for (const line of BUDGET_LINES) v.oneOf(budget[line], `${path}.presupuesto.${line}`, BUDGET_LEVELS);
  }
  v.oneOf(eco.cartera, `${path}.cartera`, PORTFOLIOS);
  for (const key of ['inmuebles', 'mercado']) {
    v.array(eco[key], `${path}.${key}`)?.forEach((id, i) => v.text(id, `${path}.${key}[${i}]`, 60));
  }
  v.number(eco.resto, `${path}.resto`, -1000, 1000);
  v.bool(eco.carteraCambiada, `${path}.carteraCambiada`);
  v.bool(eco.operado, `${path}.operado`);
  if (eco.ultimo !== null) inspectLedger(v, eco.ultimo, `${path}.ultimo`);
  v.array(eco.reformas, `${path}.reformas`)?.forEach((id, i) => v.oneOf(id, `${path}.reformas[${i}]`, REFORMS));
  v.bool(eco.reformado, `${path}.reformado`);
  v.number(eco.deuda, `${path}.deuda`, 0, 1000);
  v.bool(eco.financiado, `${path}.financiado`);
  v.bool(eco.pensionesSaneadas, `${path}.pensionesSaneadas`);
  v.array(eco.historial, `${path}.historial`)?.forEach((point, i) => {
    const p = v.object(point, `${path}.historial[${i}]`);
    if (!p) return;
    for (const key of ['ingresos', 'gastos', 'saldo', 'reservas']) v.number(p[key], `${path}.historial[${i}].${key}`, -10000, 10000);
  });
}

function inspectCardinal(v: Inspector, value: unknown, path: string): void {
  const c = v.object(value, path);
  if (!c) return;
  v.text(c.id, `${path}.id`, 60);
  v.text(c.nombre, `${path}.nombre`, 80);
  v.text(c.sede, `${path}.sede`, 120);
  v.oneOf(c.region, `${path}.region`, REGION_IDS);
  v.number(c.edad, `${path}.edad`, 40, 110, true);
  v.oneOf(c.bloque, `${path}.bloque`, BLOCS);
  v.languages(c.idiomas, `${path}.idiomas`);
  v.number(c.votosArrastrados, `${path}.votosArrastrados`, 0, 200, true);
  v.number(c.afinidadJugador, `${path}.afinidadJugador`, -100, 100);

  const per = v.object(c.personalidad, `${path}.personalidad`);
  if (per) {
    v.oneOf(per.temperamento, `${path}.personalidad.temperamento`, TEMPERAMENTS);
    v.number(per.integridad, `${path}.personalidad.integridad`, 0, 100);
    v.number(per.discrecion, `${path}.personalidad.discrecion`, 0, 100);
    v.text(per.rasgo, `${path}.personalidad.rasgo`);
  }

  v.array(c.pactumDebt, `${path}.pactumDebt`)?.forEach((debt, i) => {
    const dPath = `${path}.pactumDebt[${i}]`;
    const d = v.object(debt, dPath);
    if (!d) return;
    v.text(d.id, `${dPath}.id`, 60);
    v.oneOf(d.tipo, `${dPath}.tipo`, PACT_KINDS);
    v.text(d.descripcion, `${dPath}.descripcion`);
    v.number(d.contraidaEnTurno, `${dPath}.contraidaEnTurno`, 0, 1000, true);
    v.bool(d.ilicita, `${dPath}.ilicita`);
    v.bool(d.saldada, `${dPath}.saldada`);
  });
}

function inspectWorld(v: Inspector, value: unknown, path: string): void {
  const w = v.object(value, path);
  if (!w) return;
  v.oneOf(w.act, `${path}.act`, ACTS);
  v.number(w.turn, `${path}.turn`, 0, 1000, true);

  const metrics = v.object(w.metrics, `${path}.metrics`);
  if (metrics) {
    for (const id of METRIC_IDS) v.number(metrics[id], `${path}.metrics.${id}`, 0, 100);
  }

  const regions = v.object(w.regions, `${path}.regions`);
  if (regions) {
    for (const id of REGION_IDS) {
      const r = v.object(regions[id], `${path}.regions.${id}`);
      if (!r) continue;
      for (const key of ['vitalidadVocacional', 'tensionDoctrinal', 'libertadReligiosa']) {
        v.number(r[key], `${path}.regions.${id}.${key}`, 0, 100);
      }
    }
  }

  const college = v.array(w.collegeOfCardinals, `${path}.collegeOfCardinals`);
  if (college) {
    if (college.length === 0 || college.length > 400) {
      v.fail(`${path}.collegeOfCardinals`, 'entre 1 y 400 cardenales');
    }
    college.forEach((c, i) => inspectCardinal(v, c, `${path}.collegeOfCardinals[${i}]`));
  }

  const curia = v.object(w.curiaAppointments, `${path}.curiaAppointments`);
  if (curia) {
    for (const post of CURIA_POSTS) {
      const aPath = `${path}.curiaAppointments.${post}`;
      const a = v.object(curia[post], aPath);
      if (!a) continue;
      v.oneOf(a.puesto, `${aPath}.puesto`, [post]);
      v.nullableText(a.titularId, `${aPath}.titularId`);
      v.text(a.titularNombre, `${aPath}.titularNombre`, 80);
      v.number(a.lealtad, `${aPath}.lealtad`, 0, 100);
      v.number(a.competencia, `${aPath}.competencia`, 0, 100);
      v.oneOf(a.estatus, `${aPath}.estatus`, APPOINTMENT_STATUSES);
      v.number(a.rodaje, `${aPath}.rodaje`, 0, 100, true);
    }
  }
}

function inspectIdList(v: Inspector, value: unknown, path: string): void {
  const list = v.array(value, path);
  if (!list) return;
  if (list.length > 400) v.fail(path, 'hasta 400 entradas');
  list.forEach((id, i) => v.text(id, `${path}[${i}]`, 60));
}

function inspectIdMap(v: Inspector, value: unknown, path: string, numeric: boolean): void {
  const map = v.object(value, path);
  if (!map) return;
  const entries = Object.entries(map);
  if (entries.length > 400) v.fail(path, 'hasta 400 entradas');
  for (const [key, entry] of entries) {
    if (key.length > 60) v.fail(path, 'claves de hasta 60 caracteres');
    if (numeric) v.number(entry, `${path}.${key}`, 0, 1000, true);
    else v.text(entry, `${path}.${key}`, 60);
  }
}

/** Intenciones, escrutinios y noche del Cónclave. */
function inspectBallots(v: Inspector, c: Bag, path: string): void {
  inspectIdMap(v, c.intenciones, `${path}.intenciones`, false);
  inspectIdList(v, c.comprometidos, `${path}.comprometidos`);
  inspectIdList(v, c.conocidos, `${path}.conocidos`);
  v.number(c.cambios, `${path}.cambios`, 0, 400, true);
  if (c.elegido !== null) v.text(c.elegido, `${path}.elegido`, 60);
  v.bool(c.asumido, `${path}.asumido`);

  const rounds = v.array(c.escrutinios, `${path}.escrutinios`);
  if (rounds && rounds.length > 200) v.fail(`${path}.escrutinios`, 'hasta 200 escrutinios');
  rounds?.forEach((round, i) => {
    const rPath = `${path}.escrutinios[${i}]`;
    const r = v.object(round, rPath);
    if (!r) return;
    v.number(r.turn, `${rPath}.turn`, 0, 1000, true);
    inspectIdMap(v, r.votos, `${rPath}.votos`, true);
    if (r.elegido !== null) v.text(r.elegido, `${rPath}.elegido`, 60);
    v.text(r.votoJugador, `${rPath}.votoJugador`, 60);
  });

  const night = v.object(c.noche, `${path}.noche`);
  if (!night) return;
  v.number(night.acciones, `${path}.noche.acciones`, 0, 20, true);
  v.array(night.eventos, `${path}.noche.eventos`)?.forEach((event, i) => {
    const ePath = `${path}.noche.eventos[${i}]`;
    const e = v.object(event, ePath);
    if (!e) return;
    if (e.cardinalId !== null) v.text(e.cardinalId, `${ePath}.cardinalId`, 60);
    v.oneOf(e.accion, `${ePath}.accion`, NIGHT_ACTIONS);
    v.bool(e.exito, `${ePath}.exito`);
    if (e.candidato !== null) v.text(e.candidato, `${ePath}.candidato`, 60);
    v.bool(e.filtrado, `${ePath}.filtrado`);
  });
}

function inspectConclave(v: Inspector, value: unknown, path: string): void {
  const c = v.object(value, path);
  if (!c) return;
  v.oneOf(c.stage, `${path}.stage`, CONCLAVE_STAGES);
  inspectBallots(v, c, path);
  if (c.discurso === null) return;

  const d = v.object(c.discurso, `${path}.discurso`);
  if (!d) return;
  const choice = v.object(d.eleccion, `${path}.discurso.eleccion`);
  if (choice) {
    const passages = v.object(choice.pasajes, `${path}.discurso.eleccion.pasajes`);
    if (passages) {
      const entries = Object.entries(passages);
      if (entries.length > 12) v.fail(`${path}.discurso.eleccion.pasajes`, 'hasta 12 pasajes');
      entries.forEach(([key, id]) => v.text(id, `${path}.discurso.eleccion.pasajes.${key}`, 60));
    }
    v.oneOf(choice.idioma, `${path}.discurso.eleccion.idioma`, LANGUAGE_IDS);
    v.oneOf(choice.duracion, `${path}.discurso.eleccion.duracion`, SPEECH_DURATIONS);
  }
  const blocs = v.object(d.reaccionBloques, `${path}.discurso.reaccionBloques`);
  if (blocs) {
    for (const bloc of BLOCS) v.number(blocs[bloc], `${path}.discurso.reaccionBloques.${bloc}`, -200, 200);
  }
  v.array(d.reaccionCardenales, `${path}.discurso.reaccionCardenales`)?.forEach((entry, i) => {
    const rPath = `${path}.discurso.reaccionCardenales[${i}]`;
    const r = v.object(entry, rPath);
    if (!r) return;
    v.text(r.id, `${rPath}.id`, 60);
    v.number(r.delta, `${rPath}.delta`, -200, 200);
    v.bool(r.entendio, `${rPath}.entendio`);
  });
  v.number(d.ambicionDelta, `${path}.discurso.ambicionDelta`, -100, 100);
  v.number(d.pazDelta, `${path}.discurso.pazDelta`, -100, 100);
}

function inspectHundredDays(v: Inspector, value: unknown, path: string): void {
  if (value === null) return;
  const h = v.object(value, path);
  if (!h) return;
  v.number(h.bloques, `${path}.bloques`, 0, 20, true);
  v.bool(h.oracion, `${path}.oracion`);
  v.bool(h.cerrado, `${path}.cerrado`);
  v.number(h.deudasHonradas, `${path}.deudasHonradas`, 0, 400, true);
  v.number(h.deudasRotas, `${path}.deudasRotas`, 0, 400, true);
  const start = v.object(h.inicio, `${path}.inicio`);
  if (start) for (const id of METRIC_IDS) v.number(start[id], `${path}.inicio.${id}`, 0, 100);

  const tray = v.array(h.bandeja, `${path}.bandeja`);
  if (tray && tray.length > 200) v.fail(`${path}.bandeja`, 'hasta 200 dosieres');
  tray?.forEach((entry, i) => {
    const e = v.object(entry, `${path}.bandeja[${i}]`);
    if (!e) return;
    v.text(e.id, `${path}.bandeja[${i}].id`, 60);
    v.number(e.llegada, `${path}.bandeja[${i}].llegada`, 0, 1000, true);
    v.number(e.vence, `${path}.bandeja[${i}].vence`, 0, 1000, true);
  });
  const done = v.array(h.resueltos, `${path}.resueltos`);
  if (done && done.length > 1000) v.fail(`${path}.resueltos`, 'hasta 1000 dosieres');
  done?.forEach((entry, i) => {
    const e = v.object(entry, `${path}.resueltos[${i}]`);
    if (!e) return;
    v.text(e.id, `${path}.resueltos[${i}].id`, 60);
    if (e.opcion !== null) v.text(e.opcion, `${path}.resueltos[${i}].opcion`, 60);
    v.number(e.semana, `${path}.resueltos[${i}].semana`, 0, 1000, true);
  });
  const attended = v.array(h.regionesAtendidas, `${path}.regionesAtendidas`);
  if (attended && attended.length > 20) v.fail(`${path}.regionesAtendidas`, 'hasta 20 regiones');
  attended?.forEach((id, i) => v.oneOf(id, `${path}.regionesAtendidas[${i}]`, REGION_IDS));
  if (h.audiencia !== null) v.text(h.audiencia, `${path}.audiencia`, 60);
  inspectIdList(v, h.audienciasVistas, `${path}.audienciasVistas`);
  inspectIdList(v, h.cardenalesRecibidos, `${path}.cardenalesRecibidos`);

  const letter = v.object(h.enciclica, `${path}.enciclica`);
  if (letter) {
    for (const key of ['tema', 'redaccion', 'alcance']) {
      if (letter[key] !== null) v.text(letter[key], `${path}.enciclica.${key}`, 60);
    }
    v.number(letter.progreso, `${path}.enciclica.progreso`, 0, 100, true);
    v.bool(letter.publicada, `${path}.enciclica.publicada`);
  }

  if (h.crisis !== null) {
    const c = v.object(h.crisis, `${path}.crisis`);
    if (c) {
      v.text(c.id, `${path}.crisis.id`, 60);
      v.bool(c.actuado, `${path}.crisis.actuado`);
      if (c.desenlace !== null) v.text(c.desenlace, `${path}.crisis.desenlace`, 60);
      const points = v.object(c.puntos, `${path}.crisis.puntos`);
      if (points) {
        for (const track of CRISIS_TRACKS) v.number(points[track], `${path}.crisis.puntos.${track}`, 0, 1000);
      }
      const moves = v.array(c.acciones, `${path}.crisis.acciones`);
      if (moves && moves.length > 200) v.fail(`${path}.crisis.acciones`, 'hasta 200 acciones');
      moves?.forEach((move, i) => {
        const m = v.object(move, `${path}.crisis.acciones[${i}]`);
        if (!m) return;
        v.number(m.semana, `${path}.crisis.acciones[${i}].semana`, 0, 1000, true);
        v.text(m.accion, `${path}.crisis.acciones[${i}].accion`, 60);
      });
    }
  }

  const report = v.array(h.parte, `${path}.parte`);
  if (report && report.length > 100) v.fail(`${path}.parte`, 'hasta 100 líneas');
  report?.forEach((entry, i) => {
    const e = v.object(entry, `${path}.parte[${i}]`);
    if (!e) return;
    v.oneOf(e.clave, `${path}.parte[${i}].clave`, REPORT_KEYS);
    if (e.ref !== null) v.text(e.ref, `${path}.parte[${i}].ref`, 60);
  });
}

function inspectReport(v: Inspector, value: unknown, path: string): void {
  const report = v.array(value, path);
  if (report && report.length > 100) v.fail(path, 'hasta 100 líneas');
  report?.forEach((entry, i) => {
    const e = v.object(entry, `${path}[${i}]`);
    if (!e) return;
    v.oneOf(e.clave, `${path}[${i}].clave`, REPORT_KEYS);
    if (e.ref !== null) v.text(e.ref, `${path}[${i}].ref`, 60);
  });
}

function inspectPontificate(v: Inspector, value: unknown, path: string): void {
  if (value === null) return;
  const p = v.object(value, path);
  if (!p) return;
  v.number(p.bloques, `${path}.bloques`, 0, 20, true);
  v.number(p.bloquesTotales, `${path}.bloquesTotales`, 0, 20, true);
  v.number(p.autoridad, `${path}.autoridad`, 0, 100);
  for (const key of ['oracion', 'viajeHecho', 'consistorioHecho', 'regente']) v.bool(p[key], `${path}.${key}`);
  if (p.ultimoAsunto !== null) v.text(p.ultimoAsunto, `${path}.ultimoAsunto`, 120);
  if (p.fin !== null) v.oneOf(p.fin, `${path}.fin`, PONTIFICATE_ENDS);
  inspectReport(v, p.parte, `${path}.parte`);
  const start = v.object(p.inicio, `${path}.inicio`);
  if (start) for (const id of METRIC_IDS) v.number(start[id], `${path}.inicio.${id}`, 0, 100);

  if (p.asunto !== null) {
    const m = v.object(p.asunto, `${path}.asunto`);
    if (m) {
      v.text(m.plantilla, `${path}.asunto.plantilla`, 60);
      if (m.region !== null) v.oneOf(m.region, `${path}.asunto.region`, REGION_IDS);
    }
  }
  if (p.viaje !== null) {
    const t = v.object(p.viaje, `${path}.viaje`);
    if (t) {
      v.oneOf(t.region, `${path}.viaje.region`, REGION_IDS);
      inspectIdList(v, t.preguntas, `${path}.viaje.preguntas`);
      inspectIdList(v, t.respuestas, `${path}.viaje.respuestas`);
    }
  }
  inspectIdList(v, p.asambleasCelebradas, `${path}.asambleasCelebradas`);
  if (p.concilio !== null) v.oneOf(p.concilio, `${path}.concilio`, COUNCIL_OUTCOMES);
  if (p.asamblea !== null) {
    const a = v.object(p.asamblea, `${path}.asamblea`);
    if (a) {
      v.text(a.id, `${path}.asamblea.id`, 60);
      v.number(a.fase, `${path}.asamblea.fase`, 0, 20, true);
      v.number(a.audacia, `${path}.asamblea.audacia`, -100, 100);
      v.bool(a.avanzado, `${path}.asamblea.avanzado`);
    }
  }
  const trips = v.array(p.viajes, `${path}.viajes`);
  if (trips && trips.length > 1000) v.fail(`${path}.viajes`, 'hasta 1000 viajes');
  trips?.forEach((trip, i) => {
    const t = v.object(trip, `${path}.viajes[${i}]`);
    if (!t) return;
    v.oneOf(t.region, `${path}.viajes[${i}].region`, REGION_IDS);
    v.number(t.turno, `${path}.viajes[${i}].turno`, 0, 1000, true);
  });
  const created = v.array(p.creados, `${path}.creados`);
  if (created && created.length > 400) v.fail(`${path}.creados`, 'hasta 400 cardenales');
  created?.forEach((cardinal, i) => {
    const c = v.object(cardinal, `${path}.creados[${i}]`);
    if (!c) return;
    v.text(c.id, `${path}.creados[${i}].id`, 60);
    v.text(c.nombre, `${path}.creados[${i}].nombre`, 80);
    v.oneOf(c.region, `${path}.creados[${i}].region`, REGION_IDS);
    v.oneOf(c.bloque, `${path}.creados[${i}].bloque`, BLOCS);
    v.number(c.turno, `${path}.creados[${i}].turno`, 0, 1000, true);
  });
}

function inspectEpilogue(v: Inspector, value: unknown, path: string): void {
  if (value === null) return;
  const e = v.object(value, path);
  if (!e) return;
  v.oneOf(e.causa, `${path}.causa`, CAUSE_VERDICTS);
  const heir = v.object(e.sucesor, `${path}.sucesor`);
  if (heir) {
    v.text(heir.nombre, `${path}.sucesor.nombre`, 80);
    v.oneOf(heir.bloque, `${path}.sucesor.bloque`, BLOCS);
    v.oneOf(heir.linea, `${path}.sucesor.linea`, SUCCESSION_LINES);
    v.bool(heir.propio, `${path}.sucesor.propio`);
  }
  const share = v.object(e.reparto, `${path}.reparto`);
  if (share) for (const bloc of BLOCS) v.number(share[bloc], `${path}.reparto.${bloc}`, 0, 100);
  const lines = v.array(e.cronica, `${path}.cronica`);
  if (lines && lines.length > 60) v.fail(`${path}.cronica`, 'hasta 60 líneas');
  lines?.forEach((line, i) => {
    const l = v.object(line, `${path}.cronica[${i}]`);
    if (!l) return;
    v.text(l.clave, `${path}.cronica[${i}].clave`, 60);
    if (l.ref !== null) v.text(l.ref, `${path}.cronica[${i}].ref`, 120);
  });
}

function inspectSave(v: Inspector, value: unknown, path: string): void {
  const s = v.object(value, path);
  if (!s) return;
  v.oneOf(s.schemaVersion, `${path}.schemaVersion`, [SAVE_SCHEMA_VERSION]);
  v.text(s.id, `${path}.id`, 60);
  v.oneOf(s.slot, `${path}.slot`, SLOT_IDS);
  v.isoDate(s.createdAt, `${path}.createdAt`);
  v.isoDate(s.updatedAt, `${path}.updatedAt`);

  const state = v.object(s.state, `${path}.state`);
  if (!state) return;
  inspectPlayer(v, state.player, `${path}.state.player`);
  inspectWorld(v, state.world, `${path}.state.world`);
  inspectConclave(v, state.conclave, `${path}.state.conclave`);
  inspectHundredDays(v, state.hundredDays, `${path}.state.hundredDays`);
  inspectPontificate(v, state.pontificate, `${path}.state.pontificate`);
  inspectEpilogue(v, state.epilogo, `${path}.state.epilogo`);
  inspectEconomy(v, state.economy, `${path}.state.economy`);
  inspectInfo(v, state.info, `${path}.state.info`);
  inspectGovernance(v, state.gobierno, `${path}.state.gobierno`);
  inspectHousehold(v, state.casa, `${path}.state.casa`);
  inspectPhone(v, state.telefono, `${path}.state.telefono`);
  inspectLaws(v, state.leyes, `${path}.state.leyes`);
  v.number(state.rngSeed, `${path}.state.rngSeed`, 0, 0xffffffff, true);
  v.array(state.chronicle, `${path}.state.chronicle`)?.forEach((entry, i) => {
    const ePath = `${path}.state.chronicle[${i}]`;
    const e = v.object(entry, ePath);
    if (!e) return;
    v.oneOf(e.act, `${ePath}.act`, ACTS);
    v.number(e.turn, `${ePath}.turn`, 0, 1000, true);
    v.text(e.texto, `${ePath}.texto`, 2000);
  });
}

function conclude(v: Inspector, value: unknown): Result<SaveGame> {
  if (v.errors.length > 0) {
    return { ok: false, error: `La partida no es válida. ${v.errors.join('; ')}.` };
  }
  // Copia limpia: descarta cualquier propiedad con prototipo extraño.
  return { ok: true, value: structuredClone(value) as SaveGame };
}

/** Valida una partida suelta (la forma en que vive en IndexedDB). */
export function validateSaveGame(value: unknown): Result<SaveGame> {
  const v = new Inspector();
  const save = migrateSave(value);
  inspectSave(v, save, 'partida');
  return conclude(v, save);
}

/** Valida el contenido ya parseado de un archivo .json de respaldo. */
export function validateSaveFile(value: unknown): Result<SaveGame> {
  const v = new Inspector();
  const envelope = v.object(value, 'archivo');
  if (!envelope) return conclude(v, value);

  if (envelope.format !== SAVE_FILE_FORMAT) {
    return { ok: false, error: 'El archivo no es una partida de Habemus Papam.' };
  }
  if (typeof envelope.schemaVersion === 'number' && envelope.schemaVersion > SAVE_SCHEMA_VERSION) {
    return {
      ok: false,
      error: 'La partida se guardó con una versión más reciente del juego. Actualiza para abrirla.',
    };
  }
  const save = migrateSave(envelope.save);
  inspectSave(v, save, 'archivo.save');
  return conclude(v, save);
}

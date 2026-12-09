import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import {
  appointPrefect,
  closeWeek,
  confirmPrefect,
  effectiveCompetence,
  openDebts,
  openDesk,
  pray,
  prefectCandidates,
  resolveDossier,
  rest,
  settleDebt,
} from '../src/engine/rules/desk';
import { createRng } from '../src/engine/rules/rng';
import { createSave, migrateSave, parseSaveText, serializeSave, validateSaveGame } from '../src/engine/save';
import { createInitialState } from '../src/engine/state/createInitialState';
import {
  CURIA_POSTS,
  METRIC_IDS,
  PACT_KINDS,
  SAVE_SCHEMA_VERSION,
  type GameState,
} from '../src/engine/types';
import { popeState } from './helpers';

const { desk } = content;
const atDesk = (seed = 11, pacts = false) => openDesk(popeState(seed, pacts), content);

describe('contenido del Escritorio', () => {
  it('reparte llegadas para las catorce semanas y tiene dosieres de sobra', () => {
    expect(desk.llegadas).toHaveLength(desk.semanas);
    const needed = desk.llegadas.reduce((a, b) => a + b, 0);
    const unconditional = content.dossiers.filter((d) => !d.condicion).length;
    expect(unconditional).toBeGreaterThanOrEqual(needed);
  });

  it('define dosieres bien formados, con dilema real', () => {
    const ids = content.dossiers.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const dossier of content.dossiers) {
      expect(dossier.opciones.length).toBeGreaterThanOrEqual(2);
      expect(dossier.desde).toBeLessThanOrEqual(dossier.hasta);
      expect(dossier.plazo).toBeGreaterThanOrEqual(1);
      expect(new Set(dossier.opciones.map((o) => o.id)).size).toBe(dossier.opciones.length);
    }
  });

  it('prevé cómo honrar y romper cada tipo de promesa', () => {
    for (const kind of PACT_KINDS) {
      expect(desk.deudas.liquidacion[kind].HONRAR).toBeDefined();
      expect(desk.deudas.liquidacion[kind].ROMPER).toBeDefined();
    }
  });
});

describe('semana en el Escritorio', () => {
  it('abre la semana 1 con seis bloques y la homilía en la bandeja', () => {
    const state = atDesk();
    expect(state.world.turn).toBe(1);
    expect(state.hundredDays?.bloques).toBe(6);
    expect(state.hundredDays?.bandeja).toHaveLength(desk.llegadas[0]!);
    expect(state.hundredDays?.bandeja.some((d) => d.id === 'homilia-inicio')).toBe(true);
    // Abrirlo dos veces no reinicia nada.
    expect(openDesk(state, content)).toBe(state);
  });

  it('despachar un dosier cuesta un bloque y aplica su efecto', () => {
    const before = atDesk();
    const after = resolveDossier(before, 'homilia-inicio', 'unidad', content);
    expect(after.hundredDays?.bloques).toBe(5);
    expect(after.hundredDays?.bandeja.some((d) => d.id === 'homilia-inicio')).toBe(false);
    expect(after.world.metrics.comunionEclesial).toBe(before.world.metrics.comunionEclesial + 4);
    expect(() => resolveDossier(after, 'homilia-inicio', 'unidad', content)).toThrow();
  });

  it('no deja gastar más de seis bloques', () => {
    let state = atDesk();
    for (let i = 0; i < 6; i += 1) state = rest(state, content);
    expect(state.hundredDays?.bloques).toBe(0);
    expect(() => pray(state, content)).toThrow();
  });

  it('cobra los dosieres vencidos y lo anota en el parte', () => {
    const before = atDesk();
    const after = closeWeek(before, content);
    expect(after.world.turn).toBe(2);
    expect(after.hundredDays?.parte.some((e) => e.clave === 'DOSIER_VENCIDO' && e.ref === 'homilia-inicio')).toBe(true);
    expect(after.hundredDays?.resueltos.find((d) => d.id === 'homilia-inicio')?.opcion).toBeNull();
    expect(after.world.metrics.credibilidadMoral).toBeLessThan(before.world.metrics.credibilidadMoral);
    expect(after.hundredDays?.bloques).toBe(6);
  });

  it('la oración sostiene la paz interior y el exceso de trabajo desgasta', () => {
    const base = atDesk();
    const prayed = closeWeek(pray(base, content), content);
    const idle = closeWeek(base, content);
    expect(prayed.player!.pazInterior).toBeGreaterThan(idle.player!.pazInterior);
    expect(idle.hundredDays?.parte.some((e) => e.clave === 'SIN_ORACION')).toBe(true);

    let busy = base;
    for (let i = 0; i < 5; i += 1) busy = pray(busy, content);
    const tired = closeWeek(busy, content);
    expect(tired.hundredDays?.parte.some((e) => e.clave === 'FATIGA')).toBe(true);
    expect(tired.player!.saludFisica).toBeLessThan(idle.player!.saludFisica);
  });

  it('no repite dosieres a lo largo de los cien días', () => {
    let state = atDesk(3);
    const seen: string[] = [];
    while (!state.hundredDays!.cerrado) {
      for (const pending of state.hundredDays!.bandeja) if (!seen.includes(pending.id)) seen.push(pending.id);
      state = closeWeek(state, content);
    }
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen.length).toBeGreaterThanOrEqual(15);
  });
});

describe('Curia', () => {
  it('confirmar a un prefecto le da lealtad y deja de ser provisional', () => {
    const before = atDesk();
    const after = confirmPrefect(before, 'ECONOMIA', content);
    const seat = after.world.curiaAppointments.ECONOMIA;
    expect(seat.estatus).toBe('CONFIRMADO');
    expect(seat.lealtad).toBeGreaterThan(before.world.curiaAppointments.ECONOMIA.lealtad);
    expect(after.hundredDays?.bloques).toBe(5);
    expect(() => confirmPrefect(after, 'ECONOMIA', content)).toThrow();
  });

  it('un relevo cuesta cohesión, enemista al cesado y el nuevo necesita rodaje', () => {
    const before = atDesk();
    const candidates = prefectCandidates(before, 'OBISPOS', content);
    expect(candidates.some((c) => c.cardinal.id === 'bellucci')).toBe(false);
    const pick = candidates.find((c) => c.cardinal.id === 'okonkwo')!;
    const after = appointPrefect(before, 'OBISPOS', 'okonkwo', content);
    const seat = after.world.curiaAppointments.OBISPOS;
    expect(seat.titularId).toBe('okonkwo');
    expect(seat.estatus).toBe('RENOVADO');
    expect(seat.rodaje).toBe(desk.curia.relevo.rodaje);
    expect(effectiveCompetence(seat, content)).toBe(pick.competencia - desk.curia.relevo.penalizacionRodaje);
    expect(after.world.metrics.cohesionCurial).toBeLessThan(before.world.metrics.cohesionCurial);
    const affinity = (s: GameState) => s.world.collegeOfCardinals.find((c) => c.id === 'bellucci')!.afinidadJugador;
    expect(affinity(after)).toBeLessThan(affinity(before));
    // Quien ya dirige un dicasterio no puede dirigir otro.
    expect(() => appointPrefect(after, 'ECONOMIA', 'okonkwo', content)).toThrow();
  });

  it('el rodaje se agota con las semanas y los provisionales pierden lealtad', () => {
    let state = appointPrefect(atDesk(), 'OBISPOS', 'okonkwo', content);
    const provisional = state.world.curiaAppointments.ECONOMIA.lealtad;
    for (let i = 0; i < desk.curia.relevo.rodaje; i += 1) state = closeWeek(state, content);
    expect(state.world.curiaAppointments.OBISPOS.rodaje).toBe(0);
    expect(state.world.curiaAppointments.ECONOMIA.lealtad).toBeLessThan(provisional);
    expect(state.hundredDays?.parte.some((e) => e.clave === 'CURIA_PROVISIONAL')).toBe(true);
  });
});

describe('deudas del Cónclave', () => {
  it('llegan al Acto II y los acreedores acaban reclamando', () => {
    let state = atDesk(11, true);
    expect(openDebts(state).map((d) => d.cardinal.id).sort()).toEqual(['bellucci', 'villalba']);
    for (let week = 1; week <= desk.deudas.plazo; week += 1) state = closeWeek(state, content);
    expect(state.hundredDays?.parte.filter((e) => e.clave === 'DEUDA_RECLAMA')).toHaveLength(2);
  });

  it('una promesa de cargo se cumple confirmando al acreedor', () => {
    const before = atDesk(11, true);
    const debt = openDebts(before).find((d) => d.cardinal.id === 'bellucci')!;
    expect(() => settleDebt(before, 'bellucci', debt.debt.id, 'HONRAR', content)).toThrow();
    const after = confirmPrefect(before, 'OBISPOS', content);
    expect(openDebts(after).some((d) => d.cardinal.id === 'bellucci')).toBe(false);
    expect(after.hundredDays?.deudasHonradas).toBe(1);
    expect(after.world.metrics.credibilidadMoral).toBeLessThan(before.world.metrics.credibilidadMoral);
  });

  it('relevar al acreedor rompe la promesa, con su precio', () => {
    const before = atDesk(11, true);
    const after = appointPrefect(before, 'OBISPOS', 'okonkwo', content);
    expect(after.hundredDays?.deudasRotas).toBe(1);
    expect(after.world.metrics.riesgoFiltracionVatileaks).toBeGreaterThan(
      before.world.metrics.riesgoFiltracionVatileaks,
    );
  });

  it('las demás promesas se honran o se rompen con una firma', () => {
    const before = atDesk(11, true);
    const debt = openDebts(before).find((d) => d.cardinal.id === 'villalba')!;
    const honored = settleDebt(before, 'villalba', debt.debt.id, 'HONRAR', content);
    expect(honored.world.metrics.finanzasObolo).toBeLessThan(before.world.metrics.finanzasObolo);
    expect(honored.hundredDays?.bloques).toBe(5);
    const broken = settleDebt(before, 'villalba', debt.debt.id, 'ROMPER', content);
    expect(broken.player!.pazInterior).toBeGreaterThan(before.player!.pazInterior);
    const affinity = (s: GameState) => s.world.collegeOfCardinals.find((c) => c.id === 'villalba')!.afinidadJugador;
    expect(affinity(broken)).toBeLessThan(affinity(before));
    expect(() => settleDebt(honored, 'villalba', debt.debt.id, 'ROMPER', content)).toThrow();
  });
});

describe('los cien días completos', () => {
  /** Juega catorce semanas tomando decisiones al azar (con semilla). */
  function playRandomly(seed: number): GameState {
    const rng = createRng(seed, 77);
    let state = atDesk(seed, seed % 2 === 0);
    while (!state.hundredDays!.cerrado) {
      for (const pending of [...state.hundredDays!.bandeja]) {
        if (state.hundredDays!.bloques <= 2 || rng() < 0.2) continue;
        const dossier = content.dossiers.find((d) => d.id === pending.id)!;
        const option = dossier.opciones[Math.floor(rng() * dossier.opciones.length)]!;
        state = resolveDossier(state, dossier.id, option.id, content);
      }
      if (state.world.turn <= CURIA_POSTS.length) {
        const post = CURIA_POSTS[state.world.turn - 1]!;
        const seat = state.world.curiaAppointments[post];
        if (seat.estatus === 'DONEC_ALITER_PROVIDEATUR' && rng() < 0.6) state = confirmPrefect(state, post, content);
        else state = appointPrefect(state, post, prefectCandidates(state, post, content)[0]!.cardinal.id, content);
      }
      if (rng() < 0.7) state = pray(state, content);
      state = closeWeek(state, content);
    }
    return state;
  }

  it('terminan siempre en la semana 14 con todo en rango', () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const end = playRandomly(seed);
      expect(end.world.turn).toBe(desk.semanas);
      expect(end.hundredDays?.cerrado).toBe(true);
      for (const id of METRIC_IDS) {
        expect(end.world.metrics[id]).toBeGreaterThanOrEqual(0);
        expect(end.world.metrics[id]).toBeLessThanOrEqual(100);
      }
      expect(end.player!.saludFisica).toBeGreaterThan(0);
      expect(() => closeWeek(end, content)).toThrow();
      expect(validateSaveGame(createSave(1, end)).ok).toBe(true);
    }
  });

  it('sobreviven al viaje de exportar e importar', () => {
    const save = createSave(2, playRandomly(4));
    const result = parseSaveText(serializeSave(save));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual(save);
  });
});

describe('migración a la versión 4', () => {
  it('añade el escritorio y el rodaje a una partida de la Fase 2', () => {
    const save = JSON.parse(JSON.stringify(createSave(1, createInitialState(content, 5))));
    save.schemaVersion = 3;
    delete save.state.hundredDays;
    for (const post of CURIA_POSTS) delete save.state.world.curiaAppointments[post].rodaje;
    const migrated = migrateSave(save) as { schemaVersion: number; state: GameState };
    expect(migrated.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    expect(migrated.state.hundredDays).toBeNull();
    expect(migrated.state.world.curiaAppointments.OBISPOS.rodaje).toBe(0);
    expect(validateSaveGame(save).ok).toBe(true);
  });
});

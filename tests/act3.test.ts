import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { appointPrefect, confirmPrefect } from '../src/engine/rules/desk';
import {
  answerPress,
  availableCandidates,
  blocksFor,
  closeQuarter,
  currentQuestionId,
  healthCeiling,
  holdConsistory,
  popeAge,
  prayInQuarter,
  quarterOf,
  resolveMatter,
  restInQuarter,
  startTrip,
  tripHealthCost,
} from '../src/engine/rules/pontificate';
import { createSave, migrateSave, parseSaveText, serializeSave, validateSaveGame } from '../src/engine/save';
import { createInitialState } from '../src/engine/state/createInitialState';
import { METRIC_IDS, REGION_IDS, SAVE_SCHEMA_VERSION, type GameState } from '../src/engine/types';
import { pontiffState } from './helpers';

const rules = content.pontificate;
const withHealth = (state: GameState, health: number): GameState => ({
  ...state,
  player: { ...state.player!, saludFisica: health },
});

/** Responde la rueda de prensa entera con la primera opción de cada pregunta. */
function land(state: GameState): GameState {
  let current = state;
  while (currentQuestionId(current.pontificate!)) {
    const question = content.press.find((q) => q.id === currentQuestionId(current.pontificate!))!;
    current = answerPress(current, question.opciones[0]!.id, content);
  }
  return current;
}

describe('contenido del Acto III', () => {
  it('tiene plantillas de asunto para regiones y para la Sede, con tres salidas', () => {
    const motives = new Set(content.matters.map((m) => m.motivo));
    for (const motive of ['vitalidadVocacional', 'tensionDoctrinal', 'libertadReligiosa', 'finanzasObolo']) {
      expect(motives.has(motive as never)).toBe(true);
    }
    for (const matter of content.matters) expect(matter.opciones.length).toBe(3);
  });

  it('ofrece prensa de sobra y candidatos de todas las regiones', () => {
    expect(content.press.length).toBeGreaterThanOrEqual(rules.viaje.preguntas * 2);
    for (const region of REGION_IDS) {
      expect(content.candidates.some((c) => c.region === region)).toBe(true);
    }
    expect(new Set(content.candidates.map((c) => c.id)).size).toBe(content.candidates.length);
  });
});

describe('comienzo del pontificado pleno', () => {
  it('abre el año 1 con un asunto sobre la mesa', () => {
    const state = pontiffState();
    expect(state.world.act).toBe('ACT_3_PONTIFICATE');
    expect(quarterOf(state.world.turn)).toEqual({ anio: 1, trimestre: 1 });
    expect(state.pontificate?.bloques).toBe(blocksFor(state, content));
    expect(state.pontificate?.asunto).not.toBeNull();
    expect(validateSaveGame(createSave(1, state)).ok).toBe(true);
  });

  it('resuelve el asunto sobre la región afectada y no lo repite al trimestre siguiente', () => {
    const before = pontiffState();
    const matter = before.pontificate!.asunto!;
    const template = content.matters.find((m) => m.id === matter.plantilla)!;
    const after = resolveMatter(before, template.opciones[0]!.id, content);
    expect(after.pontificate?.asunto).toBeNull();
    expect(after.pontificate?.bloques).toBe(before.pontificate!.bloques - 1);
    expect(() => resolveMatter(after, template.opciones[0]!.id, content)).toThrow();
    const next = closeQuarter(after, content).pontificate!.asunto;
    expect(next && `${next.plantilla}:${next.region}`).not.toBe(`${matter.plantilla}:${matter.region}`);
  });

  it('cobra el asunto que queda sin firmar', () => {
    const closed = closeQuarter(pontiffState(), content);
    expect(closed.pontificate?.parte.some((e) => e.clave === 'ASUNTO_VENCIDO')).toBe(true);
  });
});

describe('envejecimiento', () => {
  it('cuenta la edad por años de pontificado y anuncia cada cumpleaños', () => {
    let state = pontiffState(11, 70);
    expect(popeAge(state)).toBe(70);
    for (let i = 0; i < 4; i += 1) state = closeQuarter(restInQuarter(restInQuarter(state, content), content), content);
    expect(popeAge(state)).toBe(71);
    expect(state.pontificate?.parte.some((e) => e.clave === 'CUMPLEANOS' && e.ref === '71')).toBe(true);
  });

  it('deja menos bloques con poca salud y con mucha edad', () => {
    const young = pontiffState(11, 66);
    expect(blocksFor(withHealth(young, 80), content)).toBe(6);
    expect(blocksFor(withHealth(young, 45), content)).toBe(5);
    expect(blocksFor(withHealth(young, 30), content)).toBe(4);
    expect(blocksFor(withHealth(young, 10), content)).toBe(3);
    const old = { ...young, player: { ...young.player!, edadInicial: 84 } };
    expect(blocksFor(withHealth(old, 10), content)).toBe(rules.bloquesMinimos);
  });

  it('pone un techo a la salud que ningún descanso supera', () => {
    expect(healthCeiling(60, content)).toBe(100);
    expect(healthCeiling(80, content)).toBeLessThan(healthCeiling(70, content));
    let state = pontiffState(11, 78);
    while (state.pontificate!.bloques > 0) state = restInQuarter(state, content);
    const closed = closeQuarter(state, content);
    expect(closed.player!.saludFisica).toBeLessThanOrEqual(healthCeiling(78, content));
  });

  it('da autoridad espiritual al Papa frágil', () => {
    const frail = withHealth(pontiffState(), 30);
    const closed = closeQuarter(prayInQuarter(frail, content), content);
    expect(closed.pontificate!.autoridad).toBeGreaterThan(0);
  });

  it('entrega el gobierno a una Curia desleal cuando el Papa ya no llega', () => {
    const frail = withHealth(pontiffState(), 15);
    const reopened = closeQuarter(frail, content);
    // Con salud mínima el trimestre siguiente empieza con pocos bloques.
    const weak = closeQuarter(withHealth(reopened, 15), content);
    expect(weak.pontificate!.bloquesTotales).toBeLessThanOrEqual(rules.regencia.bloquesMaximos);
    const disloyal = {
      ...withHealth(weak, 15),
      world: {
        ...weak.world,
        curiaAppointments: Object.fromEntries(
          Object.entries(weak.world.curiaAppointments).map(([post, seat]) => [post, { ...seat, lealtad: 20 }]),
        ) as GameState['world']['curiaAppointments'],
      },
    };
    const regency = closeQuarter(disloyal, content);
    expect(regency.pontificate?.regente).toBe(true);
    expect(regency.pontificate?.parte.some((e) => e.clave === 'REGENCIA')).toBe(true);

    const loyal = {
      ...disloyal,
      world: {
        ...disloyal.world,
        curiaAppointments: Object.fromEntries(
          Object.entries(disloyal.world.curiaAppointments).map(([post, seat]) => [post, { ...seat, lealtad: 80 }]),
        ) as GameState['world']['curiaAppointments'],
      },
    };
    const sustained = closeQuarter(loyal, content);
    expect(sustained.pontificate?.regente).toBe(false);
    expect(sustained.pontificate?.parte.some((e) => e.clave === 'CURIA_SOSTIENE')).toBe(true);
  });

  it('termina con la muerte cuando la salud se agota', () => {
    const dying = withHealth(pontiffState(), 1);
    const end = closeQuarter(dying, content);
    expect(end.pontificate?.fin).toBe('MUERTE');
    expect(end.chronicle.at(-1)?.texto).toContain('Muere');
    expect(() => closeQuarter(end, content)).toThrow();
    expect(() => prayInQuarter(end, content)).toThrow();
    expect(validateSaveGame(createSave(1, end)).ok).toBe(true);
  });

  it('todo pontificado acaba, y las métricas no se salen de rango', () => {
    for (let seed = 1; seed <= 10; seed += 1) {
      let state = pontiffState(seed, 64 + seed);
      let guard = 0;
      while (!state.pontificate!.fin) {
        if (state.pontificate!.bloques > 0) state = restInQuarter(state, content);
        state = closeQuarter(state, content);
        guard += 1;
        expect(guard).toBeLessThan(140);
      }
      for (const id of METRIC_IDS) {
        expect(state.world.metrics[id]).toBeGreaterThanOrEqual(0);
        expect(state.world.metrics[id]).toBeLessThanOrEqual(100);
      }
    }
  });
});

describe('viajes apostólicos', () => {
  it('un viaje mejora la región, cuesta salud y tres bloques, y abre la rueda de prensa', () => {
    const before = pontiffState();
    const trip = startTrip(before, 'SECAM_AFRICA', content);
    expect(trip.world.regions.SECAM_AFRICA.vitalidadVocacional).toBeGreaterThanOrEqual(
      before.world.regions.SECAM_AFRICA.vitalidadVocacional,
    );
    expect(trip.player!.saludFisica).toBe(before.player!.saludFisica - tripHealthCost(before, content));
    expect(trip.pontificate?.bloques).toBe(before.pontificate!.bloques - rules.viaje.bloques);
    expect(trip.pontificate?.viaje?.preguntas).toHaveLength(rules.viaje.preguntas);
    expect(new Set(trip.pontificate!.viaje!.preguntas).size).toBe(rules.viaje.preguntas);
  });

  it('no deja hacer otra cosa hasta contestar a la prensa', () => {
    const trip = startTrip(pontiffState(), 'OCEANIA', content);
    expect(() => closeQuarter(trip, content)).toThrow();
    expect(() => prayInQuarter(trip, content)).toThrow();
    expect(() => confirmPrefect(trip, 'ECONOMIA', content)).toThrow();
    const landed = land(trip);
    expect(landed.pontificate?.viaje).toBeNull();
    expect(() => answerPress(landed, 'x', content)).toThrow();
    expect(() => startTrip(landed, 'CCEE_EUROPA', content)).toThrow();
    const next = closeQuarter(landed, content);
    expect(next.pontificate?.viajeHecho).toBe(false);
  });

  it('cuesta más salud a partir de cierta edad', () => {
    expect(tripHealthCost(pontiffState(11, 80), content)).toBeGreaterThan(tripHealthCost(pontiffState(11, 66), content));
  });
});

describe('consistorios', () => {
  it('crea hasta cuatro cardenales, una vez al año', () => {
    const before = pontiffState();
    const ids = availableCandidates(before, content).slice(0, 4).map((c) => c.id);
    const after = holdConsistory(before, ids, content);
    expect(after.pontificate?.creados).toHaveLength(4);
    expect(after.pontificate?.bloques).toBe(before.pontificate!.bloques - rules.consistorio.bloques);
    expect(availableCandidates(after, content).some((c) => ids.includes(c.id))).toBe(false);
    expect(() => holdConsistory(after, [availableCandidates(after, content)[0]!.id], content)).toThrow();

    let state = after;
    for (let i = 0; i < 4; i += 1) state = closeQuarter(restInQuarter(state, content), content);
    expect(state.pontificate?.consistorioHecho).toBe(false);
  });

  it('rechaza listas vacías, repetidas, excesivas o con nombres inexistentes', () => {
    const state = pontiffState();
    const all = availableCandidates(state, content).map((c) => c.id);
    expect(() => holdConsistory(state, [], content)).toThrow();
    expect(() => holdConsistory(state, all.slice(0, 5), content)).toThrow();
    expect(() => holdConsistory(state, ['nadie'], content)).toThrow();
    expect(holdConsistory(state, [all[0]!, all[0]!], content).pontificate?.creados).toHaveLength(1);
  });
});

describe('Curia en el Acto III', () => {
  it('permite confirmar y relevar prefectos gastando bloques del trimestre', () => {
    const before = pontiffState();
    const confirmed = confirmPrefect(before, 'ECONOMIA', content);
    expect(confirmed.world.curiaAppointments.ECONOMIA.estatus).toBe('CONFIRMADO');
    expect(confirmed.pontificate?.bloques).toBe(before.pontificate!.bloques - 1);
    const renewed = appointPrefect(confirmed, 'OBISPOS', 'okonkwo', content);
    expect(renewed.world.curiaAppointments.OBISPOS.titularId).toBe('okonkwo');
    expect(renewed.pontificate?.bloques).toBe(before.pontificate!.bloques - 2);
  });
});

describe('guardado y migración a la versión 6', () => {
  it('conserva un pontificado en curso al exportar e importar', () => {
    let state = land(startTrip(pontiffState(), 'FABC_ASIA', content));
    state = closeQuarter(state, content);
    const save = createSave(2, state);
    const result = parseSaveText(serializeSave(save));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual(save);
  });

  it('añade el Acto III a una partida de la Fase 3B', () => {
    const save = JSON.parse(JSON.stringify(createSave(1, createInitialState(content, 5))));
    save.schemaVersion = 5;
    delete save.state.pontificate;
    const migrated = migrateSave(save) as { schemaVersion: number; state: GameState };
    expect(migrated.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    expect(migrated.state.pontificate).toBeNull();
    expect(validateSaveGame(save).ok).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { closeWeek, openDesk } from '../src/engine/rules/desk';
import {
  attendRegion,
  crisisOptions,
  crisisOutcome,
  decideEncyclical,
  encyclicalPhase,
  publishEncyclical,
  receiveAudience,
  receiveCardinal,
  takeCrisisAction,
  workOnEncyclical,
} from '../src/engine/rules/deskWorld';
import { createSave, migrateSave, validateSaveGame } from '../src/engine/save';
import {
  CRISIS_TRACKS,
  REGION_IDS,
  SAVE_SCHEMA_VERSION,
  type CrisisTrack,
  type GameState,
} from '../src/engine/types';
import { popeState } from './helpers';

const atDesk = (seed = 11) => openDesk(popeState(seed), content);
const toWeek = (state: GameState, week: number): GameState => {
  let current = state;
  while (current.world.turn < week) current = closeWeek(current, content);
  return current;
};

describe('contenido de la Fase 3B', () => {
  it('ofrece un desenlace por cada vía y uno por defecto', () => {
    const { crisis } = content;
    for (const track of CRISIS_TRACKS) {
      expect(crisis.desenlaces.some((o) => o.via === track)).toBe(true);
      expect(crisis.acciones.some((a) => a.via === track && a.desde === crisis.desde)).toBe(true);
    }
    expect(crisis.desenlaces.some((o) => o.via === null)).toBe(true);
    expect(crisis.etapas[0]?.semana).toBe(crisis.desde);
  });

  it('tiene audiencias suficientes y una encíclica con todas sus decisiones', () => {
    expect(content.audiences.length).toBeGreaterThanOrEqual(8);
    expect(content.encyclical.temas.length).toBeGreaterThanOrEqual(3);
    expect(content.encyclical.umbralRedaccion).toBeLessThan(content.encyclical.umbralAlcance);
    expect(content.encyclical.umbralAlcance).toBeLessThan(content.encyclical.sesiones);
  });
});

describe('mapa regional', () => {
  it('un gesto mejora la región, cuesta un bloque y solo cabe uno por semana', () => {
    const before = atDesk();
    const after = attendRegion(before, 'CCEE_EUROPA', 'seminarios', content);
    expect(after.world.regions.CCEE_EUROPA.vitalidadVocacional).toBeGreaterThan(
      before.world.regions.CCEE_EUROPA.vitalidadVocacional,
    );
    expect(after.world.metrics.finanzasObolo).toBeLessThan(before.world.metrics.finanzasObolo);
    expect(after.hundredDays?.bloques).toBe(5);
    expect(() => attendRegion(after, 'CCEE_EUROPA', 'carta', content)).toThrow();
    // La semana siguiente vuelve a estar disponible.
    const next = closeWeek(after, content);
    expect(next.hundredDays?.regionesAtendidas).toEqual([]);
    for (const id of REGION_IDS) expect(next.world.regions[id].tensionDoctrinal).toBeGreaterThanOrEqual(0);
  });

  it('el talento del Papa da más o menos fuerza al gesto', () => {
    const base = atDesk();
    const weak = { ...base, player: { ...base.player!, atributos: { ...base.player!.atributos, doctrina: 1 } } };
    const strong = { ...base, player: { ...base.player!, atributos: { ...base.player!.atributos, doctrina: 10 } } };
    const tension = (s: GameState) => attendRegion(s, 'CCEE_EUROPA', 'carta', content).world.regions.CCEE_EUROPA.tensionDoctrinal;
    expect(tension(strong)).toBeLessThan(tension(weak));
  });
});

describe('audiencias', () => {
  it('llega una solicitud desde la segunda semana y desatenderla tiene coste', () => {
    const first = atDesk();
    expect(first.hundredDays?.audiencia).toBeNull();
    const second = closeWeek(first, content);
    const id = second.hundredDays?.audiencia;
    expect(id).toBeTruthy();
    const third = closeWeek(second, content);
    expect(third.hundredDays?.parte.some((e) => e.clave === 'AUDIENCIA_DESATENDIDA' && e.ref === id)).toBe(true);
    expect(third.hundredDays?.audiencia).not.toBe(id);
  });

  it('recibir al visitante aplica la actitud elegida y vacía la antecámara', () => {
    const state = closeWeek(atDesk(), content);
    const visitor = content.audiences.find((a) => a.id === state.hundredDays!.audiencia)!;
    const after = receiveAudience(state, visitor.opciones[0]!.id, content);
    expect(after.hundredDays?.audiencia).toBeNull();
    expect(after.hundredDays?.bloques).toBe(5);
    expect(() => receiveAudience(after, visitor.opciones[0]!.id, content)).toThrow();
    const closed = closeWeek(after, content);
    expect(closed.hundredDays?.parte.some((e) => e.clave === 'AUDIENCIA_DESATENDIDA')).toBe(false);
  });

  it('llamar a un prefecto mejora el trato y su lealtad, una vez por semana', () => {
    const before = atDesk();
    const after = receiveCardinal(before, 'bellucci', content);
    const affinity = (s: GameState) => s.world.collegeOfCardinals.find((c) => c.id === 'bellucci')!.afinidadJugador;
    expect(affinity(after)).toBeGreaterThan(affinity(before));
    expect(after.world.curiaAppointments.OBISPOS.lealtad).toBeGreaterThan(before.world.curiaAppointments.OBISPOS.lealtad);
    expect(() => receiveCardinal(after, 'bellucci', content)).toThrow();
  });
});

describe('primera encíclica', () => {
  /** Lleva el proyecto hasta dejarlo listo para firmar, cerrando semanas cuando falta tiempo. */
  function draft(state: GameState, theme: string, reach: string): GameState {
    let current = decideEncyclical(state, 'tema', theme, content);
    for (let guard = 0; guard < 40; guard += 1) {
      const phase = encyclicalPhase(current.hundredDays!.enciclica, content);
      if (phase === 'LISTA') return current.hundredDays!.bloques > 0 ? current : closeWeek(current, content);
      if (phase === 'DECIDIR_REDACCION') current = decideEncyclical(current, 'redaccion', 'dicasterio', content);
      else if (phase === 'DECIDIR_ALCANCE') current = decideEncyclical(current, 'alcance', reach, content);
      else if (current.hundredDays!.bloques === 0) current = closeWeek(current, content);
      else current = workOnEncyclical(current, content);
    }
    throw new Error('El borrador no avanza');
  }

  it('sigue sus fases en orden y no deja saltarse decisiones', () => {
    const start = atDesk();
    expect(encyclicalPhase(start.hundredDays!.enciclica, content)).toBe('SIN_TEMA');
    expect(() => workOnEncyclical(start, content)).toThrow();
    expect(() => decideEncyclical(start, 'redaccion', 'propia', content)).toThrow();

    let state = decideEncyclical(start, 'tema', 'paz', content);
    expect(() => decideEncyclical(state, 'tema', 'pobres', content)).toThrow();
    state = workOnEncyclical(workOnEncyclical(state, content), content);
    expect(encyclicalPhase(state.hundredDays!.enciclica, content)).toBe('DECIDIR_REDACCION');
    expect(() => workOnEncyclical(state, content)).toThrow();
    expect(() => publishEncyclical(state, content)).toThrow();
  });

  it('al promulgarla aplica su efecto, más fuerte si el tono es profético', () => {
    const ready = draft(atDesk(), 'paz', 'profetico');
    const published = publishEncyclical(ready, content);
    expect(published.hundredDays?.enciclica.publicada).toBe(true);
    expect(published.world.regions.MENA_ORIENTE_MEDIO.libertadReligiosa).toBeGreaterThan(
      ready.world.regions.MENA_ORIENTE_MEDIO.libertadReligiosa,
    );
    expect(published.chronicle.at(-1)?.texto).toContain('Pacem relinquo');
    expect(() => publishEncyclical(published, content)).toThrow();

    const mildReady = draft(atDesk(), 'paz', 'prudente');
    const mild = publishEncyclical(mildReady, content);
    const gain = (s: GameState, from: GameState) =>
      s.world.regions.MENA_ORIENTE_MEDIO.libertadReligiosa - from.world.regions.MENA_ORIENTE_MEDIO.libertadReligiosa;
    expect(gain(published, ready)).toBeGreaterThan(gain(mild, mildReady));
  });
});

describe('gran crisis internacional', () => {
  const { crisis: def } = content;

  it('estalla en la semana prevista y lo anuncia en el parte', () => {
    const before = toWeek(atDesk(), def.desde - 1);
    expect(before.hundredDays?.crisis).toBeNull();
    expect(crisisOptions(before, content)).toEqual([]);
    const during = closeWeek(before, content);
    expect(during.hundredDays?.crisis?.id).toBe(def.id);
    expect(during.hundredDays?.parte.some((e) => e.clave === 'CRISIS_ETAPA')).toBe(true);
    expect(during.chronicle.some((c) => c.texto.includes('Tarkistán'))).toBe(true);
  });

  it('admite una sola jugada por semana y cobra el silencio', () => {
    const start = toWeek(atDesk(), def.desde);
    const moved = takeCrisisAction(start, 'angelus', content);
    expect(moved.hundredDays?.crisis?.puntos.PUBLICA).toBeGreaterThan(0);
    expect(() => takeCrisisAction(moved, 'canal-reservado', content)).toThrow();
    expect(crisisOptions(moved, content).every((o) => o.bloqueo !== null)).toBe(true);
    expect(closeWeek(moved, content).hundredDays?.parte.some((e) => e.clave === 'CRISIS_SILENCIO')).toBe(false);

    const silent = closeWeek(start, content);
    expect(silent.hundredDays?.parte.some((e) => e.clave === 'CRISIS_SILENCIO')).toBe(true);
    expect(silent.world.metrics.credibilidadMoral).toBeLessThan(start.world.metrics.credibilidadMoral);
  });

  it('abre acciones con las semanas y respeta las que solo caben una vez', () => {
    const start = toWeek(atDesk(), def.desde);
    const block = (s: GameState, id: string) => crisisOptions(s, content).find((o) => o.def.id === id)?.bloqueo;
    expect(block(start, 'excomunion')).toBe('AUN_NO');
    const pectore = closeWeek(takeCrisisAction(start, 'in-pectore', content), content);
    expect(block(pectore, 'in-pectore')).toBe('YA_HECHA');
    expect(block(toWeek(pectore, 7), 'excomunion')).toBeNull();
  });

  /** Juega la crisis insistiendo en una sola vía. */
  function insist(track: CrisisTrack | null): GameState {
    let state = toWeek(atDesk(), def.desde);
    while (!state.hundredDays!.crisis!.desenlace) {
      const option = track
        ? crisisOptions(state, content)
            .filter((o) => o.def.via === track && !o.bloqueo)
            .sort((a, b) => b.def.puntos - a.def.puntos)[0]
        : undefined;
      if (option) state = takeCrisisAction(state, option.def.id, content);
      state = closeWeek(state, content);
    }
    return state;
  }

  it('cada vía sostenida conduce a su desenlace, y la inacción a la ruptura', () => {
    const expected: Record<CrisisTrack, string> = { DIPLOMATICA: 'acuerdo', PUBLICA: 'cesion', CANONICA: 'catacumbas' };
    for (const track of CRISIS_TRACKS) {
      const end = insist(track);
      expect(end.hundredDays?.crisis?.desenlace).toBe(expected[track]);
      expect(end.world.turn).toBe(def.hasta + 1);
      expect(end.hundredDays?.parte.some((e) => e.clave === 'CRISIS_DESENLACE')).toBe(true);
    }
    const lost = insist(null);
    expect(lost.hundredDays?.crisis?.desenlace).toBe('ruptura');
    expect(lost.world.regions.FABC_ASIA.libertadReligiosa).toBeLessThan(insist('DIPLOMATICA').world.regions.FABC_ASIA.libertadReligiosa);
    // Cerrada la crisis, ya no hay jugadas ni más costes.
    expect(crisisOptions(lost, content)).toEqual([]);
    expect(validateSaveGame(createSave(1, lost)).ok).toBe(true);
  });

  it('repartirse entre las tres vías no madura ninguna', () => {
    let state = toWeek(atDesk(), def.desde);
    const order = ['canal-reservado', 'angelus', 'in-pectore', 'canal-reservado', 'angelus', 'facultades'];
    for (const id of order) state = closeWeek(takeCrisisAction(state, id, content), content);
    expect(state.hundredDays?.crisis?.desenlace).toBe('ruptura');
    expect(crisisOutcome(state.hundredDays!.crisis!, content).via).toBeNull();
  });
});

describe('migración a la versión 5', () => {
  it('completa un escritorio de la Fase 3A sin crisis retroactiva', () => {
    const save = JSON.parse(JSON.stringify(createSave(1, toWeek(atDesk(), 7))));
    save.schemaVersion = 4;
    for (const key of ['regionesAtendidas', 'audiencia', 'audienciasVistas', 'cardenalesRecibidos', 'enciclica', 'crisis']) {
      delete save.state.hundredDays[key];
    }
    const migrated = migrateSave(save) as { schemaVersion: number; state: GameState };
    expect(migrated.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    expect(migrated.state.hundredDays?.crisis).toBeNull();
    expect(migrated.state.hundredDays?.enciclica.progreso).toBe(0);
    expect(validateSaveGame(save).ok).toBe(true);
    // Puede seguir jugando hasta el final sin crisis.
    let state = migrated.state;
    while (!state.hundredDays!.cerrado) state = closeWeek(state, content);
    expect(state.hundredDays?.crisis).toBeNull();
  });
});

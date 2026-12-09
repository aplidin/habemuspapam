import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { closeWeek, openDesk } from '../src/engine/rules/desk';
import {
  actOnFraternity,
  answerMeeting,
  canReason,
  conveneMeeting,
  correctCardinal,
  fraternityBlock,
  govOf,
  meetingBlock,
} from '../src/engine/rules/governance';
import { infoOf } from '../src/engine/rules/info';
import { closeQuarter } from '../src/engine/rules/pontificate';
import { createSave, migrateSave, validateSaveGame } from '../src/engine/save';
import type { FraternityCase, GameState, GovernanceState } from '../src/engine/types';
import { pontiffState, popeState } from './helpers';

const desk = (): GameState => openDesk(popeState(11, false), content);
const withGov = (state: GameState, changes: Partial<GovernanceState>): GameState => ({
  ...state,
  gobierno: { ...govOf(state), ...changes },
});
const open: FraternityCase = { rebeldia: 55, victimismo: 0, pasos: [], actuado: false, desenlace: null };

describe('reuniones con prefectos', () => {
  it('recibir cuesta un bloque y deja una propuesta sobre la mesa', () => {
    const start = desk();
    const met = conveneMeeting(start, 'ECONOMIA', content);
    expect(met.hundredDays!.bloques).toBe(start.hundredDays!.bloques - 1);
    expect(govOf(met).reunion?.puesto).toBe('ECONOMIA');
    expect(meetingBlock(met, 'OBISPOS')).toBe('EN_SALA');
  });

  it('aceptar aplica la propuesta y gana su lealtad; desoír la pierde y hiere a la Curia', () => {
    const met = conveneMeeting(desk(), 'ECONOMIA', content);
    const before = met.world.curiaAppointments.ECONOMIA.lealtad;
    const yes = answerMeeting(met, 'ACEPTAR', content);
    const no = answerMeeting(met, 'DESOIR', content);
    expect(yes.world.curiaAppointments.ECONOMIA.lealtad).toBeGreaterThan(before);
    expect(yes.world.metrics.finanzasObolo).toBeGreaterThan(met.world.metrics.finanzasObolo);
    expect(no.world.curiaAppointments.ECONOMIA.lealtad).toBeLessThan(before);
    expect(no.world.metrics.cohesionCurial).toBeLessThan(met.world.metrics.cohesionCurial);
    expect(meetingBlock(yes, 'ECONOMIA')).toBe('YA_RECIBIDO');
  });

  it('solo se rebate con criterio si se domina la materia', () => {
    const met = conveneMeeting(desk(), 'DOCTRINA_DE_LA_FE', content);
    const novice = { ...met, player: { ...met.player!, atributos: { ...met.player!.atributos, doctrina: 2 } } };
    const expert = { ...met, player: { ...met.player!, atributos: { ...met.player!.atributos, doctrina: 9 } } };
    expect(canReason(novice, 'DOCTRINA_DE_LA_FE', content)).toBe(false);
    expect(() => answerMeeting(novice, 'RAZONAR', content)).toThrow();
    const reasoned = answerMeeting(expert, 'RAZONAR', content);
    expect(reasoned.world.metrics.cohesionCurial).toBe(expert.world.metrics.cohesionCurial);
  });

  it('no recibir a nadie durante periodos acaba costando cohesión', () => {
    const start = desk();
    const idle = closeWeek(closeWeek(closeWeek(start, content), content), content);
    let attentive = start;
    for (let i = 0; i < 3; i += 1) {
      attentive = answerMeeting(conveneMeeting(attentive, 'OBISPOS', content), 'RAZONAR', {
        ...content,
        governance: { ...content.governance, reuniones: { ...content.governance.reuniones, talentoParaRazonar: 0 } },
      });
      attentive = closeWeek(attentive, content);
    }
    expect(govOf(idle).sinReunion).toBe(3);
    expect(govOf(attentive).sinReunion).toBe(0);
  });
});

describe('cardenales díscolos', () => {
  const wayward = (): GameState => withGov(desk(), { discolo: { cardinalId: 'keller-brandt', motivo: 'POLEMIZA' } });
  const affinity = (s: GameState): number => s.world.collegeOfCardinals.find((c) => c.id === 'keller-brandt')!.afinidadJugador;

  it('la amonestación pública da claridad y enemista; tolerar hace lo contrario', () => {
    const start = wayward();
    const publicly = correctCardinal(start, 'PUBLICA', content);
    const tolerated = correctCardinal(start, 'TOLERAR', content);
    expect(publicly.world.metrics.claridadDoctrinal).toBeGreaterThan(start.world.metrics.claridadDoctrinal);
    expect(affinity(publicly)).toBeLessThan(affinity(start));
    expect(tolerated.world.metrics.claridadDoctrinal).toBeLessThan(start.world.metrics.claridadDoctrinal);
    expect(govOf(publicly).discolo).toBeNull();
    expect(govOf(publicly).sucesos).toContain('AMONESTACION');
    expect(publicly.hundredDays!.bloques).toBe(start.hundredDays!.bloques - 1);
    expect(tolerated.hundredDays!.bloques).toBe(start.hundredDays!.bloques);
  });

  it('cerrar sin responder es dejarlo pasar, y el diario lo calla', () => {
    const closed = closeWeek(wayward(), content);
    expect(infoOf(closed).edicion?.silencios.map((s) => s.clave)).toContain('DISCOLO');
    expect(govOf(closed).sucesos).toEqual([]);
  });

  it('la amonestación sale en el diario', () => {
    const closed = closeWeek(correctCardinal(wayward(), 'PUBLICA', content), content);
    const edition = infoOf(closed).edicion!;
    expect([edition.titular, ...edition.secundarios].map((l) => l.clave)).toContain('AMONESTACION');
  });
});

describe('fraternidad rebelde', () => {
  const rebel = (): GameState => withGov(desk(), { fraternidad: open });

  it('estalla sola a partir de la semana prevista', () => {
    let state = desk();
    for (let i = 0; i < content.governance.fraternidad.desdeSemana; i += 1) state = closeWeek(state, content);
    expect(govOf(state).fraternidad).not.toBeNull();
  });

  it('la excomunión exige una monición previa', () => {
    expect(fraternityBlock(rebel(), 'EXCOMUNION', content)).toBe('FALTA_PASO');
    const warned = actOnFraternity(rebel(), 'ADVERTENCIA', content);
    expect(fraternityBlock(warned, 'EXCOMUNION', content)).toBe('YA_ACTUADO');
    const next = closeWeek(warned, content);
    expect(fraternityBlock(next, 'EXCOMUNION', content)).toBeNull();
  });

  it('excomulgar da claridad y rompe comunión', () => {
    const warned = withGov(desk(), { fraternidad: { ...open, pasos: ['ADVERTENCIA'] } });
    const done = actOnFraternity(warned, 'EXCOMUNION', content);
    expect(govOf(done).fraternidad?.desenlace).toBe('EXCOMULGADA');
    expect(done.world.metrics.claridadDoctrinal).toBeGreaterThan(warned.world.metrics.claridadDoctrinal);
    expect(done.world.metrics.comunionEclesial).toBeLessThan(warned.world.metrics.comunionEclesial);
  });

  it('excomulgar a quien parece una víctima cuesta credibilidad', () => {
    const base = { ...open, pasos: ['ADVERTENCIA'] as FraternityCase['pasos'] };
    const plain = actOnFraternity(withGov(desk(), { fraternidad: base }), 'EXCOMUNION', content);
    const martyr = actOnFraternity(withGov(desk(), { fraternidad: { ...base, victimismo: 60 } }), 'EXCOMUNION', content);
    expect(martyr.world.metrics.credibilidadMoral).toBeLessThan(plain.world.metrics.credibilidadMoral);
  });

  it('si Roma calla, acaban en cisma', () => {
    let state = withGov(desk(), { fraternidad: { ...open, rebeldia: 95 } });
    state = closeWeek(state, content);
    expect(govOf(state).fraternidad?.desenlace).toBe('CISMA');
    expect(infoOf(state).edicion?.silencios.map((s) => s.clave)).toContain('CISMA');
  });

  it('el diálogo insistente la reconcilia, a costa de claridad', () => {
    let state = rebel();
    const clarity = state.world.metrics.claridadDoctrinal;
    for (let i = 0; i < 4 && !govOf(state).fraternidad?.desenlace; i += 1) {
      state = actOnFraternity(state, 'DIALOGO', content);
      if (!govOf(state).fraternidad?.desenlace) state = closeWeek(state, content);
    }
    expect(govOf(state).fraternidad?.desenlace).toBe('RECONCILIADA');
    expect(state.world.metrics.claridadDoctrinal).toBeLessThan(clarity);
  });
});

describe('guardado con gobierno', () => {
  it('valida una partida con casos abiertos y migra las antiguas con claridad doctrinal', () => {
    const state = closeQuarter(pontiffState(), content);
    expect(validateSaveGame(createSave(1, state)).ok).toBe(true);
    const old = JSON.parse(JSON.stringify(createSave(1, desk())));
    old.schemaVersion = 11;
    delete old.state.gobierno;
    delete old.state.world.metrics.claridadDoctrinal;
    delete old.state.hundredDays.inicio.claridadDoctrinal;
    const migrated = migrateSave(old) as { state: GameState };
    expect(migrated.state.world.metrics.claridadDoctrinal).toBe(50);
    expect(validateSaveGame(migrated).ok).toBe(true);
  });
});

describe('propuestas repetidas', () => {
  it('aplicar dos veces la misma medida rinde menos la segunda', () => {
    const start = desk();
    const gain = (state: GameState): number => {
      const met = withGov(state, { reunion: { puesto: 'ECONOMIA', propuesta: 'pensiones' } });
      return answerMeeting(met, 'ACEPTAR', content).world.metrics.finanzasObolo - met.world.metrics.finanzasObolo;
    };
    const once = withGov(start, { aceptadas: { pensiones: 1 } });
    expect(gain(once)).toBeLessThan(gain(start));
  });

  it('recibir a un prefecto sostiene la cohesión al cerrar', () => {
    const reasonable = { ...content, governance: { ...content.governance, reuniones: { ...content.governance.reuniones, talentoParaRazonar: 0 } } };
    const met = answerMeeting(conveneMeeting(desk(), 'OBISPOS', content), 'RAZONAR', reasonable);
    expect(closeWeek(met, content).world.metrics.cohesionCurial).toBeGreaterThan(closeWeek(desk(), content).world.metrics.cohesionCurial);
  });
});

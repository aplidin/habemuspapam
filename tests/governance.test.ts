import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { closeWeek, openDesk } from '../src/engine/rules/desk';
import {
  actOnFraternity,
  answerMeeting,
  canReason,
  conveneMeeting,
  correctCardinal,
  currentProposal,
  diagnosisBand,
  downside,
  errandOdds,
  fileReport,
  fraternityBlock,
  govOf,
  meetingBlock,
} from '../src/engine/rules/governance';
import { infoOf } from '../src/engine/rules/info';
import { closeQuarter } from '../src/engine/rules/pontificate';
import { createSave, migrateSave, validateSaveGame } from '../src/engine/save';
import { CURIA_POSTS, type FraternityCase, type GameState, type GovernanceState } from '../src/engine/types';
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

  it('aceptar se lo encarga y gana su lealtad; desoír la pierde y hiere a la Curia', () => {
    const met = conveneMeeting(desk(), 'ECONOMIA', content);
    const before = met.world.curiaAppointments.ECONOMIA.lealtad;
    const yes = answerMeeting(met, 'ACEPTAR', content);
    const no = answerMeeting(met, 'DESOIR', content);
    expect(yes.world.curiaAppointments.ECONOMIA.lealtad).toBeGreaterThan(before);
    // Aceptar no cambia nada todavía: queda como encargo y el prefecto, ocupado.
    expect(yes.world.metrics.finanzasObolo).toBe(met.world.metrics.finanzasObolo);
    expect(govOf(yes).encargos).toHaveLength(1);
    expect(govOf(no).encargos).toHaveLength(0);
    expect(no.world.curiaAppointments.ECONOMIA.lealtad).toBeLessThan(before);
    expect(no.world.metrics.cohesionCurial).toBeLessThan(met.world.metrics.cohesionCurial);
    expect(meetingBlock(yes, 'ECONOMIA')).toBe('DE_ENCARGO');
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
  it('encargar dos veces la misma medida rinde menos la segunda', () => {
    const start = desk();
    const force = (state: GameState): number => {
      const met = withGov(state, { reunion: { puesto: 'ECONOMIA', propuesta: 'pensiones' } });
      return govOf(answerMeeting(met, 'ACEPTAR', content)).encargos[0]?.fuerza ?? 0;
    };
    expect(force(withGov(start, { aceptadas: { pensiones: 1 } }))).toBeLessThan(force(start));
  });

  it('recibir a un prefecto sostiene la cohesión al cerrar', () => {
    const reasonable = { ...content, governance: { ...content.governance, reuniones: { ...content.governance.reuniones, talentoParaRazonar: 0 } } };
    const met = answerMeeting(conveneMeeting(desk(), 'OBISPOS', content), 'RAZONAR', reasonable);
    expect(closeWeek(met, content).world.metrics.cohesionCurial).toBeGreaterThan(closeWeek(desk(), content).world.metrics.cohesionCurial);
  });
});

describe('encargos de los prefectos', () => {
  const seat = (state: GameState, competencia: number, lealtad: number): GameState => ({
    ...state,
    world: {
      ...state.world,
      curiaAppointments: { ...state.world.curiaAppointments, ECONOMIA: { ...state.world.curiaAppointments.ECONOMIA, competencia, lealtad } },
    },
  });
  const errand = (state: GameState): GameState =>
    withGov(state, { encargos: [{ puesto: 'ECONOMIA', propuesta: 'pensiones', vence: state.world.turn + 1, fuerza: 1 }] });
  const outcomes = (competencia: number, lealtad: number): Record<string, number> => {
    const tally: Record<string, number> = { LOGRADO: 0, A_MEDIAS: 0, MALOGRADO: 0 };
    for (let seed = 1; seed <= 60; seed += 1) {
      const start = errand(seat(openDesk(popeState(seed, false), content), competencia, lealtad));
      const report = govOf(closeWeek(start, content)).informes[0];
      if (report) tally[report.resultado] = (tally[report.resultado] ?? 0) + 1;
    }
    return tally;
  };

  it('vence a su plazo, deja informe y libera al prefecto', () => {
    const accepted = answerMeeting(withGov(desk(), { reunion: { puesto: 'ECONOMIA', propuesta: 'pensiones' } }), 'ACEPTAR', content);
    const one = closeWeek(accepted, content);
    expect(govOf(one).encargos).toHaveLength(1);
    expect(govOf(one).informes).toHaveLength(0);
    const two = closeWeek(one, content);
    expect(govOf(two).encargos).toHaveLength(0);
    expect(govOf(two).informes).toHaveLength(1);
    expect(meetingBlock(two, 'ECONOMIA')).not.toBe('DE_ENCARGO');
    expect(govOf(fileReport(two, 'ECONOMIA', 'pensiones')).informes).toHaveLength(0);
  });

  it('un prefecto capaz y leal suele lograrlo; uno torpe y desleal suele malograrlo', () => {
    const good = outcomes(95, 90);
    const bad = outcomes(15, 15);
    expect(good.LOGRADO).toBeGreaterThan(40);
    expect(good.LOGRADO).toBeGreaterThan(bad.LOGRADO ?? 0);
    expect(bad.MALOGRADO).toBeGreaterThan(good.MALOGRADO ?? 0);
    expect(bad.MALOGRADO).toBeGreaterThan(15);
  });

  it('errandOdds y downside dicen lo que prometen', () => {
    const base = desk();
    expect(errandOdds(seat(base, 95, 90), 'ECONOMIA', content).logrado).toBeGreaterThan(errandOdds(seat(base, 30, 30), 'ECONOMIA', content).logrado);
    const harm = downside({
      metrics: { finanzasObolo: 6, cohesionCurial: -4, riesgoFiltracionVatileaks: 3 },
      bloques: { CURIAL: 2, SINODAL: -2 },
      regiones: { CCEE_EUROPA: { tensionDoctrinal: 3, vitalidadVocacional: 2 } },
      curiaLealtad: -1,
    });
    expect(harm).toEqual({
      metrics: { cohesionCurial: -4, riesgoFiltracionVatileaks: 3 },
      bloques: { SINODAL: -2 },
      regiones: { CCEE_EUROPA: { tensionDoctrinal: 3 } },
      curiaLealtad: -1,
    });
  });

  it('malogrado deja solo los costes y enfría al prefecto', () => {
    const start = errand(seat(desk(), 5, 5));
    let found = false;
    for (let seed = 1; seed <= 40 && !found; seed += 1) {
      const state = { ...start, rngSeed: seed };
      const control = closeWeek(withGov(state, { encargos: [] }), content);
      const after = closeWeek(state, content);
      if (govOf(after).informes[0]?.resultado !== 'MALOGRADO') continue;
      found = true;
      expect(after.world.metrics.finanzasObolo).toBeLessThanOrEqual(control.world.metrics.finanzasObolo);
      expect(after.world.metrics.cohesionCurial).toBeLessThan(control.world.metrics.cohesionCurial);
      expect(after.world.curiaAppointments.ECONOMIA.lealtad).toBeLessThan(control.world.curiaAppointments.ECONOMIA.lealtad);
    }
    expect(found).toBe(true);
  });
});

describe('propuestas variadas', () => {
  it('cada prefecto tiene cinco propuestas con identificador único', () => {
    const ids = new Set<string>();
    for (const post of CURIA_POSTS) {
      const list = content.governance.prefectos[post].propuestas;
      expect(list).toHaveLength(5);
      for (const p of list) {
        expect(ids.has(p.id)).toBe(false);
        ids.add(p.id);
      }
    }
  });

  it('no repite lo que el Papa acaba de oír y respeta el momento', () => {
    for (const post of CURIA_POSTS) {
      let state = desk();
      const heard: string[] = [];
      for (let i = 0; i < 4; i += 1) {
        const met = conveneMeeting(withGov(state, { reunidos: [] }), post, content);
        const proposal = currentProposal(met, content);
        if (!proposal) throw new Error('sin propuesta');
        const band = diagnosisBand(met, post, content);
        expect(!proposal.cuando || proposal.cuando.includes(band)).toBe(true);
        heard.push(proposal.id);
        state = { ...answerMeeting(met, 'RAZONAR', { ...content, governance: { ...content.governance, reuniones: { ...content.governance.reuniones, talentoParaRazonar: 0 } } }), world: { ...met.world, turn: met.world.turn + 1 } };
        state = { ...state, hundredDays: state.hundredDays ? { ...state.hundredDays, bloques: 5 } : state.hundredDays };
      }
      expect(new Set(heard.slice(0, 3)).size).toBe(3);
    }
  });
});

import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import {
  acceptElection,
  assumeElected,
  beginPontificate,
  inspectAccession,
} from '../src/engine/rules/accession';
import { createDraft, seatPlayer } from '../src/engine/rules/character';
import {
  castBallots,
  dawn,
  lastTally,
  openConclave,
  rankTally,
  retireToSantaMarta,
  votesNeeded,
} from '../src/engine/rules/conclave';
import { nightOptions, pendingDebts, performNightAction } from '../src/engine/rules/night';
import { deliverSpeech } from '../src/engine/rules/speech';
import { createSave, migrateSave, parseSaveText, serializeSave, validateSaveGame } from '../src/engine/save';
import { createInitialState } from '../src/engine/state/createInitialState';
import {
  BLOCS,
  PLAYER_CANDIDATE,
  SAVE_SCHEMA_VERSION,
  type AccessionChoices,
  type GameState,
} from '../src/engine/types';

const sum = (tally: Record<string, number>) => Object.values(tally).reduce((a, b) => a + b, 0);

function atConclave(seed = 11): GameState {
  const start = createInitialState(content, seed);
  const seated = seatPlayer(
    { ...start, conclave: { ...start.conclave, stage: 'CREATION' } },
    {
      ...createDraft(content.creation),
      nombreSecular: 'Tomás Aranda Villar',
      origenRegional: 'CCEE_EUROPA',
      lenguaMaterna: 'es',
      trasfondo: 'DIPLOMAT',
      idiomasElegidos: ['en', 'fr'],
    },
    content,
  );
  const spoken = deliverSpeech(
    seated,
    { pasajes: { diagnostico: 'division', rumbo: 'consolidar', retrato: 'silencio' }, idioma: 'it', duracion: 'MEDIDO' },
    content,
  );
  return openConclave(spoken, content);
}

/** Juega sin intervenir hasta que haya elegido; devuelve el estado final. */
function playOut(state: GameState, vote: (s: GameState) => string): GameState {
  let current = state;
  for (let guard = 0; guard < 30; guard += 1) {
    current = castBallots(current, vote(current), content);
    if (current.conclave.stage !== 'SMOKE') return current;
    current = dawn(retireToSantaMarta(current, content), content);
  }
  throw new Error('El Cónclave no termina');
}

const choices = (changes: Partial<AccessionChoices> = {}): AccessionChoices => ({
  nombreId: 'juan',
  nombrePropio: '',
  lemaId: 'ut-unum-sint',
  residencia: 'SANTA_MARTA',
  bendicionId: 'silencio',
  escudo: { particion: 'pleno', esmaltes: ['azur', 'plata'], mueble: 'cruz', metal: 'oro', cruz: 'doble', timbre: 'MITRA' },
  signos: [],
  ...changes,
});

/** Estado con el jugador ya elegido, forzando la unanimidad de los líderes. */
function elected(): GameState {
  const state = atConclave();
  const intenciones = Object.fromEntries(
    state.world.collegeOfCardinals.map((c) => [c.id, PLAYER_CANDIDATE]),
  );
  return castBallots({ ...state, conclave: { ...state.conclave, intenciones } }, 'olmedo', content);
}

describe('reglas del Cónclave', () => {
  it('tiene una matriz de compatibilidad completa y pactos para cada bloque', () => {
    for (const a of BLOCS) {
      expect(content.rules.pactos[a].descripcion.length).toBeGreaterThan(10);
      for (const b of BLOCS) expect(typeof content.rules.compat[a][b]).toBe('number');
    }
  });

  it('abre el Cónclave con una intención por líder', () => {
    const state = atConclave();
    expect(state.conclave.stage).toBe('SCRUTINY');
    expect(state.world.turn).toBe(1);
    expect(Object.keys(state.conclave.intenciones)).toHaveLength(18);
  });

  it('cuenta exactamente 133 papeletas en cada escrutinio', () => {
    let state = atConclave();
    for (let i = 0; i < 4; i += 1) {
      state = castBallots(state, 'morel', content);
      expect(sum(lastTally(state.conclave))).toBe(content.conclave.totalElectores);
      if (state.conclave.stage !== 'SMOKE') break;
      state = dawn(retireToSantaMarta(state, content), content);
    }
  });

  it('es determinista: misma semilla, mismo recuento', () => {
    const a = castBallots(atConclave(5), 'olmedo', content);
    const b = castBallots(atConclave(5), 'olmedo', content);
    expect(lastTally(a.conclave)).toEqual(lastTally(b.conclave));
    const c = castBallots(atConclave(6), 'olmedo', content);
    expect(lastTally(c.conclave)).not.toEqual(lastTally(a.conclave));
  });

  it('rechaza votos a nombres inexistentes y fuera de su momento', () => {
    const state = atConclave();
    expect(() => castBallots(state, 'nadie', content)).toThrow();
    const smoke = castBallots(state, 'olmedo', content);
    expect(() => castBallots(smoke, 'olmedo', content)).toThrow();
  });

  it('termina siempre con un elegido antes de agotar al Colegio', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const end = playOut(atConclave(seed * 131), (s) => rankTally(lastTally(s.conclave))[0]?.[0] ?? 'ferrandi');
      expect(end.conclave.elegido).not.toBeNull();
      expect(end.world.turn).toBeLessThanOrEqual(content.rules.cierreDesde + 1);
      expect(lastTally(end.conclave)[end.conclave.elegido!]).toBeGreaterThanOrEqual(votesNeeded(content));
    }
  });

  it('cobra en paz interior votarse a uno mismo', () => {
    const state = atConclave();
    const after = castBallots(state, PLAYER_CANDIDATE, content);
    expect(after.player!.pazInterior).toBeLessThan(state.player!.pazInterior);
  });
});

describe('noches en Santa Marta', () => {
  const night = () => retireToSantaMarta(castBallots(atConclave(), 'olmedo', content), content);

  it('concede dos conversaciones y no permite repetir cardenal', () => {
    let state = night();
    expect(state.conclave.noche.acciones).toBe(2);
    state = performNightAction(state, { accion: 'ESCUCHAR', cardinalId: 'morel', candidato: null }, content);
    expect(state.conclave.conocidos).toContain('morel');
    expect(nightOptions(state, 'morel').every((o) => o.bloqueo === 'YA_VISITADO')).toBe(true);
    state = performNightAction(state, { accion: 'ORAR', cardinalId: null, candidato: null }, content);
    expect(() =>
      performNightAction(state, { accion: 'ESCUCHAR', cardinalId: 'tupou', candidato: null }, content),
    ).toThrow();
  });

  it('escuchar acerca, y rezar serena y baja la ambición percibida', () => {
    const before = night();
    const listened = performNightAction(before, { accion: 'ESCUCHAR', cardinalId: 'tupou', candidato: null }, content);
    const affinity = (s: GameState) => s.world.collegeOfCardinals.find((c) => c.id === 'tupou')!.afinidadJugador;
    expect(affinity(listened)).toBeGreaterThan(affinity(before));
    const prayed = performNightAction(before, { accion: 'ORAR', cardinalId: null, candidato: null }, content);
    expect(prayed.player!.pazInterior).toBeGreaterThan(before.player!.pazInterior);
    expect(prayed.player!.ambicionPercibida).toBeLessThan(before.player!.ambicionPercibida);
  });

  it('un pacto aceptado ata el voto, deja deuda y pesa en la conciencia', () => {
    const before = night();
    const after = performNightAction(before, { accion: 'PACTO', cardinalId: 'bellucci', candidato: null }, content);
    expect(after.conclave.noche.eventos.at(-1)?.exito).toBe(true);
    expect(after.conclave.intenciones.bellucci).toBe(PLAYER_CANDIDATE);
    expect(after.conclave.comprometidos).toContain('bellucci');
    expect(pendingDebts(after)).toHaveLength(1);
    expect(pendingDebts(after)[0]?.ilicita).toBe(true);
    expect(after.player!.pazInterior).toBeLessThan(before.player!.pazInterior);
    // Atado: la madrugada no le hace cambiar.
    expect(dawn(after, content).conclave.intenciones.bellucci).toBe(PLAYER_CANDIDATE);
    expect(validateSaveGame(createSave(1, after)).ok).toBe(true);
  });

  it('un cardenal íntegro rechaza el pacto y lo recuerda', () => {
    const before = night();
    const after = performNightAction(before, { accion: 'PACTO', cardinalId: 'echeverria', candidato: null }, content);
    const affinity = (s: GameState) => s.world.collegeOfCardinals.find((c) => c.id === 'echeverria')!.afinidadJugador;
    expect(after.conclave.noche.eventos.at(-1)?.exito).toBe(false);
    expect(affinity(after)).toBeLessThan(affinity(before));
    expect(after.player!.ambicionPercibida).toBeGreaterThan(before.player!.ambicionPercibida);
    expect(pendingDebts(after)).toHaveLength(0);
  });

  it('no deja pactar sin lengua común', () => {
    // Tran habla vietnamita, francés e italiano: se le quita la lengua común.
    const state = night();
    const mute = { ...state, player: { ...state.player!, idiomas: ['es' as const] } };
    expect(nightOptions(mute, 'tran').find((o) => o.accion === 'PACTO')?.bloqueo).toBe('SIN_LENGUA');
  });

  it('recomendar a otro puede mover un voto y no parece campaña', () => {
    const before = night();
    const after = performNightAction(before, { accion: 'RECOMENDAR', cardinalId: 'santos-ilagan', candidato: 'olmedo' }, content);
    expect(after.conclave.noche.eventos.at(-1)?.candidato).toBe('olmedo');
    expect(after.player!.ambicionPercibida).toBeLessThanOrEqual(before.player!.ambicionPercibida);
  });
});

describe('desenlace', () => {
  it('lleva al jugador elegido a la Sala de las Lágrimas', () => {
    const state = elected();
    expect(state.conclave.stage).toBe('TEARS');
    expect(state.conclave.elegido).toBe(PLAYER_CANDIDATE);
  });

  it('exige nombre, lema, residencia y bendición', () => {
    expect(inspectAccession(choices(), content)).toEqual([]);
    expect(inspectAccession(choices({ nombreId: 'inedito', nombrePropio: ' ' }), content)).toContain('NOMBRE');
    expect(inspectAccession(choices({ lemaId: 'x', bendicionId: 'y' }), content)).toEqual(['LEMA', 'BENDICION']);
    expect(() => acceptElection(elected(), choices({ lemaId: 'x' }), content)).toThrow();
  });

  it('aplica el programa que encierra el nombre pontificio', () => {
    const before = elected();
    const after = acceptElection(before, choices({ nombreId: 'pio' }), content);
    expect(after.player?.nombrePontificio).toBe('Pío XIII');
    expect(after.player?.residencia).toBe('SANTA_MARTA');
    expect(after.conclave.stage).toBe('HABEMUS');
    expect(after.world.metrics.comunionEclesial).toBeLessThan(before.world.metrics.comunionEclesial);
    expect(after.world.regions.CCEE_EUROPA.tensionDoctrinal).toBeGreaterThan(
      before.world.regions.CCEE_EUROPA.tensionDoctrinal,
    );
    const affinity = (s: GameState, id: string) => s.world.collegeOfCardinals.find((c) => c.id === id)!.afinidadJugador;
    expect(affinity(after, 'morel')).toBeGreaterThan(affinity(before, 'morel'));
    expect(affinity(after, 'keller-brandt')).toBeLessThan(affinity(before, 'keller-brandt'));
  });

  it('admite un nombre inédito escrito por el jugador', () => {
    const after = acceptElection(elected(), choices({ nombreId: 'inedito', nombrePropio: '  Tomás   I ' }), content);
    expect(after.player?.nombrePontificio).toBe('Tomás I');
  });

  it('abre el Acto II tras el anuncio', () => {
    const pope = beginPontificate(acceptElection(elected(), choices(), content));
    expect(pope.world.act).toBe('ACT_2_HUNDRED_DAYS');
    expect(pope.world.turn).toBe(1);
    const save = createSave(3, pope);
    const result = parseSaveText(serializeSave(save));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual(save);
  });

  it('permite asumir el espíritu de otro elegido', () => {
    const state = atConclave();
    const intenciones = Object.fromEntries(state.world.collegeOfCardinals.map((c) => [c.id, 'santos-ilagan']));
    const lost = castBallots({ ...state, conclave: { ...state.conclave, intenciones } }, 'santos-ilagan', content);
    expect(lost.conclave.stage).toBe('ELECTED_OTHER');

    const assumed = assumeElected(lost, content);
    expect(assumed.conclave.stage).toBe('TEARS');
    expect(assumed.conclave.asumido).toBe(true);
    expect(assumed.player?.nombreSecular).toBe('Rafael Santos Ilagan');
    expect(assumed.player?.origenRegional).toBe('FABC_ASIA');
    expect(assumed.world.collegeOfCardinals).toHaveLength(17);
    // Dirigía Evangelización: el puesto queda vacante.
    expect(assumed.world.curiaAppointments.EVANGELIZACION.estatus).toBe('VACANTE');
    expect(pendingDebts(assumed)).toHaveLength(0);
    expect(validateSaveGame(createSave(1, assumed)).ok).toBe(true);
    expect(acceptElection(assumed, choices(), content).player?.nombrePontificio).toBe('Juan XXIV');
  });
});

describe('migración a la versión 3', () => {
  it('completa el Cónclave de una partida de la Fase 1', () => {
    const save = JSON.parse(JSON.stringify(createSave(1, createInitialState(content, 5))));
    save.schemaVersion = 2;
    save.state.conclave = { stage: 'EVE', discurso: null };
    const migrated = migrateSave(save) as { schemaVersion: number; state: GameState };
    expect(migrated.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    expect(migrated.state.conclave.stage).toBe('EVE');
    expect(migrated.state.conclave.escrutinios).toEqual([]);
    expect(validateSaveGame(save).ok).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import * as texts from '../src/data/texts';
import { advanceAssembly, availableAssemblies, convokeAssembly, currentPhase } from '../src/engine/rules/assembly';
import { buildEpilogue, canResign, moralCoherence, nextConclaveStrength, openEpilogue, resign } from '../src/engine/rules/epilogue';
import { closeQuarter, holdConsistory, restInQuarter } from '../src/engine/rules/pontificate';
import { createSave, migrateSave, parseSaveText, serializeSave, validateSaveGame } from '../src/engine/save';
import { BLOCS, SAVE_SCHEMA_VERSION, type GameState } from '../src/engine/types';
import { acceptElection, inspectAccession, isValidPapalArms } from '../src/engine/rules/accession';
import { castBallots } from '../src/engine/rules/conclave';
import { PLAYER_CANDIDATE, type PapalArms } from '../src/engine/types';
import { conclaveState, pontiffState, popeState } from './helpers';

/** Elegido que aún no ha salido de la Sala de las Lágrimas. */
function tearsState(seed: number): GameState {
  const state = conclaveState(seed);
  const intenciones = Object.fromEntries(state.world.collegeOfCardinals.map((c) => [c.id, PLAYER_CANDIDATE]));
  return castBallots({ ...state, conclave: { ...state.conclave, intenciones } }, 'olmedo', content);
}

const withPeace = (state: GameState, peace: number): GameState => ({
  ...state,
  player: { ...state.player!, pazInterior: peace, saludFisica: 80 },
});

/** Celebra una asamblea entera eligiendo siempre la opción indicada (0 audaz, 2 cauta). */
function celebrate(state: GameState, id: string, pick: number): GameState {
  let current = convokeAssembly(state, id, content);
  for (let guard = 0; guard < 12 && current.pontificate!.asamblea; guard += 1) {
    current = closeQuarter(current, content);
    current = { ...current, player: { ...current.player!, saludFisica: 80 } };
    const phase = currentPhase(current, content)!;
    current = advanceAssembly(current, phase.opciones[pick]!.id, content);
  }
  return current;
}

describe('sínodos', () => {
  it('avanza un paso por trimestre y se clausura tras el cuarto', () => {
    const start = withPeace(pontiffState(), 60);
    const convoked = convokeAssembly(start, 'mision', content);
    expect(convoked.pontificate?.asamblea).toMatchObject({ id: 'mision', fase: 0, avanzado: true });
    const phase = currentPhase(convoked, content)!;
    expect(() => advanceAssembly(convoked, phase.opciones[0]!.id, content)).toThrow();
    expect(() => convokeAssembly(convoked, 'jovenes', content)).toThrow();

    const done = celebrate(start, 'mision', 1);
    expect(done.pontificate?.asamblea).toBeNull();
    expect(done.pontificate?.asambleasCelebradas).toEqual(['mision']);
    expect(availableAssemblies(done, content).some((a) => a.id === 'mision')).toBe(false);
    expect(done.chronicle.some((c) => c.texto.startsWith('Clausura'))).toBe(true);
    expect(done.world.regions.SECAM_AFRICA.vitalidadVocacional).toBeGreaterThanOrEqual(
      start.world.regions.SECAM_AFRICA.vitalidadVocacional,
    );
  });

  it('un sínodo audaz da más fruto y más tensión que uno cauto', () => {
    const start = withPeace(pontiffState(), 60);
    const bold = celebrate(start, 'gobierno', 0);
    const timid = celebrate(start, 'gobierno', 2);
    const sinodal = (s: GameState) => s.world.collegeOfCardinals.find((c) => c.id === 'keller-brandt')!.afinidadJugador;
    expect(sinodal(bold)).toBeGreaterThan(sinodal(timid));
    expect(bold.world.regions.CCEE_EUROPA.tensionDoctrinal).toBeGreaterThan(timid.world.regions.CCEE_EUROPA.tensionDoctrinal);
  });
});

describe('concilio ecuménico', () => {
  it('cuesta más, solo cabe uno y su fruto depende de la comunión con que se clausura', () => {
    const start = withPeace(pontiffState(), 60);
    const united = { ...start, world: { ...start.world, metrics: { ...start.world.metrics, comunionEclesial: 80 } } };
    const broken = { ...start, world: { ...start.world, metrics: { ...start.world.metrics, comunionEclesial: 20 } } };
    const convoked = convokeAssembly(united, 'concilio', content);
    expect(convoked.pontificate!.bloques).toBe(united.pontificate!.bloques - 2);
    expect(convoked.player!.saludFisica).toBeLessThan(united.player!.saludFisica);

    const good = celebrate(united, 'concilio', 1);
    const bad = celebrate(broken, 'concilio', 1);
    expect(good.pontificate?.concilio).toBe('FECUNDO');
    expect(bad.pontificate?.concilio).toBe('DIVIDIDO');
    expect(good.world.metrics.comunionEclesial).toBeGreaterThan(bad.world.metrics.comunionEclesial);
    expect(() => convokeAssembly(good, 'concilio', content)).toThrow();
  });
});

describe('renuncia', () => {
  it('exige libertad interior', () => {
    const uneasy = withPeace(pontiffState(), content.epilogue.renunciaPazMinima - 1);
    expect(canResign(uneasy, content)).toBe(false);
    expect(() => resign(uneasy, content)).toThrow();
    const free = withPeace(pontiffState(), content.epilogue.renunciaPazMinima);
    const resigned = resign(free, content);
    expect(resigned.pontificate?.fin).toBe('RENUNCIA');
    expect(resigned.chronicle.at(-1)?.texto).toContain('renuncia');
    expect(() => closeQuarter(resigned, content)).toThrow();
    expect(canResign(resigned, content)).toBe(false);
  });
});

describe('epílogo', () => {
  const ended = (state: GameState) => resign(withPeace(state, 90), content);

  it('no puede abrirse con el pontificado en curso', () => {
    expect(() => buildEpilogue(pontiffState(), content)).toThrow();
  });

  it('reparte el cónclave siguiente y el reparto suma cien', () => {
    const epilogue = buildEpilogue(ended(pontiffState()), content);
    const sum = BLOCS.reduce((total, bloc) => total + epilogue.reparto[bloc], 0);
    expect(sum).toBeGreaterThanOrEqual(98);
    expect(sum).toBeLessThanOrEqual(102);
    expect(epilogue.sucesor.nombre.length).toBeGreaterThan(3);
  });

  it('los consistorios deciden quién sucede al Papa', () => {
    let state = withPeace(pontiffState(), 90);
    const before = nextConclaveStrength(state, content);
    for (let year = 0; year < 3; year += 1) {
      const picks = content.candidates
        .filter((c) => c.bloque === 'CONTEMPLATIVO' && !state.pontificate!.creados.some((x) => x.id === c.id))
        .slice(0, 4)
        .map((c) => c.id);
      if (picks.length > 0) state = holdConsistory(state, picks, content);
      for (let q = 0; q < 4; q += 1) state = closeQuarter(withPeace(restInQuarter(state, content), 90), content);
    }
    expect(nextConclaveStrength(state, content).CONTEMPLATIVO).toBeGreaterThan(before.CONTEMPLATIVO);
    const many = { ...state, pontificate: { ...state.pontificate!, creados: [
      ...state.pontificate!.creados,
      ...Array.from({ length: 12 }, (_, i) => ({ id: `x${i}`, nombre: `Cardenal ${i}`, region: 'CCEE_EUROPA' as const, bloque: 'CONTEMPLATIVO' as const, turno: 1 })),
    ] } };
    const epilogue = buildEpilogue(ended(many), content);
    expect(epilogue.sucesor.bloque).toBe('CONTEMPLATIVO');
    expect(epilogue.sucesor.propio).toBe(true);
    expect(epilogue.sucesor.linea).toBe('CONTINUIDAD');
  });

  it('la coherencia moral castiga los pactos ilícitos y decide la causa', () => {
    const clean = ended(pontiffState());
    const tainted: GameState = {
      ...clean,
      world: {
        ...clean.world,
        collegeOfCardinals: clean.world.collegeOfCardinals.map((c, i) =>
          i < 3
            ? { ...c, pactumDebt: [{ id: `p${i}`, tipo: 'CARGO_CURIAL' as const, descripcion: 'x', contraidaEnTurno: 1, ilicita: true, saldada: true }] }
            : c,
        ),
      },
    };
    expect(moralCoherence(tainted, content)).toBeLessThan(moralCoherence(clean, content));
    const saint = { ...clean, world: { ...clean.world, metrics: { ...clean.world.metrics, credibilidadMoral: 95 } } };
    expect(buildEpilogue(saint, content).causa).toBe('ABIERTA');
    const grey = { ...tainted, world: { ...tainted.world, metrics: { ...tainted.world.metrics, credibilidadMoral: 20 } } };
    expect(buildEpilogue(grey, content).causa).toBe('NINGUNA');
  });

  it('escribe una crónica cuyas líneas tienen todas texto', () => {
    const lines = texts.epilogueTexts.lineas as Record<string, string>;
    for (const seed of [1, 2, 3, 4]) {
      let state = celebrate(withPeace(pontiffState(seed), 90), seed % 2 ? 'concilio' : 'jovenes', seed % 3);
      state = seed > 2 ? resign(withPeace(state, 90), content) : closeQuarter({ ...state, player: { ...state.player!, saludFisica: 1 } }, content);
      const epilogue = buildEpilogue(state, content);
      expect(epilogue.cronica.length).toBeGreaterThanOrEqual(5);
      for (const line of epilogue.cronica) expect(lines[line.clave], line.clave).toBeTruthy();
    }
    // Todos los desenlaces de crisis y del concilio tienen su línea.
    for (const outcome of content.crisis.desenlaces) expect(lines[`CRISIS_${outcome.id.toUpperCase()}`]).toBeTruthy();
    for (const key of ['CONCILIO_FECUNDO', 'CONCILIO_DIVIDIDO', 'SUCESOR_RUPTURA', 'FINANZAS_ALTA', 'COMUNION_BAJA']) {
      expect(lines[key]).toBeTruthy();
    }
  });

  it('pasa al acto final y sobrevive al guardado', () => {
    const state = openEpilogue(ended(pontiffState()), content);
    expect(state.world.act).toBe('EPILOGUE');
    expect(openEpilogue(state, content)).toBe(state);
    const save = createSave(3, state);
    expect(validateSaveGame(save).ok).toBe(true);
    const result = parseSaveText(serializeSave(save));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual(save);
  });
});

describe('migración a la versión 7', () => {
  it('completa un pontificado de la parte 1', () => {
    const save = JSON.parse(JSON.stringify(createSave(1, pontiffState())));
    save.schemaVersion = 6;
    delete save.state.epilogo;
    for (const key of ['asamblea', 'asambleasCelebradas', 'concilio']) delete save.state.pontificate[key];
    const migrated = migrateSave(save) as { schemaVersion: number; state: GameState };
    expect(migrated.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    expect(migrated.state.pontificate?.asambleasCelebradas).toEqual([]);
    expect(migrated.state.epilogo).toBeNull();
    expect(validateSaveGame(save).ok).toBe(true);
  });
});

describe('escudo pontificio', () => {
  it('se guarda con la aceptación y sobrevive a la validación', () => {
    const state = popeState(11, false);
    expect(state.player?.escudo).toEqual({
      particion: 'pleno',
      esmaltes: ['azur', 'plata'],
      mueble: 'cruz',
      metal: 'oro',
      cruz: 'doble',
      timbre: 'MITRA',
    });
    const broken = { ...state, player: { ...state.player!, escudo: { ...state.player!.escudo!, mueble: 'dragon' } } };
    expect(validateSaveGame(createSave(1, state)).ok).toBe(true);
    expect(validateSaveGame(createSave(1, broken as unknown as GameState)).ok).toBe(false);
  });

  it('rechaza un escudo cuya figura no se distingue del campo', () => {
    const base = { particion: 'pleno', esmaltes: ['azur', 'plata'], mueble: 'cruz', cruz: 'doble', timbre: 'TIARA' } as const;
    expect(isValidPapalArms({ ...base, esmaltes: ['azur', 'plata'], metal: 'oro' })).toBe(true);
    expect(isValidPapalArms({ ...base, esmaltes: ['azur', 'plata'], metal: 'azur' })).toBe(false);
    expect(isValidPapalArms({ ...base, particion: 'cortado', esmaltes: ['azur', 'plata'], metal: 'plata' })).toBe(false);
    expect(isValidPapalArms(null)).toBe(false);
  });

  it('migra una partida de la versión 7 dejando el escudo en blanco', () => {
    const state = popeState(11, false);
    const { escudo: _omit, ...oldPlayer } = state.player!;
    const migrated = migrateSave({ schemaVersion: 7, state: { ...state, player: oldPlayer } }) as {
      schemaVersion: number;
      state: { player: { escudo: unknown } };
    };
    expect(migrated.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    expect((migrated.state.player as unknown as { signos: unknown }).signos).toEqual([]);
    expect(migrated.state.player.escudo).toBeNull();
  });
});

describe('signos del primer saludo', () => {
  const base = {
    nombreId: 'pablo',
    nombrePropio: '',
    lemaId: 'ut-unum-sint',
    residencia: 'SANTA_MARTA' as const,
    bendicionId: 'silencio',
    escudo: { particion: 'pleno', esmaltes: ['azur', 'plata'], mueble: 'cruz', metal: 'oro', cruz: 'doble', timbre: 'MITRA' } as PapalArms,
  };
  const affinity = (state: GameState, bloc: string): number =>
    state.world.collegeOfCardinals.filter((c) => c.bloque === bloc).reduce((sum, c) => sum + c.afinidadJugador, 0);

  it('la tiara y los signos acercan a los contemplativos y alejan a los sinodales', () => {
    const tears = tearsState(11);
    const plain = acceptElection(tears, { ...base, signos: [] }, content);
    const solemn = acceptElection(
      tears,
      { ...base, escudo: { ...base.escudo, timbre: 'TIARA' }, signos: ['muceta', 'estola', 'zapatos'] },
      content,
    );
    expect(solemn.player?.signos).toEqual(['muceta', 'estola', 'zapatos']);
    expect(affinity(solemn, 'CONTEMPLATIVO')).toBeGreaterThan(affinity(plain, 'CONTEMPLATIVO'));
    expect(affinity(solemn, 'SINODAL')).toBeLessThan(affinity(plain, 'SINODAL'));
    expect(solemn.world.metrics.credibilidadMoral).toBeLessThan(plain.world.metrics.credibilidadMoral);
  });

  it('rechaza signos desconocidos o repetidos', () => {
    expect(inspectAccession({ ...base, signos: ['corona'] }, content)).toContain('SIGNOS');
    expect(inspectAccession({ ...base, signos: ['muceta', 'muceta'] }, content)).toContain('SIGNOS');
    expect(inspectAccession({ ...base, signos: ['muceta'] }, content)).toEqual([]);
  });
});

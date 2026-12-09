import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { votesToElect } from '../src/engine/narrative/descriptors';
import {
  adoptIntoSlot,
  createSave,
  deleteSave,
  listSlots,
  parseSaveText,
  readSave,
  serializeSave,
  validateSaveGame,
  writeSave,
} from '../src/engine/save';
import { createInitialState } from '../src/engine/state/createInitialState';
import { BLOCS, REGION_IDS, SLOT_IDS } from '../src/engine/types';

const newSave = (slot: 1 | 2 | 3 = 1) => createSave(slot, createInitialState(content, 42));

beforeEach(async () => {
  await Promise.all(SLOT_IDS.map((slot) => deleteSave(slot)));
});

describe('contenido', () => {
  it('trae 18 cardenales con id único y todos los bloques representados', () => {
    expect(content.cardinals).toHaveLength(18);
    expect(new Set(content.cardinals.map((c) => c.id)).size).toBe(18);
    for (const bloc of BLOCS) {
      expect(content.cardinals.some((c) => c.bloque === bloc)).toBe(true);
    }
  });

  it('no arrastra más votos de los que hay en el Cónclave', () => {
    const committed = content.cardinals.reduce((sum, c) => sum + c.votosArrastrados, 0);
    // Los 18 líderes y el jugador también votan.
    expect(committed + content.cardinals.length + 1).toBeLessThanOrEqual(
      content.conclave.totalElectores,
    );
  });

  it('exige dos tercios: 89 de 133', () => {
    expect(votesToElect(133, 2 / 3)).toBe(89);
  });

  it('enlaza cada titular de la Curia con un cardenal existente', () => {
    const ids = new Set(content.cardinals.map((c) => c.id));
    for (const seat of Object.values(content.curia)) {
      expect(seat.titularId === null || ids.has(seat.titularId)).toBe(true);
    }
  });
});

describe('estado inicial', () => {
  it('arranca en el Acto I con las siete regiones y sin jugador', () => {
    const state = createInitialState(content, 7);
    expect(state.world.act).toBe('ACT_1_CONCLAVE');
    expect(state.world.turn).toBe(0);
    expect(state.player).toBeNull();
    expect(Object.keys(state.world.regions).sort()).toEqual([...REGION_IDS].sort());
  });

  it('no comparte referencias con los datos de origen', () => {
    const state = createInitialState(content, 7);
    state.world.collegeOfCardinals[0]!.votosArrastrados = 99;
    state.world.metrics.comunionEclesial = 0;
    expect(content.cardinals[0]!.votosArrastrados).not.toBe(99);
    expect(content.initialMetrics.comunionEclesial).not.toBe(0);
  });
});

describe('ranuras en IndexedDB', () => {
  it('guarda, lista, lee y borra', async () => {
    await writeSave(newSave(2));
    const { summaries, damaged } = await listSlots();
    expect(damaged).toEqual([]);
    expect(summaries[1]).toBeNull();
    expect(summaries[2]?.act).toBe('ACT_1_CONCLAVE');
    expect((await readSave(2))?.state.rngSeed).toBe(42);

    await deleteSave(2);
    expect(await readSave(2)).toBeNull();
  });

  it('sella la fecha de guardado al escribir', async () => {
    const save = newSave(1);
    const later = new Date(Date.parse(save.createdAt) + 60_000);
    const written = await writeSave(save, later);
    expect(written.updatedAt).toBe(later.toISOString());
    expect(written.createdAt).toBe(save.createdAt);
  });
});

describe('exportar e importar', () => {
  it('conserva la partida íntegra en el viaje de ida y vuelta', () => {
    const save = newSave(3);
    const result = parseSaveText(serializeSave(save));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual(save);
  });

  it('reasigna ranura e identidad al importar', () => {
    const save = newSave(1);
    const adopted = adoptIntoSlot(save, 3);
    expect(adopted.slot).toBe(3);
    expect(adopted.id).not.toBe(save.id);
    expect(validateSaveGame(adopted).ok).toBe(true);
  });

  it('rechaza archivos que no son partidas', () => {
    expect(parseSaveText('esto no es json').ok).toBe(false);
    expect(parseSaveText('{"format":"otra-cosa"}').ok).toBe(false);
    expect(parseSaveText('[]').ok).toBe(false);
  });

  it('rechaza partidas manipuladas fuera de rango', () => {
    const envelope = JSON.parse(serializeSave(newSave(1)));
    envelope.save.state.world.metrics.credibilidadMoral = 250;
    const result = parseSaveText(JSON.stringify(envelope));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain('credibilidadMoral');
  });

  it('rechaza partidas de una versión futura del juego', () => {
    const envelope = JSON.parse(serializeSave(newSave(1)));
    envelope.schemaVersion = 99;
    expect(parseSaveText(JSON.stringify(envelope)).ok).toBe(false);
  });

  it('rechaza partidas a las que les falta una región', () => {
    const envelope = JSON.parse(serializeSave(newSave(1)));
    delete envelope.save.state.world.regions.OCEANIA;
    expect(parseSaveText(JSON.stringify(envelope)).ok).toBe(false);
  });
});

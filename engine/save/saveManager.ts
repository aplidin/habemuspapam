import { del, get, set } from 'idb-keyval';
import {
  SAVE_SCHEMA_VERSION,
  SLOT_IDS,
  type GameState,
  type SaveGame,
  type SaveSummary,
  type SlotId,
  type SlotSummaries,
} from '../types';
import { getSavesStore } from './storage';
import { validateSaveGame } from './validation';

const slotKey = (slot: SlotId): string => `slot:${slot}`;

export function summarize(save: SaveGame): SaveSummary {
  const { player, world, conclave } = save.state;
  return {
    slot: save.slot,
    id: save.id,
    createdAt: save.createdAt,
    updatedAt: save.updatedAt,
    act: world.act,
    turn: world.turn,
    stage: conclave.stage,
    protagonista: player?.nombrePontificio ?? player?.nombreSecular ?? null,
    esPapa: Boolean(player?.nombrePontificio),
  };
}

/** Crea el registro de una partida recién fundada (aún sin escribir). */
export function createSave(slot: SlotId, state: GameState, now: Date = new Date()): SaveGame {
  const stamp = now.toISOString();
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    id: globalThis.crypto.randomUUID(),
    slot,
    createdAt: stamp,
    updatedAt: stamp,
    state,
  };
}

/** Escribe la partida en su ranura y devuelve la versión sellada con la hora. */
export async function writeSave(save: SaveGame, now: Date = new Date()): Promise<SaveGame> {
  const stamped: SaveGame = { ...save, updatedAt: now.toISOString() };
  await set(slotKey(stamped.slot), stamped, getSavesStore());
  return stamped;
}

/**
 * Lee una ranura. Devuelve `null` si está vacía y lanza si el contenido
 * está dañado, para que la interfaz pueda avisar en vez de perderlo en silencio.
 */
export async function readSave(slot: SlotId): Promise<SaveGame | null> {
  const raw: unknown = await get(slotKey(slot), getSavesStore());
  if (raw === undefined) return null;
  const result = validateSaveGame(raw);
  if (!result.ok) throw new Error(`La ranura ${slot} está dañada. ${result.error}`);
  return result.value;
}

export async function deleteSave(slot: SlotId): Promise<void> {
  await del(slotKey(slot), getSavesStore());
}

export interface SlotListing {
  summaries: SlotSummaries;
  /** Ranuras cuyo contenido no supera la validación. */
  damaged: SlotId[];
}

export async function listSlots(): Promise<SlotListing> {
  const summaries: SlotSummaries = { 1: null, 2: null, 3: null };
  const damaged: SlotId[] = [];
  await Promise.all(
    SLOT_IDS.map(async (slot) => {
      try {
        const save = await readSave(slot);
        summaries[slot] = save ? summarize(save) : null;
      } catch {
        damaged.push(slot);
      }
    }),
  );
  return { summaries, damaged: damaged.sort() };
}

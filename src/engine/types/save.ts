import type { Act, ConclaveStage, GameState } from './world';

export const SAVE_SCHEMA_VERSION = 18;
export const SAVE_FILE_FORMAT = 'habemus-papam.save';

export const SLOT_IDS = [1, 2, 3] as const;
export type SlotId = (typeof SLOT_IDS)[number];

/** Partida tal como se guarda en IndexedDB. */
export interface SaveGame {
  schemaVersion: number;
  id: string;
  slot: SlotId;
  /** Fechas en ISO 8601. */
  createdAt: string;
  updatedAt: string;
  state: GameState;
}

/** Envoltorio del archivo .json de respaldo. */
export interface SaveFileEnvelope {
  format: typeof SAVE_FILE_FORMAT;
  schemaVersion: number;
  exportedAt: string;
  save: SaveGame;
}

/** Resumen ligero de una ranura para la pantalla de título. */
export interface SaveSummary {
  slot: SlotId;
  id: string;
  createdAt: string;
  updatedAt: string;
  act: Act;
  turn: number;
  stage: ConclaveStage;
  /** Nombre pontificio, o nombre secular, o `null` si aún no hay cardenal. */
  protagonista: string | null;
  esPapa: boolean;
}

export type SlotSummaries = Record<SlotId, SaveSummary | null>;

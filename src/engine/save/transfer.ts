import {
  SAVE_FILE_FORMAT,
  SAVE_SCHEMA_VERSION,
  type Result,
  type SaveFileEnvelope,
  type SaveGame,
  type SlotId,
} from '../types';
import { validateSaveFile } from './validation';

/** Respaldo físico de partidas: exportación e importación en archivo .json. */

const MAX_FILE_BYTES = 5 * 1024 * 1024;

export function serializeSave(save: SaveGame, now: Date = new Date()): string {
  const envelope: SaveFileEnvelope = {
    format: SAVE_FILE_FORMAT,
    schemaVersion: SAVE_SCHEMA_VERSION,
    exportedAt: now.toISOString(),
    save,
  };
  return JSON.stringify(envelope, null, 2);
}

export function parseSaveText(text: string): Result<SaveGame> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'El archivo no contiene JSON válido.' };
  }
  return validateSaveFile(parsed);
}

export function exportFileName(save: SaveGame, now: Date = new Date()): string {
  const day = now.toISOString().slice(0, 10);
  return `habemus-papam_ranura-${save.slot}_${day}.json`;
}

/** Resultado de un intento de exportación. */
export type ExportOutcome = 'SAVED' | 'DECLINED';

interface HostDownloads {
  save: (request: { filename: string; data: string }) => Promise<unknown>;
}

interface HostBridge {
  use: (name: string) => Promise<unknown>;
}

const hostBridge = (): HostBridge | null => {
  const candidate = (globalThis as { claude?: Partial<HostBridge> }).claude;
  return typeof candidate?.use === 'function' ? (candidate as HostBridge) : null;
};

const timeout = <T,>(ms: number, value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

/** Descarga clásica del navegador mediante un enlace temporal. */
function downloadWithAnchor(text: string, filename: string): void {
  const blob = new Blob([text], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Safari necesita que la URL siga viva un instante tras el clic.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Entrega la partida como archivo .json. En la versión online alojada el
 * visor no permite descargas directas: se piden a la plataforma, que muestra
 * una confirmación al jugador. En el resto de casos se usa el navegador.
 */
export async function downloadSave(save: SaveGame): Promise<ExportOutcome> {
  const text = serializeSave(save);
  const filename = exportFileName(save);
  const bridge = hostBridge();

  if (!bridge) {
    downloadWithAnchor(text, filename);
    return 'SAVED';
  }

  const downloads = (await Promise.race([
    bridge.use('downloads'),
    timeout(8000, null),
  ])) as HostDownloads | null;
  if (!downloads) {
    throw new Error('Esta vista no permite guardar archivos. Abre el juego en un navegador.');
  }

  try {
    await downloads.save({ filename, data: text });
    return 'SAVED';
  } catch (cause) {
    const code = (cause as { code?: string } | null)?.code;
    if (code === 'declined') return 'DECLINED';
    if (code === 'rate_limited') {
      throw new Error('Hay otra descarga pendiente de confirmar. Inténtalo de nuevo en un momento.');
    }
    throw new Error('No se pudo guardar el archivo en este dispositivo.');
  }
}

export async function readSaveFile(file: File): Promise<Result<SaveGame>> {
  if (file.size > MAX_FILE_BYTES) {
    return { ok: false, error: 'El archivo es demasiado grande para ser una partida.' };
  }
  try {
    return parseSaveText(await file.text());
  } catch {
    return { ok: false, error: 'No se pudo leer el archivo.' };
  }
}

/** Reasigna una partida importada a la ranura elegida, con identidad propia. */
export function adoptIntoSlot(save: SaveGame, slot: SlotId): SaveGame {
  return { ...save, slot, id: globalThis.crypto.randomUUID() };
}

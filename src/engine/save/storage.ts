import { createStore, del, get, set, type UseStore } from 'idb-keyval';
import type { StateStorage } from 'zustand/middleware';

/**
 * Acceso a IndexedDB. idb-keyval admite un único almacén por base de datos,
 * así que las partidas y los ajustes viven en bases separadas.
 * Los almacenes se crean de forma perezosa para que el módulo pueda
 * importarse en entornos sin IndexedDB (tests, prerender).
 */

let savesStore: UseStore | undefined;
let metaStore: UseStore | undefined;

export function getSavesStore(): UseStore {
  savesStore ??= createStore('habemus-papam-saves', 'slots');
  return savesStore;
}

function getMetaStore(): UseStore {
  metaStore ??= createStore('habemus-papam-meta', 'kv');
  return metaStore;
}

/** Adaptador para el middleware `persist` de Zustand (persistencia asíncrona). */
export const idbStateStorage: StateStorage = {
  getItem: async (name) => (await get<string>(name, getMetaStore())) ?? null,
  setItem: (name, value) => set(name, value, getMetaStore()),
  removeItem: (name) => del(name, getMetaStore()),
};

/**
 * Pide al navegador que no desaloje los datos bajo presión de espacio.
 * Devuelve `true` si el almacenamiento queda marcado como persistente.
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!globalThis.navigator?.storage?.persist) return false;
    if (await navigator.storage.persisted()) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

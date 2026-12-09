import { create } from 'zustand';

const KEY = 'habemus-papam:modo-dios';

function remembered(): boolean {
  try {
    return globalThis.localStorage?.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

interface DevState {
  open: boolean;
  godMode: boolean;
  setOpen: (open: boolean) => void;
  setGodMode: (on: boolean) => void;
}

/** Menú de desarrollo: si está abierto y si el modo dios sigue activo entre visitas. */
export const useDev = create<DevState>((set) => ({
  open: false,
  godMode: remembered(),
  setOpen: (open) => set({ open }),
  setGodMode: (on) => {
    try {
      globalThis.localStorage?.setItem(KEY, on ? '1' : '0');
    } catch {
      // Sin almacenamiento, el modo dura lo que dure la página.
    }
    set({ godMode: on });
  },
}));

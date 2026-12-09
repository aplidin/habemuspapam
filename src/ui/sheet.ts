import { create } from 'zustand';

interface SheetState {
  /** Cardenal cuya ficha está abierta, o `null`. */
  cardinalId: string | null;
  open: (id: string) => void;
  close: () => void;
}

/** Estado de la ficha de cardenal: es solo interfaz y no se guarda con la partida. */
export const useSheet = create<SheetState>((set) => ({
  cardinalId: null,
  open: (id) => set({ cardinalId: id }),
  close: () => set({ cardinalId: null }),
}));

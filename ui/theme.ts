import type { Bloc } from '@engine/types';

/** Color de cada bloque del Colegio: el mismo en medallones, recuentos y listas. */
export const BLOC_COLOR: Record<Bloc, string> = {
  CONTINUISTA_LEONINO: '#8A6A1F',
  SUR_GLOBAL: '#2F5A3A',
  SINODAL: '#2E4A6B',
  CURIAL: '#7A1C24',
  CONTEMPLATIVO: '#4A3560',
};

/** Tintas de las ilustraciones: noche, piedra, oro, pergamino y púrpura. */
export const INK = {
  noche: '#1B1512',
  lejos: '#33281F',
  piedra: '#56432F',
  oro: '#C5A059',
  luz: '#F4EFE6',
  purpura: '#8B2530',
} as const;

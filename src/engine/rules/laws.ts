import type { GameState, LawState, LawSubject } from '../types';

/**
 * Lectura de las constituciones en vigor. No depende de ninguna otra regla,
 * para que la hacienda y el gobierno puedan consultarla sin ciclos.
 */

export function lawsOf(state: GameState): LawState {
  return state.leyes ?? { proyecto: null, promulgadas: [] };
}

/** Fuerza con que rige la constitución sobre esa materia: 0 si no hay ninguna. */
export function lawForce(state: GameState, materia: LawSubject): number {
  return lawsOf(state).promulgadas.filter((law) => law.materia === materia).reduce((max, law) => Math.max(max, law.fuerza), 0);
}

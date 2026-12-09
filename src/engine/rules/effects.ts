import {
  CURIA_POSTS,
  METRIC_IDS,
  REGION_IDS,
  type Effect,
  type GameState,
} from '../types';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/**
 * Aplica una lista de efectos al estado, en orden, sin mutarlo.
 * Todo valor queda acotado a su rango.
 */
export function applyEffects(state: GameState, effects: readonly Effect[]): GameState {
  const metrics = { ...state.world.metrics };
  const regions = structuredClone(state.world.regions);
  const curia = { ...state.world.curiaAppointments };
  let cardinals = state.world.collegeOfCardinals;
  let peace = state.player?.pazInterior ?? 0;
  let health = state.player?.saludFisica ?? 0;

  for (const effect of effects) {
    for (const id of METRIC_IDS) {
      metrics[id] = clamp(metrics[id] + (effect.metrics?.[id] ?? 0), 0, 100);
    }
    for (const id of REGION_IDS) {
      const change = effect.regiones?.[id];
      if (!change) continue;
      const region = regions[id];
      region.vitalidadVocacional = clamp(region.vitalidadVocacional + (change.vitalidadVocacional ?? 0), 0, 100);
      region.tensionDoctrinal = clamp(region.tensionDoctrinal + (change.tensionDoctrinal ?? 0), 0, 100);
      region.libertadReligiosa = clamp(region.libertadReligiosa + (change.libertadReligiosa ?? 0), 0, 100);
    }
    const blocs = effect.bloques;
    if (blocs) {
      cardinals = cardinals.map((c) => ({
        ...c,
        afinidadJugador: clamp(c.afinidadJugador + (blocs[c.bloque] ?? 0), -100, 100),
      }));
    }
    if (effect.curiaLealtad) {
      for (const post of CURIA_POSTS) {
        const seat = curia[post];
        if (seat.estatus === 'VACANTE') continue;
        curia[post] = { ...seat, lealtad: clamp(seat.lealtad + effect.curiaLealtad, 0, 100) };
      }
    }
    peace += effect.pazInterior ?? 0;
    health += effect.saludFisica ?? 0;
  }

  return {
    ...state,
    player: state.player
      ? { ...state.player, pazInterior: clamp(peace, 0, 100), saludFisica: clamp(health, 0, 100) }
      : null,
    world: {
      ...state.world,
      metrics,
      regions,
      collegeOfCardinals: cardinals,
      curiaAppointments: curia,
    },
  };
}

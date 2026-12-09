import type { Effect, GameState, HundredDaysState, PlayerAttributes } from '../types';

/** Piezas comunes a todas las reglas del Escritorio Pontificio. */

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Estado del escritorio, o error si el Papa aún no se ha sentado o ya ha terminado. */
export function deskOf(state: GameState): HundredDaysState {
  if (state.world.act !== 'ACT_2_HUNDRED_DAYS' || !state.hundredDays || !state.player) {
    throw new Error('El escritorio aún no está abierto.');
  }
  if (state.hundredDays.cerrado) throw new Error('Los cien días ya se han cumplido.');
  return state.hundredDays;
}

/** Bloques de tiempo que le quedan al Papa en el turno en curso, sea cual sea el acto. */
export function blocksLeft(state: GameState): number {
  if (state.world.act === 'ACT_3_PONTIFICATE') {
    const pont = state.pontificate;
    return pont && !pont.fin && !pont.viaje ? pont.bloques : 0;
  }
  const desk = state.hundredDays;
  return state.world.act === 'ACT_2_HUNDRED_DAYS' && desk && !desk.cerrado ? desk.bloques : 0;
}

/** Comprueba que el Papa está gobernando: en el escritorio o en el pontificado pleno. */
export function assertGoverning(state: GameState): void {
  if (state.world.act === 'ACT_3_PONTIFICATE') {
    if (!state.pontificate || state.pontificate.fin || !state.player) {
      throw new Error('El pontificado ha terminado.');
    }
    if (state.pontificate.viaje) throw new Error('Estás de viaje: la prensa espera en el avión.');
    return;
  }
  deskOf(state);
}

/** Gasta bloques de tiempo del turno en curso (semana del Acto II o trimestre del III). */
export function spendBlocks(state: GameState, blocks = 1): GameState {
  assertGoverning(state);
  if (blocksLeft(state) < blocks) throw new Error('No te queda tiempo suficiente.');
  if (state.world.act === 'ACT_3_PONTIFICATE' && state.pontificate) {
    return { ...state, pontificate: { ...state.pontificate, bloques: state.pontificate.bloques - blocks } };
  }
  const desk = deskOf(state);
  return { ...state, hundredDays: { ...desk, bloques: desk.bloques - blocks } };
}

/** Un talento de 5 deja el gesto como está; cada punto pesa un 8 %. */
export function talentFactor(state: GameState, attribute: keyof PlayerAttributes | undefined): number {
  if (!attribute || !state.player) return 1;
  return 0.6 + 0.08 * state.player.atributos[attribute];
}

const scaleRecord = <K extends string>(
  record: Partial<Record<K, number>> | undefined,
  factor: number,
): Partial<Record<K, number>> | undefined => {
  if (!record) return undefined;
  const scaled: Partial<Record<K, number>> = {};
  for (const key of Object.keys(record) as K[]) {
    scaled[key] = Math.round((record[key] ?? 0) * factor);
  }
  return scaled;
};

/** Multiplica todas las magnitudes de un efecto y las redondea. */
export function scaleEffect(effect: Effect, factor: number): Effect {
  const scaled: Effect = {};
  const metrics = scaleRecord(effect.metrics, factor);
  if (metrics) scaled.metrics = metrics;
  const blocs = scaleRecord(effect.bloques, factor);
  if (blocs) scaled.bloques = blocs;
  if (effect.regiones) {
    scaled.regiones = {};
    for (const [region, change] of Object.entries(effect.regiones)) {
      const next = scaleRecord(change, factor);
      if (next) scaled.regiones[region as keyof typeof effect.regiones] = next;
    }
  }
  if (effect.pazInterior !== undefined) scaled.pazInterior = Math.round(effect.pazInterior * factor);
  if (effect.saludFisica !== undefined) scaled.saludFisica = Math.round(effect.saludFisica * factor);
  if (effect.curiaLealtad !== undefined) scaled.curiaLealtad = Math.round(effect.curiaLealtad * factor);
  return scaled;
}

/**
 * Generador pseudoaleatorio determinista (mulberry32). La misma semilla y el
 * mismo turno producen siempre la misma secuencia: una partida es reproducible.
 */
export type Rng = () => number;

export function createRng(seed: number, salt: number): Rng {
  let a = (seed ^ Math.imul(salt + 1, 0x9e3779b1)) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Elige una clave con probabilidad proporcional a su peso. */
export function pickWeighted(weights: ReadonlyMap<string, number>, rng: Rng): string | null {
  let total = 0;
  for (const weight of weights.values()) total += Math.max(0, weight);
  if (total <= 0) return null;
  let roll = rng() * total;
  for (const [key, weight] of weights) {
    roll -= Math.max(0, weight);
    if (roll < 0) return key;
  }
  return [...weights.keys()].pop() ?? null;
}

import type { RandomState } from "./types.js";

export function hashSeed(seed: number | string): number {
  if (typeof seed === "number") return seed >>> 0;
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Counter-based PRNG: a saved seed + cursor always produces the same sequence. */
export function drawRandom(random: RandomState): { value: number; random: RandomState } {
  let value = (random.seed + Math.imul(random.cursor + 1, 0x6d2b79f5)) >>> 0;
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  const normalized = ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  return { value: normalized, random: { ...random, cursor: random.cursor + 1 } };
}

export function deterministicId(random: RandomState, namespace: string): string {
  const mixed = hashSeed(`${random.seed}:${random.cursor}:${namespace}`).toString(36);
  return `${namespace}.${mixed}`;
}

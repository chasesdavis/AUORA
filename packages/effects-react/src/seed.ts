export type EffectSeed = string | number;

export function normalizeEffectSeed(seed: EffectSeed): number {
  const input = typeof seed === "number" ? String(seed) : seed.normalize("NFKC");
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function deriveEffectSeed(seed: EffectSeed, salt: string): number {
  return normalizeEffectSeed(`${normalizeEffectSeed(seed)}:${salt.normalize("NFKC")}`);
}

export function createDeterministicRandom(seed: EffectSeed): () => number {
  let state = normalizeEffectSeed(seed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

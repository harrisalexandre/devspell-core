/** Create a deterministic Mulberry32 pseudo-random number generator. */
export function createRng(seed = Date.now()) {
  let state = seed >>> 0;
  const rng = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  rng.int = (min, max) => {
    if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) throw new RangeError('Expected integer bounds with max >= min');
    return Math.floor(rng() * (max - min + 1)) + min;
  };
  rng.range = (min, max) => min + rng() * (max - min);
  rng.pick = (items) => {
    if (!items.length) throw new RangeError('Cannot pick from an empty collection');
    return items[Math.floor(rng() * items.length)];
  };
  rng.chance = (probability) => rng() < Math.max(0, Math.min(1, probability));
  rng.weighted = (entries) => {
    const total = entries.reduce((sum, [, weight]) => sum + Math.max(0, weight), 0);
    if (!entries.length || total <= 0) throw new RangeError('Weights must have a positive total');
    let value = rng() * total;
    for (const [item, weight] of entries) {
      value -= Math.max(0, weight);
      if (value < 0) return item;
    }
    return entries.at(-1)[0];
  };
  return rng;
}

/** FNV-1a 32-bit hash for stable string seeds. */
export function hashString(value) {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

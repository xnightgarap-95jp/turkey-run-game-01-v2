// Gobble Run v2 — a tiny seeded RNG. One job: deterministic randomness,
// so a seeded run (and every screenshot pose) plays exactly the same
// every time it runs.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    // Mulberry32: small, fast, and good enough for spawning.
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one entry from a weighted-by-count list, uniformly.
export function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

// A float in [min, max).
export function range(rng, min, max) {
  return min + rng() * (max - min);
}

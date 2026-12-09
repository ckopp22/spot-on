// Small seeded random generator (mulberry32) so cards can be re-rendered identically.
export function createRng(seed = (Math.random() * 2 ** 32) >>> 0) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.seed = seed >>> 0;
  return next;
}

export const randInt = (rng, n) => Math.floor(rng() * n);
export const randRange = (rng, lo, hi) => lo + (hi - lo) * rng();

export function shuffle(rng, arr) {          // Fisher-Yates, returns a new array
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(rng, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

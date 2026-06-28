/**
 * Tiny seeded LCG. Returns a function producing deterministic floats in [0, 1).
 * Used so the procedurally-generated skyline / crowd look the same every run.
 */
export function makeRng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Clamp `x` into the [0, 1] range. */
export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));

/** Cubic ease-in-out (used for the crane climb and the expand morph). */
export function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/** Quadratic ease-in-out (used for the walk-in). */
export function easeInOutQuad(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

/** Wall-clock in seconds, matching the original `performance.now() / 1000`. */
export const now = (): number => performance.now() / 1000;

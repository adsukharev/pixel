/**
 * Generates a realistic-looking investment value series for the result graph
 * shown after the strategy decisions. The series always starts at $1,000 and
 * lands on a target that depends on the player's portfolio choice (the second
 * decision):
 *
 *   0 — Leave most as cash .................. barely moved, +$30, almost flat
 *   1 — Bonds + one broad ETF .............. steady +$150, smooth line
 *   2 — Mostly a global stock ETF .......... +$600 with some wobble
 *   3 — All-in on 2–3 stocks ............... wild ride, scary dip, lands +$900
 */

export const START_VALUE = 1000;

/** One portfolio outcome profile, keyed by the second decision's option index. */
export interface Profile {
  /** Final value the line lands on. */
  target: number;
  /** Amplitude of the random wobble around the trend. */
  volatility: number;
  /** Depth of the deliberate mid-run crash (0 = none). */
  dip: number;
  /** Short caption summarising the outcome. */
  caption: string;
}

export const PROFILES: Profile[] = [
  { target: 1030, volatility: 6, dip: 0, caption: "Cash barely kept up — inflation does the rest." },
  { target: 1150, volatility: 14, dip: 0, caption: "Slow and steady. Bonds and a broad ETF rarely surprise you." },
  { target: 1600, volatility: 55, dip: 0, caption: "A global ETF wobbles, but the whole market trends up." },
  { target: 1900, volatility: 120, dip: 620, caption: "A few stocks: gut-wrenching dip, then a huge payoff. Lucky." },
];

/** Tiny deterministic PRNG so each choice always draws the same chart. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth value-noise in [-1, 1] across `n` samples, using `segments` knots. */
function smoothSeries(n: number, segments: number, rand: () => number): number[] {
  const ctrl = Array.from({ length: segments + 1 }, () => rand() * 2 - 1);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * segments;
    const i0 = Math.floor(x);
    const i1 = Math.min(i0 + 1, segments);
    const f = x - i0;
    const ff = (1 - Math.cos(f * Math.PI)) / 2; // cosine ease between knots
    out.push(ctrl[i0] * (1 - ff) + ctrl[i1] * ff);
  }
  return out;
}

const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

/**
 * Build the value series for a portfolio choice. Returns `n` points starting at
 * exactly {@link START_VALUE} and ending exactly on the profile's target, with a
 * realistic trend + tapered noise (and, for the all-in profile, a scary crash
 * partway through that recovers into the final gain).
 */
export function buildSeries(choice: number, n = 72): number[] {
  const p = PROFILES[choice] ?? PROFILES[0];
  const rand = mulberry32((choice + 1) * 1013904223);
  const slow = smoothSeries(n, choice === 3 ? 7 : 5, rand);
  const fast = smoothSeries(n, choice === 3 ? 18 : 12, rand);

  const series: number[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    // noise tapers to zero at both ends so start/finish land cleanly
    const window = Math.sin(Math.PI * t);
    // all-in climbs more linearly so the crash dips below the start line;
    // calmer profiles ease up and settle
    const trend = choice === 3 ? t * 0.6 + easeOutCubic(t) * 0.4 : easeOutCubic(t);
    const baseline = START_VALUE + (p.target - START_VALUE) * trend;
    let v = baseline + (slow[i] * 0.7 + fast[i] * 0.3) * p.volatility * window;
    if (p.dip > 0) {
      // a gaussian crash centred about a third of the way in
      v -= Math.exp(-Math.pow((t - 0.32) / 0.1, 2)) * p.dip;
    }
    series.push(v);
  }

  // pin the endpoints exactly
  series[0] = START_VALUE;
  series[n - 1] = p.target;
  return series;
}

import type { GameProps } from "./types";

/** Internal canvas resolution. The scene is drawn at this size and CSS-scaled. */
export const CANVAS_W = 270;
export const CANVAS_H = 480;

/** Phase timings (seconds). */
export const TIMING = {
  /** window → fullscreen expand. */
  EXP_DUR: 0.72,
  /** janitor mops alone before the suits walk in. */
  INTRO_A: 2.2,
  /** walk-in duration. */
  INTRO_W: 2.6,
  /** total time spent in the `intro` phase before dialogue starts. */
  INTRO_TOTAL: 5.7,
  // ---- exterior establishing shot ----
  /** sit at street level. */
  EXT_HOLD0: 1.0,
  /** crane up the tower. */
  EXT_CLIMB: 5.2,
  /** arrive at floor 41. */
  EXT_HOLD1: 1.2,
  /** everyone strides out of the office before the new-room scene. */
  WALKOUT_DUR: 2.0,
} as const;

/** Total time spent in the `exterior` phase. */
export const EXT_TOTAL = TIMING.EXT_HOLD0 + TIMING.EXT_CLIMB + TIMING.EXT_HOLD1;

/** Tower / exterior geometry. */
export const TOWER = {
  /** floor height (px). */
  FH: 22,
  /** roof height (px). */
  ROOFH: 36,
  /** number of floors. */
  FLOORS: 41,
  /** window columns per floor. */
  COLS: 6,
  /** facade left / right edges (px). */
  FACX0: 58,
  FACX1: 212,
} as const;

/** strip-y of the street top. */
export const STREET = TOWER.ROOFH + TOWER.FLOORS * TOWER.FH;
/** start framing (more tower visible above the plaza). */
export const SCROLL0 = STREET - 395;
/** end framing (roof + floor 41). */
export const SCROLL1 = 0;

/** Interior room geometry. */
export const ROOM = {
  /** head-on vanishing point for floor / ceiling grids. */
  VP: [135, 150] as [number, number],
  /** ceiling / back-wall join (px). */
  CEY: 92,
  /** back-wall / floor join (px). */
  FLY: 210,
} as const;

/** Default player-facing tunables. */
export const DEFAULT_PROPS: GameProps = {
  textSpeed: 26,
  focusSpot: true,
  crtGlow: true,
};

/** The phases of the intro cutscene, in order. */
export type GamePhase =
  | "start" // windowed canvas + Trade Republic onboarding UI; waiting for "Start game"
  | "expanding" // canvas morphs from window to fullscreen
  | "exterior" // crane-up establishing shot of the tower
  | "intro" // interior; janitor mops, Chad & Jessica walk in
  | "dialog" // typed dialogue, advanced by tapping
  | "walkout" // after the epilogue: everyone strides out of the office to the right
  | "analyst"; // the new junior-analyst desk scene (your own desk beside Jessica's)

/** A single line of the cutscene dialogue. */
export interface ScriptLine {
  /** Cast key the line belongs to (matches a key in {@link CAST}). */
  who: string;
  /** Name shown on the speaker plate. */
  name: string;
  /** The line text. */
  text: string;
}

/** Per-character pixel-art colour palette. */
export interface Palette {
  skin: string;
  skinSh: string;
  hair: string;
  suit: string;
  suitSh: string;
  shirt: string;
  tie: string | null;
  pants: string;
  shoe: string;
  accent: string;
}

/** Rendering / placement metadata for a cast member. */
export interface CastMember {
  /** Resting x position (canvas px). */
  x: number;
  /** Foot y position (canvas px). */
  feetY: number;
  /** Pixel scale. */
  s: number;
  /** Idle-bob phase offset. */
  phase: number;
  pal: Palette;
  opts: CharOptions;
}

/** Toggles controlling how a character sprite is drawn. */
export interface CharOptions {
  mop?: boolean;
  crossed?: boolean;
  slick?: boolean;
  longHair?: boolean;
  skirt?: boolean;
  glasses?: boolean;
}

/** Per-frame draw options passed to {@link drawChar}. */
export interface CharDrawOptions {
  x?: number;
  walk?: boolean;
  mopping?: boolean;
  /** Override the cast's default propped mop (e.g. drop it in the new room). */
  mop?: boolean;
}

/** Tunables exposed to the player (originally Claude Design editor props). */
export interface GameProps {
  /** Typing speed in ms per character. */
  textSpeed: number;
  /** Highlight the active speaker with a spotlight. */
  focusSpot: boolean;
  /** Add a CRT glow to the desk monitors. */
  crtGlow: boolean;
}

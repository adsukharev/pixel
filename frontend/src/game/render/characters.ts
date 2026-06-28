import { CAST } from "../cast";
import { TIMING } from "../constants";
import { clamp01, easeInOutQuad } from "../easing";
import type { CharDrawOptions, GamePhase } from "../types";

type Ctx = CanvasRenderingContext2D;

/** State the character renderer needs to read each frame. */
export interface CharFrame {
  phase: GamePhase;
  lineIndex: number;
  granted: boolean;
  /** Cast key of the speaker on the current line, or null when not in dialogue. */
  activeWho: string | null;
  /** Wall-clock seconds (performance.now()/1000). */
  t: number;
  /** When the current speaker last "hopped" (line change). */
  hopT: number;
  /** When the `intro` phase started (for the walk-in). */
  introT0: number;
}

/** Resolved x positions + walk flags for the suits during the walk-in. */
export interface IntroPos {
  chadX: number;
  jessX: number;
  walkChad: boolean;
  walkJess: boolean;
}

/** Compute Chad & Jessica positions as they stride in from off-screen. */
export function introPos(phase: GamePhase, introT0: number, t: number): IntroPos {
  const base: IntroPos = { chadX: 106, jessX: 196, walkChad: false, walkJess: false };
  if (phase !== "intro") return base;
  const e = t - introT0;
  const { INTRO_A: A, INTRO_W: W } = TIMING;
  const cp = clamp01((e - A) / W);
  const jp = clamp01((e - A - 0.5) / W);
  return {
    chadX: Math.round(300 + (106 - 300) * easeInOutQuad(cp)),
    jessX: Math.round(338 + (196 - 338) * easeInOutQuad(jp)),
    walkChad: cp > 0 && cp < 1,
    walkJess: jp > 0 && jp < 1,
  };
}

/** Draw a single pixel-art cast member. */
export function drawChar(ctx: Ctx, key: string, opts: CharDrawOptions, frame: CharFrame): void {
  const c = CAST[key];
  const t = frame.t;
  const dialog = (frame.phase === "dialog" || frame.phase === "analyst") && !frame.granted;
  const active = dialog && frame.activeWho === key;
  const walk = !!opts.walk;
  const mopping = !!opts.mopping;
  const s = c.s;
  const ox = opts.x != null ? opts.x : c.x;
  const baseTop = c.feetY - 28 * s;

  let yo: number;
  if (walk) {
    yo = -Math.abs(Math.sin(t * 9 + c.phase)) * 2;
  } else if (mopping) {
    yo = Math.sin(t * 3.2) * 1;
  } else if (active) {
    yo = Math.sin(t * 5.5 + c.phase) * 1.3;
    const hp = t - frame.hopT;
    if (hp >= 0 && hp < 0.42) yo -= Math.sin((hp / 0.42) * Math.PI) * 5;
  } else {
    yo = Math.sin(t * 2.0 + c.phase) * 0.6;
  }
  yo = Math.round(yo);

  ctx.fillStyle = "rgba(18,11,6,0.32)";
  ctx.beginPath();
  ctx.ellipse(ox + 8 * s, c.feetY + 1, 7.5 * s, 2.4 * s, 0, 0, 6.2832);
  ctx.fill();

  const top = baseTop + yo;
  const o = c.opts;
  const pal = c.pal;
  const P = (lx: number, ly: number, lw: number, lh: number, col: string) => {
    const x0 = Math.round(ox + lx * s);
    const y0 = Math.round(top + ly * s);
    const x1 = Math.round(ox + (lx + lw) * s);
    const y1 = Math.round(top + (ly + lh) * s);
    ctx.fillStyle = col;
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  };
  const sx = (lx: number) => Math.round(ox + lx * s);
  const sy = (ly: number) => Math.round(top + ly * s);

  P(3, 1, 10, 5, pal.hair);
  if (o.longHair) {
    P(2, 5, 2, 10, pal.hair);
    P(12, 5, 2, 10, pal.hair);
  }
  P(4, 5, 8, 6, pal.skin);
  P(4, 5, 8, 1, pal.hair);
  if (o.slick) {
    P(4, 5, 4, 1, pal.skin);
    P(4, 6, 1, 1, pal.hair);
  }
  P(3, 7, 1, 2, pal.skin);
  P(12, 7, 1, 2, pal.skin);
  P(5, 8, 1, 1, "#20180f");
  P(10, 8, 1, 1, "#20180f");
  if (o.glasses) {
    P(4, 8, 3, 1, "#15151b");
    P(9, 8, 3, 1, "#15151b");
    P(7, 8, 2, 1, "#15151b");
  }
  P(6, 10, 4, 1, pal.skinSh);
  P(6, 11, 4, 1, pal.skin);
  P(2, 12, 12, 8, pal.suit);
  P(2, 12, 2, 8, pal.suitSh);
  P(12, 12, 2, 8, pal.suitSh);
  P(6, 12, 4, 2, pal.shirt);
  P(7, 12, 2, 5, pal.tie || pal.shirt);
  P(5, 13, 1, 4, pal.suitSh);
  P(10, 13, 1, 4, pal.suitSh);
  if (mopping) {
    P(2, 18, 2, 2, pal.skin);
    P(11, 14, 2, 2, pal.skin);
  } else {
    P(2, 18, 2, 2, pal.skin);
    P(12, 18, 2, 2, pal.skin);
  }
  if (o.crossed && !walk) {
    P(3, 15, 10, 2, pal.suitSh);
    P(3, 15, 10, 1, pal.suit);
    P(3, 16, 2, 2, pal.skin);
    P(11, 16, 2, 2, pal.skin);
  }
  const stride = walk ? Math.round(Math.sin(t * 9 + c.phase) * 2) : 0;
  if (o.skirt) {
    P(4, 20, 8, 5, pal.suit);
    P(4, 20, 8, 1, pal.suitSh);
    P(5 - stride, 25, 2, 3, pal.skin);
    P(9 + stride, 25, 2, 3, pal.skin);
    P(5 - stride, 27, 3, 1, pal.shoe);
    P(9 + stride, 27, 3, 1, pal.shoe);
  } else {
    P(3 - stride, 20, 5, 6, pal.pants);
    P(8 + stride, 20, 5, 6, pal.pants);
    P(3 - stride, 26, 4, 2, pal.shoe);
    P(8 + stride, 26, 4, 2, pal.shoe);
  }
  if (mopping) {
    const sweep = Math.round(Math.sin(t * 3.2) * 7);
    const hx = sx(12);
    const hy = sy(14);
    const mx = sx(16) + sweep;
    const my = c.feetY + 2;
    ctx.strokeStyle = "#6f4f2c";
    ctx.lineWidth = Math.max(2, Math.round(s * 0.7));
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(mx, my - 3);
    ctx.stroke();
    ctx.fillStyle = "#d9d2bd";
    ctx.fillRect(mx - Math.round(s * 2.2), my - 3, Math.round(s * 4.4), Math.round(s * 1.6));
    ctx.fillStyle = "#c2b9a2";
    ctx.fillRect(mx - Math.round(s * 2.2), my - 1, Math.round(s * 4.4), Math.round(s * 1));
    ctx.fillStyle = "rgba(150,180,200,0.16)";
    ctx.beginPath();
    ctx.ellipse(mx, my + 2, s * 3.6, s * 1.2, 0, 0, 6.2832);
    ctx.fill();
  } else if (opts.mop != null ? opts.mop : o.mop) {
    P(13, 3, 1, 20, "#6f4f2c");
    P(11, 1, 5, 3, "#d9d2bd");
    P(11, 3, 5, 2, "#c2b9a2");
  }
}

/** Warm spotlight cast on the active speaker (at `ox`, defaulting to its resting x). */
export function drawSpot(ctx: Ctx, key: string, ox = CAST[key].x): void {
  const c = CAST[key];
  const cx = ox + 8 * c.s;
  const cy = c.feetY - 13 * c.s;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 17 * c.s);
  g.addColorStop(0, "rgba(255,208,135,0.16)");
  g.addColorStop(1, "rgba(255,208,135,0)");
  ctx.fillStyle = g;
  ctx.fillRect(cx - 18 * c.s, cy - 18 * c.s, 36 * c.s, 36 * c.s);
  ctx.restore();
}

/** Bouncing arrow marking who is currently speaking (at `ox`, defaulting to its resting x). */
export function drawIndicator(ctx: Ctx, key: string, t: number, ox = CAST[key].x): void {
  const c = CAST[key];
  const cx = Math.round(ox + 8 * c.s);
  const by = Math.round(c.feetY - 28 * c.s - 7 - Math.abs(Math.sin(t * 4)) * 3);
  ctx.fillStyle = c.pal.accent;
  ctx.fillRect(cx - 3, by, 7, 1);
  ctx.fillRect(cx - 2, by + 1, 5, 1);
  ctx.fillRect(cx - 1, by + 2, 3, 1);
  ctx.fillRect(cx, by + 3, 1, 1);
}

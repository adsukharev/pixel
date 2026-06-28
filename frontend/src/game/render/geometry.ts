import { ROOM } from "../constants";

type Pt = [number, number];
type Quad = [Pt, Pt, Pt, Pt];

/**
 * Perspective helper: given an x at strip-y `y0`, return the x where a vertical
 * line through it would sit at strip-y `yt`, converging toward the vanishing point.
 */
export function conv(x: number, y0: number, yt: number): number {
  const t = (y0 - yt) / (y0 - ROOM.VP[1]);
  return x + (ROOM.VP[0] - x) * t;
}

/** Bilinearly interpolate a point inside a quad `Q` at parametric (u, v). */
export function qpt(Q: Quad, u: number, v: number): Pt {
  const tx = Q[0][0] + (Q[1][0] - Q[0][0]) * u;
  const ty = Q[0][1] + (Q[1][1] - Q[0][1]) * u;
  const bx = Q[3][0] + (Q[2][0] - Q[3][0]) * u;
  const by = Q[3][1] + (Q[2][1] - Q[3][1]) * u;
  return [tx + (bx - tx) * v, ty + (by - ty) * v];
}

/** Extract a sub-quad from `Q` between parametric corners (u0,v0)-(u1,v1). */
export function sub(Q: Quad, u0: number, v0: number, u1: number, v1: number): Quad {
  return [qpt(Q, u0, v0), qpt(Q, u1, v0), qpt(Q, u1, v1), qpt(Q, u0, v1)];
}

/** Fill a polygon. */
export function poly(ctx: CanvasRenderingContext2D, pts: Pt[], col: string): void {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

/** Stroke a 1px-aligned line segment. */
export function seg(ctx: CanvasRenderingContext2D, a: Pt, b: Pt, col: string, w = 1): void {
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(a[0] + 0.5, a[1] + 0.5);
  ctx.lineTo(b[0] + 0.5, b[1] + 0.5);
  ctx.stroke();
}

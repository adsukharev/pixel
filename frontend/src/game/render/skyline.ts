import { now } from "../easing";
import type { Building } from "./scene";

/** Draw the warm-dusk parallax skyline clipped into the office window bank. */
export function drawSkyline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bld: Building[],
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, "#37324e");
  g.addColorStop(0.45, "#6f5158");
  g.addColorStop(0.74, "#c2895a");
  g.addColorStop(1, "#e6b878");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  const sg = ctx.createRadialGradient(x + w * 0.52, y + h * 0.96, 2, x + w * 0.52, y + h * 0.96, h * 0.85);
  sg.addColorStop(0, "rgba(255,214,148,0.55)");
  sg.addColorStop(1, "rgba(255,214,148,0)");
  ctx.fillStyle = sg;
  ctx.fillRect(x, y, w, h);

  const t = now();
  const baseY = y + h;
  bld.forEach((b) => {
    const bx = x + b.x * w;
    const bw = Math.max(2, b.w * w);
    const bh = b.h * h;
    ctx.fillStyle = b.col;
    ctx.fillRect(Math.round(bx), Math.round(baseY - bh), Math.ceil(bw), Math.ceil(bh));
    ctx.fillStyle = "rgba(225,150,90,0.30)";
    ctx.fillRect(Math.round(bx), Math.round(baseY - bh), 1, Math.ceil(bh));
    b.wins.forEach((wn) => {
      let on = true;
      if (wn.flick) on = Math.sin(t * 3 + wn.ph) > -0.2;
      if (on) {
        ctx.fillStyle = "#ffd587";
        ctx.fillRect(Math.round(bx + wn.x * bw), Math.round(baseY - bh + wn.y * bh), 1, 1);
      }
    });
  });
  ctx.restore();
}

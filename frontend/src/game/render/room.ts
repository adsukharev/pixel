import { ROOM } from "../constants";
import { now } from "../easing";
import { conv, poly, seg } from "./geometry";
import { drawSkyline } from "./skyline";
import type { Scene } from "./scene";

type Ctx = CanvasRenderingContext2D;

// ---------------------------------------------------------------- ceiling
export function drawCeiling(ctx: Ctx): void {
  const cy = ROOM.CEY;
  ctx.fillStyle = "#c4bfb6";
  ctx.fillRect(0, 0, 270, cy);
  // converging grid + depth lines
  [-10, 30, 70, 110, 150, 190, 230, 280].forEach((x) => seg(ctx, [x, 0], [conv(x, 0, cy), cy], "#aaa498", 1));
  [Math.round(cy * 0.4), Math.round(cy * 0.72)].forEach((y) => seg(ctx, [0, y], [270, y], "#aaa498", 1));
  // 3 recessed light troughs receding to VP
  [60, 135, 210].forEach((cx) => {
    poly(ctx, [[cx - 18, 0], [cx + 18, 0], [conv(cx + 11, 0, cy), cy], [conv(cx - 11, 0, cy), cy]], "#948e84");
    poly(ctx, [[cx - 13, 0], [cx + 13, 0], [conv(cx + 8, 0, cy), cy], [conv(cx - 8, 0, cy), cy]], "#fff4d6");
  });
  // ceiling vent
  ctx.fillStyle = "#a39d92";
  ctx.fillRect(96, 10, 30, 12);
  ctx.fillStyle = "#8b857a";
  for (let vx = 98; vx < 124; vx += 3) ctx.fillRect(vx, 11, 1, 10);
  // sprinkler dots + exit sign
  ctx.fillStyle = "#7a7468";
  [40, 150, 230].forEach((sx) => ctx.fillRect(sx, Math.round(cy * 0.55), 2, 2));
  ctx.fillStyle = "#2c3a2c";
  ctx.fillRect(232, cy - 12, 30, 9);
  ctx.fillStyle = "#54d06a";
  ctx.fillRect(234, cy - 10, 26, 5);
  // crown shadow at wall join
  ctx.fillStyle = "#7a7468";
  ctx.fillRect(0, cy - 1, 270, 1);
}

// ---------------------------------------------------------------- back wall
export function drawBackWall(ctx: Ctx, scene: Scene): void {
  const wTop = ROOM.CEY;
  const wBot = ROOM.FLY;
  ctx.fillStyle = "#8d8073";
  ctx.fillRect(0, wTop, 270, wBot - wTop);
  ctx.fillStyle = "#9c8f80";
  ctx.fillRect(0, wTop, 270, 3);
  ctx.fillStyle = "#6f6357";
  ctx.fillRect(0, wBot - 5, 270, 5);
  // subtle wall sheen
  ctx.fillStyle = "rgba(255,245,225,0.04)";
  ctx.fillRect(42, wTop + 4, 164, 30);

  // --- left bookshelf ---
  ctx.fillStyle = "#3a2c1e";
  ctx.fillRect(2, 108, 34, 42);
  ctx.fillStyle = "#5a4632";
  ctx.fillRect(4, 110, 30, 38);
  ctx.fillStyle = "#3a2c1e";
  ctx.fillRect(4, 126, 30, 2);
  const bcol = ["#9a3b32", "#caa23c", "#3f6b8a", "#5a7d4a", "#7a5a8a", "#b5713a"];
  let bi = 0;
  for (let bx = 6; bx < 33; bx += 4) {
    ctx.fillStyle = bcol[bi % 6];
    ctx.fillRect(bx, 113, 3, 12);
    bi++;
  }
  bi = 2;
  for (let bx = 6; bx < 33; bx += 4) {
    ctx.fillStyle = bcol[bi % 6];
    ctx.fillRect(bx, 130, 3, 15);
    bi++;
  }
  // cabinet under shelf
  ctx.fillStyle = "#6a5238";
  ctx.fillRect(2, 150, 34, 55);
  ctx.fillStyle = "#5a4632";
  ctx.fillRect(2, 150, 34, 2);
  ctx.fillRect(18, 150, 1, 55);
  ctx.fillStyle = "#cdbf9f";
  ctx.fillRect(14, 176, 3, 4);
  ctx.fillRect(21, 176, 3, 4);
  // clock above bookshelf
  drawClock(ctx, 19, 100);

  // --- windows (wide bank) ---
  const wx = 42;
  const wy = 100;
  const ww = 164;
  const wh = 76;
  ctx.fillStyle = "#2c241d";
  ctx.fillRect(wx - 3, wy - 3, ww + 6, wh + 6);
  drawSkyline(ctx, wx, wy, ww, wh, scene.bld);
  ctx.fillStyle = "rgba(255,242,214,0.07)";
  ctx.fillRect(wx, wy, ww, Math.round(wh * 0.42));
  ctx.fillStyle = "#2c241d";
  for (let k = 1; k < 4; k++) ctx.fillRect(wx + Math.round((ww * k) / 4) - 1, wy, 2, wh);
  ctx.fillRect(wx, wy + Math.round(wh / 2) - 1, ww, 2);
  ctx.fillStyle = "#6f6357";
  ctx.fillRect(wx - 5, wy + wh + 2, ww + 10, 4); // sill

  // --- credenza under windows ---
  const cdx = 44;
  const cdy = 182;
  const cdw = 160;
  const cdh = 23;
  ctx.fillStyle = "#6e421f";
  ctx.fillRect(cdx, cdy, cdw, cdh);
  ctx.fillStyle = "#7a4a2b";
  ctx.fillRect(cdx, cdy, cdw, 4);
  ctx.fillStyle = "#5d3819";
  for (let dx = cdx + 40; dx < cdx + cdw; dx += 40) ctx.fillRect(dx, cdy + 4, 1, cdh - 4);
  ctx.fillStyle = "#cdbf9f";
  for (let hx = cdx + 16; hx < cdx + cdw; hx += 40) ctx.fillRect(hx, cdy + 12, 6, 2);
  // objects on credenza (near window)
  drawDeskPlant(ctx, 56, 182);
  drawBooks(ctx, 84, 182);
  drawGlobe(ctx, 116, 182);
  drawPhone(ctx, 148, 182);
  drawDeskPlant(ctx, 192, 182);
  // sticky notes on wall beside window
  ctx.fillStyle = "#e8d36a";
  ctx.fillRect(210, 150, 9, 9);
  ctx.fillStyle = "#7fb0d6";
  ctx.fillRect(222, 154, 9, 9);

  // --- meeting room door (right) ---
  ctx.fillStyle = "#3a2c1e";
  ctx.fillRect(232, 94, 34, 112);
  ctx.fillStyle = "#6a5238";
  ctx.fillRect(235, 98, 28, 108);
  ctx.fillStyle = "#5a4632";
  ctx.fillRect(235, 98, 28, 2);
  ctx.fillStyle = "#3a4a52";
  ctx.fillRect(240, 108, 18, 24);
  ctx.fillStyle = "rgba(180,205,225,0.30)";
  ctx.fillRect(240, 108, 18, 11);
  ctx.fillStyle = "#cdbf9f";
  ctx.fillRect(238, 150, 3, 6);
  // sign
  ctx.fillStyle = "#cdbf9f";
  ctx.fillRect(236, 138, 26, 8);
  ctx.fillStyle = "#5a4e3c";
  ctx.fillRect(238, 140, 22, 1);
  ctx.fillRect(238, 142, 22, 1);
  ctx.fillRect(238, 144, 15, 1);
}

function drawDeskPlant(ctx: Ctx, cx: number, by: number): void {
  ctx.fillStyle = "#8a4f2a";
  ctx.fillRect(cx - 3, by - 5, 7, 5);
  ctx.fillStyle = "#9c5e34";
  ctx.fillRect(cx - 3, by - 5, 7, 1);
  ctx.fillStyle = "#3f6b3a";
  ctx.fillRect(cx - 1, by - 12, 3, 7);
  ctx.fillRect(cx - 4, by - 9, 3, 5);
  ctx.fillRect(cx + 2, by - 10, 3, 6);
  ctx.fillStyle = "#558a4a";
  ctx.fillRect(cx, by - 12, 1, 4);
  ctx.fillRect(cx + 3, by - 10, 1, 4);
}

function drawBooks(ctx: Ctx, cx: number, by: number): void {
  ctx.fillStyle = "#9a3b32";
  ctx.fillRect(cx - 5, by - 4, 11, 4);
  ctx.fillStyle = "#caa23c";
  ctx.fillRect(cx - 4, by - 7, 10, 3);
  ctx.fillStyle = "#3f6b8a";
  ctx.fillRect(cx - 3, by - 10, 8, 3);
}

function drawGlobe(ctx: Ctx, cx: number, by: number): void {
  ctx.fillStyle = "#7a5a3a";
  ctx.fillRect(cx - 1, by - 4, 2, 4);
  ctx.fillStyle = "#2f6d8a";
  ctx.beginPath();
  ctx.arc(cx, by - 9, 5, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = "#3f9a5e";
  ctx.fillRect(cx - 3, by - 11, 3, 2);
  ctx.fillRect(cx + 1, by - 8, 2, 3);
  ctx.fillRect(cx - 1, by - 6, 2, 1);
  ctx.fillStyle = "#9c7a3a";
  ctx.fillRect(cx - 6, by - 9, 1, 1);
  ctx.fillRect(cx + 5, by - 9, 1, 1);
}

function drawPhone(ctx: Ctx, cx: number, by: number): void {
  ctx.fillStyle = "#23201d";
  ctx.fillRect(cx - 5, by - 4, 11, 4);
  ctx.fillStyle = "#2e2a26";
  ctx.fillRect(cx - 6, by - 7, 13, 3);
  ctx.fillStyle = "#15120f";
  ctx.fillRect(cx - 6, by - 8, 3, 1);
  ctx.fillRect(cx + 4, by - 8, 3, 1);
}

function drawClock(ctx: Ctx, cx: number, cy: number): void {
  ctx.fillStyle = "#23201a";
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = "#efe9da";
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, 6.2832);
  ctx.fill();
  ctx.fillStyle = "#23201a";
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * 6.2832;
    ctx.fillRect(Math.round(cx + Math.cos(a) * 4.2), Math.round(cy + Math.sin(a) * 4.2), 1, 1);
  }
  const m = now() * 0.35;
  ctx.strokeStyle = "#23201a";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(m - 1.57) * 3.4, cy + Math.sin(m - 1.57) * 3.4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(m * 8 - 1.57) * 2.4, cy + Math.sin(m * 8 - 1.57) * 2.4);
  ctx.stroke();
}

// ---------------------------------------------------------------- floor
export function drawFloor(ctx: Ctx): void {
  const fy = ROOM.FLY;
  ctx.fillStyle = "#7c6b54";
  ctx.fillRect(0, fy, 270, 480 - fy);
  // converging lines to VP
  [-40, 20, 80, 135, 190, 250, 310].forEach((x) => seg(ctx, [x, 480], [conv(x, 480, fy), fy], "#6b5a44", 1));
  // depth lines (closer together toward back)
  [0.12, 0.28, 0.48, 0.72].forEach((p) => {
    const y = Math.round(fy + (480 - fy) * p);
    seg(ctx, [0, y], [270, y], "#6b5a44", 1);
  });
  ctx.fillStyle = "#352a1f";
  ctx.fillRect(0, fy, 270, 2); // baseboard
  // rug under foreground
  ctx.fillStyle = "#5b4634";
  ctx.fillRect(20, 300, 230, 150);
  ctx.fillStyle = "#6d5440";
  ctx.fillRect(20, 300, 230, 3);
  ctx.fillStyle = "#4a3526";
  ctx.fillRect(20, 447, 230, 3);
  // cable on floor (janitor's gripe)
  ctx.strokeStyle = "#1c1814";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(118, 250);
  ctx.quadraticCurveTo(150, 268, 128, 290);
  ctx.stroke();
}

// ---------------------------------------------------------------- furniture
export function drawPlant(ctx: Ctx, cx: number, by: number): void {
  ctx.fillStyle = "#3a2c20";
  ctx.fillRect(cx - 6, by - 7, 12, 9);
  ctx.fillStyle = "#4a3828";
  ctx.fillRect(cx - 6, by - 7, 12, 2);
  ctx.fillStyle = "#3f6b3a";
  ctx.fillRect(cx - 2, by - 24, 4, 18);
  ctx.fillRect(cx - 6, by - 18, 3, 13);
  ctx.fillRect(cx + 3, by - 20, 3, 15);
  ctx.fillStyle = "#558a4a";
  ctx.fillRect(cx - 1, by - 24, 2, 9);
  ctx.fillRect(cx + 4, by - 20, 2, 9);
}

export function drawCooler(ctx: Ctx, cx: number, by: number): void {
  ctx.fillStyle = "#cfe2ec";
  ctx.fillRect(cx - 6, by - 22, 13, 13);
  ctx.fillStyle = "#a9c9dc";
  ctx.fillRect(cx - 6, by - 22, 13, 2);
  ctx.fillRect(cx + 4, by - 22, 3, 13);
  ctx.fillStyle = "#e4ddd0";
  ctx.fillRect(cx - 7, by - 9, 15, 18);
  ctx.fillStyle = "#cfc6b6";
  ctx.fillRect(cx - 7, by - 9, 15, 2);
  ctx.fillStyle = "#3a6e8a";
  ctx.fillRect(cx - 4, by - 1, 3, 2);
  ctx.fillStyle = "#a83229";
  ctx.fillRect(cx + 2, by - 1, 3, 2);
}

function drawChart(ctx: Ctx, x: number, y: number, w: number, h: number, trend: "up" | "down"): void {
  const heights = trend === "up" ? [3, 5, 4, 7, 6, 9] : [9, 7, 8, 5, 6, 3];
  const step = Math.floor(w / 6);
  for (let i = 0; i < 6; i++) {
    const cx = x + i * step;
    const bh = heights[i];
    const top = y + h - bh;
    ctx.fillStyle = "#243a2e";
    ctx.fillRect(cx + 1, y, 1, h);
    const up = i === 0 ? trend === "up" : heights[i] >= heights[i - 1];
    ctx.fillStyle = up ? "#5fd07a" : "#e0584f";
    ctx.fillRect(cx, top, 3, bh);
  }
}

function drawMonitorAt(ctx: Ctx, cx: number, by: number, trend: "up" | "down", crtGlow: boolean): void {
  ctx.fillStyle = "#b3a78f";
  ctx.fillRect(cx - 2, by - 3, 4, 3);
  ctx.fillRect(cx - 6, by - 1, 12, 2);
  ctx.fillStyle = "#c9bfa8";
  ctx.fillRect(cx - 13, by - 21, 26, 18);
  ctx.fillStyle = "#ddd4bf";
  ctx.fillRect(cx - 13, by - 21, 26, 2);
  ctx.fillStyle = "#0a1014";
  ctx.fillRect(cx - 10, by - 18, 20, 12);
  drawChart(ctx, cx - 9, by - 17, 18, 10, trend);
  if (crtGlow) {
    ctx.fillStyle = trend === "up" ? "rgba(80,200,120,0.10)" : "rgba(220,80,80,0.10)";
    ctx.fillRect(cx - 10, by - 18, 20, 12);
  }
}

// ------------------------------------------------------- junior-analyst scene
/** A flickering terminal mid-session — your login, finally working. */
function drawTerminal(ctx: Ctx, cx: number, by: number, t: number): void {
  // stand
  ctx.fillStyle = "#23201d";
  ctx.fillRect(cx - 2, by - 3, 4, 3);
  ctx.fillRect(cx - 7, by - 1, 14, 2);
  // bezel
  ctx.fillStyle = "#1b1814";
  ctx.fillRect(cx - 16, by - 25, 32, 22);
  ctx.fillStyle = "#2a2620";
  ctx.fillRect(cx - 16, by - 25, 32, 2);
  // screen — flickers as it warms up
  const flick = 0.72 + 0.28 * Math.abs(Math.sin(t * 11.3) * Math.sin(t * 3.1));
  ctx.fillStyle = "#04140a";
  ctx.fillRect(cx - 13, by - 22, 26, 16);
  ctx.fillStyle = `rgba(60,200,110,${(0.12 * flick).toFixed(3)})`;
  ctx.fillRect(cx - 13, by - 22, 26, 16);
  // "logged in" session lines
  const g = `rgba(95,208,122,${flick.toFixed(3)})`;
  ctx.fillStyle = g;
  ctx.fillRect(cx - 11, by - 20, 22, 2); // title banner
  ctx.fillStyle = "#04140a";
  for (let lx = cx - 10; lx < cx + 10; lx += 3) ctx.fillRect(lx, by - 20, 1, 2); // glyph gaps
  ctx.fillStyle = g;
  ctx.fillRect(cx - 11, by - 15, 15, 1);
  ctx.fillRect(cx - 11, by - 12, 19, 1);
  ctx.fillRect(cx - 11, by - 9, 8, 1);
  if (Math.sin(t * 4) > 0) ctx.fillRect(cx - 1, by - 9, 3, 1); // blinking cursor
}

/** The "welcome aboard" cardboard box: name tag and a stale coffee mug. */
function drawWelcomeBox(ctx: Ctx, cx: number, by: number): void {
  // mug (to the left of the box)
  ctx.fillStyle = "#b5413a";
  ctx.fillRect(cx - 17, by - 6, 6, 6);
  ctx.fillStyle = "#7e2c27";
  ctx.fillRect(cx - 17, by - 6, 6, 1);
  ctx.fillStyle = "#2c211a";
  ctx.fillRect(cx - 16, by - 5, 4, 2); // stale coffee
  ctx.fillStyle = "#b5413a";
  ctx.fillRect(cx - 11, by - 5, 2, 3); // handle
  // box
  ctx.fillStyle = "#8a6a3f";
  ctx.fillRect(cx - 9, by - 9, 20, 9);
  ctx.fillStyle = "#9c7a4a";
  ctx.fillRect(cx - 9, by - 9, 20, 2);
  ctx.fillStyle = "#6f5230";
  ctx.fillRect(cx - 9, by - 1, 20, 1);
  ctx.fillStyle = "#cdbf9f";
  ctx.fillRect(cx - 1, by - 9, 4, 9); // tape seam
  // name tag standing up out of the box
  ctx.fillStyle = "#e8e0cc";
  ctx.fillRect(cx + 1, by - 17, 12, 7);
  ctx.fillStyle = "#9a3b32";
  ctx.fillRect(cx + 1, by - 17, 12, 2);
  ctx.fillStyle = "#5a4e3c";
  ctx.fillRect(cx + 3, by - 13, 8, 1);
  ctx.fillRect(cx + 3, by - 11, 5, 1);
}

/** Cooler drop-ceiling for the trading floor (bluer cast than the office). */
export function drawAnalystCeiling(ctx: Ctx): void {
  const cy = ROOM.CEY;
  ctx.fillStyle = "#aeb6c2";
  ctx.fillRect(0, 0, 270, cy);
  [-10, 30, 70, 110, 150, 190, 230, 280].forEach((x) => seg(ctx, [x, 0], [conv(x, 0, cy), cy], "#98a0ad", 1));
  [Math.round(cy * 0.4), Math.round(cy * 0.72)].forEach((y) => seg(ctx, [0, y], [270, y], "#98a0ad", 1));
  // cool-white LED troughs receding to the VP
  [60, 135, 210].forEach((cx) => {
    poly(ctx, [[cx - 18, 0], [cx + 18, 0], [conv(cx + 11, 0, cy), cy], [conv(cx - 11, 0, cy), cy]], "#7f8895");
    poly(ctx, [[cx - 13, 0], [cx + 13, 0], [conv(cx + 8, 0, cy), cy], [conv(cx - 8, 0, cy), cy]], "#e7f1ff");
  });
  ctx.fillStyle = "#6f7682";
  ctx.fillRect(0, cy - 1, 270, 1);
}

/** A scrolling ticker-tape strip of green/red price chips. */
function drawTicker(ctx: Ctx, x: number, y: number, w: number, t: number): void {
  ctx.fillStyle = "#04070c";
  ctx.fillRect(x, y, w, 8);
  const span = 30;
  const off = (t * 16) % span;
  const base = Math.floor((t * 16) / span);
  for (let i = -1; i <= w / span + 1; i++) {
    const cx = Math.round(x + 4 + i * span - off);
    if (cx > x + w - 4) continue;
    const idx = i + base;
    const up = idx % 3 !== 0;
    ctx.fillStyle = "#69737f";
    ctx.fillRect(cx, y + 2, 7, 4); // symbol glyph
    ctx.fillStyle = up ? "#5fd07a" : "#e0584f";
    ctx.fillRect(cx + 9, y + 2, 8, 4); // price glyph
    ctx.fillRect(cx + 18, y + (up ? 2 : 4), 3, 2); // up/down tick
  }
}

/** The big live market board: ticker, a streaming chart, and a stat column. */
function drawMarketBoard(ctx: Ctx, t: number): void {
  const bx = 22;
  const by = 102;
  const bw = 176;
  const bh = 74;
  ctx.fillStyle = "#10141b";
  ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4); // bezel
  ctx.fillStyle = "#070b11";
  ctx.fillRect(bx, by, bw, bh); // screen

  drawTicker(ctx, bx + 3, by + 3, bw - 6, t);

  // streaming line chart (left ~2/3)
  const cx0 = bx + 6;
  const cx1 = bx + Math.round(bw * 0.62);
  const cy0 = by + 18;
  const cy1 = by + bh - 6;
  for (let g = 0; g <= 3; g++) {
    const gy = Math.round(cy0 + ((cy1 - cy0) * g) / 3);
    seg(ctx, [cx0, gy], [cx1, gy], "#19212e", 1);
  }
  const mid = (cy0 + cy1) / 2;
  ctx.strokeStyle = "#5fd07a";
  ctx.lineWidth = 1;
  ctx.beginPath();
  const N = 44;
  for (let i = 0; i <= N; i++) {
    const p = i / N;
    const px = cx0 + (cx1 - cx0) * p;
    const py = mid - Math.sin(p * 6.5 + t * 1.2) * 6 - p * 9 + Math.sin(p * 22 - t * 2.4) * 2;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  // leading dot
  const ex = cx1;
  const ey = mid - Math.sin(6.5 + t * 1.2) * 6 - 9 + Math.sin(22 - t * 2.4) * 2;
  ctx.fillStyle = "#9bf0b3";
  ctx.fillRect(Math.round(ex) - 1, Math.round(ey) - 1, 2, 2);

  // stat column (right)
  const sx0 = cx1 + 8;
  const sx1 = bx + bw - 6;
  for (let r = 0; r < 4; r++) {
    const ry = Math.round(cy0 + r * ((cy1 - cy0) / 4));
    ctx.fillStyle = "#2b3340";
    ctx.fillRect(sx0, ry, sx1 - sx0, 2); // label row
    const up = r % 2 === 0;
    const wobble = 0.05 * Math.sin(t * 1.5 + r);
    ctx.fillStyle = up ? "#5fd07a" : "#e0584f";
    ctx.fillRect(sx0, ry + 3, Math.round((sx1 - sx0) * ((up ? 0.66 : 0.42) + wobble)), 2); // value bar
  }
}

/** A glass-walled manager's office on the right side of the floor. */
function drawGlassOffice(ctx: Ctx): void {
  ctx.fillStyle = "#2b313c";
  ctx.fillRect(206, 98, 60, 112); // frame
  ctx.fillStyle = "#26425a";
  ctx.fillRect(210, 102, 52, 104); // glass
  ctx.fillStyle = "rgba(180,210,235,0.10)";
  ctx.fillRect(210, 102, 52, 42); // sheen
  ctx.fillStyle = "#1c2733";
  ctx.fillRect(214, 172, 44, 8); // a desk silhouette inside
  ctx.fillStyle = "#2b313c";
  ctx.fillRect(236, 102, 2, 104); // mullions
  ctx.fillRect(210, 150, 52, 2);
  ctx.fillStyle = "#cdd6e0";
  ctx.fillRect(232, 150, 3, 9); // door handle
}

/** The trading-floor back wall: market board, world clocks, glass office. */
export function drawAnalystWall(ctx: Ctx, t: number): void {
  const wTop = ROOM.CEY;
  const wBot = ROOM.FLY;
  ctx.fillStyle = "#3a4250";
  ctx.fillRect(0, wTop, 270, wBot - wTop);
  ctx.fillStyle = "#454e5e";
  ctx.fillRect(0, wTop, 270, 3);
  ctx.fillStyle = "#2b313c";
  ctx.fillRect(0, wBot - 5, 270, 5);

  drawMarketBoard(ctx, t);
  drawGlassOffice(ctx);

  // world clocks mounted below the board (NY / LON / TKO)
  [44, 84, 124].forEach((cx) => drawClock(ctx, cx, 192));
  ctx.fillStyle = "#cdd6e0";
  [44, 84, 124].forEach((cx) => ctx.fillRect(cx - 7, 199, 14, 1)); // little label plates
}

/** Cool carpet-tile floor for the trading floor — no janitor's cable here. */
export function drawAnalystFloor(ctx: Ctx): void {
  const fy = ROOM.FLY;
  ctx.fillStyle = "#4a5260";
  ctx.fillRect(0, fy, 270, 480 - fy);
  [-40, 20, 80, 135, 190, 250, 310].forEach((x) => seg(ctx, [x, 480], [conv(x, 480, fy), fy], "#3f4654", 1));
  [0.12, 0.28, 0.48, 0.72].forEach((p) => {
    const y = Math.round(fy + (480 - fy) * p);
    seg(ctx, [0, y], [270, y], "#3f4654", 1);
  });
  ctx.fillStyle = "#2b313c";
  ctx.fillRect(0, fy, 270, 2); // baseboard
}

/** Screen-y of the foreground (player) workstation row, where the perspective scale is 1.0. */
const PLAYER_ROW_Y = 256;
/** Perspective scale for a row at screen-y `by` — 1.0 at the player row, shrinking toward the VP. */
const rowScale = (by: number): number => (by - ROOM.VP[1]) / (PLAYER_ROW_Y - ROOM.VP[1]);
/** Converging lane: a foreground-space lateral offset `u` from centre maps to screen-x at row scale `s`. */
const laneX = (u: number, s: number): number => ROOM.VP[0] + u * s;

/**
 * The shared desk body — modesty panel, legs, desktop lip, and chair — drawn at depth
 * scale `sc` with half-width `hw`. Every workstation (including the player's) is built on
 * this, so they all read as the same piece of furniture, only smaller as they recede.
 * `by` is the top of the modesty panel; the desktop surface sits at `by - lip`.
 */
function drawDeskBody(ctx: Ctx, cx: number, by: number, hw: number, sc: number): void {
  const lip = Math.max(2, Math.round(6 * sc));
  const ext = Math.max(1, Math.round(2 * sc));
  const bodyH = Math.max(7, Math.round(28 * sc));
  const botH = Math.max(1, Math.round(4 * sc));
  // modesty panel (front face) + legs
  ctx.fillStyle = "#5d3819";
  ctx.fillRect(cx - hw, by, hw * 2, bodyH);
  ctx.fillStyle = "#4a2c13";
  const legInset = Math.round(hw * 0.55);
  const legW = Math.max(1, Math.round(2 * sc));
  [cx - legInset, cx + legInset].forEach((lx) => ctx.fillRect(Math.round(lx), by + 1, legW, bodyH - 1));
  ctx.fillRect(cx - hw, by + bodyH, hw * 2, botH); // bottom edge
  // desktop lip + highlight (overhangs the panel)
  ctx.fillStyle = "#7a4a2b";
  ctx.fillRect(cx - hw - ext, by - lip, hw * 2 + ext * 2, lip + 1);
  ctx.fillStyle = "#8a5a36";
  ctx.fillRect(cx - hw - ext, by - lip, hw * 2 + ext * 2, Math.max(1, Math.round(2 * sc)));
  // chair back, in front of the panel
  const chHalf = Math.round((16 * sc) / 2);
  ctx.fillStyle = "#2b313c";
  ctx.fillRect(cx - chHalf, by + Math.round(9 * sc), chHalf * 2, Math.max(4, Math.round(15 * sc)));
  ctx.fillStyle = "#3a4250";
  ctx.fillRect(cx - chHalf, by + Math.round(9 * sc), chHalf * 2, Math.max(1, Math.round(3 * sc)));
}

/** A monitor standing on a desktop surface at screen-y `sy`, scaled by `sc`. */
function drawDeskMonitor(ctx: Ctx, cx: number, sy: number, sc: number, trend: "up" | "down", glow: boolean): void {
  const mhalf = Math.max(2, Math.round((22 * sc) / 2));
  const mh = Math.max(5, Math.round(14 * sc));
  const standH = Math.max(1, Math.round(3 * sc));
  const top = sy - standH - mh;
  ctx.fillStyle = "#23201d";
  ctx.fillRect(cx - Math.max(1, Math.round(sc)), sy - standH, Math.max(2, Math.round(2 * sc)), standH + 1);
  ctx.fillStyle = "#15191f";
  ctx.fillRect(cx - mhalf - 1, top - 1, mhalf * 2 + 2, mh + 2);
  ctx.fillStyle = "#070b11";
  ctx.fillRect(cx - mhalf, top, mhalf * 2, mh);
  // sloped trend line — green up, red down
  ctx.strokeStyle = trend === "up" ? "#5fd07a" : "#e0584f";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - mhalf + 1, trend === "up" ? top + mh - 2 : top + 2);
  ctx.lineTo(cx + mhalf - 1, trend === "up" ? top + 2 : top + mh - 2);
  ctx.stroke();
  if (glow) {
    ctx.fillStyle = trend === "up" ? "rgba(80,200,120,0.10)" : "rgba(220,80,80,0.10)";
    ctx.fillRect(cx - mhalf, top, mhalf * 2, mh);
  }
}

/** A standard workstation — the same desk as the player's, just with a single monitor. */
function drawWorkstation(ctx: Ctx, cx: number, by: number, sc: number, trend: "up" | "down", glow: boolean): void {
  const hw = Math.max(7, Math.round((50 * sc) / 2));
  const lip = Math.max(2, Math.round(6 * sc));
  drawDeskBody(ctx, cx, by, hw, sc);
  drawDeskMonitor(ctx, cx, by - lip, sc, trend, glow);
}

/** The three columns shared by every row (left / centre / right), converging toward the VP. */
const POD_LANES = [-110, 0, 110];

/**
 * The two back rows of a 3×3 floor grid (the front row is the foreground bank). Each row
 * uses the same three columns, which converge toward the VP as they recede; every desk is
 * the same world size, so only its depth scale changes.
 */
export function drawTradingPods(ctx: Ctx, glow: boolean): void {
  [218, 236].forEach((by) => {
    const s = rowScale(by);
    POD_LANES.forEach((u, i) => drawWorkstation(ctx, Math.round(laneX(u, s)), by, s, i % 2 ? "up" : "down", glow));
  });
}

/** Foreground for the junior-analyst scene: a bank of desks — the centre one is yours. */
export function drawAnalystDesk(ctx: Ctx, crtGlow: boolean, t: number): void {
  const py = PLAYER_ROW_Y;
  // flanking workstations on the outer ±110 lane (continues the rows behind)
  drawWorkstation(ctx, Math.round(laneX(-110, 1)), py, 1, "down", crtGlow);
  drawWorkstation(ctx, Math.round(laneX(110, 1)), py, 1, "up", crtGlow);

  // --- your workstation (centre): the same desk, double-wide, with your kit on it ---
  drawDeskBody(ctx, 135, py, 43, 1);
  drawTerminal(ctx, 118, py - 6, t); // your terminal — logged in this time
  drawWelcomeBox(ctx, 158, py - 6); // the welcome box marks your spot
}

export function drawDesk(ctx: Ctx, crtGlow: boolean): void {
  // long head-on desk in mid-ground
  ctx.fillStyle = "#5d3819";
  ctx.fillRect(48, 238, 174, 28);
  ctx.fillStyle = "#7a4a2b";
  ctx.fillRect(46, 232, 178, 7);
  ctx.fillStyle = "#8a5a36";
  ctx.fillRect(46, 232, 178, 2);
  ctx.fillStyle = "#4a2c13";
  ctx.fillRect(48, 262, 174, 4);
  ctx.fillStyle = "#4a2c13";
  [104, 158].forEach((x) => ctx.fillRect(x, 239, 2, 27));
  // monitors on the desk
  ([[78, "down"], [135, "up"], [192, "up"]] as [number, "up" | "down"][]).forEach(([x, tr]) =>
    drawMonitorAt(ctx, x, 232, tr, crtGlow),
  );
}

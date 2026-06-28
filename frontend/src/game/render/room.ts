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

import { SCROLL0, SCROLL1, STREET, TIMING, TOWER } from "../constants";
import { easeInOutQuad } from "../easing";
import type { GamePhase } from "../types";
import type { PedSuit, Scene } from "./scene";

type Ctx = CanvasRenderingContext2D;

export interface ExtFrame {
  phase: GamePhase;
  exteriorT0: number;
  /** Wall-clock seconds. */
  t: number;
}

/** A single walking pedestrian on the plaza. */
function drawPed(
  ctx: Ctx,
  x: number,
  footY: number,
  s: number,
  p: PedSuit,
  dir: number,
  t: number,
  ph: number,
  bag: boolean,
): void {
  const sw = Math.sin(t * 7 + ph);
  const st = Math.round(sw * 2 * s);
  const top = Math.round(footY - 20 * s);
  const X = Math.round(x);
  const R = (lx: number, ly: number, lw: number, lh: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(X + Math.round(lx * s), top + Math.round(ly * s), Math.max(1, Math.round(lw * s)), Math.max(1, Math.round(lh * s)));
  };
  // shadow
  ctx.fillStyle = "rgba(16,12,9,0.30)";
  ctx.beginPath();
  ctx.ellipse(X + Math.round(3 * s), footY, Math.round(4.4 * s), Math.round(1.4 * s), 0, 0, 6.283);
  ctx.fill();
  // legs — thighs fixed, feet swing
  R(1.5, 13, 1.7, 6, p.pants);
  R(3.4, 13, 1.7, 6, p.pants);
  R(1.4 - (st < 0 ? -st : 0), 19, 2.3, 1.5, p.shoe);
  R(3.4 + (st > 0 ? st : 0), 19, 2.3, 1.5, p.shoe);
  // coat / torso
  R(0.8, 5.5, 5.1, 8.2, p.coat);
  R(0.8, 5.5, 1.5, 8.2, p.coatSh);
  R(2.5, 5.5, 1.7, 2.2, p.shirt);
  // arms
  R(0.1, 6.2, 1.3, 6.4, p.coatSh);
  R(5.4, 6.2, 1.3, 6.4, p.coat);
  // neck + head
  R(2.6, 4.2, 1.5, 1.6, p.skin);
  R(1.8, 1.7, 3, 2.9, p.skin);
  R(1.6, 0.4, 3.4, 1.7, p.hair);
  R(1.6, 1.5, 3.4, 0.7, p.hair);
  // briefcase
  if (bag) {
    const bx = dir > 0 ? 5.3 : -1.5;
    R(bx, 11, 2.1, 2.7, "#1b1610");
    R(bx, 11, 2.1, 0.6, "#2c2519");
  }
}

function drawPlanter(ctx: Ctx, x: number, y: number): void {
  ctx.fillStyle = "#2e2a24";
  ctx.fillRect(x, y, 13, 10);
  ctx.fillStyle = "#3a352d";
  ctx.fillRect(x, y, 13, 2);
  ctx.fillStyle = "#1f1c17";
  ctx.fillRect(x, y + 9, 13, 1);
  ctx.fillStyle = "#3f6b3a";
  ctx.fillRect(x + 1, y - 6, 5, 7);
  ctx.fillRect(x + 5, y - 8, 5, 9);
  ctx.fillRect(x + 9, y - 5, 3, 6);
  ctx.fillStyle = "#4f8048";
  ctx.fillRect(x + 3, y - 8, 3, 5);
  ctx.fillRect(x + 8, y - 5, 2, 4);
}

/**
 * Draw the exterior establishing shot — a crane-up the tower from the plaza to
 * floor 41. Calls `onFloor` with the current integer floor so the HUD can update.
 */
export function drawExterior(ctx: Ctx, scene: Scene, frame: ExtFrame, onFloor: (floor: number) => void): void {
  const t = frame.t;
  const e = frame.phase === "exterior" ? t - frame.exteriorT0 : -1;
  const { EXT_HOLD0, EXT_CLIMB } = TIMING;
  let prog: number;
  if (e < EXT_HOLD0) prog = 0;
  else if (e < EXT_HOLD0 + EXT_CLIMB) prog = easeInOutQuad((e - EXT_HOLD0) / EXT_CLIMB);
  else prog = 1;
  const scroll = SCROLL0 + (SCROLL1 - SCROLL0) * prog;
  const sy = (y: number) => Math.round(y - scroll);
  const x0 = TOWER.FACX0;
  const x1 = TOWER.FACX1;
  const w = x1 - x0;
  const colW = w / TOWER.COLS;

  // sky
  const g = ctx.createLinearGradient(0, 0, 0, 480);
  g.addColorStop(0, "#272340");
  g.addColorStop(0.46, "#574258");
  g.addColorStop(0.74, "#aa6c4d");
  g.addColorStop(1, "#e2a566");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 270, 480);
  // stars (only meaningful high up)
  scene.extStars.forEach((s) => {
    const yy = Math.round(s.y - scroll * 0.18);
    if (yy >= 0 && yy < 210) {
      ctx.fillStyle = "rgba(255,250,235," + (0.4 + 0.4 * Math.sin(t * 2 + s.ph)).toFixed(2) + ")";
      ctx.fillRect(s.x, yy, 1, 1);
    }
  });
  // distant skyline behind tower, anchored high in the strip
  const hb = Math.round(300 - scroll * 0.92);
  scene.extBg.forEach((b) => {
    ctx.fillStyle = b.c;
    ctx.fillRect(b.x, hb - b.h, b.w, b.h + 700);
    ctx.fillStyle = "rgba(232,194,103,0.5)";
    for (let wy = hb - b.h + 4; wy < hb - 2; wy += 7) {
      for (let wx = b.x + 2; wx < b.x + b.w - 1; wx += 5) {
        if ((wx * 7 + wy * 3) % 11 < 5 && wy >= 0 && wy < 260) ctx.fillRect(wx, wy, 1, 1);
      }
    }
  });

  // ---- main tower ----
  const topY = sy(0);
  const botY = sy(STREET);
  ctx.fillStyle = "#3b4858";
  ctx.fillRect(x0, Math.max(topY, -2), w, Math.min(botY, 482) - Math.max(topY, -2));
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.fillRect(x0, Math.max(topY, -2), 4, Math.min(botY, 482) - Math.max(topY, -2));
  ctx.fillStyle = "rgba(0,0,0,0.20)";
  ctx.fillRect(x1 - 7, Math.max(topY, -2), 7, Math.min(botY, 482) - Math.max(topY, -2));
  ctx.fillStyle = "#33414f";
  for (let c = 1; c < TOWER.COLS; c++) {
    ctx.fillRect(Math.round(x0 + c * colW) - 1, Math.max(topY, -2), 1, Math.min(botY, 482) - Math.max(topY, -2));
  }

  // roof
  if (sy(0) < 482) {
    ctx.fillStyle = "#222b35";
    ctx.fillRect(x0, sy(0), w, TOWER.ROOFH);
    ctx.fillStyle = "#2c3744";
    ctx.fillRect(x0 - 5, sy(0) - 9, w + 10, 9);
    ctx.fillStyle = "#1b222b";
    ctx.fillRect(Math.round(x0 + w / 2 - 12), sy(0) - 21, 24, 12);
    ctx.fillStyle = "#0e1318";
    ctx.fillRect(Math.round(x0 + w / 2 - 1), sy(0) - 40, 2, 19);
    ctx.fillStyle = Math.sin(t * 4) > 0 ? "#ff5a4a" : "#5a1d18";
    ctx.fillRect(Math.round(x0 + w / 2 - 1), sy(0) - 43, 2, 3);
  }

  // windows
  for (let f = 1; f <= TOWER.FLOORS; f++) {
    const fy = TOWER.ROOFH + (TOWER.FLOORS - f) * TOWER.FH;
    const Y = sy(fy);
    if (Y < -TOWER.FH || Y > 482) continue;
    ctx.fillStyle = "#2a3744";
    ctx.fillRect(x0, Y, w, 2);
    const hl = f === 41;
    for (let c = 0; c < TOWER.COLS; c++) {
      const wx = Math.round(x0 + c * colW + 3);
      const ww = Math.round(colW - 6);
      const wy = Y + 5;
      const wh = TOWER.FH - 9;
      const cell = scene.winLit[f - 1][c];
      let lit = cell.lit;
      if (cell.flick) lit = Math.sin(t * 3 + cell.ph) > -0.3;
      if (hl) {
        ctx.fillStyle = Math.sin(t * 6 + c) > -0.5 ? "#ffd673" : "#caa23c";
      } else {
        ctx.fillStyle = lit ? (cell.warm ? "#e8c267" : "#bcd2e6") : "#1b2530";
      }
      ctx.fillRect(wx, wy, ww, wh);
      if (lit && !hl) {
        ctx.fillStyle = "rgba(255,255,255,0.10)";
        ctx.fillRect(wx, wy, ww, 1);
      }
    }
    if (hl) {
      ctx.fillStyle = "#e0a23b";
      ctx.fillRect(x0 - 3, Y - 4, w + 6, 3);
      ctx.fillStyle = "#7e5614";
      ctx.fillRect(x0 - 3, Y - 1, w + 6, 1);
    }
  }

  // ---- plaza + entrance ----
  const stY = sy(STREET);
  if (stY < 500) {
    // stone plaza (no road)
    ctx.fillStyle = "#8e887b";
    ctx.fillRect(0, stY, 270, 480 - stY);
    ctx.fillStyle = "#9d978a";
    ctx.fillRect(0, stY, 270, 2);
    ctx.fillStyle = "#7d776a";
    ctx.fillRect(0, stY + 2, 270, 1);
    ctx.fillStyle = "rgba(78,72,62,0.45)";
    for (let gx = 4; gx < 270; gx += 26) ctx.fillRect(gx, stY + 3, 1, 480 - stY);
    for (let gy = stY + 16; gy < 480; gy += 20) ctx.fillRect(0, gy, 270, 1);
    // warm light pooling out of the lobby
    const glow = ctx.createRadialGradient(135, stY + 2, 4, 135, stY + 2, 72);
    glow.addColorStop(0, "rgba(255,221,150,0.20)");
    glow.addColorStop(1, "rgba(255,221,150,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(36, stY - 12, 198, 84);
    // low entrance steps under the doors
    for (let s2 = 0; s2 < 3; s2++) {
      ctx.fillStyle = s2 % 2 ? "#857f72" : "#928c7f";
      ctx.fillRect(x0 + 8 + s2 * 3, stY + 1 + s2 * 3, w - 16 - s2 * 6, 3);
    }
    // canopy + doors
    ctx.fillStyle = "#161d25";
    ctx.fillRect(x0 - 7, stY - 13, w + 14, 9);
    ctx.fillStyle = "#0d1218";
    ctx.fillRect(Math.round(x0 + w / 2 - 20), stY - 13, 40, 13);
    ctx.fillStyle = "rgba(190,215,235,0.45)";
    ctx.fillRect(Math.round(x0 + w / 2 - 18), stY - 12, 17, 11);
    ctx.fillRect(Math.round(x0 + w / 2 + 2), stY - 12, 17, 11);
    ctx.fillStyle = "#15151a";
    ctx.fillRect(Math.round(x0 + w / 2 - 1), stY - 12, 2, 11);
    // marquee sign
    ctx.fillStyle = "#e0a23b";
    ctx.fillRect(Math.round(x0 + w / 2 - 34), stY - 27, 68, 9);
    ctx.fillStyle = "#3a2208";
    ctx.fillRect(Math.round(x0 + w / 2 - 30), stY - 24, 60, 3);
    // planters flanking the entrance
    drawPlanter(ctx, x0 - 2, stY + 7);
    drawPlanter(ctx, x1 - 11, stY + 7);
    // street lamps on the plaza
    [18, 250].forEach((lx) => {
      ctx.fillStyle = "#14141a";
      ctx.fillRect(lx, stY - 30, 2, 32);
      ctx.fillStyle = "#ffdd88";
      ctx.fillRect(lx - 3, stY - 33, 8, 4);
      ctx.fillStyle = "rgba(255,221,136,0.16)";
      ctx.fillRect(lx - 7, stY - 33, 16, 20);
    });
    // businesspeople walking the sidewalk (far band behind near band)
    [...scene.extPeds]
      .sort((a, b) => a.band - b.band)
      .forEach((pd) => {
        const footY = stY + (pd.band ? 60 : 34);
        const sc = pd.band ? 1.75 : 1.15;
        drawPed(ctx, pd.x, footY, sc, pd.p, pd.dir, t, pd.ph, pd.bag);
        pd.x += pd.spd * pd.dir;
        if (pd.x > 284) pd.x = -16;
        if (pd.x < -16) pd.x = 284;
      });
  }

  // floor readout (HUD) — report only the integer floor
  let fc = Math.round(TOWER.FLOORS - (scroll + 240 - TOWER.ROOFH) / TOWER.FH);
  fc = Math.max(1, Math.min(41, fc));
  if (prog >= 1) fc = 41;
  if (frame.phase === "exterior") onFloor(fc);

  // vignette
  const vg = ctx.createRadialGradient(135, 240, 70, 135, 240, 300);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(6,4,10,0.55)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, 270, 480);
}

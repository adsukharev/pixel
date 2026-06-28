import { TOWER } from "../constants";
import { makeRng } from "../rng";

/** A building in the parallax skyline behind the office windows. */
export interface Building {
  x: number;
  w: number;
  h: number;
  col: string;
  wins: { x: number; y: number; flick: boolean; ph: number }[];
}

/** A lit/unlit window cell on the exterior tower. */
export interface WinCell {
  lit: boolean;
  flick: boolean;
  warm: boolean;
  ph: number;
}

/** A background building in the exterior establishing shot. */
export interface ExtBuilding {
  x: number;
  w: number;
  h: number;
  c: string;
  ph: number;
}

export interface Star {
  x: number;
  y: number;
  ph: number;
}

/** A suit colour scheme for a street pedestrian. */
export interface PedSuit {
  coat: string;
  coatSh: string;
  pants: string;
  shirt: string;
  skin: string;
  hair: string;
  shoe: string;
}

/** A pedestrian walking the plaza in the establishing shot. */
export interface Pedestrian {
  x: number;
  band: number;
  dir: number;
  spd: number;
  p: PedSuit;
  ph: number;
  bag: boolean;
}

/** All procedurally-generated, run-stable scene data. */
export interface Scene {
  /** Parallax skyline seen through the office windows. */
  bld: Building[];
  /** Exterior tower window lit/flicker state, indexed [floor][col]. */
  winLit: WinCell[][];
  /** Background buildings behind the tower. */
  extBg: ExtBuilding[];
  extStars: Star[];
  /** Pedestrians (mutated each frame as they walk). */
  extPeds: Pedestrian[];
}

/** Skyline seen through the interior office windows (seed 7). */
function genSky(): Building[] {
  const rnd = makeRng(7);
  const bld: Building[] = [];
  let bx = -0.02;
  while (bx < 1.04) {
    const bw = 0.05 + rnd() * 0.1;
    const bh = 0.32 + rnd() * 0.6;
    const col = ["#241f33", "#2c2740", "#1b1828", "#312a47"][Math.floor(rnd() * 4)];
    const wins: Building["wins"] = [];
    for (let wy = 0.05; wy < bh - 0.04; wy += 0.07) {
      for (let wx = 0.18; wx < 0.82; wx += 0.24) {
        if (rnd() < 0.5) wins.push({ x: wx, y: wy, flick: rnd() < 0.12, ph: rnd() * 6.28 });
      }
    }
    bld.push({ x: bx, w: bw, h: bh, col, wins });
    bx += bw + 0.012 + rnd() * 0.035;
  }
  return bld;
}

/** Exterior establishing-shot data: tower windows, backdrop, stars, crowd (seed 42). */
function genExterior(): Pick<Scene, "winLit" | "extBg" | "extStars" | "extPeds"> {
  const rnd = makeRng(42);

  const winLit: WinCell[][] = [];
  for (let f = 0; f < TOWER.FLOORS + 1; f++) {
    const row: WinCell[] = [];
    for (let c = 0; c < TOWER.COLS; c++) {
      row.push({ lit: rnd() < 0.5, flick: rnd() < 0.09, warm: rnd() < 0.7, ph: rnd() * 6.28 });
    }
    winLit.push(row);
  }

  const extBg: ExtBuilding[] = [];
  let bx = -6;
  while (bx < 276) {
    const bw = 14 + Math.floor(rnd() * 24);
    const bh = 50 + Math.floor(rnd() * 140);
    extBg.push({
      x: bx,
      w: bw,
      h: bh,
      c: ["#241f33", "#2c2740", "#1b1828"][Math.floor(rnd() * 3)],
      ph: rnd() * 6.28,
    });
    bx += bw + 3 + Math.floor(rnd() * 8);
  }

  const extStars: Star[] = [];
  for (let i = 0; i < 46; i++) {
    extStars.push({ x: Math.floor(rnd() * 270), y: Math.floor(rnd() * 220), ph: rnd() * 6.28 });
  }

  const suits: PedSuit[] = [
    { coat: "#2b3550", coatSh: "#222a40", pants: "#262e44", shirt: "#dfe4ec", skin: "#e7b58c", hair: "#2a2018", shoe: "#15151a" },
    { coat: "#33363d", coatSh: "#26282e", pants: "#2a2c32", shirt: "#cdd4dc", skin: "#caa078", hair: "#1b1712", shoe: "#15151a" },
    { coat: "#b08a52", coatSh: "#937043", pants: "#3a352c", shirt: "#e6ddca", skin: "#edcaa6", hair: "#4a3826", shoe: "#241d16" },
    { coat: "#565d68", coatSh: "#454b54", pants: "#3f444c", shirt: "#e2e6ec", skin: "#9c6a45", hair: "#161210", shoe: "#15151a" },
    { coat: "#20242c", coatSh: "#171a20", pants: "#1c1f25", shirt: "#c8cfd8", skin: "#e6b48f", hair: "#3a2c20", shoe: "#101013" },
  ];
  const extPeds: Pedestrian[] = [];
  for (let i = 0; i < 10; i++) {
    const dir = rnd() < 0.5 ? 1 : -1;
    extPeds.push({
      x: rnd() * 270,
      band: i % 2,
      dir,
      spd: 0.26 + rnd() * 0.22,
      p: suits[Math.floor(rnd() * suits.length)],
      ph: rnd() * 6.28,
      bag: rnd() < 0.55,
    });
  }

  return { winLit, extBg, extStars, extPeds };
}

/** Build a fresh, deterministic scene. */
export function createScene(): Scene {
  return { bld: genSky(), ...genExterior() };
}

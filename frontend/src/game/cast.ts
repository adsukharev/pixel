import type { CastMember, Palette } from "./types";

const P = (
  skin: string,
  skinSh: string,
  hair: string,
  suit: string,
  suitSh: string,
  shirt: string,
  tie: string | null,
  pants: string,
  shoe: string,
  accent: string,
): Palette => ({ skin, skinSh, hair, suit, suitSh, shirt, tie, pants, shoe, accent });

export const PAL: Record<string, Palette> = {
  marcus: P("#edcaa6", "#cfa67f", "#4a3826", "#5b626b", "#454b53", "#5b626b", null, "#5b626b", "#2a241d", "#e6a83c"),
  chad: P("#ecc09c", "#d09e74", "#d9c069", "#2b3140", "#1e232e", "#eef1f6", "#a83229", "#2b3140", "#14151a", "#d24a44"),
  jessica: P("#e6b48f", "#cb946d", "#bcbfc6", "#36323d", "#28252e", "#ddd2c4", null, "#36323d", "#191620", "#b7a7cf"),
};

export const CAST: Record<string, CastMember> = {
  marcus: { x: 26, feetY: 312, s: 2.6, phase: 1.2, pal: PAL.marcus, opts: { mop: true } },
  chad: { x: 106, feetY: 316, s: 2.75, phase: 3.3, pal: PAL.chad, opts: { crossed: true, slick: true } },
  jessica: { x: 196, feetY: 312, s: 2.55, phase: 5.1, pal: PAL.jessica, opts: { longHair: true, skirt: true } },
};

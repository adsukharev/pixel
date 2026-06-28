import type { ScriptLine } from "./types";

/**
 * The cutscene dialogue. Marcus (the janitor / YOU) is goaded into a bet by
 * Chad; Jessica makes it real by handing over a demo trading account.
 */
export const SCRIPT: ScriptLine[] = [
  { who: "chad", name: "CHAD", text: "Hey, mop jockey — watch the cables. Some of us actually move money around here." },
  { who: "marcus", name: "YOU", text: "Move it? Hand me a stake and I'd run circles around you suits." },
  { who: "chad", name: "CHAD", text: "Ha! You'd torch the whole account inside a week. Guaranteed." },
  { who: "chad", name: "CHAD", text: "Tell you what — I'll bet my entire bonus you blow it by Friday." },
  { who: "jessica", name: "JESSICA", text: "Chad. Sit down." },
  { who: "jessica", name: "JESSICA", text: "...Actually — don't. Let's make this real." },
  { who: "marcus", name: "YOU", text: "Wait. You're serious?" },
  { who: "jessica", name: "JESSICA", text: "A demo account. Live market, fake money. Show us what you've got." },
  { who: "chad", name: "CHAD", text: "Fine. Easiest bonus I'll ever keep." },
  { who: "marcus", name: "YOU", text: "Hand it over. Let's see who's really dreaming." },
];

/** Colour of the speaker name-plate, keyed by whether the speaker is the player. */
export interface PlateColors {
  bg: string;
  fg: string;
  mid: string;
  dark: string;
}

export const PLAYER_PLATE: PlateColors = { bg: "#5fd07a", fg: "#0c2414", mid: "#3fae5c", dark: "#2c7a40" };
export const NPC_PLATE: PlateColors = { bg: "#e0a23b", fg: "#3a2208", mid: "#b67f22", dark: "#7e5614" };

/** The cast key that represents the player. */
export const PLAYER_KEY = "marcus";

export function plateFor(who: string): PlateColors {
  return who === PLAYER_KEY ? PLAYER_PLATE : NPC_PLATE;
}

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

/**
 * Office-scene epilogues, keyed by the player's second decision (the portfolio
 * pick that drives the result graph). After the investment chart we return to
 * the office and Chad/Jessica react to how the player played it.
 */
// every epilogue ends with Jessica leading the player off to the new room
const COME_WITH_ME: ScriptLine = { who: "jessica", name: "JESSICA", text: "Now come with me." };

export const EPILOGUES: ScriptLine[][] = [
  // 0 — Leave most as cash
  [
    { who: "chad", name: "CHAD", text: "That's it?" },
    { who: "jessica", name: "JESSICA", text: "He protected it. Fine for a first step." },
    COME_WITH_ME,
  ],
  // 1 — A mix of bonds and one broad ETF
  [{ who: "jessica", name: "JESSICA", text: "Balanced. He thinks in risk and reward." }, COME_WITH_ME],
  // 2 — Mostly a global stock ETF
  [{ who: "jessica", name: "JESSICA", text: "Diversified and brave. Good instincts." }, COME_WITH_ME],
  // 3 — All-in on 2–3 stocks
  [
    { who: "chad", name: "CHAD", text: "Now you're speaking my language!" },
    { who: "jessica", name: "JESSICA", text: "Got lucky. Does he know the difference?" },
    COME_WITH_ME,
  ],
];

/**
 * The junior-analyst desk scene that plays after everyone walks out of the
 * office. Jessica sets the terms of the job; Chad heckles from across the room.
 */
export const ANALYST_SCRIPT: ScriptLine[] = [
  { who: "jessica", name: "JESSICA", text: "You're my junior now. You don't trade." },
  { who: "jessica", name: "JESSICA", text: "You help me read the market and bring me your best thinking." },
  { who: "jessica", name: "JESSICA", text: "Same head you used last night. Don't lose it." },
  { who: "chad", name: "CHAD", text: "Welcome to the big leagues, mop-boy. Fetch her coffee while you're at it." },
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

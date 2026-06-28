/** A single quiz question. */
export interface QuizQuestion {
  /** The prompt shown in Jessica's speech bubble. */
  prompt: string;
  /** Answer options. */
  options: string[];
  /** Index into {@link options} of the correct answer. */
  correct: number;
  /**
   * Lesson explanation. Shown in the bubble (replacing the prompt) after the
   * player answers — regardless of whether they got it right.
   */
  explanation: string;
}

/** The onboarding quiz questions. Content is placeholder/seed copy for now. */
export const QUIZ: QuizQuestion[] = [
  {
    prompt: "Over the years, the prices of everyday things doubled. Your €100 sat in cash the whole time. What can it buy now?",
    options: ["More than before", "Exactly the same", "About €50 worth", "Nothing"],
    correct: 2,
    explanation:
      "The number on your account didn't change, but it buys half what it used to. Cash sitting still slowly goes backwards.",
  },
  {
    prompt: "What's an ETF?",
    options: [
      "One company's share",
      "A basket of hundreds of companies in a single buy",
      "A type of savings account",
      "A cryptocurrency",
    ],
    correct: 1,
    explanation:
      "ETF = Exchange-Traded Fund. It's a single fund – traded on the stock exchange like a normal share – that holds a bundle of many companies at once. Buy one unit of a global ETF and you instantly own a tiny slice of hundreds (sometimes thousands) of companies. That's instant diversification in one cheap purchase: if one company sinks, the rest carry you.",
  },
];

/** One option in a {@link Decision}. */
export interface DecisionOption {
  /** Label shown to the player. */
  label: string;
  /** Score awarded for picking this option (kept hidden from the player). */
  points: number;
}

/** A strategic choice the player makes after the quiz. */
export interface Decision {
  /** The prompt shown in Jessica's speech bubble. */
  prompt: string;
  /** The options the player chooses between. */
  options: DecisionOption[];
}

/**
 * The two decisions the player makes after the quiz. Each option carries a
 * hidden point value used to gauge the player's risk appetite — the score is
 * never shown to the player.
 */
export const DECISIONS: Decision[] = [
  {
    prompt: "Before you start – what would winning this bet mean to you?",
    options: [
      { label: "Just don't lose the money", points: 0.5 },
      { label: "Beat inflation, play it safe", points: 1 },
      { label: "Solid, steady growth", points: 1.5 },
      { label: "Crush Chad, go big", points: 2 },
    ],
  },
  {
    prompt: "Where do you put your $1,000?",
    options: [
      { label: "Leave most as cash", points: 1 },
      { label: "A mix of bonds and one broad ETF", points: 2 },
      { label: "Mostly a global stock ETF", points: 3 },
      { label: "All-in on 2–3 stocks you've got a feeling about", points: 4 },
    ],
  },
];

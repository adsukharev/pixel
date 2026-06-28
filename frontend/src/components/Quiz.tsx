import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DECISIONS, QUIZ } from "../game/quiz";
import { useController, useGameState } from "../game/useGame";
import { InvestmentGraph } from "./InvestmentGraph";
import { JessicaMascot } from "./JessicaMascot";

// ---- in-game pixel/wood palette (shared with DialogBox & GrantModal) ----
const WOOD = "#2b2218";
const WOOD_EDGE = "#120d08";
const WOOD_BEVEL = "#4d3d2c";
const PARCHMENT = "#f0e7d6";
const AMBER = "#e0a23b";
const AMBER_MID = "#b67f22";
const AMBER_DARK = "#7e5614";
const GREEN = "#5fd07a";
const GREEN_MID = "#3fae5c";
const GREEN_DARK = "#2c7a40";
const RED = "#e0584f";
const RED_MID = "#b5413a";
const RED_DARK = "#7e2c27";

/** Collapsed height of the explanation text before a MORE toggle appears. */
const EXPLANATION_COLLAPSED = "34cqw";

const woodPanel: React.CSSProperties = {
  background: WOOD,
  border: "0.8cqw solid " + WOOD_EDGE,
  boxShadow: `inset 0 0 0 0.5cqw ${WOOD_BEVEL}, 0 0.8cqw 0 rgba(0,0,0,.5)`,
  boxSizing: "border-box",
};

/**
 * Onboarding quiz shown after "START TRADING". Layout follows the Duolingo
 * reference; the styling matches the game's pixel-art UI. Each question reveals
 * a lesson explanation (in Jessica's bubble, replacing the prompt) after the
 * player checks an answer — right or wrong. The final "FINISH" closes the quiz.
 */
export function Quiz() {
  const controller = useController();
  const { quiz } = useGameState();

  // intro → quiz questions → "now you are ready" → strategy decisions → result graph → done
  const [stage, setStage] = useState<"intro" | "quiz" | "ready" | "decisions" | "graph">("intro");
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  // decision phase: which decision we're on, the pending selection, and the
  // running score. The score is intentionally hidden from the player for now.
  const [dIndex, setDIndex] = useState(0);
  const [dSelected, setDSelected] = useState<number | null>(null);
  const [points, setPoints] = useState(0);
  // the portfolio pick (second decision) drives the result graph's outcome
  const [portfolioChoice, setPortfolioChoice] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  // reset the scroll position when moving to a new question
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [qIndex]);

  // measure whether the (collapsed) explanation overflows and needs a toggle
  useLayoutEffect(() => {
    const el = textRef.current;
    setOverflowing(!!el && revealed && el.scrollHeight > el.clientHeight + 1);
  }, [qIndex, revealed]);

  if (!quiz) return null;

  // intro: Jessica greets the player before the questions begin
  if (stage === "intro") {
    return (
      <SpeechScreen
        text="Before you touch a cent, let's see what you know."
        ctaLabel="START"
        onCta={() => setStage("quiz")}
      />
    );
  }

  // after the questions, before the strategy decisions begin
  if (stage === "ready") {
    return (
      <SpeechScreen
        text="Now you are ready."
        ctaLabel="CONTINUE"
        onCta={() => setStage("decisions")}
      />
    );
  }

  // result graph: animate how the player's $1,000 fared given their portfolio pick.
  // continuing returns to the office scene for Chad & Jessica's epilogue reaction.
  if (stage === "graph") {
    return <InvestmentGraph choice={portfolioChoice} onDone={() => controller.startEpilogue(portfolioChoice)} />;
  }

  // strategy decisions: two hidden-score choices that gauge the player's appetite
  if (stage === "decisions") {
    const d = DECISIONS[dIndex];
    const isLastDecision = dIndex === DECISIONS.length - 1;
    const enabled = dSelected != null;

    const onDecide = () => {
      if (dSelected == null) return;
      const total = points + d.options[dSelected].points;
      setPoints(total);
      if (isLastDecision) {
        // score stays hidden from the player for now — just record it
        console.debug("[quiz] risk score:", total);
        // the last decision IS the portfolio pick; it drives the result graph
        setPortfolioChoice(dSelected);
        setStage("graph");
      } else {
        setDIndex(dIndex + 1);
        setDSelected(null);
      }
    };

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(120% 80% at 50% 38%, #1a130b 0%, #0a0807 100%)",
          fontFamily: "'VT323', monospace",
          display: "flex",
          flexDirection: "column",
          padding: "9cqw 5cqw 5cqw",
        }}
      >
        <div
          key={dIndex}
          className="no-scrollbar"
          style={{ flex: 1, minHeight: 0, overflowY: "auto", marginTop: "8cqw", animation: "quizswap .35s ease-out" }}
        >
          {/* mascot + prompt bubble */}
          <div style={{ display: "flex", alignItems: "flex-start", gap: "1cqw" }}>
            <JessicaMascot size="26cqw" />
            <div style={{ position: "relative", flex: 1, marginTop: "5cqw" }}>
              <div
                style={{
                  position: "absolute",
                  top: "-3cqw",
                  left: "4cqw",
                  background: AMBER,
                  color: "#3a2208",
                  fontFamily: "'Press Start 2P'",
                  fontSize: "2.4cqw",
                  padding: "1.5cqw 2.4cqw",
                  boxShadow: "inset 0 0 0 0.45cqw #b67f22, 0 0.6cqw 0 #7e5614",
                  letterSpacing: "0.05cqw",
                  zIndex: 1,
                }}
              >
                JESSICA
              </div>
              <div
                style={{
                  ...woodPanel,
                  boxShadow: `inset 0 0 0 0.5cqw ${WOOD_BEVEL}, 0 0.8cqw 0 rgba(0,0,0,.5)`,
                  padding: "5.5cqw 4.5cqw 4cqw",
                  color: PARCHMENT,
                  fontSize: "4.2cqw",
                  lineHeight: 1.45,
                  textShadow: "0 0.3cqw 0 rgba(0,0,0,.45)",
                }}
              >
                {d.prompt}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: "-2.2cqw",
                  top: "8cqw",
                  width: "4cqw",
                  height: "4cqw",
                  background: WOOD,
                  borderLeft: "0.8cqw solid " + WOOD_EDGE,
                  borderBottom: "0.8cqw solid " + WOOD_EDGE,
                  transform: "rotate(45deg)",
                }}
              />
            </div>
          </div>

          {/* options — no right/wrong, just a pick */}
          <div style={{ display: "flex", flexDirection: "column", gap: "4cqw", marginTop: "7cqw", paddingBottom: "2cqw" }}>
            {d.options.map((opt, i) => {
              const chosen = dSelected === i;
              return (
                <div
                  key={i}
                  onClick={() => setDSelected(i)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "4.2cqw 4.5cqw",
                    background: chosen ? "#3a2e18" : WOOD,
                    border: "0.8cqw solid " + WOOD_EDGE,
                    boxShadow: chosen
                      ? `inset 0 0 0 0.5cqw ${AMBER_MID}, 0 0.8cqw 0 ${AMBER_DARK}`
                      : `inset 0 0 0 0.5cqw ${WOOD_BEVEL}, 0 0.8cqw 0 rgba(0,0,0,.5)`,
                    boxSizing: "border-box",
                    cursor: "pointer",
                  }}
                >
                  <span
                    style={{
                      fontSize: "4.2cqw",
                      color: chosen ? AMBER : PARCHMENT,
                      textShadow: "0 0.3cqw 0 rgba(0,0,0,.45)",
                    }}
                  >
                    {opt.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div
          onClick={onDecide}
          style={{
            flex: "none",
            marginTop: "4cqw",
            height: "13.5cqw",
            background: enabled ? GREEN : WOOD_BEVEL,
            color: enabled ? "#0c2414" : "#8a7d68",
            boxShadow: enabled
              ? `inset 0 0 0 0.5cqw ${GREEN_MID}, 0 0.9cqw 0 ${GREEN_DARK}`
              : `inset 0 0 0 0.5cqw #5c4a35, 0 0.8cqw 0 rgba(0,0,0,.5)`,
            border: "0.8cqw solid " + WOOD_EDGE,
            boxSizing: "border-box",
            fontFamily: "'Press Start 2P'",
            fontSize: "2.9cqw",
            letterSpacing: "0.06cqw",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: enabled ? "pointer" : "default",
          }}
        >
          {isLastDecision ? "FINISH" : "CONTINUE"}
        </div>
      </div>
    );
  }

  const q = QUIZ[qIndex];
  const isLast = qIndex === QUIZ.length - 1;
  const isCorrect = selected === q.correct;
  const progress = ((qIndex + (revealed ? 1 : 0)) / QUIZ.length) * 100;

  const onCta = () => {
    if (!revealed) {
      if (selected != null) setRevealed(true);
      return;
    }
    if (isLast) {
      setStage("ready");
    } else {
      setQIndex(qIndex + 1);
      setSelected(null);
      setRevealed(false);
      setExpanded(false);
    }
  };

  const ctaEnabled = revealed || selected != null;
  const ctaLabel = !revealed ? "CHECK" : isLast ? "FINISH" : "CONTINUE";
  // green while answering / on a correct reveal; red on a wrong reveal
  const ctaGood = !revealed || isCorrect;
  const ctaBg = !ctaEnabled ? WOOD_BEVEL : ctaGood ? GREEN : RED;
  const ctaFg = !ctaEnabled ? "#8a7d68" : ctaGood ? "#0c2414" : "#2a0d0b";
  const ctaShadow = !ctaEnabled
    ? `inset 0 0 0 0.5cqw #5c4a35, 0 0.8cqw 0 rgba(0,0,0,.5)`
    : ctaGood
      ? `inset 0 0 0 0.5cqw ${GREEN_MID}, 0 0.9cqw 0 ${GREEN_DARK}`
      : `inset 0 0 0 0.5cqw ${RED_MID}, 0 0.9cqw 0 ${RED_DARK}`;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(120% 80% at 50% 38%, #1a130b 0%, #0a0807 100%)",
        fontFamily: "'VT323', monospace",
        display: "flex",
        flexDirection: "column",
        padding: "9cqw 5cqw 5cqw",
      }}
    >
      {/* header: progress bar */}
      <div style={{ display: "flex", alignItems: "center", gap: "4cqw", flex: "none" }}>
        <div style={{ flex: 1, height: "5cqw", ...woodPanel, boxShadow: `inset 0 0 0 0.5cqw ${WOOD_EDGE}`, padding: "0.7cqw" }}>
          <div style={{ width: `${progress}%`, height: "100%", background: GREEN, boxShadow: `inset 0 0 0 0.4cqw ${GREEN_MID}`, transition: "width .3s ease" }} />
        </div>
      </div>

      {/* scrollable middle: mascot + bubble + answers (re-keyed per question for a slide transition) */}
      <div
        key={qIndex}
        ref={scrollRef}
        className="no-scrollbar"
        style={{ flex: 1, minHeight: 0, overflowY: "auto", marginTop: "8cqw", animation: "quizswap .35s ease-out" }}
      >
        {/* mascot + speech bubble (aligned to Jessica's head) */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: "1cqw" }}>
          <JessicaMascot size="26cqw" />
          <div style={{ position: "relative", flex: 1, marginTop: "5cqw" }}>
            <div
              style={{
                position: "absolute",
                top: "-3cqw",
                left: "4cqw",
                background: AMBER,
                color: "#3a2208",
                fontFamily: "'Press Start 2P'",
                fontSize: "2.4cqw",
                padding: "1.5cqw 2.4cqw",
                boxShadow: "inset 0 0 0 0.45cqw #b67f22, 0 0.6cqw 0 #7e5614",
                letterSpacing: "0.05cqw",
                zIndex: 1,
              }}
            >
              JESSICA
            </div>
            <div
              style={{
                background: revealed ? "#243a2a" : WOOD,
                border: "0.8cqw solid " + WOOD_EDGE,
                boxShadow: revealed
                  ? `inset 0 0 0 0.5cqw ${GREEN_MID}, 0 0.8cqw 0 ${GREEN_DARK}`
                  : `inset 0 0 0 0.5cqw ${WOOD_BEVEL}, 0 0.8cqw 0 rgba(0,0,0,.5)`,
                boxSizing: "border-box",
                padding: "5.5cqw 4.5cqw 4cqw",
                color: PARCHMENT,
                fontSize: "4.2cqw",
                lineHeight: 1.45,
                textShadow: "0 0.3cqw 0 rgba(0,0,0,.45)",
              }}
            >
              <div
                ref={textRef}
                style={{
                  position: "relative",
                  overflow: revealed && !expanded ? "hidden" : undefined,
                  maxHeight: revealed && !expanded ? EXPLANATION_COLLAPSED : undefined,
                }}
              >
                {revealed ? q.explanation : q.prompt}
                {/* fade hint when the explanation is clamped */}
                {revealed && !expanded && overflowing && (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      bottom: 0,
                      height: "10cqw",
                      background: "linear-gradient(to bottom, rgba(36,58,42,0), #243a2a)",
                      pointerEvents: "none",
                    }}
                  />
                )}
              </div>
              {revealed && (
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "3.5cqw", fontFamily: "'Press Start 2P'", fontSize: "2cqw", letterSpacing: "0.05cqw", textShadow: "none" }}>
                  <span style={{ color: GREEN }}>EXPLANATION</span>
                  {overflowing && (
                    <span onClick={() => setExpanded((e) => !e)} style={{ color: AMBER, cursor: "pointer" }}>
                      {expanded ? "LESS ▴" : "MORE ▾"}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div
              style={{
                position: "absolute",
                left: "-2.2cqw",
                top: "8cqw",
                width: "4cqw",
                height: "4cqw",
                background: revealed ? "#243a2a" : WOOD,
                borderLeft: "0.8cqw solid " + WOOD_EDGE,
                borderBottom: "0.8cqw solid " + WOOD_EDGE,
                transform: "rotate(45deg)",
              }}
            />
          </div>
        </div>

        {/* answer options */}
        <div style={{ display: "flex", flexDirection: "column", gap: "4cqw", marginTop: "7cqw", paddingBottom: "2cqw" }}>
          {q.options.map((opt, i) => {
            const chosen = selected === i;
            const showCorrect = revealed && i === q.correct;
            const showWrong = revealed && chosen && i !== q.correct;
            const accent = showCorrect ? GREEN : showWrong ? RED : null;
            const dim = revealed && !showCorrect && !showWrong;

            return (
              <div
                key={i}
                onClick={() => !revealed && setSelected(i)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "3cqw",
                  padding: "4.2cqw 4.5cqw",
                  background: showCorrect ? "#243a2a" : showWrong ? "#3a2422" : chosen && !revealed ? "#3a2e18" : WOOD,
                  border: "0.8cqw solid " + WOOD_EDGE,
                  boxShadow: accent
                    ? `inset 0 0 0 0.5cqw ${accent === GREEN ? GREEN_MID : RED_MID}, 0 0.8cqw 0 ${accent === GREEN ? GREEN_DARK : RED_DARK}`
                    : chosen && !revealed
                      ? `inset 0 0 0 0.5cqw ${AMBER_MID}, 0 0.8cqw 0 ${AMBER_DARK}`
                      : `inset 0 0 0 0.5cqw ${WOOD_BEVEL}, 0 0.8cqw 0 rgba(0,0,0,.5)`,
                  boxSizing: "border-box",
                  cursor: revealed ? "default" : "pointer",
                  opacity: dim ? 0.5 : 1,
                }}
              >
                <span
                  style={{
                    fontSize: "4.2cqw",
                    color: accent ?? (chosen && !revealed ? AMBER : PARCHMENT),
                    textShadow: "0 0.3cqw 0 rgba(0,0,0,.45)",
                  }}
                >
                  {opt}
                </span>
                {(showCorrect || showWrong) && (
                  <span style={{ fontFamily: "'Press Start 2P'", fontSize: "2cqw", color: accent!, letterSpacing: "0.05cqw", flex: "none" }}>
                    {showCorrect ? "CORRECT" : "WRONG"}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* CTA */}
      <div
        onClick={onCta}
        style={{
          flex: "none",
          marginTop: "4cqw",
          height: "13.5cqw",
          background: ctaBg,
          color: ctaFg,
          boxShadow: ctaShadow,
          border: "0.8cqw solid " + WOOD_EDGE,
          boxSizing: "border-box",
          fontFamily: "'Press Start 2P'",
          fontSize: "2.9cqw",
          letterSpacing: "0.06cqw",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: ctaEnabled ? "pointer" : "default",
        }}
      >
        {ctaLabel}
      </div>
    </div>
  );
}

/**
 * A full-screen Jessica message with a single CTA. Used for the intro greeting
 * and the "Now you are ready." beat between the questions and the decisions.
 */
function SpeechScreen({ text, ctaLabel, onCta }: { text: string; ctaLabel: string; onCta: () => void }) {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(120% 80% at 50% 38%, #1a130b 0%, #0a0807 100%)",
        fontFamily: "'VT323', monospace",
        display: "flex",
        flexDirection: "column",
        padding: "9cqw 5cqw 5cqw",
      }}
    >
      {/* mascot + bubble, vertically centered */}
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "center", animation: "quizswap .35s ease-out" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "1cqw" }}>
          <JessicaMascot size="26cqw" />
          <div style={{ position: "relative", flex: 1, marginTop: "5cqw" }}>
            <div
              style={{
                position: "absolute",
                top: "-3cqw",
                left: "4cqw",
                background: AMBER,
                color: "#3a2208",
                fontFamily: "'Press Start 2P'",
                fontSize: "2.4cqw",
                padding: "1.5cqw 2.4cqw",
                boxShadow: "inset 0 0 0 0.45cqw #b67f22, 0 0.6cqw 0 #7e5614",
                letterSpacing: "0.05cqw",
                zIndex: 1,
              }}
            >
              JESSICA
            </div>
            <div
              style={{
                background: WOOD,
                border: "0.8cqw solid " + WOOD_EDGE,
                boxShadow: `inset 0 0 0 0.5cqw ${WOOD_BEVEL}, 0 0.8cqw 0 rgba(0,0,0,.5)`,
                boxSizing: "border-box",
                padding: "5.5cqw 4.5cqw 4cqw",
                color: PARCHMENT,
                fontSize: "4.2cqw",
                lineHeight: 1.45,
                textShadow: "0 0.3cqw 0 rgba(0,0,0,.45)",
              }}
            >
              {text}
            </div>
            <div
              style={{
                position: "absolute",
                left: "-2.2cqw",
                top: "8cqw",
                width: "4cqw",
                height: "4cqw",
                background: WOOD,
                borderLeft: "0.8cqw solid " + WOOD_EDGE,
                borderBottom: "0.8cqw solid " + WOOD_EDGE,
                transform: "rotate(45deg)",
              }}
            />
          </div>
        </div>
      </div>

      {/* CTA */}
      <div
        onClick={onCta}
        style={{
          flex: "none",
          marginTop: "4cqw",
          height: "13.5cqw",
          background: GREEN,
          color: "#0c2414",
          boxShadow: `inset 0 0 0 0.5cqw ${GREEN_MID}, 0 0.9cqw 0 ${GREEN_DARK}`,
          border: "0.8cqw solid " + WOOD_EDGE,
          boxSizing: "border-box",
          fontFamily: "'Press Start 2P'",
          fontSize: "2.9cqw",
          letterSpacing: "0.06cqw",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
      >
        {ctaLabel}
      </div>
    </div>
  );
}

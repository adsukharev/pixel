import { useGameState } from "../game/useGame";

// ---- shared in-game pixel/wood palette (mirrors Quiz / GrantModal) ----
const WOOD = "#2b2218";
const WOOD_EDGE = "#120d08";
const WOOD_BEVEL = "#4d3d2c";
const PARCHMENT = "#f0e7d6";
const AMBER = "#e0a23b";
const GREEN = "#5fd07a";

/**
 * The closing beat of the cutscene. Once the junior-analyst dialogue finishes,
 * the terminal settles on your new title and the screen frames it: you're not
 * calling the shots yet, but you're in the room.
 */
export function EndCard() {
  const { phase, done } = useGameState();
  if (phase !== "analyst" || !done) return null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "rgba(5,6,10,.72)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "8cqw",
        fontFamily: "'VT323', monospace",
        animation: "quizin .4s ease-out",
      }}
    >
      <div
        style={{
          width: "82%",
          background: WOOD,
          border: "1cqw solid " + WOOD_EDGE,
          boxShadow: `inset 0 0 0 0.6cqw ${WOOD_BEVEL}, 0 1cqw 0 rgba(0,0,0,.55)`,
          boxSizing: "border-box",
          padding: "7cqw 5cqw 6cqw",
          textAlign: "center",
          animation: "cardpop .4s ease-out",
        }}
      >
        <div style={{ fontFamily: "'Press Start 2P'", fontSize: "2.3cqw", color: AMBER, letterSpacing: "0.1cqw" }}>
          NEW TITLE UNLOCKED
        </div>
        <div
          style={{
            fontFamily: "'Press Start 2P'",
            fontSize: "5.4cqw",
            color: GREEN,
            margin: "5cqw 0 2cqw",
            lineHeight: 1.3,
            textShadow: "0 0.6cqw 0 rgba(0,0,0,.5)",
            animation: "pressblink 1.1s steps(1) infinite",
          }}
        >
          JUNIOR
          <br />
          ANALYST
        </div>
        <div style={{ fontSize: "4cqw", color: PARCHMENT, lineHeight: 1.45, marginTop: "4cqw", textShadow: "0 0.3cqw 0 rgba(0,0,0,.45)" }}>
          You're not calling the shots yet.
          <br />
          But you're in the room.
        </div>
      </div>
    </div>
  );
}

import { useGameState } from "../game/useGame";

/**
 * The reward card shown once the player accepts the bet: a $1,000 demo account.
 * "START TRADING" is the hand-off point into the actual trading game (TODO).
 */
export function GrantModal() {
  const { granted } = useGameState();
  if (!granted) return null;

  return (
    <div style={{ position: "absolute", inset: 0, background: "rgba(5,6,10,.64)" }}>
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "76%",
          background: "#2b2218",
          border: "1cqw solid #120d08",
          boxShadow: "inset 0 0 0 0.6cqw #4d3d2c, 0 1cqw 0 rgba(0,0,0,.55)",
          boxSizing: "border-box",
          padding: "7cqw 5cqw 6cqw",
          textAlign: "center",
          animation: "cardin .35s ease-out",
        }}
      >
        <div style={{ fontFamily: "'Press Start 2P'", fontSize: "2.6cqw", color: "#e0a23b", letterSpacing: "0.12cqw" }}>DEMO ACCOUNT</div>
        <div style={{ fontFamily: "'Press Start 2P'", fontSize: "6.4cqw", color: "#5fd07a", margin: "4.5cqw 0 1.5cqw", textShadow: "0 0.6cqw 0 rgba(0,0,0,.5)" }}>
          $1,000.00
        </div>
        <div style={{ fontSize: "3.9cqw", color: "#cdbfa8", marginBottom: "6cqw", lineHeight: 1.4 }}>buying power · live market · fake money</div>
        <div
          style={{
            display: "inline-block",
            background: "#5fd07a",
            color: "#0c2414",
            fontFamily: "'Press Start 2P'",
            fontSize: "2.55cqw",
            padding: "2.7cqw 3.4cqw",
            boxShadow: "inset 0 0 0 0.45cqw #3fae5c, 0 0.7cqw 0 #2c7a40",
          }}
        >
          ▸ START TRADING
        </div>
      </div>
    </div>
  );
}

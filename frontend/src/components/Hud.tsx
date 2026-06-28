import { useGameState } from "../game/useGame";

/** On-canvas headings: the floor counter during the climb, the office label inside. */
export function Hud() {
  const { phase, extFloor } = useGameState();

  if (phase === "exterior") {
    return (
      <div
        style={{
          position: "absolute",
          top: "4cqw",
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.4cqw",
          pointerEvents: "none",
          fontFamily: "'Press Start 2P'",
          textShadow: "0 0.3cqw 0 rgba(0,0,0,.8)",
        }}
      >
        <div style={{ fontSize: "2.05cqw", letterSpacing: "0.18cqw", color: "rgba(245,238,224,.72)" }}>MERIDIAN CAPITAL</div>
        <div style={{ display: "flex", alignItems: "center", gap: "1.6cqw" }}>
          <span style={{ color: "#e0a23b", fontSize: "2.2cqw", animation: "blink 0.7s steps(1) infinite" }}>▲</span>
          <span style={{ fontSize: "4.4cqw", color: "#f0e7d6", letterSpacing: "0.1cqw" }}>FL {("0" + extFloor).slice(-2)}</span>
          <span style={{ color: "#e0a23b", fontSize: "2.2cqw", animation: "blink 0.7s steps(1) infinite" }}>▲</span>
        </div>
      </div>
    );
  }

  if (phase === "intro" || phase === "dialog") {
    return (
      <div
        style={{
          position: "absolute",
          top: "2.6cqw",
          left: "3.6cqw",
          fontFamily: "'Press Start 2P'",
          fontSize: "2.05cqw",
          letterSpacing: "0.1cqw",
          color: "rgba(245,238,224,.78)",
          textShadow: "0 0.3cqw 0 rgba(0,0,0,.8)",
          pointerEvents: "none",
        }}
      >
        MERIDIAN CAPITAL · 41F
      </div>
    );
  }

  return null;
}

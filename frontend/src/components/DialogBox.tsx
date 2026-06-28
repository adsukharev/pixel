import { ANALYST_SCRIPT, EPILOGUES, plateFor, SCRIPT } from "../game/script";
import { useController, useGameState } from "../game/useGame";

/** The bottom dialogue box: speaker plate, typed text, advance arrow, and CTA. */
export function DialogBox() {
  const controller = useController();
  const { phase, lineIndex, typed, typing, done, granted, epilogue } = useGameState();

  if (granted) return null;
  if (phase !== "dialog" && phase !== "analyst") return null;
  // the analyst scene's last beat hands off to the full-screen end card
  if (phase === "analyst" && done) return null;

  const script = phase === "analyst" ? ANALYST_SCRIPT : epilogue != null ? EPILOGUES[epilogue] : SCRIPT;
  const cur = script[lineIndex];
  const plate = plateFor(cur.who);
  const body = cur.text.slice(0, typed);

  return (
    <div
      onClick={() => controller.stageTap()}
      style={{
        position: "absolute",
        left: "3.5cqw",
        right: "3.5cqw",
        bottom: "3.5cqw",
        height: "30%",
        background: "#2b2218",
        border: "1cqw solid #120d08",
        boxShadow: "inset 0 0 0 0.6cqw #4d3d2c, inset 0 0 0 1.1cqw #2b2218, 0 0.8cqw 0 rgba(0,0,0,.5)",
        boxSizing: "border-box",
        padding: "6.2cqw 5cqw 4.5cqw",
        animation: "boxin .42s cubic-bezier(.34,1.56,.64,1) both",
        cursor: "pointer",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "-3cqw",
          left: "5cqw",
          background: plate.bg,
          color: plate.fg,
          fontFamily: "'Press Start 2P'",
          fontSize: "2.7cqw",
          padding: "1.7cqw 2.6cqw",
          boxShadow: `inset 0 0 0 0.45cqw ${plate.mid}, 0 0.6cqw 0 ${plate.dark}`,
          letterSpacing: "0.05cqw",
          transformOrigin: "left bottom",
          animation: "platepop .3s cubic-bezier(.34,1.56,.64,1) .18s both",
        }}
      >
        {cur.name}
      </div>

      <div style={{ fontSize: "4.9cqw", lineHeight: 1.5, color: "#f0e7d6", textShadow: "0 0.3cqw 0 rgba(0,0,0,.45)", minHeight: "15cqw" }}>
        {body}
        <span
          style={{
            display: "inline-block",
            width: "1.4cqw",
            height: "4.4cqw",
            background: "#f0e7d6",
            marginLeft: "0.7cqw",
            transform: "translateY(0.6cqw)",
            animation: "blink 1s steps(1) infinite",
          }}
        />
      </div>

      {!typing && !done && (
        <div
          style={{
            position: "absolute",
            bottom: "2.4cqw",
            right: "4cqw",
            color: "#e0a23b",
            fontSize: "5cqw",
            lineHeight: 1,
            animation: "blink 0.9s steps(1) infinite",
            textShadow: "0 0.4cqw 0 rgba(0,0,0,.5)",
            pointerEvents: "none",
          }}
        >
          ▼
        </div>
      )}

      {done && phase === "dialog" && epilogue == null && (
        <div
          onClick={(e) => {
            e.stopPropagation();
            controller.accept();
          }}
          style={{
            position: "absolute",
            bottom: "3cqw",
            right: "4cqw",
            background: "#e0a23b",
            color: "#3a2208",
            fontFamily: "'Press Start 2P'",
            fontSize: "2.45cqw",
            padding: "2.3cqw 3cqw",
            boxShadow: "inset 0 0 0 0.45cqw #b67f22, 0 0.7cqw 0 #7e5614",
            animation: "ctapulse 1.1s ease-in-out infinite",
            cursor: "pointer",
          }}
        >
          TAKE THE ACCOUNT ▸
        </div>
      )}
    </div>
  );
}

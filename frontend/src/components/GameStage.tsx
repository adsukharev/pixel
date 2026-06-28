import { useEffect, useRef } from "react";
import { TIMING } from "../game/constants";
import { useController, useGameState } from "../game/useGame";

const EXPAND_TRANSITION = ["left", "top", "width", "height", "border-radius"]
  .map((p) => `${p} ${TIMING.EXP_DUR}s cubic-bezier(.65,0,.35,1)`)
  .join(", ");

/**
 * The canvas "stage". In the `start` phase it sits in a rounded window inside
 * the onboarding UI; on start it morphs to fill the whole frame (CSS transition).
 * Tapping the stage starts the game / advances dialogue.
 */
export function GameStage() {
  const controller = useController();
  const { phase } = useGameState();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    controller.attach(canvas);
    return () => controller.detach();
  }, [controller]);

  const startMode = phase === "start";

  const windowed: React.CSSProperties = startMode
    ? { left: "5cqw", top: "4.5cqw", width: "90cqw", height: "78cqw", borderRadius: "4.6cqw" }
    : { left: "0cqw", top: "0cqw", width: "100cqw", height: "177.78cqw", borderRadius: "0cqw" };

  return (
    <div
      onClick={() => controller.startGame()}
      style={{
        position: "absolute",
        overflow: "hidden",
        background: "#05060a",
        cursor: "pointer",
        transition: EXPAND_TRANSITION,
        ...windowed,
      }}
    >
      <canvas
        ref={canvasRef}
        width={270}
        height={480}
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "100%",
          aspectRatio: "9 / 16",
          display: "block",
          imageRendering: "pixelated",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          fontFamily: "'Press Start 2P'",
          opacity: startMode ? 1 : 0,
          transition: "opacity .35s ease",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "4cqw",
            left: "4.5cqw",
            fontSize: "2.3cqw",
            letterSpacing: "0.06cqw",
            color: "#5fd07a",
            textShadow: "0 0.3cqw 0 rgba(0,0,0,.7)",
          }}
        >
          LVL 1 · JANITOR
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "30%",
            textAlign: "center",
            color: "#f4efe2",
            fontSize: "7.4cqw",
            lineHeight: 1.25,
            letterSpacing: "0.1cqw",
            textShadow: "0 0.7cqw 0 rgba(0,0,0,.6)",
          }}
        >
          WALL ST.
          <br />
          TYCOON
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: "8cqw",
            textAlign: "center",
            color: "#5fd07a",
            fontSize: "3.3cqw",
            letterSpacing: "0.12cqw",
            textShadow: "0 0.4cqw 0 rgba(0,0,0,.6)",
            animation: "pressblink 1.1s steps(1) infinite",
          }}
        >
          PRESS START
        </div>
      </div>
    </div>
  );
}

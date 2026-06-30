import { useEffect, useMemo } from "react";
import { GameController } from "./game/GameController";
import { GameContext, useGameState } from "./game/useGame";
import { DialogBox } from "./components/DialogBox";
import { EndCard } from "./components/EndCard";
import { GameStage } from "./components/GameStage";
import { GrantModal } from "./components/GrantModal";
import { Hud } from "./components/Hud";
import { Quiz } from "./components/Quiz";
import { StartScreen } from "./components/StartScreen";

/** The 9:16 phone frame everything is composed inside. */
function PhoneFrame() {
  const { phase } = useGameState();
  const startMode = phase === "start" || phase === "expanding";

  return (
    <div
      style={{
        position: "relative",
        width: "min(100vw, 56.25dvh)",
        aspectRatio: "9 / 16",
        containerType: "size",
        overflow: "hidden",
        background: startMode ? "#ffffff" : "#05060a",
        boxShadow: "0 0 50px rgba(0,0,0,.7)",
        userSelect: "none",
        WebkitTapHighlightColor: "transparent",
        transition: "background-color .3s ease",
      }}
    >
      {/* DOM order = z-order, matching the original prototype */}
      <StartScreen />
      <GameStage />
      <Hud />
      <DialogBox />
      <GrantModal />
      <Quiz />
      <EndCard />
    </div>
  );
}

export default function App() {
  const controller = useMemo(() => new GameController(), []);

  // Scene navigation: ←/→ step through the major scenes.
  // dev hotkeys: A → junior-analyst room · 1–4 → epilogue for that portfolio pick
  //   also ?scene=analyst or ?scene=epilogue&choice=3 in the URL
  useEffect(() => {
    if (import.meta.env.DEV) {
      const params = new URLSearchParams(window.location.search);
      const scene = params.get("scene");
      if (scene === "analyst") controller.devJump("analyst");
      else if (scene === "epilogue") controller.devJump("epilogue", Number(params.get("choice")) || 3);
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") controller.gotoScene(1);
      else if (e.key === "ArrowLeft") controller.gotoScene(-1);
      else if (import.meta.env.DEV) {
        const k = e.key.toLowerCase();
        if (k === "a") controller.devJump("analyst");
        else if (k >= "1" && k <= "4") controller.devJump("epilogue", Number(k) - 1);
        else return;
      } else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [controller]);

  return (
    <GameContext.Provider value={controller}>
      <div
        style={{
          position: "fixed",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0a0807",
          fontFamily: "'VT323', monospace",
        }}
      >
        <PhoneFrame />
      </div>
    </GameContext.Provider>
  );
}

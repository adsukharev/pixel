import { useMemo } from "react";
import { GameController } from "./game/GameController";
import { GameContext, useGameState } from "./game/useGame";
import { DialogBox } from "./components/DialogBox";
import { GameStage } from "./components/GameStage";
import { GrantModal } from "./components/GrantModal";
import { Hud } from "./components/Hud";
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
    </div>
  );
}

export default function App() {
  const controller = useMemo(() => new GameController(), []);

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
          fontFamily: "'Pixelify Sans', sans-serif",
        }}
      >
        <PhoneFrame />
      </div>
    </GameContext.Provider>
  );
}

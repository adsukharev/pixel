import { createContext, useContext, useSyncExternalStore } from "react";
import type { GameController, GameState } from "./GameController";

/** Provides the singleton {@link GameController} to the component tree. */
export const GameContext = createContext<GameController | null>(null);

/** Access the controller (for dispatching actions like `startGame`). */
export function useController(): GameController {
  const c = useContext(GameContext);
  if (!c) throw new Error("useController must be used within a <GameContext.Provider>");
  return c;
}

/** Subscribe to the live game state. Re-renders only on discrete state changes. */
export function useGameState(): GameState {
  const controller = useController();
  return useSyncExternalStore(controller.subscribe, controller.getSnapshot);
}

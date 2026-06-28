import { CANVAS_H, CANVAS_W, DEFAULT_PROPS, EXT_TOTAL, TIMING } from "./constants";
import { now } from "./easing";
import { SCRIPT } from "./script";
import type { GamePhase, GameProps } from "./types";
import { drawChar, drawIndicator, drawSpot, introPos } from "./render/characters";
import { drawExterior } from "./render/exterior";
import { drawBackWall, drawCeiling, drawCooler, drawDesk, drawFloor, drawPlant } from "./render/room";
import { createScene, type Scene } from "./render/scene";

/** The React-visible game state (everything the DOM overlays render from). */
export interface GameState {
  phase: GamePhase;
  /** Index into {@link SCRIPT} of the current dialogue line. */
  lineIndex: number;
  /** Number of characters of the current line revealed so far. */
  typed: number;
  /** Whether the current line is still being typed out. */
  typing: boolean;
  /** Whether the last line has finished (CTA can show). */
  done: boolean;
  /** Whether the player accepted the demo account (grant modal). */
  granted: boolean;
  /** Current floor shown in the exterior HUD (1–41). */
  extFloor: number;
}

const INITIAL_STATE: GameState = {
  phase: "start",
  lineIndex: 0,
  typed: 0,
  typing: true,
  done: false,
  granted: false,
  extFloor: 1,
};

type Listener = () => void;

/**
 * Owns the cutscene: the phase state machine, the requestAnimationFrame render
 * loop, and the canvas drawing. Exposes a {@link GameState} snapshot that React
 * subscribes to via `useSyncExternalStore`; only discrete state changes trigger
 * a React render — continuous animation lives entirely in the canvas loop.
 */
export class GameController {
  readonly props: GameProps;

  private state: GameState = INITIAL_STATE;
  private readonly listeners = new Set<Listener>();

  private scene: Scene = createScene();
  private ctx: CanvasRenderingContext2D | null = null;
  private raf = 0;
  private running = false;

  // ---- timing anchors (seconds) ----
  private expandT0 = Infinity;
  private exteriorT0 = Infinity;
  private introT0 = Infinity;
  private dialogT0 = 0;
  private hopT = -1;
  private dialogStarted = false;

  private typeTimer: ReturnType<typeof setInterval> | null = null;

  constructor(props: Partial<GameProps> = {}) {
    this.props = { ...DEFAULT_PROPS, ...props };
  }

  // ---------------------------------------------------------------- store API
  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  getSnapshot = (): GameState => this.state;

  private setState(patch: Partial<GameState>): void {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  // ---------------------------------------------------------------- lifecycle
  attach(canvas: HTMLCanvasElement): void {
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    this.ctx = canvas.getContext("2d");
    if (!this.running) {
      this.running = true;
      const loop = () => {
        this.tick();
        this.draw();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }
  }

  detach(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
    if (this.typeTimer) clearInterval(this.typeTimer);
    this.ctx = null;
  }

  // ---------------------------------------------------------------- actions
  /** Triggered by the "Start game" button / first stage tap. */
  startGame(): void {
    if (this.state.phase !== "start") return;
    this.expandT0 = now();
    this.setState({ phase: "expanding" });
  }

  /** Tap anywhere on the stage. */
  stageTap(): void {
    if (this.state.phase === "start") this.startGame();
    else if (this.state.phase === "dialog") this.advance();
  }

  /** Accept the demo account (the dialogue CTA). */
  accept(): void {
    this.setState({ granted: true });
  }

  // ---------------------------------------------------------------- phase machine
  private tick(): void {
    const t = now();
    const { phase } = this.state;
    if (phase === "expanding" && t - this.expandT0 >= TIMING.EXP_DUR) {
      this.exteriorT0 = now();
      this.setState({ phase: "exterior" });
    } else if (phase === "exterior" && t - this.exteriorT0 >= EXT_TOTAL) {
      this.introT0 = now();
      this.setState({ phase: "intro" });
    } else if (phase === "intro" && !this.dialogStarted && t - this.introT0 >= TIMING.INTRO_TOTAL) {
      this.startDialog();
    }
  }

  private startDialog(): void {
    if (this.dialogStarted) return;
    this.dialogStarted = true;
    this.dialogT0 = now();
    this.hopT = this.dialogT0;
    this.setState({ phase: "dialog" });
    this.startTyping(0);
  }

  private advance(): void {
    if (this.state.granted || this.state.done) return;
    const cur = SCRIPT[this.state.lineIndex];
    if (this.state.typing) {
      if (this.typeTimer) clearInterval(this.typeTimer);
      this.setState({ typed: cur.text.length, typing: false });
      return;
    }
    if (this.state.lineIndex < SCRIPT.length - 1) {
      const ni = this.state.lineIndex + 1;
      this.hopT = now();
      this.setState({ lineIndex: ni, typed: 0, typing: true });
      this.startTyping(ni);
    } else {
      this.setState({ done: true });
    }
  }

  private startTyping(idx: number): void {
    if (this.typeTimer) clearInterval(this.typeTimer);
    const text = SCRIPT[idx].text;
    const sp = this.props.textSpeed;
    let i = 0;
    this.typeTimer = setInterval(() => {
      i++;
      this.setState({ typed: i });
      if (i >= text.length) {
        if (this.typeTimer) clearInterval(this.typeTimer);
        this.setState({ typing: false });
      }
    }, sp);
  }

  private setExtFloor(floor: number): void {
    if (floor !== this.state.extFloor) this.setState({ extFloor: floor });
  }

  // ---------------------------------------------------------------- drawing
  private draw(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    const t = now();
    const { phase } = this.state;

    if (phase === "start" || phase === "expanding" || phase === "exterior") {
      drawExterior(ctx, this.scene, { phase, exteriorT0: this.exteriorT0, t }, (f) => this.setExtFloor(f));
      return;
    }

    // ---- interior ----
    drawCeiling(ctx);
    drawBackWall(ctx, this.scene);
    drawFloor(ctx);
    drawDesk(ctx, this.props.crtGlow);
    drawPlant(ctx, 18, 300);
    drawCooler(ctx, 250, 302);

    const dialog = phase === "dialog" && !this.state.granted;
    const ip = introPos(phase, this.introT0, t);
    const active = dialog ? SCRIPT[this.state.lineIndex].who : null;
    const frame = { phase, lineIndex: this.state.lineIndex, granted: this.state.granted, t, hopT: this.hopT, introT0: this.introT0 };

    if (dialog && this.props.focusSpot && active) drawSpot(ctx, active);
    drawChar(ctx, "marcus", { mopping: phase === "intro" }, frame);
    drawChar(ctx, "chad", { x: ip.chadX, walk: ip.walkChad }, frame);
    drawChar(ctx, "jessica", { x: ip.jessX, walk: ip.walkJess }, frame);
    if (dialog && active) drawIndicator(ctx, active, t);

    // vignette
    const vg = ctx.createRadialGradient(135, 250, 60, 135, 270, 280);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(8,5,2,0.5)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
}

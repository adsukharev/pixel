import { CANVAS_H, CANVAS_W, DEFAULT_PROPS, EXT_TOTAL, TIMING } from "./constants";
import { now } from "./easing";
import { ANALYST_SCRIPT, EPILOGUES, SCRIPT } from "./script";
import type { GamePhase, GameProps, ScriptLine } from "./types";
import { clamp01, easeInOutQuad } from "./easing";
import { drawChar, drawIndicator, drawSpot, introPos } from "./render/characters";
import { drawExterior } from "./render/exterior";
import {
  drawAnalystCeiling,
  drawAnalystDesk,
  drawAnalystFloor,
  drawAnalystWall,
  drawBackWall,
  drawCeiling,
  drawCooler,
  drawDesk,
  drawFloor,
  drawPlant,
  drawTradingPods,
} from "./render/room";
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
  /** Whether the onboarding quiz screen is open (after "START TRADING"). */
  quiz: boolean;
  /** Current floor shown in the exterior HUD (1–41). */
  extFloor: number;
  /**
   * When set, the office-scene dialogue plays an {@link EPILOGUES} script at
   * this index (the player's portfolio pick) instead of the main {@link SCRIPT}.
   */
  epilogue: number | null;
}

const INITIAL_STATE: GameState = {
  phase: "start",
  lineIndex: 0,
  typed: 0,
  typing: true,
  done: false,
  granted: false,
  quiz: false,
  extFloor: 1,
  epilogue: null,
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
  private walkoutT0 = Infinity;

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
    else if (this.state.phase === "dialog" || this.state.phase === "analyst") this.advance();
  }

  /** Accept the demo account (the dialogue CTA). */
  accept(): void {
    this.setState({ granted: true });
  }

  /** Open the onboarding quiz (the grant modal's "START TRADING" button). */
  startQuiz(): void {
    this.setState({ quiz: true });
  }

  /** The dialogue script currently driving the active scene. */
  private get activeScript(): ScriptLine[] {
    if (this.state.phase === "analyst") return ANALYST_SCRIPT;
    if (this.state.epilogue != null) return EPILOGUES[this.state.epilogue];
    return SCRIPT;
  }

  /**
   * Return from the result graph to the office scene and play the epilogue for
   * the player's portfolio pick (the second decision).
   */
  startEpilogue(choice: number): void {
    this.hopT = now();
    this.setState({
      quiz: false,
      granted: false,
      phase: "dialog",
      epilogue: choice,
      lineIndex: 0,
      typed: 0,
      typing: true,
      done: false,
    });
    this.startTyping(0);
  }

  /** Everyone leaves the office; the new-room scene follows automatically. */
  private startWalkout(): void {
    if (this.typeTimer) clearInterval(this.typeTimer);
    this.walkoutT0 = now();
    this.setState({ phase: "walkout", typing: false, done: false });
  }

  /** The junior-analyst desk scene — your own desk beside Jessica's. */
  private startAnalyst(): void {
    this.hopT = now();
    this.setState({ phase: "analyst", lineIndex: 0, typed: 0, typing: true, done: false });
    this.startTyping(0);
  }

  /** Dev-only: jump straight into a later scene for quick iteration. */
  devJump(scene: "epilogue" | "analyst", choice = 3): void {
    if (this.typeTimer) clearInterval(this.typeTimer);
    this.dialogStarted = true;
    if (scene === "epilogue") this.startEpilogue(choice);
    else this.startAnalyst();
  }

  /** Major scenes, in narrative order, for arrow-key navigation. */
  private static readonly SCENES = ["start", "exterior", "intro", "dialog", "epilogue", "analyst"] as const;

  /** Map the current phase back to an index into {@link GameController.SCENES}. */
  private currentSceneIndex(): number {
    const { phase, epilogue } = this.state;
    if (phase === "exterior") return 1;
    if (phase === "intro") return 2;
    if (phase === "dialog") return epilogue != null ? 4 : 3;
    if (phase === "walkout" || phase === "analyst") return 5;
    return 0; // start / expanding
  }

  /** Reset all timing anchors so a jumped-to scene starts cleanly. */
  private resetTiming(): void {
    this.expandT0 = Infinity;
    this.exteriorT0 = Infinity;
    this.introT0 = Infinity;
    this.walkoutT0 = Infinity;
    this.hopT = -1;
    this.dialogStarted = false;
  }

  /** Step to the previous/next scene (arrow-key navigation). */
  gotoScene(delta: number): void {
    const max = GameController.SCENES.length - 1;
    const next = Math.max(0, Math.min(max, this.currentSceneIndex() + delta));
    if (this.typeTimer) clearInterval(this.typeTimer);
    this.resetTiming();
    switch (GameController.SCENES[next]) {
      case "start":
        this.setState({ ...INITIAL_STATE });
        break;
      case "exterior":
        this.exteriorT0 = now();
        this.setState({ ...INITIAL_STATE, phase: "exterior" });
        break;
      case "intro":
        this.introT0 = now();
        this.setState({ ...INITIAL_STATE, phase: "intro" });
        break;
      case "dialog":
        this.dialogStarted = true;
        this.dialogT0 = now();
        this.hopT = this.dialogT0;
        this.setState({ ...INITIAL_STATE, phase: "dialog" });
        this.startTyping(0);
        break;
      case "epilogue":
        this.dialogStarted = true;
        this.startEpilogue(3);
        break;
      case "analyst":
        this.dialogStarted = true;
        this.startAnalyst();
        break;
    }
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
    } else if (phase === "walkout" && t - this.walkoutT0 >= TIMING.WALKOUT_DUR) {
      this.startAnalyst();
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
    const script = this.activeScript;
    const cur = script[this.state.lineIndex];
    if (this.state.typing) {
      if (this.typeTimer) clearInterval(this.typeTimer);
      this.setState({ typed: cur.text.length, typing: false });
      return;
    }
    if (this.state.lineIndex < script.length - 1) {
      const ni = this.state.lineIndex + 1;
      this.hopT = now();
      this.setState({ lineIndex: ni, typed: 0, typing: true });
      this.startTyping(ni);
    } else if (this.state.phase === "dialog" && this.state.epilogue != null) {
      // end of the epilogue → "Now come with me." → everyone walks out
      this.startWalkout();
    } else {
      // end of the main intro dialogue (CTA) or the analyst scene (end card)
      this.setState({ done: true });
    }
  }

  private startTyping(idx: number): void {
    if (this.typeTimer) clearInterval(this.typeTimer);
    const text = this.activeScript[idx].text;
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

    if (phase === "analyst") {
      this.drawAnalyst(ctx, t);
      return;
    }

    // ---- office interior (intro / dialog / walkout) ----
    drawCeiling(ctx);
    drawBackWall(ctx, this.scene);
    drawFloor(ctx);
    drawDesk(ctx, this.props.crtGlow);
    drawPlant(ctx, 18, 300);
    drawCooler(ctx, 250, 302);

    const dialog = phase === "dialog" && !this.state.granted;
    const ip = introPos(phase, this.introT0, t);
    const active = dialog ? this.activeScript[this.state.lineIndex].who : null;
    const frame = { phase, lineIndex: this.state.lineIndex, granted: this.state.granted, activeWho: active, t, hopT: this.hopT, introT0: this.introT0 };

    if (dialog && this.props.focusSpot && active) drawSpot(ctx, active);
    if (phase === "walkout") {
      // everyone strides out to the right, Jessica leading
      const wp = easeInOutQuad(clamp01((t - this.walkoutT0) / TIMING.WALKOUT_DUR));
      const exit = (x0: number) => Math.round(x0 + wp * (360 - x0));
      const walking = wp < 1;
      drawChar(ctx, "marcus", { x: exit(26), walk: walking }, frame);
      drawChar(ctx, "chad", { x: exit(106), walk: walking }, frame);
      drawChar(ctx, "jessica", { x: exit(196), walk: walking }, frame);
    } else {
      drawChar(ctx, "marcus", { mopping: phase === "intro" }, frame);
      drawChar(ctx, "chad", { x: ip.chadX, walk: ip.walkChad }, frame);
      drawChar(ctx, "jessica", { x: ip.jessX, walk: ip.walkJess }, frame);
    }
    if (dialog && active) drawIndicator(ctx, active, t);

    this.drawVignette(ctx);
  }

  /** The junior-analyst desk scene: a trading floor, your own desk beside Jessica's. */
  private drawAnalyst(ctx: CanvasRenderingContext2D, t: number): void {
    drawAnalystCeiling(ctx);
    drawAnalystWall(ctx, t);
    drawAnalystFloor(ctx);
    drawTradingPods(ctx, this.props.crtGlow); // rows of desks receding into the floor
    drawAnalystDesk(ctx, this.props.crtGlow, t);

    // Jessica walks you in on the left; Chad heckles from across the floor (right).
    const POS: Record<string, number> = { jessica: 64, marcus: 144, chad: 224 };
    const active = this.activeScript[this.state.lineIndex].who;
    const frame = { phase: "analyst" as const, lineIndex: this.state.lineIndex, granted: false, activeWho: active, t, hopT: this.hopT, introT0: this.introT0 };

    if (this.props.focusSpot) drawSpot(ctx, active, POS[active]);
    drawChar(ctx, "chad", { x: POS.chad }, frame);
    drawChar(ctx, "marcus", { x: POS.marcus, mop: false }, frame); // the mop's gone now
    drawChar(ctx, "jessica", { x: POS.jessica }, frame);
    drawIndicator(ctx, active, t, POS[active]);

    this.drawVignette(ctx);
  }

  private drawVignette(ctx: CanvasRenderingContext2D): void {
    const vg = ctx.createRadialGradient(135, 250, 60, 135, 270, 280);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(8,5,2,0.5)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
}

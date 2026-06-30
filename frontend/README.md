# The Bet — Wall St. Tycoon (frontend)

An interactive pixel-art intro cutscene for an edtech "learn to invest by playing"
app. A janitor at Meridian Capital is goaded into a bet and handed a $1,000 demo
trading account — the hook into the actual trading game.

This is a structured rewrite of the original Claude Design single-file prototype
(`../prototype/bomj from wall street/The Bet.dc.html`), which ran on a bespoke
`DCLogic` runtime. The visuals and timing are preserved 1:1; the code is now a
conventional Vite + React + TypeScript app.

## Run

All commands below run from this `frontend/` directory (the repo root has no
`package.json`):

```bash
cd frontend          # from the repo root
npm install
npm run dev          # http://localhost:5173
npm run dev:tunnel   # dev server + public Cloudflare tunnel (URL printed in logs)
npm run build        # type-check + production build to dist/
npm run preview      # serve the production build
```

### Public sharing via Cloudflare Tunnel

`npm run dev:tunnel` runs Vite and a free Cloudflare *quick tunnel* together, then
prints the public URL as a banner in the logs:

```
────────────────────────────────────────────────────────────────
  🌍  Публичный URL (Cloudflare Tunnel):
      https://<random>.trycloudflare.com
      → проксируется на http://localhost:5173
────────────────────────────────────────────────────────────────
```

- Requires `cloudflared` on PATH (`brew install cloudflared`).
- The orchestrator lives in `scripts/dev-with-tunnel.mjs` (no extra deps).
- `allowedHosts: true` in `vite.config.ts` lets the tunnel domain reach the dev server.
- Free quick tunnels get a **new random URL on every restart**. For a stable
  hostname, use a named tunnel + your own domain instead.

## Architecture

The **canvas engine is framework-agnostic** and owns all per-frame animation;
**React only renders the DOM overlays** (start screen, dialogue box, HUD, modal)
and re-renders solely on discrete state changes.

```
src/
  main.tsx                 # React entry
  App.tsx                  # phone frame + overlay composition + GameController provider
  index.css                # font-faces, reset, shared @keyframes

  game/
    GameController.ts       # ⭐ state machine + rAF loop + draw orchestration; the store
    useGame.ts              # React context + useSyncExternalStore hooks
    constants.ts            # canvas size, phase timings, tower/room geometry
    types.ts                # shared types (GamePhase, ScriptLine, Palette, ...)
    script.ts               # dialogue lines + speaker-plate colours
    cast.ts                 # character palettes + placement
    rng.ts                  # seeded LCG (deterministic procedural scenery)
    easing.ts               # easing fns + `now()` clock
    render/
      scene.ts              # procedural scene data (skyline, tower windows, crowd)
      geometry.ts           # perspective helpers (conv/qpt/sub/poly/seg)
      skyline.ts            # parallax skyline behind the office windows
      exterior.ts           # establishing shot: crane up the tower (start/exterior)
      room.ts               # interior office + furniture
      characters.ts         # pixel-art sprites, spotlight, speaker indicator, walk-in

  components/
    GameStage.tsx           # <canvas> + window→fullscreen morph + tap handling
    StartScreen.tsx         # Trade Republic onboarding UI
    Hud.tsx                 # floor counter / office label
    DialogBox.tsx           # typed dialogue, advance arrow, "TAKE THE ACCOUNT" CTA
    GrantModal.tsx          # $1,000 demo-account reward card
```

## Phase state machine

`GameController` drives a single forward flow (see `GamePhase`):

```
start ──tap/Start──▶ expanding ──0.72s──▶ exterior ──~7.4s──▶ intro ──~5.7s──▶ dialog
                     (CSS morph)          (crane up)          (walk-in)        (typed lines)
                                                                                   │
                                                          last line + "TAKE THE ACCOUNT" ─▶ granted (modal)
```

- Phase transitions that are purely time-based (`expanding→exterior→intro→dialog`)
  are checked each frame in `GameController.tick()`.
- `granted` and `done` are booleans layered on top of `dialog`, not separate phases.

## Tunables

`GameController`'s constructor accepts `Partial<GameProps>` (see `constants.ts`
for defaults): `textSpeed` (typing ms/char), `focusSpot` (spotlight the speaker),
`crtGlow` (monitor glow). These were the original Claude Design editor controls.

## Extending it

- **Next screen:** the "▸ START TRADING" button in `GrantModal.tsx` is the
  hand-off point into the trading game — wire it to your next route/scene.
- **More dialogue / characters:** add lines to `script.ts` and cast entries to
  `cast.ts`; the renderer and state machine pick them up automatically.
- **New scenes:** add a phase to `GamePhase`, a transition in `tick()`, and a
  renderer module under `render/`.
```

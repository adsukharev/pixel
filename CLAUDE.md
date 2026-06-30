# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A hackathon edtech prototype: **"The Bet — Wall St. Tycoon"**, an interactive pixel-art intro that teaches investing by playing. 
You start as a janitor in an investment fund in Wall Street but then grow to its CEO.
When user finishes the game, we assign a profile to the user and suggest 3 versions 
of portfolios to start with – and one of them as recommended one based on how a user played the game.

## Repository layout

This is a Git repo with **no root `package.json`** — all real code lives in `frontend/`.

- `frontend/` — the **only active codebase**. Vite + React 18 + TypeScript. Run everything from here.
- `prototype/bomj from wall street/` — the original single-file Claude Design prototype (`The Bet.dc.html`) running on a bespoke `DCLogic` runtime. The frontend is a 1:1 structured rewrite of this; keep it as a visual/timing reference, don't build on it.
- `server/` — empty placeholder. No backend yet.

## Commands

Always work from `frontend/`:

```bash
cd frontend
npm install
npm run dev          # Vite dev server → http://localhost:5173
npm run dev:tunnel   # dev server + public Cloudflare quick tunnel (needs `cloudflared` on PATH)
npm run build        # tsc -b && vite build → dist/
npm run typecheck    # tsc -b --noEmit
npm run preview      # serve the production build
```

There is **no test runner and no linter** configured — `npm run typecheck` (or `npm run build`) is the only correctness gate. Use it after changes.

## Architecture

The single most important fact: the **canvas engine is framework-agnostic and owns
all per-frame animation; React only renders the DOM overlays** (start screen,
dialogue box, HUD, modal, quiz, end card) and re-renders only on discrete state
changes.

- `frontend/src/game/GameController.ts` — ⭐ the store. A class holding game state + a `requestAnimationFrame` loop that ticks time-based phase transitions and orchestrates all `render/*` draw calls onto the `<canvas>`. This is where game logic and the state machine live.
- `frontend/src/game/useGame.ts` — bridges the controller into React via context + `useSyncExternalStore`. Components subscribe here; they do **not** drive animation.
- `frontend/src/game/render/*` — pure canvas draw modules (skyline, exterior crane-up shot, room/furniture, pixel-art characters). Procedural scenery is deterministic via the seeded LCG in `rng.ts`.
- `frontend/src/components/*` — the React DOM overlays composed inside a 9:16 phone frame in `App.tsx`. DOM order in `PhoneFrame` = z-order, matching the original prototype.

### Phase state machine

`GameController` drives one mostly-forward flow (`GamePhase` in `game/types.ts`):

```
start → expanding → exterior → intro → dialog → walkout → analyst
```

- Purely time-based transitions (`expanding→exterior→intro→dialog`) are checked each frame in `GameController.tick()`.
- `granted` / `done` are booleans layered on top of `dialog`, not separate phases.
- `walkout` (cast exits right) and `analyst` (junior-analyst desk scene) are newer phases that the `frontend/README.md` architecture section predates — trust the code in `types.ts` / `GameController.ts` over the README for the phase list.

### Learning-game content (beyond the cutscene)

- `game/script.ts` — dialogue lines + speaker-plate colours. `game/cast.ts` — character palettes + placement. Add lines/characters here; the renderer and state machine pick them up automatically.
- `game/quiz.ts` (+ `components/Quiz.tsx`, `JessicaMascot.tsx`) — the onboarding quiz: questions, options, correct index, and a lesson `explanation` shown after answering. Copy is currently placeholder/seed.
- `game/investment.ts` (+ `components/InvestmentGraph.tsx`, `EndCard.tsx`) — generates a deterministic-looking investment value series for the result graph, starting at $1,000 and landing on a target keyed to the player's portfolio choice (0=cash … 3=all-in stocks).

## Dev navigation & scene jumping

`App.tsx` wires keyboard/URL shortcuts for jumping around scenes during dev:

- `←` / `→` — step through major scenes (`controller.gotoScene(±1)`), available in all builds.
- **DEV only:** `A` → junior-analyst room; `1`–`4` → epilogue for that portfolio pick.
- **DEV only URL params:** `?scene=analyst` or `?scene=epilogue&choice=3`.

## Tunables

`GameController`'s constructor takes `Partial<GameProps>` (defaults in `game/constants.ts`): `textSpeed` (typing ms/char), `focusSpot` (spotlight the speaker), `crtGlow` (monitor glow) — the original Claude Design editor controls.

## Further reading

`frontend/README.md` has the full file-by-file tree, the Cloudflare tunnel details, and extension notes. It is the authoritative deep-dive — but its phase diagram and file list lag the current code; verify against source.

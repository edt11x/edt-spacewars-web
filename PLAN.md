# Project plan — edt-spacewars-web

> Memory file for later sessions. Update at the end of significant work.

## Current state (2026-08-25)

- **App**: browser Space Wars clone, human vs computer.
- **Version**: `0.1.0`
- **Stack**: Vite + TypeScript + Canvas 2D + Vitest.
- **Repository**: https://github.com/edt11x/edt-spacewars-web
- **Run**: `npm install && npm run dev` → http://localhost:5173

## Gameplay (what shipped)

- Two vector ships, wraparound playfield, gravity well (the star).
- Controls: rotate, thrust, fire, hyperspace. Limited fuel, ammo, hyper charges.
- Glancing hits blow off left or right drive (turn/thrust degrade). Nose / second hit on a dead drive destroys the ship.
- CPU Wedge: lead aiming, sun avoidance, bullet dodge, delayed reactions (~120 ms).
- 90-second match, kill count, pause, restart.

## Layout

| Path | Role |
| --- | --- |
| `src/game/math.ts` | wrap, angles, lead aiming |
| `src/game/physics.ts` | gravity, integrate, hit parts |
| `src/game/sim.ts` | world step, spawn, damage, match clock |
| `src/game/ai.ts` | computer player |
| `src/game/input.ts` | keyboard + thumb pad |
| `src/game/render.ts` | vector draw |
| `src/game/game.ts` | rAF loop, HUD hooks, SFX |
| `tests/` | vitest coverage of sim/physics/AI |

## Key decisions

- Pure functions in `sim` / `physics` / `ai` so tests do not need a browser.
- Touch pads always rendered; faded on fine pointers so desktops stay uncluttered.
- Relative Vite `base: './'` so the build works on grok.me, Vercel, or a subpath.

## Verification (2026-08-25)

- `npm test` — 18 unit tests pass (math, physics, sim, AI).
- `npm run lint` / `npm run build` — clean Vite production build.
- Headless Chrome: START, thrust (fuel drops), fire (ammo drops), P pause/RESUME, iPad-sized thumb pads, 390px portrait.

## Known issues / next steps

- CPU is competent but not tournament-level; difficulty slider not implemented.
- No local two-human mode (user asked for computer vs human only).
- grok.me Publish is Grok.com Build Mode (not the CLI). GitHub repo is `edt11x/edt-spacewars-web`.
- Optional: bouncing shells, gravity invert, wrap-off walls (arcade DIP-style options).
- Phone portrait still overlays pads on a small 4:3 field; iPad landscape is the intended touch layout.

## Commands

```bash
npm test
npm run lint
npm run build
npm run preview
```

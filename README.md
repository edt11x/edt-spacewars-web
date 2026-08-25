# Space Wars (`edt-spacewars-web`)

A Cinematronics-style **Space Wars** vector duel in the browser. You fly the
cyan **Needle**; the computer flies the amber **Wedge**. Built with **Vite**
and TypeScript. Static output — host on **grok.me**, Vercel, or any static
server.

Source: [github.com/edt11x/edt-spacewars-web](https://github.com/edt11x/edt-spacewars-web).

Version **0.1.0**.

## Play

The star in the middle has gravity. The screen wraps. Missiles and ships
coast with inertia. A glancing hit shears off a drive: lose the left drive
and left rotation dies; lose the right and you barely turn the other way.
A nose hit, the sun, or a head-on crash kills. Hyperspace jumps you
somewhere else — usually. Each match lasts 90 seconds. Most kills wins.

### Keyboard

| Key | Action |
| --- | --- |
| `←` `→` or `A` `D` | Rotate |
| `↑` or `W` | Thrust |
| `Space` | Fire |
| `↓` / `H` / `S` | Hyperspace |
| `P` / `Esc` | Pause |
| `Enter` / `Space` | Start or play again |

### iPad / touch

- **Left thumb pad** — drag left/right to rotate, drag up to thrust.
- **FIRE** — right-hand button (hold to repeat while ammo remains).
- **HYPER** — smaller button above fire.
- **START** on the title card.

Add to Home Screen for a full-bleed arcade feel (`apple-mobile-web-app-capable`).

## Local development

```bash
npm install
npm run dev
```

Vite prints a URL (usually `http://localhost:5173`).

```bash
npm test          # vitest
npm run lint      # tsc --noEmit
npm run build     # typecheck + vite build → dist/
npm run preview   # serve dist/
```

## Deploy

This is a static Vite app (`dist/`). `base` is `./` so it works at a domain
root or a subpath.

### grok.me

Grok Build Mode **Publish** deploys to a `*.grok.me` URL. Use the project
name **edt-spacewars-web** so the public host is
`https://edt-spacewars-web.grok.me`.

### Vercel

```bash
npx vercel --prod
```

Or import the GitHub repo; framework **Vite**, build `npm run build`,
output `dist`. `vercel.json` rewrites all routes to `index.html`.

## Why this stack?

- **Vite + TypeScript** — fast dev server, typed sim, static production build.
- **Canvas 2D** — vector look without a game-engine dependency.
- **No backend** — grok.me / Vercel free static hosting is enough.
- **Vitest** — physics, wraparound math, AI, and match rules are unit-tested.

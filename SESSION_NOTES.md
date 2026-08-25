# Session notes — edt-spacewars-web

## User prompt (2026-08-25)

> Make a game that I can push to grok.me called edt-spacewars-web, modelled
> after the old Space Wars arcade game, that will run on the web using Vite
> and other modern frameworks. Review my global Commit Workflow so you know
> what information to generate. I want to have the computer play one player
> and I will play the other player. Create thumb pad controls so this can
> be played on an iPad and logical keyboard controls, for example arrows
> and spacebar, so this can be played on a computer.

## Answers / decisions (inferred from the prompt; no blocking clarifications)

| Topic | Decision |
| --- | --- |
| Title / slug | `edt-spacewars-web` — intended grok.me host name `edt-spacewars-web.grok.me` |
| Model | Cinematronics *Space Wars* (1977): vector ships, central star gravity, wraparound, thrust/rotate/fire/hyperspace, partial drive damage |
| Stack | Vite 8 + TypeScript + Canvas 2D + Vitest. No React: the playfield is a canvas; HUD and pads are HTML. Matches `edt-invader-web`. |
| Opponents | Human is cyan **Needle** (P1). Computer is amber **Wedge** (P2). Always vs CPU. |
| Keyboard | `←` `→` rotate, `↑` thrust, `Space` fire, `↓` / `H` hyperspace, `P` pause, `Enter` start |
| iPad | Left circular thumb pad (rotate + thrust). Right: FIRE and HYPER. Pointer events, multitouch, `touch-action: none`, apple-mobile-web-app meta. |
| Match | 90-second timed bout (arcade “quarter” length). Most kills wins. |
| Docs for commit workflow | `.gitignore`, `SESSION_NOTES.md`, `PLAN.md`, `COMMIT_WORKFLOW.md`, `README.md`, version `0.1.0` |
| Hosting | Static Vite `dist/`. `base: './'`. `vercel.json` SPA rewrite. grok.me Publish is a Grok Build Mode action (not a CLI in this environment). |

## Follow-up prompt (2026-08-25)

> Publish this to grok.me Run the commit workflow, creating a new github
> repo, https://github.com/edt11x/edt-spacewars-web.git

## Answers / decisions (this landing)

| Topic | Decision |
| --- | --- |
| GitHub | Create **public** `edt11x/edt-spacewars-web` (matches `edt-invader-web` and the URL given). `autoInit: false`. |
| What to commit | Whole game tree already in `.gitignore` discipline: source, tests, docs, Vite configs. Not `node_modules/` or `dist/`. |
| Version | Keep `0.1.0` — first landing, already introduced. |
| grok.me | Grok Build CLI has no Publish command. grok.me is Grok.com Build Mode. Attempt Vercel (same CDN grok.me uses) if credentials exist. |

## Not done / blocked

- Direct `*.grok.me` publish is a Grok.com Build Mode **Publish** button, not available in this CLI.

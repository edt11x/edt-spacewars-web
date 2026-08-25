# Commit Workflow

This is the project-local copy of the global commit workflow (see
`~/.grok/skills/commit-workflow/SKILL.md`). Run it when landing work:
prepare, verify, commit, and push.

## Goals

- Never guess user intent on ambiguous items — ask first.
- Produce a clean, reviewable conventional commit.
- Preserve session context (prompts, decisions) so another model can resume.
- Only commit files that belong; respect `.gitignore`.

## Phase 1 — Inspect

```bash
git status
git diff --stat
git branch -vv
git remote -v
git log --oneline -10
```

Find nested repos / submodules. Ignore `node_modules/**` and `dist/`.

## Phase 2 — Clarify

Ask about unrelated dirty files, secrets, generated artifacts, which repos
to include. If the user already answered in this conversation, do not re-ask.

## Phase 3 — Ignore rules, then docs

1. Update `.gitignore` **before** staging.
2. Write or update `SESSION_NOTES.md` (prompts + answers) and `PLAN.md`
   (what was done, decisions, known issues, next steps).
3. Update `README.md` when user-facing behavior changed.

## Phase 4 — Version (once)

Bump `package.json` version **once** per landing. Current scheme: `0.1.0`.
Keep the footer in `index.html` and `VERSION` in `src/game/constants.ts`
in sync with `package.json`.

## Phase 5 — Tests, lint, build

```bash
npm test
npm run lint
npm run build
```

Add or extend unit tests for new simulation / AI / physics behavior.

## Phase 6 — Trust and scan

Workspace is marked trusted in `.vscode/settings.json`. `.snyk` policy is
present. If Snyk CLI is missing, say so and rely on `npm test` + `npm run lint`.

## Phase 7 — Stage, commit, push (once)

One conventional commit per repo. Subject ≤ 72 chars, imperative.
Push to the current upstream (`git push -u origin main` if none).

Stop. Do not re-stage, re-commit, or re-enter Phase 1.

## Files this repo typically lands

- `src/`, `tests/`, `index.html`, `public/`
- `.gitignore`, `package.json`, `package-lock.json`, Vite/TS configs
- `README.md`, `SESSION_NOTES.md`, `PLAN.md`, `COMMIT_WORKFLOW.md`
- `LICENSE`, `vercel.json`

# AGENTS.md — robot-harness

This file tells AI coding agents (Claude Code, Cursor, etc.) the rules of
this project. Read it fully before making changes.

robot-harness is itself a tool that generates files like this one for
other projects — so this file doubles as a worked example of what it
produces, filled in for real instead of left with `___` placeholders.

## Stack

- Language / framework: Node.js (ESM), no framework — a small CLI
- Package manager: npm
- Database: none

## Project structure

- `bin/cli.js` — CLI entry point (commander), wires up `init`/`doctor`/
  `update`/`guard`.
- `src/init.js` — prompts, profiles, template rendering, writes the docs.
- `src/update.js` — re-renders tracked docs, skipping files the user edited.
- `src/manifest.js` — reads/writes `.robot-harness.json` (hash per
  installed file, used by `update` to detect edits).
- `src/guard.js` — secret-pattern scan over staged git files.
- `src/doctor.js` — health check: missing files, placeholders, `.gitignore`
  coverage, hook presence, staged secrets.
- `templates/*.tmpl` — the doc templates installed into a target project.
- `templates/hooks/pre-commit` — the git hook `init` can install.
- `test/*.test.js` — Node's built-in test runner (`node:test`).

## Commands

- Install deps: `npm install`
- Run dev / try the CLI locally: `node bin/cli.js init`
- Run tests: `npm test`
- Run lint / typecheck: none configured (plain JS, no build step)
- Build: none — published as-is (`files` in package.json controls what ships)

## Conventions

- Plain ESM (`"type": "module"`), no TypeScript, no bundler.
- Commit style: small commits, one logical change each.
- Branching: feature branches, nothing committed straight to `main`
  without review.

## Hard rules (do not break these)

- `update` must never overwrite a file the user has edited since install —
  this is the core guarantee tested in `test/update.test.js`. Don't change
  that behavior without updating the tests and this file.
- `guard`'s patterns are intentionally simple and fast; don't turn it into
  a full secret-scanning dependency — it's a local tripwire, not a product.
- Never commit secrets, API keys, or `.env` files (ironic to get wrong
  here of all places).
- Templates use `{{PLACEHOLDER}}` substitution only — no templating engine
  dependency. Keep `render()` in `src/init.js` simple.

## Workflow expected from the agent

1. **Plan before code** for anything beyond a one-file fix — e.g. adding a
   new tracked template, changing the manifest format, changing CLI flags.
   See `docs/PLAN_MODE.md`.
2. **Tests are the fence.** `src/guard.js`, `src/manifest.js`, and
   `src/update.js` are the critical paths — any change to them needs a
   test. See `docs/TESTING.md`.
3. **Security pass** before touching `src/guard.js`'s patterns or the
   pre-commit hook template. See `docs/SECURITY_CHECKLIST.md`.
4. **Record non-obvious decisions** in `docs/DECISIONS.md` (e.g. why the
   package is named `robot-harness` and not `agentic-harness`).
5. **Small, reviewable commits.** See `docs/GIT_WORKFLOW.md`.
6. **A second pass reviews the first**, especially for anything in
   `src/guard.js` (false negatives there are a real security risk).

## Observability

See `docs/OBSERVABILITY.md`. This is a CLI, not a service — "observability"
here means: good error messages, a `doctor` command that reports accurate
status, and CI that actually catches regressions (see `.github/workflows/ci.yml`).

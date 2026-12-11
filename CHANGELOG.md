# Changelog

## 0.3.1

- Fix: `check-tenancy.example.js` is renamed to `check-tenancy.example.cjs`
  and converted to CommonJS. As a plain `import`-using `.js` file it would
  fail with a `SyntaxError` on Node 18, and would also fail at runtime in
  any target project that isn't `"type": "module"` — which most Node
  projects aren't. `.cjs` always runs as CommonJS regardless of the
  consuming project's module type or Node version.

## 0.3.0

- `init --profile erp-saas` now also writes `scripts/check-tenancy.example.cjs`
  — an example static check (naive text-pattern scan) that flags queries
  against named tenant-scoped tables with no tenant column nearby. It's a
  worked example to adapt to a real schema, not a ready-made guarantee.
  Referenced from `docs/SECURITY_CHECKLIST.md`.

## 0.2.1

- Fix: `templates/hooks/pre-commit` still called the old `agentic-harness`
  package name, so the installed pre-commit hook failed for everyone on
  0.2.0. It now correctly calls `robot-harness`.

## 0.2.0

- Add `guard`: scans staged git files for likely secrets (AWS/GitHub/Slack/
  Stripe keys, private key blocks, staged `.env` files).
- `init` offers to install a `.git/hooks/pre-commit` hook that runs `guard`,
  and to create a `CLAUDE.md` pointer to `AGENTS.md`.
- Add `update`: re-renders docs from the latest templates, skipping any
  file the user has edited since install instead of overwriting it. Backed
  by an install manifest (`.robot-harness.json`).
- `doctor` also checks `.gitignore` coverage, hook presence, and currently
  staged files for secrets.
- Add a test suite (`npm test`) and GitHub Actions CI across Ubuntu/
  Windows and Node 18/20/22.
- Renamed the package from `agentic-harness` to `robot-harness` (the former
  name was previously published and unpublished on npm, risking a blocked
  republish).

## 0.1.0

- Initial release: `init` scaffolds `AGENTS.md` and `docs/{PLAN_MODE,
  TESTING,SECURITY_CHECKLIST,REVIEW,GIT_WORKFLOW,DECISIONS,OBSERVABILITY}.md`
  for a project, with a `generic` profile and an `erp-saas` profile for
  multi-tenant examples. `doctor` checks which files are present and which
  placeholders remain.

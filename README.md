# robot-harness

[![npm version](https://img.shields.io/npm/v/robot-harness.svg)](https://www.npmjs.com/package/robot-harness)
[![CI](https://github.com/anticore691/robot-harness/actions/workflows/ci.yml/badge.svg)](https://github.com/anticore691/robot-harness/actions/workflows/ci.yml)

A small CLI that installs an **agentic/harness engineering setup** into
*any* project — not just ERP/SaaS — the scaffolding that keeps AI coding
agents (Claude Code, Cursor, or similar) from quietly breaking things,
leaking secrets, or forgetting why a decision was made.

It is not an agent itself — it's the harness around one: a set of docs,
checklists and workflow rules an agent is expected to read and follow.

## Why

Agents move fast and don't know your project's rules unless you write them
down, don't test their own blast radius unless you force it, and tend to
rate their own code too generously. This installs the minimum structure to
avoid the recurring failure modes:

1. No shared project context → `AGENTS.md`
2. No plan before code → `docs/PLAN_MODE.md`
3. No test gate → `docs/TESTING.md`
4. Security holes (secrets, missing tenant filters) → `docs/SECURITY_CHECKLIST.md`
5. Agent reviewing its own work → `docs/REVIEW.md`
6. Messy, unrollback-able git history → `docs/GIT_WORKFLOW.md`
7. No record of *why* → `docs/DECISIONS.md`
8. No way to debug production issues → `docs/OBSERVABILITY.md`

## Install & use

```bash
npx robot-harness init
```

This works for any project — a web app, API, mobile backend, library,
internal tool, whatever. It prompts for your project name, stack, and a
profile:

- `generic` (default) — works for any project.
- `erp-saas` — same files, plus multi-tenant examples (stock/billing/
  tenant isolation) and an extra example script. Only use this if your
  project actually is multi-tenant; it's not required otherwise.

It then writes `AGENTS.md` and the `docs/*.md` files above into the
current directory. Existing files are skipped unless you pass `--force`.
It also offers to:

- create a `CLAUDE.md` pointer to `AGENTS.md` (so Claude Code picks it up),
- install a `.git/hooks/pre-commit` guard that blocks commits containing
  likely secrets (AWS/GitHub/Slack/Stripe keys, private key blocks, `.env`
  files staged by mistake).

Non-interactive:

```bash
npx robot-harness init --yes
```

(add `--profile erp-saas` only for a multi-tenant project)

Check what's installed, what's still a placeholder, and whether the
pre-commit guard and `.gitignore` look right:

```bash
npx robot-harness doctor
```

Pull in template improvements later without clobbering files you've
already edited (edited files are skipped and reported, untouched ones are
updated):

```bash
npx robot-harness update          # or --dry-run to preview
```

Run the secret scan manually (this is what the pre-commit hook calls):

```bash
npx robot-harness guard
```

With `--profile erp-saas`, `init` also drops `scripts/check-tenancy.example.cjs`
— a naive static check that scans for queries against tables you name that
don't look like they filter by a tenant column nearby. It's an example to
adapt (fill in `TENANT_TABLES`), not a ready-made guarantee; see
`docs/SECURITY_CHECKLIST.md`.

## After installing

1. Open `AGENTS.md` and fill in the stack, commands, and project structure.
2. Fill in the `docs/*.md` placeholders (critical business areas, example
   integrations, observability setup).
3. Point your agent at `AGENTS.md` — Claude Code reads it automatically if
   named `CLAUDE.md`; for Claude Code specifically you can copy or symlink
   `AGENTS.md` to `CLAUDE.md`. Other tools (Cursor, etc.) read `AGENTS.md`
   directly or via their own config pointing at it.

## Local development

```bash
npm install
node bin/cli.js init
```

## License

MIT

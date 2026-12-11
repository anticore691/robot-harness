# Tests as a fence

AI agents write code fast and break things just as fast. Without tests, you
only find out something broke when a user does.

## Minimum required coverage

Before a change touching any of the following is considered done, there
must be a passing test for the changed behavior:

- Pricing / rate calculations
- Stock / inventory movements
- Invoicing / billing


## Rules

- A new feature in a critical area ships with tests in the same PR, not a
  follow-up.
- A bug fix in a critical area gets a regression test that fails on the old
  code and passes on the new code.
- Never delete or weaken a test just to make a change pass. If a test is
  genuinely wrong, say so explicitly and explain why, don't silently loosen
  it.
- Multi-tenant systems: every test touching tenant-scoped data must assert
  isolation (tenant A's change/query never returns or affects tenant B's
  data). See `SECURITY_CHECKLIST.md`.

## Commands

- Run full suite: `npm test`
- Run a single file: `node --test test/guard.test.js`
- Run with coverage: `node --test --experimental-test-coverage test/guard.test.js test/manifest.test.js test/render.test.js test/update.test.js`

## What "done" means for an agent

A task is not done when the code compiles or the happy path works in a
manual check. It's done when:
1. The critical-path tests above pass.
2. No existing test was weakened or deleted to get there.
3. Edge cases named in the plan (see `PLAN_MODE.md`) are covered.

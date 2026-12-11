# Review workflow

An agent reviewing its own output tends to rate itself too generously —
it already believes its own reasoning. Treat the first pass as a draft.

## Rule

Never merge code straight from the agent that wrote it without a second,
independent pass — either a different agent/session, or a human.

## What the second pass checks

1. Does it match the approved plan (`PLAN_MODE.md`)? Flag undocumented
   deviations.
2. Security checklist (`SECURITY_CHECKLIST.md`) — especially tenant
   isolation on multi-tenant systems.
3. Tests actually cover the critical paths claimed, and none were
   weakened or removed (`TESTING.md`).
4. No scope creep — unrelated refactors bundled into the same change.
5. Decisions worth remembering are logged in `DECISIONS.md`.

## How to get a second pass

- With Claude Code: open a fresh session (no shared context with the one
  that wrote the code) to review the diff.
- With a human: a real code review before merge, not a rubber stamp.
- Either way: review the diff against the plan, not just "does it look
  reasonable in isolation."

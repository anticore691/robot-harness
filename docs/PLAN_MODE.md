# Plan before code

For any change beyond a trivial fix, the agent should produce a written plan
before touching code, and wait for a human to review it.

## Why

A wrong design costs far more than a wrong line of code. This matters most
for anything with business consequences: stock flow changes, pricing
calculations, invoicing, external integrations (e.g. a payment provider or external API),
or anything multi-tenant.

## When plan mode is required

- New feature touching more than one module.
- Any schema change.
- Any change to pricing, stock, invoicing, or billing logic.
- Any new external integration.
- Anything the agent itself is unsure about.

## When it's fine to skip

- Typo fixes, formatting, renames with no behavior change.
- A single-file bug fix with an obvious, small blast radius.

## What a good plan contains

1. **Problem** — what's broken or missing, one or two sentences.
2. **Approach** — the chosen design, and the alternative(s) considered and
   rejected, with the one-line reason for rejecting them.
3. **Blast radius** — which modules/tables/APIs this touches.
4. **Tests to add or change** — named up front, before code exists.
5. **Open questions** — anything the agent is guessing on should be flagged,
   not silently decided.

## Process

1. Agent writes the plan (no code yet).
2. Human reviews, asks questions, approves or redirects.
3. Agent implements against the approved plan.
4. If the implementation needs to deviate from the plan, say so explicitly
   rather than silently drifting.

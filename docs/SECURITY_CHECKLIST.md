# Security checklist for AI-generated code

AI agents reliably make the same categories of mistakes. Check for these
explicitly — don't assume the agent already did.

## Every change

- [ ] No API keys, tokens, passwords, or `.env` contents committed.
- [ ] No secrets hardcoded even "temporarily" — use env vars / secret store.
- [ ] All user-supplied input is validated server-side, not just in the UI.
- [ ] All DB queries use parameterization — no string-built SQL.
- [ ] Error messages returned to clients don't leak internals (stack
      traces, query text, file paths).

## Multi-tenant systems (e.g. a SaaS product with multiple customer accounts)

This is the single most common and most expensive AI-agent mistake in
multi-tenant systems: **a missing `tenant_id` / `company_id` filter lets
tenant A see or modify tenant B's data.**

- [ ] Every query against tenant-scoped tables filters by the current
      tenant — check this explicitly, don't trust that an ORM scope was
      applied everywhere.
- [ ] Every new table that holds tenant data has a tenant/company column
      and an index on it.
- [ ] Every new endpoint derives the tenant from the authenticated session,
      never from a client-supplied field (URL param, body field) alone.
- [ ] Added a test that asserts cross-tenant isolation for the new code
      path (see `TESTING.md`).

## Auth & access control

- [ ] New endpoints have explicit authorization checks, not just
      authentication (logged in ≠ allowed to do this).
- [ ] Role/permission checks happen server-side.

## Third-party integrations (e.g. a payment provider or external API)

- [ ] Credentials for the integration are stored encrypted / in a secret
      manager, not in app config committed to the repo.
- [ ] Webhook endpoints verify signatures before trusting payloads.
- [ ] Retries/idempotency are handled — a double-fired webhook or retry
      doesn't double-charge or double-ship.

## Before merging

- [ ] This checklist was reviewed by someone/something other than the
      agent that wrote the code. See `REVIEW.md`.

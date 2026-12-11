# Git discipline

Letting an agent work directly on `main` with large commits is how a bad
change becomes a multi-file mess to unwind. Keep the blast radius small.

## Rules

- One branch per feature/fix: `feature/___`, `fix/___`.
- Small commits, one logical change each — not "end of day dump."
- Commit message says *why*, not just *what* (the diff already shows what).
- Never force-push a shared branch.
- Never rewrite history on a branch others have already pulled.
- If an agent's change turns out wrong, prefer `git revert` over manual
  unwinding — it's safer and keeps history honest.

## Suggested commit message shape

```
<type>: <short summary>

<why this change, what it was motivated by, anything non-obvious>
```

Types: `feat`, `fix`, `refactor`, `test`, `chore`, `docs`.

## Before merging

- Diff reviewed (see `REVIEW.md`).
- Tests pass (see `TESTING.md`).
- Security checklist pass for anything touching auth/tenancy/secrets (see
  `SECURITY_CHECKLIST.md`).

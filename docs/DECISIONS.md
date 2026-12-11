# Decisions log — robot-harness

Short record of *why* something non-obvious was built the way it was.

---

### 2026-12-11 — Package named robot-harness, not agentic-harness

**Decision:** Published to npm as `robot-harness`.

**Why:** The originally intended name, `agentic-harness`, had previously
been published to npm and then unpublished by someone else. npm can
permanently block republishing a name that was unpublished (especially if
it had meaningful download numbers), so there was real risk the publish
would simply be rejected. `agent-harness` and `ai-harness` were also
already taken. `robot-harness` was unclaimed and checked before committing
to it.

**Alternatives considered:** Scoped package (`@anticore691/agentic-harness`)
— would have worked but ties the name to the npm username rather than
being freely installable by the short name.

---

### 2026-12-11 — Enforcement over documentation-only

**Decision:** Added `guard` (pre-commit secret scan) and manifest-backed
`update`, instead of shipping only markdown docs for the agent to read.

**Why:** A docs-only harness only works if the agent actually reads and
follows it every session. A real pre-commit hook and a `doctor` check that
inspects actual repo state (`.gitignore`, hook presence, staged secrets)
catch mistakes even when the agent (or a human) forgets or ignores the
docs.

**Alternatives considered:** A heavier secret-scanning dependency (e.g.
gitleaks) — rejected for v1 to keep the install dependency-light; the
guard's patterns are deliberately simple and fast, not exhaustive.

---

### 2026-12-11 — update() skips edited files instead of merging or prompting

**Decision:** When `update` finds a tracked file whose content no longer
matches the hash recorded at install time, it skips it and reports it,
rather than attempting a merge or interactive diff.

**Why:** These are prose docs, not code — a 3-way merge isn't meaningful,
and an interactive prompt would block non-interactive/CI usage. Skipping
and reporting is predictable and never destroys a user's edits silently.

**Alternatives considered:** Overwrite with a `.bak` backup — rejected
because it's a surprise either way; explicit skip + report is more honest
about what happened.

<!-- Real entries go above this line, newest first. -->

# Observability

Bugs introduced by AI-generated code often surface in production first,
not in dev. Without logs and error tracking in place, debugging becomes
guesswork.

## Required before shipping a new critical-path feature

- [ ] Error tracking wired up (e.g. Sentry, Bugsnag) and this feature's
      errors actually show up there — verify with a deliberate test error.
- [ ] Structured logs for key business events (e.g. "stock adjusted",
      "invoice created", "tenant X billed") — enough to reconstruct what
      happened without reading code.
- [ ] Logs include correlation/request IDs so a production issue can be
      traced across services.
- [ ] Multi-tenant: logs include tenant/company ID so an incident can be
      scoped to the affected tenant(s).

## Setup

- Error tracking: none — this is a local CLI, not a hosted service; failures
  surface directly in the user's terminal.
- Log destination: stdout/stderr only (`console.log`/`console.error`).
- Dashboards / where to look first when something breaks: GitHub Actions
  run logs (`.github/workflows/ci.yml`) for CI failures, or `npm test`
  output locally.

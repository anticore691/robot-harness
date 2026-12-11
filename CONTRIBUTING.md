# Contributing

## Setup

```bash
git clone https://github.com/anticore691/robot-harness.git
cd robot-harness
npm install
```

## Running the CLI locally

```bash
node bin/cli.js init
node bin/cli.js doctor
node bin/cli.js update
node bin/cli.js guard
```

## Tests

```bash
npm test
```

Covers the secret guard, the install manifest, template rendering, and the
update command's core guarantee: a file the user has edited is never
silently overwritten. Add a test alongside any change to `src/`.

## Adding or changing a template

Templates live in `templates/*.tmpl` and use `{{PLACEHOLDER}}` substitution
(see `render()` in `src/init.js`). If you add a new tracked doc:

1. Add the template file under `templates/`.
2. Add its name to `DOCS_FILES` in `src/init.js`.
3. Add the corresponding entry to `TRACKED` in `src/update.js`.
4. Add it to `EXPECTED` in `src/doctor.js`.

## Commit style

Small, focused commits. State the why, not just the what — the diff
already shows what changed.

## Before opening a PR

- `npm test` passes.
- `node bin/cli.js init --yes` works end to end in a scratch directory.
- If you changed guard patterns, add a test case demonstrating it catches
  (or correctly ignores) the new case.

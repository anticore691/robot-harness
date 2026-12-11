import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildVars, render } from "../src/init.js";
import { loadManifest, saveManifest, recordFile } from "../src/manifest.js";
import { update } from "../src/update.js";

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "harness-update-test-"));
}

// Simulate what `init` would have written, without depending on prompts.
function seedInstall(dir) {
  const vars = buildVars({
    projectName: "P",
    stack: "Node",
    packageManager: "npm",
    database: "Postgres",
    profile: "generic",
  });
  const templatesDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "templates");
  const manifest = loadManifest(dir);
  manifest.profile = "generic";
  manifest.answers = { projectName: "P", stack: "Node", packageManager: "npm", database: "Postgres" };

  const agentsRaw = fs.readFileSync(path.join(templatesDir, "AGENTS.md.tmpl"), "utf8");
  const agentsRendered = render(agentsRaw, vars);
  fs.writeFileSync(path.join(dir, "AGENTS.md"), agentsRendered, "utf8");
  recordFile(manifest, "AGENTS.md", agentsRendered);

  fs.mkdirSync(path.join(dir, "docs"), { recursive: true });
  const decisionsRaw = fs.readFileSync(path.join(templatesDir, "DECISIONS.md.tmpl"), "utf8");
  const decisionsRendered = render(decisionsRaw, vars);
  fs.writeFileSync(path.join(dir, "docs", "DECISIONS.md"), decisionsRendered, "utf8");
  recordFile(manifest, "docs/DECISIONS.md", decisionsRendered);

  saveManifest(dir, manifest);
  return { agentsRendered, decisionsRendered };
}

test("update leaves untouched files unchanged and reports them as current", () => {
  const dir = tmpDir();
  const { agentsRendered } = seedInstall(dir);
  const prevCwd = process.cwd();
  process.chdir(dir);
  try {
    update({ dryRun: false });
    const after = fs.readFileSync(path.join(dir, "AGENTS.md"), "utf8");
    assert.equal(after, agentsRendered);
  } finally {
    process.chdir(prevCwd);
  }
});

test("update skips a file the user edited, without overwriting it", () => {
  const dir = tmpDir();
  seedInstall(dir);
  const decisionsPath = path.join(dir, "docs", "DECISIONS.md");
  fs.appendFileSync(decisionsPath, "\nMY OWN NOTE\n", "utf8");
  const editedContent = fs.readFileSync(decisionsPath, "utf8");

  const prevCwd = process.cwd();
  process.chdir(dir);
  try {
    update({ dryRun: false });
    const after = fs.readFileSync(decisionsPath, "utf8");
    assert.equal(after, editedContent, "edited file must not be overwritten");
  } finally {
    process.chdir(prevCwd);
  }
});

test("update with no prior manifest does nothing destructive", () => {
  const dir = tmpDir();
  const prevCwd = process.cwd();
  process.chdir(dir);
  try {
    assert.doesNotThrow(() => update({ dryRun: false }));
  } finally {
    process.chdir(prevCwd);
  }
});

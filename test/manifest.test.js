import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadManifest, saveManifest, recordFile, hashOf, manifestPath } from "../src/manifest.js";

function tmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "harness-test-"));
}

test("loadManifest returns empty shape when no file exists", () => {
  const dir = tmpDir();
  const m = loadManifest(dir);
  assert.deepEqual(m.files, {});
  assert.equal(typeof m.toolVersion, "string");
});

test("saveManifest + loadManifest round-trips", () => {
  const dir = tmpDir();
  const m = loadManifest(dir);
  recordFile(m, "AGENTS.md", "hello world");
  saveManifest(dir, m);

  assert.ok(fs.existsSync(manifestPath(dir)));
  const reloaded = loadManifest(dir);
  assert.equal(reloaded.files["AGENTS.md"].installedHash, hashOf("hello world"));
});

test("hashOf is stable and content-sensitive", () => {
  assert.equal(hashOf("abc"), hashOf("abc"));
  assert.notEqual(hashOf("abc"), hashOf("abd"));
});

test("loadManifest tolerates corrupt JSON", () => {
  const dir = tmpDir();
  fs.writeFileSync(manifestPath(dir), "{not json", "utf8");
  const m = loadManifest(dir);
  assert.deepEqual(m.files, {});
});

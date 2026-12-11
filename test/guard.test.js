import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { scanStaged } from "../src/guard.js";

function makeGitRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "harness-guard-test-"));
  execFileSync("git", ["init", "-q"], { cwd: dir });
  execFileSync("git", ["config", "user.email", "test@example.com"], { cwd: dir });
  execFileSync("git", ["config", "user.name", "Test"], { cwd: dir });
  return dir;
}

function stage(dir, file, content) {
  fs.writeFileSync(path.join(dir, file), content, "utf8");
  execFileSync("git", ["add", file], { cwd: dir });
}

test("scanStaged finds nothing in a clean file", () => {
  const dir = makeGitRepo();
  stage(dir, "clean.txt", "just some normal text\n");
  const prevCwd = process.cwd();
  process.chdir(dir);
  try {
    assert.deepEqual(scanStaged(), []);
  } finally {
    process.chdir(prevCwd);
  }
});

test("scanStaged flags an AWS access key", () => {
  const dir = makeGitRepo();
  stage(dir, "config.txt", "key = AKIAABCDEFGHIJKLMNOP\n");
  const prevCwd = process.cwd();
  process.chdir(dir);
  try {
    const findings = scanStaged();
    assert.ok(findings.some((f) => f.file === "config.txt"));
  } finally {
    process.chdir(prevCwd);
  }
});

test("scanStaged flags a staged .env file by name alone", () => {
  const dir = makeGitRepo();
  stage(dir, ".env", "ANYTHING=1\n");
  const prevCwd = process.cwd();
  process.chdir(dir);
  try {
    const findings = scanStaged();
    assert.ok(findings.some((f) => f.file === ".env"));
  } finally {
    process.chdir(prevCwd);
  }
});

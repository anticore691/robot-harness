import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const scriptPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "templates",
  "examples",
  "check-tenancy.example.js"
);

function setupProject(queryLine) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "harness-tenancy-test-"));
  fs.mkdirSync(path.join(dir, "src"));
  fs.writeFileSync(path.join(dir, "src", "queries.js"), queryLine + "\n", "utf8");

  const original = fs.readFileSync(scriptPath, "utf8");
  const script = original.replace(/const TENANT_TABLES = \[[\s\S]*?\];/, 'const TENANT_TABLES = ["invoices"];');
  if (script === original) {
    throw new Error("TENANT_TABLES substitution did not match — check-tenancy.example.js template may have changed shape");
  }
  fs.mkdirSync(path.join(dir, "scripts"));
  fs.writeFileSync(path.join(dir, "scripts", "check-tenancy.example.js"), script, "utf8");
  return dir;
}

function run(dir) {
  try {
    const out = execFileSync("node", ["scripts/check-tenancy.example.js", "--dir", "src"], {
      cwd: dir,
      encoding: "utf8",
    });
    return { code: 0, out };
  } catch (err) {
    return { code: err.status, out: err.stdout };
  }
}

test("flags a query against a tenant table with no tenant column nearby", () => {
  const dir = setupProject('db.query("select * from invoices where id = 1");');
  const { code, out } = run(dir);
  assert.equal(code, 1);
  assert.match(out, /invoices/);
});

test("does not flag a query that includes the tenant column", () => {
  const dir = setupProject('db.query("select * from invoices where tenant_id = ? and id = 1");');
  const { code, out } = run(dir);
  assert.equal(code, 0);
  assert.match(out, /No obvious missing/);
});

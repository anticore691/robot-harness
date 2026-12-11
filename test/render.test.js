import test from "node:test";
import assert from "node:assert/strict";
import { render, buildVars, PROFILES } from "../src/init.js";

test("render substitutes known placeholders", () => {
  const out = render("Hello {{NAME}}, stack is {{STACK}}", { NAME: "X", STACK: "Node" });
  assert.equal(out, "Hello X, stack is Node");
});

test("render replaces unknown placeholders with empty string", () => {
  const out = render("{{UNKNOWN}}value", {});
  assert.equal(out, "value");
});

test("buildVars uses generic profile by default values", () => {
  const vars = buildVars({
    projectName: "P",
    stack: "Node",
    packageManager: "npm",
    database: "Postgres",
    profile: "generic",
  });
  assert.equal(vars.PROJECT_NAME, "P");
  assert.equal(vars.EXTRA_HARD_RULES, PROFILES.generic.extraHardRules);
});

test("buildVars uses erp-saas profile extras", () => {
  const vars = buildVars({
    projectName: "P",
    stack: "Node",
    packageManager: "npm",
    database: "Postgres",
    profile: "erp-saas",
  });
  assert.match(vars.EXTRA_HARD_RULES, /tenant_id/);
  assert.match(vars.EXTRA_CRITICAL_AREAS, /billing/);
});

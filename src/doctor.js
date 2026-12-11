import fs from "node:fs";
import path from "node:path";
import { scanStaged } from "./guard.js";

const EXPECTED = [
  "AGENTS.md",
  "docs/PLAN_MODE.md",
  "docs/TESTING.md",
  "docs/SECURITY_CHECKLIST.md",
  "docs/REVIEW.md",
  "docs/GIT_WORKFLOW.md",
  "docs/DECISIONS.md",
  "docs/OBSERVABILITY.md",
];

function checkGitignore(cwd) {
  const p = path.join(cwd, ".gitignore");
  if (!fs.existsSync(p)) {
    console.log("WARN     .gitignore missing");
    return;
  }
  const content = fs.readFileSync(p, "utf8");
  const wantPatterns = [".env", "node_modules"];
  for (const pattern of wantPatterns) {
    if (!content.includes(pattern)) {
      console.log(`WARN     .gitignore does not mention "${pattern}"`);
    }
  }
}

function checkHook(cwd) {
  const hookPath = path.join(cwd, ".git", "hooks", "pre-commit");
  if (!fs.existsSync(path.join(cwd, ".git"))) return;
  if (fs.existsSync(hookPath)) {
    console.log("OK       .git/hooks/pre-commit installed");
  } else {
    console.log("MISSING  .git/hooks/pre-commit  (run: agentic-harness init, or install manually)");
  }
}

function checkStagedSecrets() {
  const findings = scanStaged();
  if (findings.length === 0) {
    console.log("OK       no secret-like patterns in currently staged files");
  } else {
    console.log(`WARN     ${findings.length} possible secret(s) in staged files — run: agentic-harness guard`);
  }
}

export function doctor() {
  const cwd = process.cwd();
  let missing = 0;
  let placeholders = 0;

  for (const rel of EXPECTED) {
    const full = path.join(cwd, rel);
    if (!fs.existsSync(full)) {
      console.log(`MISSING  ${rel}`);
      missing++;
      continue;
    }
    const content = fs.readFileSync(full, "utf8");
    const count = (content.match(/`___`/g) || []).length;
    if (count > 0) {
      console.log(`OK       ${rel}  (${count} placeholder(s) left to fill in)`);
      placeholders += count;
    } else {
      console.log(`OK       ${rel}`);
    }
  }

  console.log("");
  checkGitignore(cwd);
  checkHook(cwd);
  checkStagedSecrets();

  console.log("");
  if (missing > 0) {
    console.log(`${missing} file(s) missing. Run: agentic-harness init`);
  } else if (placeholders > 0) {
    console.log(`All files present, ${placeholders} placeholder(s) still need filling in.`);
  } else {
    console.log("All files present and filled in.");
  }
}

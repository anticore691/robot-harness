import fs from "node:fs";
import path from "node:path";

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
  if (missing > 0) {
    console.log(`${missing} file(s) missing. Run: agentic-harness init`);
  } else if (placeholders > 0) {
    console.log(`All files present, ${placeholders} placeholder(s) still need filling in.`);
  } else {
    console.log("All files present and filled in.");
  }
}

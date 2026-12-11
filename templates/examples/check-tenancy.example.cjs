#!/usr/bin/env node
/**
 * EXAMPLE — adapt this to your actual schema before relying on it.
 *
 * A simple static check: scans source files for queries/references to
 * tenant-scoped tables and flags ones that don't look like they filter by
 * a tenant/company column nearby. This is a tripwire, not a guarantee —
 * it's pattern matching on text, not a real SQL/ORM parser.
 *
 * Fill in TENANT_TABLES and TENANT_COLUMN below, then wire this into CI
 * or the pre-commit guard if it proves useful for your codebase.
 *
 * Usage: node scripts/check-tenancy.example.cjs [--dir src]
 *
 * This file is .cjs (CommonJS) on purpose so it runs correctly whether or
 * not the project it's copied into has "type": "module" in package.json.
 */

const fs = require("node:fs");
const path = require("node:path");

// --- Configure for your project -------------------------------------------
const TENANT_TABLES = [
  // "invoices", "stock_movements", "subscriptions", ...
];
const TENANT_COLUMN = "tenant_id"; // or "company_id", etc.
const SCAN_EXTENSIONS = [".js", ".ts", ".sql"];
// ---------------------------------------------------------------------------

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (SCAN_EXTENSIONS.includes(path.extname(entry.name))) out.push(full);
  }
  return out;
}

function checkFile(file) {
  const content = fs.readFileSync(file, "utf8");
  const findings = [];

  for (const table of TENANT_TABLES) {
    // Looks for a query-ish reference to the table (naive: "from table" or
    // "table." or similar), then checks a window of surrounding text for
    // the tenant column.
    const tableRe = new RegExp(`\\b(from|into|update|join)\\s+${table}\\b`, "gi");
    let match;
    while ((match = tableRe.exec(content)) !== null) {
      const start = Math.max(0, match.index - 200);
      const end = Math.min(content.length, match.index + 400);
      const window = content.slice(start, end);
      if (!window.includes(TENANT_COLUMN)) {
        const line = content.slice(0, match.index).split("\n").length;
        findings.push({ file, line, table });
      }
    }
  }

  return findings;
}

function main() {
  if (TENANT_TABLES.length === 0) {
    console.log(
      "No TENANT_TABLES configured in this script yet — edit the top of " +
        "scripts/check-tenancy.example.cjs with your actual tenant-scoped " +
        "table names before this does anything useful."
    );
    return;
  }

  const dirArgIndex = process.argv.indexOf("--dir");
  const root = dirArgIndex !== -1 ? process.argv[dirArgIndex + 1] : "src";

  if (!fs.existsSync(root)) {
    console.log(`Directory "${root}" not found. Pass --dir <path>.`);
    process.exitCode = 1;
    return;
  }

  const files = walk(root);
  const allFindings = files.flatMap(checkFile);

  if (allFindings.length === 0) {
    console.log(`No obvious missing-${TENANT_COLUMN} patterns found in ${root}/.`);
    return;
  }

  console.log(`Possible missing "${TENANT_COLUMN}" filter near these queries:\n`);
  for (const f of allFindings) {
    console.log(`  ${f.file}:${f.line}  (table: ${f.table})`);
  }
  console.log(
    "\nThese are text-pattern guesses, not certainties — check each one by " +
      "hand. False positives are expected for joins, subqueries, or ORM " +
      "scopes applied elsewhere."
  );
  process.exitCode = 1;
}

main();

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import prompts from "prompts";
import { loadManifest, saveManifest, recordFile } from "./manifest.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = path.join(__dirname, "..", "templates");

export const DOCS_FILES = [
  "PLAN_MODE.md",
  "TESTING.md",
  "SECURITY_CHECKLIST.md",
  "REVIEW.md",
  "GIT_WORKFLOW.md",
  "DECISIONS.md",
  "OBSERVABILITY.md",
];

export const PROFILES = {
  generic: {
    exampleDomain: "e.g. a SaaS product with multiple customer accounts",
    exampleIntegration: "e.g. a payment provider or external API",
    extraCriticalAreas: "",
    extraHardRules: "",
  },
  "erp-saas": {
    exampleDomain: "ERP / SaaS rental: each tenant's data must stay isolated",
    exampleIntegration: "e.g. Accurate accounting integration",
    extraCriticalAreas: "- Stock/inventory movements across warehouses\n- Multi-tenant billing and subscription state",
    extraHardRules:
      "- Never run a query against tenant-scoped tables without a tenant_id/company_id filter.\n" +
      "- Never trust a tenant ID from a client-supplied field (URL/body) over the authenticated session.",
  },
};

export function render(template, vars) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? "");
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

async function askDefaults(opts) {
  if (opts.yes) {
    return {
      projectName: path.basename(process.cwd()),
      stack: "___",
      packageManager: "___",
      database: "___",
      profile: opts.profile,
      claudePointer: true,
      installHook: true,
    };
  }

  const answers = await prompts([
    { type: "text", name: "projectName", message: "Project name", initial: path.basename(process.cwd()) },
    { type: "text", name: "stack", message: "Stack (language/framework)", initial: "___" },
    { type: "text", name: "packageManager", message: "Package manager", initial: "___" },
    { type: "text", name: "database", message: "Database", initial: "___" },
    {
      type: "select",
      name: "profile",
      message: "Profile",
      choices: [
        { title: "Generic", value: "generic" },
        { title: "ERP / SaaS rental (multi-tenant examples)", value: "erp-saas" },
      ],
      initial: opts.profile === "erp-saas" ? 1 : 0,
    },
    {
      type: "confirm",
      name: "claudePointer",
      message: "Create CLAUDE.md pointing to AGENTS.md (for Claude Code)?",
      initial: true,
    },
    {
      type: fs.existsSync(path.join(process.cwd(), ".git")) ? "confirm" : null,
      name: "installHook",
      message: "Install a git pre-commit hook that blocks obvious secrets?",
      initial: true,
    },
  ]);

  return answers;
}

export function buildVars(answers) {
  const profile = PROFILES[answers.profile] ?? PROFILES.generic;
  return {
    PROJECT_NAME: answers.projectName,
    STACK: answers.stack,
    PACKAGE_MANAGER: answers.packageManager,
    DATABASE: answers.database,
    DATE: todayISO(),
    EXAMPLE_DOMAIN: profile.exampleDomain,
    EXAMPLE_INTEGRATION: profile.exampleIntegration,
    EXTRA_CRITICAL_AREAS: profile.extraCriticalAreas,
    EXTRA_HARD_RULES: profile.extraHardRules,
  };
}

export async function init(opts) {
  const answers = await askDefaults(opts);
  if (!answers.projectName) {
    console.log("Cancelled.");
    return;
  }

  const vars = buildVars(answers);
  const cwd = process.cwd();
  const docsDir = path.join(cwd, "docs");
  fs.mkdirSync(docsDir, { recursive: true });

  const manifest = loadManifest(cwd);
  manifest.profile = answers.profile;
  manifest.answers = {
    projectName: answers.projectName,
    stack: answers.stack,
    packageManager: answers.packageManager,
    database: answers.database,
  };

  writeFromTemplate("AGENTS.md.tmpl", "AGENTS.md", path.join(cwd, "AGENTS.md"), vars, opts.force, manifest);

  for (const name of DOCS_FILES) {
    writeFromTemplate(`${name}.tmpl`, `docs/${name}`, path.join(docsDir, name), vars, opts.force, manifest);
  }

  saveManifest(cwd, manifest);

  console.log("\nDone. Files written:");
  console.log("  AGENTS.md");
  for (const name of DOCS_FILES) console.log(`  docs/${name}`);

  if (answers.profile === "erp-saas") {
    writeTenancyExample(cwd, opts.force);
  }

  if (answers.claudePointer) {
    writeClaudePointer(cwd, opts.force);
  }

  if (answers.installHook) {
    installHook(cwd);
  }

  console.log(
    "\nNext: open AGENTS.md and docs/*.md and fill in the `___` placeholders " +
      "for your actual stack, commands, and critical areas.\n" +
      "Run `robot-harness doctor` any time to check status, and " +
      "`robot-harness update` later to pull in new template improvements."
  );
}

function writeTenancyExample(cwd, force) {
  const scriptsDir = path.join(cwd, "scripts");
  fs.mkdirSync(scriptsDir, { recursive: true });
  const dest = path.join(scriptsDir, "check-tenancy.example.cjs");
  if (fs.existsSync(dest) && !force) {
    console.log("Skipped (exists): scripts/check-tenancy.example.cjs");
    return;
  }
  fs.copyFileSync(path.join(TEMPLATES_DIR, "examples", "check-tenancy.example.cjs"), dest);
  console.log("  scripts/check-tenancy.example.cjs (edit TENANT_TABLES before use — see docs/SECURITY_CHECKLIST.md)");
}

function writeClaudePointer(cwd, force) {
  const dest = path.join(cwd, "CLAUDE.md");
  if (fs.existsSync(dest) && !force) {
    console.log("Skipped (exists): CLAUDE.md");
    return;
  }
  fs.writeFileSync(
    dest,
    "This project's agent rules live in [AGENTS.md](./AGENTS.md). Read it before making changes.\n",
    "utf8"
  );
  console.log("  CLAUDE.md (pointer to AGENTS.md)");
}

function installHook(cwd) {
  const gitDir = path.join(cwd, ".git");
  if (!fs.existsSync(gitDir)) {
    console.log("Skipped git hook: not a git repository.");
    return;
  }
  const hooksDir = path.join(gitDir, "hooks");
  fs.mkdirSync(hooksDir, { recursive: true });
  const dest = path.join(hooksDir, "pre-commit");
  const src = path.join(TEMPLATES_DIR, "hooks", "pre-commit");
  fs.copyFileSync(src, dest);
  try {
    fs.chmodSync(dest, 0o755);
  } catch {
    // chmod can fail on some filesystems (e.g. certain Windows setups); not fatal.
  }
  console.log("  .git/hooks/pre-commit (secret-scan guard)");
}

function writeFromTemplate(templateName, relPath, destPath, vars, force, manifest) {
  const templatePath = path.join(TEMPLATES_DIR, templateName);
  const raw = fs.readFileSync(templatePath, "utf8");
  const rendered = render(raw, vars);

  if (fs.existsSync(destPath) && !force) {
    console.log(`Skipped (exists): ${path.relative(process.cwd(), destPath)}`);
    return;
  }

  fs.writeFileSync(destPath, rendered, "utf8");
  recordFile(manifest, relPath, rendered);
}

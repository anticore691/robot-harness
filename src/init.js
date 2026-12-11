import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import prompts from "prompts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = path.join(__dirname, "..", "templates");

const DOCS_FILES = [
  "PLAN_MODE.md",
  "TESTING.md",
  "SECURITY_CHECKLIST.md",
  "REVIEW.md",
  "GIT_WORKFLOW.md",
  "DECISIONS.md",
  "OBSERVABILITY.md",
];

const PROFILES = {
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

function render(template, vars) {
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
    };
  }

  const answers = await prompts([
    {
      type: "text",
      name: "projectName",
      message: "Project name",
      initial: path.basename(process.cwd()),
    },
    {
      type: "text",
      name: "stack",
      message: "Stack (language/framework)",
      initial: "___",
    },
    {
      type: "text",
      name: "packageManager",
      message: "Package manager",
      initial: "___",
    },
    {
      type: "text",
      name: "database",
      message: "Database",
      initial: "___",
    },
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
  ]);

  return answers;
}

export async function init(opts) {
  const answers = await askDefaults(opts);
  if (!answers.projectName) {
    console.log("Cancelled.");
    return;
  }

  const profile = PROFILES[answers.profile] ?? PROFILES.generic;
  const vars = {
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

  const cwd = process.cwd();
  const docsDir = path.join(cwd, "docs");
  fs.mkdirSync(docsDir, { recursive: true });

  writeFromTemplate("AGENTS.md.tmpl", path.join(cwd, "AGENTS.md"), vars, opts.force);

  for (const name of DOCS_FILES) {
    writeFromTemplate(`${name}.tmpl`, path.join(docsDir, name), vars, opts.force);
  }

  console.log("\nDone. Files written:");
  console.log("  AGENTS.md");
  for (const name of DOCS_FILES) console.log(`  docs/${name}`);
  console.log(
    "\nNext: open AGENTS.md and docs/*.md and fill in the `___` placeholders " +
      "for your actual stack, commands, and critical areas."
  );
}

function writeFromTemplate(templateName, destPath, vars, force) {
  if (fs.existsSync(destPath) && !force) {
    console.log(`Skipped (exists): ${path.relative(process.cwd(), destPath)}`);
    return;
  }
  const templatePath = path.join(TEMPLATES_DIR, templateName);
  const raw = fs.readFileSync(templatePath, "utf8");
  fs.writeFileSync(destPath, render(raw, vars), "utf8");
}

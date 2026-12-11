#!/usr/bin/env node
import { Command } from "commander";
import { init } from "../src/init.js";
import { doctor } from "../src/doctor.js";
import { update } from "../src/update.js";
import { runGuard } from "../src/guard.js";

const program = new Command();

program
  .name("agentic-harness")
  .description(
    "Install an agentic-engineering harness (AGENTS.md, plan workflow, test gates, security checklist, decisions log) into a project."
  )
  .version("0.1.0");

program
  .command("init")
  .description("Scaffold the harness files into the current project")
  .option("-y, --yes", "accept defaults, skip prompts")
  .option("--force", "overwrite existing files instead of skipping them")
  .option("--profile <profile>", "generic | erp-saas", "generic")
  .action((opts) => init(opts));

program
  .command("doctor")
  .description("Check whether the harness files are present and look healthy")
  .action(() => doctor());

program
  .command("update")
  .description("Re-render harness docs from the latest templates, skipping files you've edited")
  .option("--dry-run", "show what would change without writing anything")
  .action((opts) => update(opts));

program
  .command("guard")
  .description("Scan currently staged git files for likely secrets (used by the pre-commit hook)")
  .action(() => {
    process.exitCode = runGuard();
  });

program.parseAsync(process.argv);

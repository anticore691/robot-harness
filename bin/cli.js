#!/usr/bin/env node
import { Command } from "commander";
import { init } from "../src/init.js";
import { doctor } from "../src/doctor.js";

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

program.parseAsync(process.argv);

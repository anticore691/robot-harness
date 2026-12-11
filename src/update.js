import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadManifest, saveManifest, hashOf, recordFile, TOOL_VERSION } from "./manifest.js";
import { DOCS_FILES, PROFILES, render, buildVars } from "./init.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES_DIR = path.join(__dirname, "..", "templates");

const TRACKED = [
  { rel: "AGENTS.md", tmpl: "AGENTS.md.tmpl" },
  ...DOCS_FILES.map((name) => ({ rel: `docs/${name}`, tmpl: `${name}.tmpl` })),
];

export function update(opts = {}) {
  const cwd = process.cwd();
  const manifest = loadManifest(cwd);

  if (!manifest.answers) {
    console.log(
      "No record of a previous `init` found (missing .agentic-harness.json).\n" +
        "Run `agentic-harness init` first."
    );
    return;
  }

  const vars = buildVars({ ...manifest.answers, profile: manifest.profile ?? "generic" });
  if (!PROFILES[manifest.profile]) {
    console.log(`Unknown profile "${manifest.profile}" in manifest, treating as generic.`);
  }

  let updated = 0;
  let skippedEdited = 0;
  let unchanged = 0;

  for (const { rel, tmpl } of TRACKED) {
    const destPath = path.join(cwd, rel);
    const templatePath = path.join(TEMPLATES_DIR, tmpl);
    const freshRendered = render(fs.readFileSync(templatePath, "utf8"), vars);
    const record = manifest.files?.[rel];

    if (!fs.existsSync(destPath)) {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.writeFileSync(destPath, freshRendered, "utf8");
      recordFile(manifest, rel, freshRendered);
      console.log(`ADDED    ${rel}`);
      updated++;
      continue;
    }

    const currentContent = fs.readFileSync(destPath, "utf8");
    const currentHash = hashOf(currentContent);

    if (record && currentHash === record.installedHash) {
      const freshHash = hashOf(freshRendered);
      if (freshHash === currentHash) {
        unchanged++;
        continue;
      }
      if (opts.dryRun) {
        console.log(`WOULD UPDATE  ${rel}`);
      } else {
        fs.writeFileSync(destPath, freshRendered, "utf8");
        recordFile(manifest, rel, freshRendered);
        console.log(`UPDATED  ${rel}`);
      }
      updated++;
    } else {
      console.log(`SKIPPED  ${rel}  (edited since install — update manually if needed)`);
      skippedEdited++;
    }
  }

  manifest.toolVersion = TOOL_VERSION;
  if (!opts.dryRun) saveManifest(cwd, manifest);

  console.log(
    `\n${updated} updated, ${skippedEdited} skipped (edited), ${unchanged} already current.` +
      (opts.dryRun ? "\n(dry run — nothing written)" : "")
  );
}

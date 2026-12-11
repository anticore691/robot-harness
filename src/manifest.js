import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const MANIFEST_NAME = ".agentic-harness.json";
const TOOL_VERSION = "0.2.0";

export function manifestPath(cwd) {
  return path.join(cwd, MANIFEST_NAME);
}

export function hashOf(content) {
  return crypto.createHash("sha256").update(content, "utf8").digest("hex");
}

export function loadManifest(cwd) {
  const p = manifestPath(cwd);
  if (!fs.existsSync(p)) return { toolVersion: TOOL_VERSION, files: {} };
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return { toolVersion: TOOL_VERSION, files: {} };
  }
}

export function saveManifest(cwd, manifest) {
  fs.writeFileSync(manifestPath(cwd), JSON.stringify(manifest, null, 2) + "\n", "utf8");
}

export function recordFile(manifest, relPath, renderedContent) {
  manifest.files[relPath] = {
    installedHash: hashOf(renderedContent),
    toolVersion: TOOL_VERSION,
  };
}

export { TOOL_VERSION };

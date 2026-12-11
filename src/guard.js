import { execFileSync } from "node:child_process";

// Deliberately simple, high-signal patterns. False negatives are expected —
// this is a fast local tripwire, not a secret-scanning product.
const SECRET_PATTERNS = [
  { name: "AWS access key", re: /AKIA[0-9A-Z]{16}/ },
  { name: "AWS secret key assignment", re: /aws_secret_access_key\s*=\s*['"]?[A-Za-z0-9/+=]{30,}/i },
  { name: "Generic private key block", re: /-----BEGIN (RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/ },
  { name: "Slack token", re: /xox[baprs]-[0-9A-Za-z-]{10,}/ },
  { name: "GitHub token", re: /gh[pousr]_[A-Za-z0-9]{36,}/ },
  { name: "Generic API key assignment", re: /(api[_-]?key|secret[_-]?key|access[_-]?token)\s*[:=]\s*['"][A-Za-z0-9_\-]{16,}['"]/i },
  { name: "Stripe key", re: /sk_(live|test)_[A-Za-z0-9]{10,}/ },
];

const ALWAYS_BLOCK_FILENAMES = [/^\.env$/, /^\.env\./, /credentials\.json$/];

function getStagedFiles() {
  try {
    const out = execFileSync("git", ["diff", "--cached", "--name-only", "--diff-filter=ACM"], {
      encoding: "utf8",
    });
    return out.split("\n").filter(Boolean);
  } catch {
    return [];
  }
}

function getStagedContent(file) {
  try {
    return execFileSync("git", ["show", `:${file}`], { encoding: "utf8", maxBuffer: 10 * 1024 * 1024 });
  } catch {
    return null;
  }
}

export function scanStaged() {
  const files = getStagedFiles();
  const findings = [];

  for (const file of files) {
    if (ALWAYS_BLOCK_FILENAMES.some((re) => re.test(file.split("/").pop()))) {
      findings.push({ file, issue: "File looks like a secret/env file and is staged for commit." });
      continue;
    }

    const content = getStagedContent(file);
    if (content == null) continue;

    for (const { name, re } of SECRET_PATTERNS) {
      if (re.test(content)) {
        findings.push({ file, issue: `Possible ${name} found in staged content.` });
      }
    }
  }

  return findings;
}

export function runGuard() {
  const findings = scanStaged();
  if (findings.length === 0) {
    console.log("guard: no secret-like patterns found in staged files.");
    return 0;
  }

  console.log("guard: potential secrets found in staged files:\n");
  for (const f of findings) {
    console.log(`  ${f.file}\n    ${f.issue}`);
  }
  console.log(
    "\nIf this is a false positive, unstage the file or use `git commit --no-verify` " +
      "deliberately (not as a default habit — see docs/SECURITY_CHECKLIST.md)."
  );
  return 1;
}

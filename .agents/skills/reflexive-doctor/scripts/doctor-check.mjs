#!/usr/bin/env node
/**
 * Read-only, zero-dependency deterministic playground verifier for reflexive-doctor.
 *
 * Strictly separates mechanically verified facts (PASS / WARN / FAIL / NOT_APPLICABLE)
 * from semantic assessments requiring agent or human judgment. Never emits arbitrary
 * maturity percentages or claims structural checks guarantee engineering quality.
 *
 * Usage:
 *   node doctor-check.mjs [target-repo-path] [--json] [--strict]
 */

import { access, lstat, readdir, readFile, realpath } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";

export const VALID_PLAN_READINESS = new Set(["READY", "READY_WITH_WARNINGS", "BLOCKED"]);
export const VALID_PLAN_APPROVAL = new Set(["pending", "partially_approved", "approved", "rejected", "stale"]);
export const VALID_PLAN_LIFECYCLE = new Set(["planning", "blocked", "ready", "in_progress", "partially_completed", "completed"]);
export const VALID_GAP_CATEGORIES = new Set(["Blocking", "Resolvable", "Non-blocking", "Deferred", "Not applicable"]);
export const VALID_GAP_STATUSES = new Set(["OPEN", "RESOLVED"]);
export const VALID_STEP_STATUSES = new Set(["pending", "completed", "blocked", "skipped", "deferred"]);

const PLACEHOLDER_VALUES = new Set(["", "none", "n/a", "tbd", "todo", "null", "~"]);

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readTextSafe(filePath, maxBytes = 131072) {
  try {
    const st = await lstat(filePath);
    if (!st.isFile()) return null;
    const raw = await readFile(filePath, "utf8");
    return raw.length > maxBytes ? raw.slice(0, maxBytes) : raw;
  } catch {
    return null;
  }
}

function runGit(repoRoot, args) {
  try {
    return execFileSync("git", args, {
      cwd: repoRoot,
      stdio: ["ignore", "pipe", "pipe"],
      encoding: "utf8",
    }).trim();
  } catch {
    return null;
  }
}

function isPlaceholder(val) {
  return typeof val !== "string" || PLACEHOLDER_VALUES.has(val.trim().toLowerCase());
}

export function parseFrontmatterSimple(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { frontmatter: null, body: markdown, error: "Missing YAML frontmatter" };
  const fm = {};
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    fm[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
  return { frontmatter: fm, body: match[2], error: null };
}

export function splitMarkdownRow(rowLine) {
  const trimmed = rowLine.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "");
  const cols = [];
  let current = "";
  let inCode = false;
  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (ch === "\\" && trimmed[i + 1] === "|" && !inCode) {
      current += "|";
      i += 1;
      continue;
    }
    if (ch === "`") {
      inCode = !inCode;
      current += ch;
      continue;
    }
    if (ch === "|" && !inCode) {
      cols.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  cols.push(current.trim());
  return cols;
}

function extractSection(body, heading) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const m = body.match(new RegExp(`^${escaped}\\s*$`, "m"));
  if (!m) return null;
  const start = m.index + m[0].length;
  const rest = body.slice(start);
  const next = rest.match(/^##\s+/m);
  return (next ? rest.slice(0, next.index) : rest).trim();
}

function parseTable(sectionText) {
  if (!sectionText) return [];
  const lines = sectionText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|"));
  if (lines.length < 3) return [];
  const headers = splitMarkdownRow(lines[0]).map((h) => h.toLowerCase());
  const rows = [];
  for (const line of lines.slice(2)) {
    const cols = splitMarkdownRow(line);
    if (cols.length < 2) continue;
    const obj = {};
    for (let i = 0; i < headers.length; i += 1) {
      obj[headers[i]] = cols[i] ?? "";
    }
    rows.push(obj);
  }
  return rows;
}

function extractLocalReferences(markdown, baseRelDir = "") {
  const withoutFences = markdown.replace(/```[\s\S]*?```/g, "");
  const refs = new Set();

  // Markdown links: [text](target)
  for (const m of withoutFences.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const raw = m[1].trim();
    if (/^(https?:|mailto:|tel:|#)/i.test(raw)) continue;
    const clean = raw.split("#")[0].trim();
    if (clean) refs.add(path.posix.normalize(path.posix.join(baseRelDir, clean)));
  }

  // Claude @import pointers (e.g. @AGENTS.md)
  for (const m of withoutFences.matchAll(/(?:^|\s)@([A-Za-z0-9_./-]+\.md)\b/gm)) {
    refs.add(path.posix.normalize(path.posix.join(baseRelDir, m[1])));
  }

  // Inline code paths that look like repo markdown docs (e.g. `docs/architecture.md`)
  for (const m of withoutFences.matchAll(/`([A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)+\.md)`/g)) {
    const candidate = m[1];
    if (!candidate.includes("<") && !candidate.includes("*")) {
      refs.add(path.posix.normalize(candidate));
    }
  }

  return [...refs].sort();
}

function codeownersCovers(codeownersText, relPath) {
  const normalized = relPath.replace(/^\/+/, "");
  const lines = codeownersText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  for (const line of lines) {
    const pattern = line.split(/\s+/)[0];
    if (!pattern) continue;
    const cleanPat = pattern.replace(/^\/+/, "");
    if (cleanPat === "*" || cleanPat === normalized) return true;
    if (cleanPat.endsWith("/") && (normalized.startsWith(cleanPat) || `${normalized}/` === cleanPat)) return true;
    if (cleanPat.endsWith("*") && normalized.startsWith(cleanPat.slice(0, -1))) return true;
  }
  return false;
}

export async function runDoctorCheck(targetPath) {
  const repoRoot = path.resolve(targetPath || process.cwd());
  const findings = [];
  const semanticPrompts = [];

  const add = (checkId, status, summary, evidence = [], recommendedAction = "") => {
    findings.push({ checkId, status, summary, evidence, recommendedAction });
  };

  // 1. Agent context entry point & bloat/conflict/broken-link checks
  const rootInstructionCandidates = [
    "AGENTS.md",
    "CLAUDE.md",
    "GEMINI.md",
    ".github/copilot-instructions.md",
    ".cursorrules",
  ];
  const presentInstructions = [];
  for (const rel of rootInstructionCandidates) {
    const full = path.join(repoRoot, rel);
    if (await exists(full)) {
      const content = (await readTextSafe(full)) || "";
      presentInstructions.push({
        path: rel,
        content,
        lines: content.split(/\r?\n/).length,
      });
    }
  }

  const routedDocs = new Set();

  if (presentInstructions.length === 0) {
    add(
      "context-entry-point",
      "FAIL",
      "No root agent instruction or context router file found (e.g., AGENTS.md or CLAUDE.md).",
      ["Checked: AGENTS.md, CLAUDE.md, GEMINI.md, .github/copilot-instructions.md, .cursorrules"],
      "Run /reflexive-init to create a concise context router tailored to this repository.",
    );
  } else {
    const entryList = presentInstructions.map((p) => `${p.path} (${p.lines} lines)`);
    add(
      "context-entry-point",
      "PASS",
      `Found ${presentInstructions.length} root agent instruction file(s).`,
      entryList,
    );

    // Check bloat
    const bloated = presentInstructions.filter((p) => p.lines > 150);
    const severelyBloated = presentInstructions.filter((p) => p.lines > 300);
    if (severelyBloated.length > 0) {
      add(
        "context-size-discipline",
        "FAIL",
        "Root agent instruction file exceeds 300 lines; risk of context bloat and stale prose rules.",
        severelyBloated.map((p) => `${p.path}: ${p.lines} lines`),
        "Prune stale rules, promote mechanical rules to linters/tests, and route module-specific guidance to local docs.",
      );
    } else if (bloated.length > 0) {
      add(
        "context-size-discipline",
        "WARN",
        "Root agent instruction file exceeds 150 lines; consider keeping global routing concise and moving details to module docs.",
        bloated.map((p) => `${p.path}: ${p.lines} lines`),
        "Review during monthly pruning cadence.",
      );
    } else {
      add(
        "context-size-discipline",
        "PASS",
        "Root agent instruction file(s) are concise (<= 150 lines).",
        entryList,
      );
    }

    // Check unlinked multiple instruction files (conflict risk)
    if (presentInstructions.length > 1) {
      const nonAgents = presentInstructions.filter((p) => p.path !== "AGENTS.md");
      const unlinked = nonAgents.filter((p) => !/@AGENTS\.md|AGENTS\.md/.test(p.content));
      if (unlinked.length > 0) {
        add(
          "context-conflict-risk",
          "WARN",
          "Multiple root agent instruction files exist without delegating to a single authoritative router.",
          presentInstructions.map((p) => p.path),
          "Keep one canonical router (e.g., AGENTS.md) and have thin tool files (e.g., CLAUDE.md with @AGENTS.md) delegate to it.",
        );
        semanticPrompts.push(
          `Compare ${presentInstructions.map((p) => p.path).join(" and ")} for contradictory commands, conventions, or boundary rules.`,
        );
      } else {
        add(
          "context-conflict-risk",
          "PASS",
          "Additional tool instruction files delegate cleanly to AGENTS.md.",
          presentInstructions.map((p) => p.path),
        );
      }
    }

    // Check broken local references in instruction files
    const brokenRefs = [];
    for (const doc of presentInstructions) {
      const refs = extractLocalReferences(doc.content, path.posix.dirname(doc.path) === "." ? "" : path.posix.dirname(doc.path));
      for (const ref of refs) {
        const fullRef = path.join(repoRoot, ref);
        if (!(await exists(fullRef))) {
          brokenRefs.push(`${doc.path} -> ${ref} (missing)`);
        } else if (ref.endsWith(".md") && ref !== "README.md" && !ref.startsWith("docs/public/")) {
          routedDocs.add(ref);
        }
      }
    }
    if (brokenRefs.length > 0) {
      add(
        "context-broken-references",
        "FAIL",
        `Found ${brokenRefs.length} broken local reference(s) in root agent instruction file(s).`,
        brokenRefs,
        "Fix or remove broken paths so stateless agents do not chase nonexistent docs or scripts.",
      );
    } else {
      add(
        "context-broken-references",
        "PASS",
        "All local document references in root agent instructions resolve on disk.",
        routedDocs.size > 0 ? [`Routed docs verified: ${[...routedDocs].join(", ")}`] : ["No broken links detected"],
      );
    }
  }

  // 2. Standard verification command check
  const verifySignals = [];
  const testSignals = [];

  for (const mf of ["Makefile", "GNUmakefile"]) {
    const raw = await readTextSafe(path.join(repoRoot, mf));
    if (raw) {
      if (/^verify\s*:/m.test(raw)) verifySignals.push(`${mf}: verify`);
      if (/^test\s*:/m.test(raw)) testSignals.push(`${mf}: test`);
    }
  }
  for (const tf of ["Taskfile.yml", "Taskfile.yaml"]) {
    const raw = await readTextSafe(path.join(repoRoot, tf));
    if (raw) {
      if (/^\s{2}verify\s*:/m.test(raw)) verifySignals.push(`${tf}: verify`);
      if (/^\s{2}test\s*:/m.test(raw)) testSignals.push(`${tf}: test`);
    }
  }
  for (const jf of ["justfile", "Justfile"]) {
    const raw = await readTextSafe(path.join(repoRoot, jf));
    if (raw) {
      if (/^verify(?:\s+[^:]*)?:/m.test(raw)) verifySignals.push(`${jf}: verify`);
      if (/^test(?:\s+[^:]*)?:/m.test(raw)) testSignals.push(`${jf}: test`);
    }
  }
  const pkgRaw = await readTextSafe(path.join(repoRoot, "package.json"));
  if (pkgRaw) {
    try {
      const pkg = JSON.parse(pkgRaw);
      if (pkg.scripts?.verify) verifySignals.push(`package.json: scripts.verify (${pkg.scripts.verify})`);
      if (pkg.scripts?.test) testSignals.push(`package.json: scripts.test (${pkg.scripts.test})`);
    } catch {
      add(
        "manifest-validity",
        "FAIL",
        "package.json contains invalid JSON.",
        ["package.json"],
        "Repair syntax errors in package.json.",
      );
    }
  }
  if (await exists(path.join(repoRoot, "scripts"))) {
    const scriptEntries = await readdir(path.join(repoRoot, "scripts"));
    for (const s of scriptEntries) {
      if (/^verify/i.test(s)) verifySignals.push(`scripts/${s}`);
    }
  }

  if (verifySignals.length > 0) {
    add(
      "verify-command",
      "PASS",
      "Dedicated local verify command surface detected.",
      verifySignals,
    );
  } else if (testSignals.length > 0) {
    add(
      "verify-command",
      "WARN",
      "Test command exists, but no single unified `verify` entrypoint (build + lint + test) was detected.",
      testSignals,
      "Expose one repeatable `verify` command (e.g., Makefile, Taskfile, package.json, or scripts/verify.*) documented in AGENTS.md.",
    );
  } else {
    add(
      "verify-command",
      "WARN",
      "No repeatable local verify or test command detected in standard task runners.",
      ["Checked Makefile, Taskfile, justfile, package.json, scripts/verify*"],
      "Establish a single repeatable local verify command matching the repository's native build/test stack.",
    );
  }

  // 3. Governance & CI tamper-resistance checks (only when CI / GitHub governance exists)
  const codeownersPaths = [".github/CODEOWNERS", "CODEOWNERS", "docs/CODEOWNERS", ".gitlab/CODEOWNERS"];
  let foundCodeowners = null;
  for (const cp of codeownersPaths) {
    if (await exists(path.join(repoRoot, cp))) {
      foundCodeowners = { path: cp, content: (await readTextSafe(path.join(repoRoot, cp))) || "" };
      break;
    }
  }

  const ghWorkflowsDir = path.join(repoRoot, ".github/workflows");
  const hasGhWorkflows = await exists(ghWorkflowsDir);
  const hasGitlabCi = await exists(path.join(repoRoot, ".gitlab-ci.yml"));

  if (!foundCodeowners) {
    if (hasGhWorkflows || hasGitlabCi) {
      add(
        "governance-codeowners",
        "WARN",
        "CI workflows exist, but no CODEOWNERS file protects CI config, AGENTS.md, or durable checks.",
        [hasGhWorkflows ? ".github/workflows/" : ".gitlab-ci.yml"],
        "Add CODEOWNERS (when team workflow & VCS plan support it) to guard CI workflows, AGENTS.md, routed docs, and durable tests.",
      );
    } else {
      add(
        "governance-codeowners",
        "NOT_APPLICABLE",
        "No CI workflows or CODEOWNERS file detected (early-stage or local-only repository).",
        [],
      );
    }
  } else {
    const unprotected = [];
    if (hasGhWorkflows && !codeownersCovers(foundCodeowners.content, ".github/")) {
      unprotected.push(".github/");
    }
    for (const doc of presentInstructions) {
      if (doc.path === "AGENTS.md" && !codeownersCovers(foundCodeowners.content, "AGENTS.md")) {
        unprotected.push("AGENTS.md");
      }
    }
    for (const routed of routedDocs) {
      if (!codeownersCovers(foundCodeowners.content, routed)) {
        unprotected.push(routed);
      }
    }
    if ((await exists(path.join(repoRoot, "tests/protected"))) && !codeownersCovers(foundCodeowners.content, "tests/protected/")) {
      unprotected.push("tests/protected/");
    }
    if ((await exists(path.join(repoRoot, "contracts"))) && !codeownersCovers(foundCodeowners.content, "contracts/")) {
      unprotected.push("contracts/");
    }

    if (unprotected.length > 0) {
      add(
        "governance-codeowners",
        "WARN",
        `${foundCodeowners.path} does not cover all agent instruction surfaces or protected paths.`,
        unprotected.map((p) => `Uncovered: ${p}`),
        `Add explicit human owners for ${unprotected.join(", ")} in ${foundCodeowners.path}.`,
      );
    } else {
      add(
        "governance-codeowners",
        "PASS",
        `${foundCodeowners.path} covers detected CI, instruction, and protected surfaces.`,
        [foundCodeowners.path],
      );
    }
  }

  // Check GitHub workflows for security regressions (pull_request_target, label bypass, overlay hygiene)
  if (hasGhWorkflows) {
    const wfEntries = (await readdir(ghWorkflowsDir)).filter((f) => /\.ya?ml$/i.test(f)).sort();
    const ciIssues = [];
    for (const wf of wfEntries) {
      const wfRel = `.github/workflows/${wf}`;
      const raw = (await readTextSafe(path.join(ghWorkflowsDir, wf))) || "";
      const code = raw.replace(/^\s*#.*$/gm, "");
      if (/\bpull_request_target\b/.test(code) && /actions\/checkout/.test(code)) {
        ciIssues.push(`${wfRel}: uses pull_request_target with checkout (pwn-request risk if running untrusted PR code)`);
      }
      if (/approved-baseline-update/.test(code)) {
        ciIssues.push(`${wfRel}: uses spoofable PR label bypass (approved-baseline-update)`);
      }
      if (/touched_protected\s*!=\s*['"]true['"]/.test(code)) {
        ciIssues.push(`${wfRel}: skips main-baseline overlay when protected paths are modified`);
      }
      if (/verify-main-baseline|Verify against main baseline/i.test(code)) {
        if (!/rm -rf/.test(code)) {
          ciIssues.push(`${wfRel}: main-baseline overlay lacks rm -rf cleanup before checkout (PR-injected files may survive)`);
        }
        if (!/git rev-parse HEAD/.test(code)) {
          ciIssues.push(`${wfRel}: missing tested merge tree SHA reporting (git rev-parse HEAD)`);
        }
      }
    }
    if (ciIssues.length > 0) {
      add(
        "ci-tamper-resistance",
        "FAIL",
        `Detected ${ciIssues.length} CI workflow tamper-resistance or security issue(s).`,
        ciIssues,
        "Fix workflow guardrails per templates/github/workflows/protected-verify.yml and ruleset-and-selftest.md.",
      );
    } else {
      add(
        "ci-tamper-resistance",
        "PASS",
        `Scanned ${wfEntries.length} GitHub Actions workflow(s) with zero known tamper-resistance regressions.`,
        wfEntries.map((w) => `.github/workflows/${w}`),
      );
    }
  } else {
    add(
      "ci-tamper-resistance",
      "NOT_APPLICABLE",
      "No .github/workflows/ files detected.",
      [],
    );
  }

  // PR template check
  const prTemplatePath = path.join(repoRoot, ".github/pull_request_template.md");
  if (await exists(prTemplatePath)) {
    const prContent = (await readTextSafe(prTemplatePath)) || "";
    const prIssues = [];
    if (/Did this PR modify protected/i.test(prContent)) {
      prIssues.push("Relies on self-reported protected-path checkbox instead of mechanical CI/CODEOWNERS checks");
    }
    if (/risk/i.test(prContent) && !/never unlocks auto-merge|non-authoritative|communication metadata/i.test(prContent)) {
      prIssues.push("Includes risk-tier selector without stating that self-selected risk never unlocks auto-merge");
    }
    if (prIssues.length > 0) {
      add(
        "pr-template-integrity",
        "WARN",
        "PR template has weak risk-tier boundary wording.",
        prIssues,
        "Clarify that PR risk checkboxes are reviewer metadata only and never unlock auto-merge.",
      );
    } else {
      add("pr-template-integrity", "PASS", "PR template present with sound boundary wording.", [".github/pull_request_template.md"]);
    }
  }

  // 4. Adoption plan validation & git drift detection
  const planRel = ".reflexive/adoption-plan.md";
  const planAbs = path.join(repoRoot, planRel);
  if (!(await exists(planAbs))) {
    add(
      "adoption-plan-state",
      "NOT_APPLICABLE",
      "No .reflexive/adoption-plan.md present (either not initialized via toolkit or archived after adoption).",
      [],
    );
  } else {
    const planRaw = (await readTextSafe(planAbs)) || "";
    const { frontmatter, body, error } = parseFrontmatterSimple(planRaw);
    const planErrors = [];
    const planWarnings = [];

    if (error || !frontmatter) {
      planErrors.push(error || "Invalid YAML frontmatter");
    } else {
      const requiredKeys = [
        "plan_version",
        "repo_archetype",
        "adoption_scope",
        "readiness",
        "approval_status",
        "approved_by",
        "approved_at",
        "base_revision",
        "lifecycle_state",
      ];
      for (const k of requiredKeys) {
        if (!(k in frontmatter) || frontmatter[k] === "") {
          planErrors.push(`Missing required frontmatter field "${k}"`);
        }
      }
      if (frontmatter.readiness && !VALID_PLAN_READINESS.has(frontmatter.readiness)) {
        planErrors.push(`Invalid readiness "${frontmatter.readiness}"`);
      }
      if (frontmatter.approval_status && !VALID_PLAN_APPROVAL.has(frontmatter.approval_status)) {
        planErrors.push(`Invalid approval_status "${frontmatter.approval_status}"`);
      }
      if (frontmatter.lifecycle_state && !VALID_PLAN_LIFECYCLE.has(frontmatter.lifecycle_state)) {
        planErrors.push(`Invalid lifecycle_state "${frontmatter.lifecycle_state}"`);
      }
      if (["approved", "partially_approved"].includes(frontmatter.approval_status)) {
        if (isPlaceholder(frontmatter.approved_by)) {
          planErrors.push(`approval_status is "${frontmatter.approval_status}" but approved_by is missing/placeholder`);
        }
        if (isPlaceholder(frontmatter.approved_at)) {
          planErrors.push(`approval_status is "${frontmatter.approval_status}" but approved_at is missing/placeholder`);
        }
      }

      // Parse gaps table
      const gapsSection = extractSection(body, "## Gaps & Readiness");
      const gapRows = parseTable(gapsSection);
      const openBlockingIds = new Set();
      const seenGapIds = new Set();
      let openNonBlocking = 0;

      for (const row of gapRows) {
        const id = row["id"] || "";
        const cat = row["category"] || "";
        const status = row["status"] || "";
        if (!/^GAP-\d{3,}$/.test(id)) planErrors.push(`Invalid gap ID "${id}"`);
        if (seenGapIds.has(id)) planErrors.push(`Duplicate gap ID "${id}"`);
        seenGapIds.add(id);
        if (!VALID_GAP_CATEGORIES.has(cat)) planErrors.push(`Gap ${id} has invalid category "${cat}"`);
        if (!VALID_GAP_STATUSES.has(status)) planErrors.push(`Gap ${id} has invalid status "${status}"`);
        if (cat === "Blocking" && status === "OPEN") openBlockingIds.add(id);
        if (cat === "Non-blocking" && status === "OPEN") openNonBlocking += 1;
      }

      if (openBlockingIds.size > 0 && frontmatter.readiness !== "BLOCKED") {
        planErrors.push(
          `Found ${openBlockingIds.size} OPEN Blocking gap(s) (${[...openBlockingIds].join(", ")}), so readiness must be BLOCKED (got "${frontmatter.readiness}")`,
        );
      }
      if (openBlockingIds.size === 0 && frontmatter.readiness === "BLOCKED") {
        planErrors.push('readiness is BLOCKED but there are zero OPEN Blocking gaps');
      }
      if (openBlockingIds.size === 0 && openNonBlocking > 0 && frontmatter.readiness === "READY") {
        planErrors.push(`Found ${openNonBlocking} OPEN Non-blocking gap(s), so readiness should be READY_WITH_WARNINGS (got READY)`);
      }
      if (openBlockingIds.size > 0 && frontmatter.lifecycle_state === "completed") {
        planErrors.push("lifecycle_state cannot be completed while OPEN Blocking gaps remain (never hide unresolved critical gaps)");
      }

      // Parse steps table
      const stepsSection = extractSection(body, "## Implementation Steps");
      const stepRows = parseTable(stepsSection);
      let pendingSteps = 0;
      let blockedSteps = 0;
      for (const row of stepRows) {
        const sid = row["step"] || row["id"] || "";
        const st = row["status"] || "";
        const deps = row["depends on"] || row["depends_on"] || "";
        if (!VALID_STEP_STATUSES.has(st)) {
          planErrors.push(`Step ${sid || "(unnamed)"} has invalid status "${st}"`);
        }
        if (st === "pending") pendingSteps += 1;
        if (st === "blocked") blockedSteps += 1;
        for (const depMatch of deps.matchAll(/GAP-\d{3,}/g)) {
          if (openBlockingIds.has(depMatch[0]) && st === "completed") {
            planErrors.push(`Step ${sid} is marked completed despite OPEN Blocking dependency ${depMatch[0]}`);
          }
        }
      }

      if (pendingSteps > 0 || blockedSteps > 0) {
        if (frontmatter.lifecycle_state === "completed") {
          planErrors.push(`lifecycle_state is completed while ${pendingSteps} pending and ${blockedSteps} blocked step(s) remain`);
        } else {
          planWarnings.push(`Adoption incomplete: ${pendingSteps} pending, ${blockedSteps} blocked step(s) remaining.`);
        }
      }

      // Git drift detection against applied_revision or base_revision
      const refRev = !isPlaceholder(frontmatter.applied_revision) ? frontmatter.applied_revision : frontmatter.base_revision;
      const insideGit = runGit(repoRoot, ["rev-parse", "--is-inside-work-tree"]) === "true";
      if (insideGit && refRev && refRev !== "untracked") {
        const currentHead = runGit(repoRoot, ["rev-parse", "HEAD"]);
        const validRef = runGit(repoRoot, ["rev-parse", "--verify", `${refRev}^{commit}`]);
        if (!validRef) {
          planWarnings.push(`Recorded revision "${refRev}" not found in git history (rebased or shallow clone).`);
        } else if (currentHead && validRef !== currentHead) {
          const diffNames = runGit(repoRoot, ["diff", "--name-status", `${validRef}..HEAD`]) || "";
          const changedLines = diffNames.split(/\r?\n/).filter(Boolean);
          const highSignalChanges = changedLines.filter((line) =>
            /\t(\.github\/|\.gitlab-ci\.yml|AGENTS\.md|CLAUDE\.md|Makefile|Taskfile|package\.json|go\.mod|pom\.xml|build\.gradle|Cargo\.toml|pyproject\.toml|CODEOWNERS)/.test(
              line,
            ),
          );
          if (highSignalChanges.length > 0) {
            add(
              "adoption-drift",
              "WARN",
              `Repository changed in ${highSignalChanges.length} high-signal governance/build file(s) since plan revision ${refRev.slice(0, 12)}.`,
              highSignalChanges.slice(0, 15),
              "Review whether documented commands, boundaries, or assumptions in .reflexive/adoption-plan.md and AGENTS.md need updating.",
            );
            semanticPrompts.push(
              `Inspect changes since ${refRev.slice(0, 12)} (${highSignalChanges.slice(0, 5).join("; ")}) to check if recorded assumptions or AGENTS.md routing are stale.`,
            );
          } else if (changedLines.length > 0) {
            add(
              "adoption-drift",
              "PASS",
              `${changedLines.length} file(s) changed since ${refRev.slice(0, 12)}; none altered core manifests, CI, or root agent instructions.`,
              [`Compared ${refRev.slice(0, 12)}..${currentHead.slice(0, 12)}`],
            );
          }
        }
      }
    }

    if (planErrors.length > 0) {
      add(
        "adoption-plan-state",
        "FAIL",
        `Adoption plan ${planRel} has ${planErrors.length} structural/invariant error(s).`,
        planErrors,
        "Fix frontmatter, gap/readiness consistency, or approval fields before running /reflexive-setup.",
      );
    } else if (planWarnings.length > 0) {
      add(
        "adoption-plan-state",
        "WARN",
        `Adoption plan ${planRel} is structurally valid with open or incomplete items.`,
        planWarnings,
        "Resume via /reflexive-setup (for approved pending steps) or /reflexive-init (to resolve blockers).",
      );
    } else {
      add(
        "adoption-plan-state",
        "PASS",
        `Adoption plan ${planRel} is structurally valid and consistent.`,
        [planRel],
      );
    }
  }

  // Always include honest semantic assessment prompts (never conflated with mechanical checks)
  semanticPrompts.push(
    "Verify that AGENTS.md and routed docs still match actual module boundaries, build commands, and engineering conventions.",
    "Check whether any prose rules in AGENTS.md can be promoted to mechanical checks (types, linters, tests) or pruned as stale.",
    "Confirm critical business invariants and sensitive boundaries still have durable behavioral verification coverage.",
  );

  const counts = {
    PASS: findings.filter((f) => f.status === "PASS").length,
    WARN: findings.filter((f) => f.status === "WARN").length,
    FAIL: findings.filter((f) => f.status === "FAIL").length,
    NOT_APPLICABLE: findings.filter((f) => f.status === "NOT_APPLICABLE").length,
  };

  return {
    doctorVersion: "1.0.0",
    checkedAt: new Date().toISOString().slice(0, 10),
    repoRoot,
    note: "Mechanical checks verify structural integrity and drift signals only; passing structural checks does NOT guarantee semantic engineering quality.",
    counts,
    mechanicalFindings: findings,
    semanticReviewPrompts: [...new Set(semanticPrompts)],
  };
}

function formatTextReport(report) {
  const lines = [
    `# Reflexive Doctor Report (${report.checkedAt})`,
    "",
    `Repository: \`${report.repoRoot}\``,
    `Summary: ${report.counts.PASS} PASS · ${report.counts.WARN} WARN · ${report.counts.FAIL} FAIL · ${report.counts.NOT_APPLICABLE} N/A`,
    `Note: ${report.note}`,
    "",
    "## Mechanically Verified Facts",
    "",
  ];
  for (const f of report.mechanicalFindings) {
    lines.push(`- **[${f.status}] \`${f.checkId}\`:** ${f.summary}`);
    for (const ev of f.evidence) {
      lines.push(`  - Evidence: ${ev}`);
    }
    if (f.recommendedAction) {
      lines.push(`  - Action: ${f.recommendedAction}`);
    }
  }
  lines.push("", "## Semantic Assessment Prompts (Requires Agent / Human Judgment)", "");
  for (const p of report.semanticReviewPrompts) {
    lines.push(`- ${p}`);
  }
  return `${lines.join("\n")}\n`;
}

// Earlier Node 22 releases need a resolved entry path for symlinked temporary directories.
const isMain = import.meta.main ?? (process.argv[1] && (await realpath(process.argv[1]).catch(() => null)) === import.meta.filename);
if (isMain) {
  const args = process.argv.slice(2);
  let target = process.cwd();
  let asJson = false;
  let strict = false;
  for (const arg of args) {
    if (arg === "--json") asJson = true;
    else if (arg === "--strict") strict = true;
    else if (!arg.startsWith("-")) target = arg;
  }

  const report = await runDoctorCheck(target);
  process.stdout.write(asJson ? `${JSON.stringify(report, null, 2)}\n` : formatTextReport(report));
  const shouldFail = report.counts.FAIL > 0 || (strict && report.counts.WARN > 0);
  if (shouldFail) process.exit(1);
}

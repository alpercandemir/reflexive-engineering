/**
 * Deterministic validator for the Reflexive Engineering Repository Adoption Toolkit:
 * - Canonical Agent Skills under .agents/skills/ (reflexive-init, reflexive-setup, reflexive-doctor)
 * - Bundled zero-dependency scripts (scan-repo.mjs, doctor-check.mjs)
 * - Codex sidecars (agents/openai.yaml with allow_implicit_invocation: false)
 * - Thin generated Claude Code adapters (.claude/skills/) and plugin manifests (.claude-plugin/)
 * - Adoption plans (.reflexive/adoption-plan.md and example plans under docs/skills/examples/)
 *
 * IMPORTANT: Structural validation catches schema, link, approval-field, and adapter drift.
 * It does NOT guarantee semantic accuracy of repository discovery or engineering decisions.
 */

import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { listCanonicalSkills, parseFrontmatter, parseSimpleYaml, syncClaudeAdapters } from "./sync-skill-adapters.mjs";
import {
  splitMarkdownRow,
  VALID_GAP_CATEGORIES,
  VALID_GAP_STATUSES,
  VALID_PLAN_APPROVAL,
  VALID_PLAN_LIFECYCLE,
  VALID_PLAN_READINESS,
  VALID_STEP_STATUSES,
} from "../.agents/skills/reflexive-doctor/scripts/doctor-check.mjs";

const defaultRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const ALLOWED_SKILL_FRONTMATTER_KEYS = new Set([
  "name",
  "description",
  "license",
  "compatibility",
  "metadata",
  "allowed-tools",
]);

export const EXPECTED_CANONICAL_SKILLS = ["reflexive-doctor", "reflexive-init", "reflexive-setup"];

const EXPECTED_BUNDLED_SCRIPTS = [
  ".agents/skills/reflexive-init/scripts/scan-repo.mjs",
  ".agents/skills/reflexive-doctor/scripts/doctor-check.mjs",
];

const REQUIRED_PLAN_KEYS = [
  "plan_version",
  "repo_archetype",
  "adoption_scope",
  "readiness",
  "approval_status",
  "approved_by",
  "approved_at",
  "approved_steps",
  "base_revision",
  "applied_revision",
  "lifecycle_state",
  "last_updated",
];

const REQUIRED_PLAN_HEADINGS = [
  "## Repository Assessment",
  "## Capabilities to Preserve",
  "## Human Decisions & Accepted Assumptions",
  "## Gaps & Readiness",
  "## Implementation Steps",
  "## Integration with Existing Workflows",
  "## Deferred Improvements",
  "## Risks & Rollback",
  "## Execution & Verification Log",
];

const PLACEHOLDER_VALUES = new Set(["", "none", "n/a", "tbd", "todo", "null", "~"]);
const KEBAB_ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const GAP_ID_RE = /^GAP-\d{3,}$/;
const STEP_ID_RE = /^STEP-\d{2,}$/;

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function isPlaceholder(value) {
  return typeof value !== "string" || PLACEHOLDER_VALUES.has(value.trim().toLowerCase());
}

function extractSection(body, heading) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = body.match(new RegExp(`^${escaped}\\s*$`, "m"));
  if (!match) return null;
  const start = match.index + match[0].length;
  const rest = body.slice(start);
  const next = rest.match(/^##\s+/m);
  return (next ? rest.slice(0, next.index) : rest).trim();
}

function parseMarkdownTable(sectionText) {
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

export async function validateCanonicalSkills(root = defaultRoot) {
  const issues = [];
  const skills = await listCanonicalSkills(root);

  for (const expected of EXPECTED_CANONICAL_SKILLS) {
    if (!skills.includes(expected)) {
      issues.push(`Missing expected canonical skill directory: .agents/skills/${expected}`);
    }
  }
  for (const found of skills) {
    if (!EXPECTED_CANONICAL_SKILLS.includes(found)) {
      issues.push(`Unexpected canonical skill directory: .agents/skills/${found}`);
    }
  }

  for (const skillName of skills) {
    const skillDir = path.join(root, ".agents/skills", skillName);
    const skillFile = path.join(skillDir, "SKILL.md");

    if (!(await exists(skillFile))) {
      issues.push(`Missing SKILL.md in .agents/skills/${skillName}`);
      continue;
    }

    const raw = await readFile(skillFile, "utf8");
    const { frontmatter, body, error } = parseFrontmatter(raw);
    if (error || !frontmatter) {
      issues.push(`.agents/skills/${skillName}/SKILL.md: ${error || "missing frontmatter"}`);
      continue;
    }

    for (const key of Object.keys(frontmatter)) {
      if (!ALLOWED_SKILL_FRONTMATTER_KEYS.has(key)) {
        issues.push(`.agents/skills/${skillName}/SKILL.md: unsupported frontmatter key "${key}" (keep strict agentskills.io compatibility)`);
      }
    }

    if (frontmatter.name !== skillName) {
      issues.push(`.agents/skills/${skillName}/SKILL.md: frontmatter name "${frontmatter.name}" must match directory "${skillName}"`);
    }
    if (!KEBAB_ID_RE.test(frontmatter.name || "") || (frontmatter.name || "").length > 64) {
      issues.push(`.agents/skills/${skillName}/SKILL.md: invalid skill name "${frontmatter.name}"`);
    }

    const desc = String(frontmatter.description || "").trim();
    if (!desc || desc.length > 1024) {
      issues.push(`.agents/skills/${skillName}/SKILL.md: description must be 1..1024 characters (got ${desc.length})`);
    }
    if (!/never trigger|only (for|to)/i.test(desc)) {
      issues.push(`.agents/skills/${skillName}/SKILL.md: description must state explicit repository-adoption trigger boundaries`);
    }

    // Check relative links in SKILL.md
    const withoutFences = body.replace(/```[\s\S]*?```/g, "");
    for (const m of withoutFences.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = m[1].trim();
      if (/^(https?:|mailto:|#)/i.test(target)) continue;
      const clean = target.split("#")[0];
      const resolved = path.resolve(skillDir, clean);
      if (!(await exists(resolved))) {
        issues.push(`.agents/skills/${skillName}/SKILL.md: broken relative link "${target}"`);
      }
    }

    // Validate Codex sidecar agents/openai.yaml
    const openaiYamlPath = path.join(skillDir, "agents/openai.yaml");
    if (!(await exists(openaiYamlPath))) {
      issues.push(`Missing Codex sidecar: .agents/skills/${skillName}/agents/openai.yaml`);
    } else {
      const yamlRaw = await readFile(openaiYamlPath, "utf8");
      const { data: yamlData, error: yamlErr } = parseSimpleYaml(yamlRaw);
      if (yamlErr || !yamlData) {
        issues.push(`.agents/skills/${skillName}/agents/openai.yaml: ${yamlErr || "parse failed"}`);
      } else {
        if (!yamlData.interface?.display_name || !yamlData.interface?.short_description) {
          issues.push(`.agents/skills/${skillName}/agents/openai.yaml: missing interface.display_name or interface.short_description`);
        }
        if (String(yamlData.policy?.allow_implicit_invocation) !== "false") {
          issues.push(`.agents/skills/${skillName}/agents/openai.yaml: policy.allow_implicit_invocation must be false for adoption skills`);
        }
      }
    }
  }

  for (const scriptRel of EXPECTED_BUNDLED_SCRIPTS) {
    if (!(await exists(path.join(root, scriptRel)))) {
      issues.push(`Missing bundled deterministic script: ${scriptRel}`);
    }
  }

  return { skills, issues };
}

export async function validateClaudePlugin(root = defaultRoot) {
  const issues = [];
  const pluginPath = path.join(root, ".claude-plugin/plugin.json");
  const marketplacePath = path.join(root, ".claude-plugin/marketplace.json");
  const claudeMdPath = path.join(root, "CLAUDE.md");

  if (!(await exists(claudeMdPath))) {
    issues.push("Missing CLAUDE.md router");
  } else {
    const content = await readFile(claudeMdPath, "utf8");
    if (!/@AGENTS\.md/.test(content)) {
      issues.push("CLAUDE.md must delegate to @AGENTS.md");
    }
  }

  const expectedSkillPaths = EXPECTED_CANONICAL_SKILLS.map((s) => `./.agents/skills/${s}`).sort();

  for (const [label, filePath, extractSkills] of [
    ["plugin.json", pluginPath, (j) => j.skills],
    ["marketplace.json", marketplacePath, (j) => j.plugins?.[0]?.skills],
  ]) {
    if (!(await exists(filePath))) {
      issues.push(`Missing .claude-plugin/${label}`);
      continue;
    }
    try {
      const parsed = JSON.parse(await readFile(filePath, "utf8"));
      const declared = Array.isArray(extractSkills(parsed)) ? [...extractSkills(parsed)].sort() : [];
      if (JSON.stringify(declared) !== JSON.stringify(expectedSkillPaths)) {
        issues.push(`.claude-plugin/${label}: skills list ${JSON.stringify(declared)} must match ${JSON.stringify(expectedSkillPaths)}`);
      }
      for (const rel of declared) {
        if (!(await exists(path.join(root, rel, "SKILL.md")))) {
          issues.push(`.claude-plugin/${label}: declared skill path missing SKILL.md (${rel})`);
        }
      }
    } catch (err) {
      issues.push(`.claude-plugin/${label}: invalid JSON (${err.message})`);
    }
  }

  return { issues };
}

export async function validateAdoptionPlan(planPath) {
  const issues = [];
  if (!(await exists(planPath))) {
    return { issues: [`Missing adoption plan: ${planPath}`] };
  }

  const raw = await readFile(planPath, "utf8");
  const { frontmatter, body, error } = parseFrontmatter(raw);
  if (error || !frontmatter) {
    return { issues: [`${planPath}: ${error || "missing YAML frontmatter"}`] };
  }

  for (const key of REQUIRED_PLAN_KEYS) {
    if (!(key in frontmatter) || String(frontmatter[key]).trim() === "") {
      issues.push(`${planPath}: missing required frontmatter key "${key}"`);
    }
  }

  if (frontmatter.readiness && !VALID_PLAN_READINESS.has(frontmatter.readiness)) {
    issues.push(`${planPath}: invalid readiness "${frontmatter.readiness}"`);
  }
  if (frontmatter.approval_status && !VALID_PLAN_APPROVAL.has(frontmatter.approval_status)) {
    issues.push(`${planPath}: invalid approval_status "${frontmatter.approval_status}"`);
  }
  if (frontmatter.lifecycle_state && !VALID_PLAN_LIFECYCLE.has(frontmatter.lifecycle_state)) {
    issues.push(`${planPath}: invalid lifecycle_state "${frontmatter.lifecycle_state}"`);
  }

  if (["approved", "partially_approved"].includes(frontmatter.approval_status)) {
    if (isPlaceholder(frontmatter.approved_by)) {
      issues.push(`${planPath}: approved_by must be non-placeholder when approval_status is "${frontmatter.approval_status}"`);
    }
    if (isPlaceholder(frontmatter.approved_at)) {
      issues.push(`${planPath}: approved_at must be non-placeholder when approval_status is "${frontmatter.approval_status}"`);
    }
    if (isPlaceholder(frontmatter.approved_steps)) {
      issues.push(`${planPath}: approved_steps must list approved steps or "all" when approval_status is "${frontmatter.approval_status}"`);
    }
  }

  for (const heading of REQUIRED_PLAN_HEADINGS) {
    if (!extractSection(body, heading)) {
      issues.push(`${planPath}: missing required section "${heading}"`);
    }
  }

  // Validate Gaps table
  const gapsSection = extractSection(body, "## Gaps & Readiness");
  const gapRows = parseMarkdownTable(gapsSection);
  const seenGapIds = new Set();
  const openBlockingIds = new Set();
  let openNonBlockingCount = 0;

  for (const row of gapRows) {
    const id = row["id"] || "";
    const cat = row["category"] || "";
    const st = row["status"] || "";
    if (!GAP_ID_RE.test(id)) issues.push(`${planPath}: invalid gap ID "${id}"`);
    if (seenGapIds.has(id)) issues.push(`${planPath}: duplicate gap ID "${id}"`);
    seenGapIds.add(id);
    if (!VALID_GAP_CATEGORIES.has(cat)) issues.push(`${planPath}: gap ${id} has invalid category "${cat}"`);
    if (!VALID_GAP_STATUSES.has(st)) issues.push(`${planPath}: gap ${id} has invalid status "${st}"`);
    if (cat === "Blocking" && st === "OPEN") openBlockingIds.add(id);
    if (cat === "Non-blocking" && st === "OPEN") openNonBlockingCount += 1;
  }

  if (openBlockingIds.size > 0 && frontmatter.readiness !== "BLOCKED") {
    issues.push(`${planPath}: ${openBlockingIds.size} OPEN Blocking gap(s) require readiness: BLOCKED (got "${frontmatter.readiness}")`);
  }
  if (openBlockingIds.size === 0 && frontmatter.readiness === "BLOCKED") {
    issues.push(`${planPath}: readiness is BLOCKED but zero OPEN Blocking gaps exist`);
  }
  if (openBlockingIds.size === 0 && openNonBlockingCount > 0 && frontmatter.readiness === "READY") {
    issues.push(`${planPath}: ${openNonBlockingCount} OPEN Non-blocking gap(s) require readiness: READY_WITH_WARNINGS (got READY)`);
  }
  if (openBlockingIds.size > 0 && frontmatter.lifecycle_state === "completed") {
    issues.push(`${planPath}: lifecycle_state cannot be completed while OPEN Blocking gaps remain`);
  }

  // Validate Steps table
  const stepsSection = extractSection(body, "## Implementation Steps");
  const stepRows = parseMarkdownTable(stepsSection);
  const seenStepIds = new Set();
  let unfinishedSteps = 0;

  for (const row of stepRows) {
    const sid = row["step"] || row["id"] || "";
    const st = row["status"] || "";
    const deps = row["depends on"] || row["depends_on"] || "";
    if (!STEP_ID_RE.test(sid)) issues.push(`${planPath}: invalid step ID "${sid}"`);
    if (seenStepIds.has(sid)) issues.push(`${planPath}: duplicate step ID "${sid}"`);
    seenStepIds.add(sid);
    if (!VALID_STEP_STATUSES.has(st)) issues.push(`${planPath}: step ${sid} has invalid status "${st}"`);
    if (st === "pending" || st === "blocked") unfinishedSteps += 1;

    for (const depMatch of deps.matchAll(/GAP-\d{3,}/g)) {
      const gapId = depMatch[0];
      if (!seenGapIds.has(gapId)) {
        issues.push(`${planPath}: step ${sid} references unknown gap "${gapId}"`);
      }
      if (openBlockingIds.has(gapId) && st === "completed") {
        issues.push(`${planPath}: step ${sid} cannot be completed while dependent Blocking gap ${gapId} is OPEN`);
      }
    }
  }

  if (unfinishedSteps > 0 && frontmatter.lifecycle_state === "completed") {
    issues.push(`${planPath}: lifecycle_state cannot be completed while ${unfinishedSteps} pending/blocked step(s) remain`);
  }

  return { issues };
}

export async function validateAll(root = defaultRoot) {
  const issues = [];

  const canonical = await validateCanonicalSkills(root);
  issues.push(...canonical.issues);

  const adapters = await syncClaudeAdapters({ root, checkOnly: true });
  issues.push(...adapters.issues);

  const plugin = await validateClaudePlugin(root);
  issues.push(...plugin.issues);

  const plansChecked = [];
  const activePlan = path.join(root, ".reflexive/adoption-plan.md");
  if (await exists(activePlan)) {
    const res = await validateAdoptionPlan(activePlan);
    issues.push(...res.issues);
    plansChecked.push(".reflexive/adoption-plan.md");
  }

  const examplesDir = path.join(root, "docs/skills/examples");
  if (await exists(examplesDir)) {
    const entries = await readdir(examplesDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const planFile = path.join(examplesDir, entry.name, "adoption-plan.md");
      if (await exists(planFile)) {
        const res = await validateAdoptionPlan(planFile);
        issues.push(...res.issues);
        plansChecked.push(`docs/skills/examples/${entry.name}/adoption-plan.md`);
      }
    }
  }

  return {
    skills: canonical.skills,
    plansChecked,
    issues,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const planIdx = process.argv.indexOf("--plan");
  if (planIdx !== -1 && process.argv[planIdx + 1]) {
    const targetPlan = path.resolve(process.argv[planIdx + 1]);
    const { issues } = await validateAdoptionPlan(targetPlan);
    if (issues.length > 0) {
      console.error(`Adoption plan validation failed (${issues.length} issue(s)):`);
      for (const issue of issues) console.error(`  - ${issue}`);
      process.exit(1);
    }
    console.log(`Validated adoption plan: ${targetPlan}`);
    process.exit(0);
  }

  const result = await validateAll();
  if (result.issues.length > 0) {
    console.error(`Skill toolkit validation failed (${result.issues.length} issue(s)):`);
    for (const issue of result.issues) console.error(`  - ${issue}`);
    process.exit(1);
  }
  console.log(
    `Validated ${result.skills.length} canonical adoption skill(s) (${result.skills.join(", ")}), Claude adapters, plugin manifests, and ${result.plansChecked.length} adoption plan(s).`,
  );
}

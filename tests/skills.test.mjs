import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { packFiles } from "../scripts/build-agensi-pack.mjs";
import { syncClaudeAdapters } from "../scripts/sync-skill-adapters.mjs";
import {
  validateAdoptionPlan,
  validateAll,
  validateCanonicalSkills,
  validateClaudePlugin,
} from "../scripts/validate-skills.mjs";
import { scanRepository } from "../.agents/skills/reflexive-init/scripts/scan-repo.mjs";
import { runDoctorCheck } from "../.agents/skills/reflexive-doctor/scripts/doctor-check.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function writeFixture(baseDir, relPath, content) {
  const full = path.join(baseDir, relPath);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, content, "utf8");
}

function initGitRepo(dir) {
  execFileSync("git", ["init", "-q", "-b", "main"], { cwd: dir });
  execFileSync("git", ["config", "user.email", "test@example.com"], { cwd: dir });
  execFileSync("git", ["config", "user.name", "Test Runner"], { cwd: dir });
  execFileSync("git", ["add", "."], { cwd: dir });
  execFileSync("git", ["commit", "-q", "-m", "initial"], { cwd: dir });
  return execFileSync("git", ["rev-parse", "--short=12", "HEAD"], { cwd: dir, encoding: "utf8" }).trim();
}

function makePlan({
  archetype = "established-app-or-service",
  scope = "full-playground",
  readiness = "READY",
  approvalStatus = "pending",
  approvedBy = "none",
  approvedAt = "none",
  approvedSteps = "none",
  baseRevision = "abc123456789",
  appliedRevision = "none",
  lifecycleState = "planning",
  gapsTable = "| GAP-001 | Resolvable | OPEN | Context routing | No AGENTS.md | Scan verified 0 files | Medium | Create concise AGENTS.md | No | STEP-01 |",
  stepsTable = "| STEP-01 | pending | GAP-001 | Create concise AGENTS.md | Create `AGENTS.md` | File <= 150 lines; doctor PASS |",
} = {}) {
  return `---
plan_version: "1.0"
repo_archetype: ${archetype}
adoption_scope: ${scope}
readiness: ${readiness}
approval_status: ${approvalStatus}
approved_by: ${approvedBy}
approved_at: ${approvedAt}
approved_steps: ${approvedSteps}
base_revision: ${baseRevision}
applied_revision: ${appliedRevision}
lifecycle_state: ${lifecycleState}
last_updated: 2026-12-06
---

# Reflexive Engineering Adoption Plan

## Repository Assessment
- **Verified facts:** Sample verified repo facts.
- **Reasonable inferences:** Sample inference.
- **Unknowns & conflicts:** None.

## Capabilities to Preserve
- Existing test suite and build pipeline.

## Human Decisions & Accepted Assumptions
- **DEC-001:** Keep native build tool.

## Gaps & Readiness

| ID | Category | Status | Playbook Area | Description | Supporting Evidence | Severity & Impact | Recommended Resolution | Human Input Required | Dependent Steps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
${gapsTable}

## Implementation Steps

| Step | Status | Depends On | Action & Justification | Files to Create / Modify | Verification Criteria |
| --- | --- | --- | --- | --- | --- |
${stepsTable}

## Integration with Existing Workflows
- Reuses existing Makefile and CI workflow.

## Deferred Improvements
- None.

## Risks & Rollback
- **Risks:** Minor doc drift over time.
- **Rollback:** Revert adoption commit via git revert.

## Execution & Verification Log
- **2026-12-06 (init):** Plan generated.
`;
}

describe("Canonical adoption skills, adapters, and plugin manifests", () => {
  it("validates all 3 canonical skills, adapters, plugin manifests, and example plans", async () => {
    const result = await validateAll(repoRoot);
    assert.deepEqual(result.issues, []);
    assert.deepEqual(result.skills, ["reflexive-doctor", "reflexive-init", "reflexive-setup"]);
  });

  it("ensures Claude Code adapters match canonical skills exactly", async () => {
    const syncCheck = await syncClaudeAdapters({ root: repoRoot, checkOnly: true });
    assert.deepEqual(syncCheck.issues, []);
    assert.deepEqual(syncCheck.synced, ["reflexive-doctor", "reflexive-init", "reflexive-setup"]);
  });

  it("validates Claude plugin and marketplace manifests", async () => {
    const pluginCheck = await validateClaudePlugin(repoRoot);
    assert.deepEqual(pluginCheck.issues, []);
  });

  it("validates canonical skill descriptions forbid accidental feature/bug triggering", async () => {
    const canonical = await validateCanonicalSkills(repoRoot);
    assert.deepEqual(canonical.issues, []);
  });
});

describe("Progressive repo scanner (scan-repo.mjs) across repository archetypes", () => {
  it("Scenario 1: classifies an empty greenfield repository accurately", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "rx-greenfield-"));
    try {
      await writeFixture(tmp, "README.md", "# New Service\n");
      const report = await scanRepository(tmp);
      assert.equal(report.inferences.archetype, "empty-greenfield");
      assert.equal(report.verifiedFacts.ecosystems.length, 0);
      assert.equal(report.inferences.preliminaryCapabilities.context_routing, "missing");
      assert.equal(report.inferences.preliminaryCapabilities.verify_command, "missing");
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it("Scenario 2: detects modern app with established tests, CI, and sensitive areas", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "rx-modern-"));
    try {
      await writeFixture(
        tmp,
        "package.json",
        JSON.stringify({
          name: "billing-api",
          scripts: { build: "tsc", lint: "eslint .", test: "vitest run", verify: "npm run lint && npm test" },
          dependencies: { "@opentelemetry/api": "^1.9.0" },
        }),
      );
      await writeFixture(tmp, "src/payments/refund.ts", "export const ok = true;\n");
      await writeFixture(tmp, "tests/payments.test.ts", "test('ok', () => {});\n");
      await writeFixture(tmp, ".github/workflows/ci.yml", "name: CI\non: [pull_request]\njobs: {}\n");
      await writeFixture(tmp, ".github/CODEOWNERS", "/.github/ @org/platform\n");
      const report = await scanRepository(tmp);
      assert.equal(report.inferences.archetype, "established-app-or-service");
      assert.equal(report.inferences.preliminaryCapabilities.verify_command, "implemented");
      assert.ok(report.verifiedFacts.ciAndGovernance.ciPlatforms.includes("github-actions"));
      assert.ok(report.verifiedFacts.observabilityHints.includes("OpenTelemetry"));
      assert.ok(report.inferences.sensitiveAreaCandidates.some((c) => c.domain === "payments-and-money"));
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it("Scenario 3: detects legacy Java monolith with limited documentation and respects scan truncation", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "rx-legacy-java-"));
    try {
      await writeFixture(tmp, "pom.xml", "<project><artifactId>core-monolith</artifactId></project>\n");
      for (let i = 0; i < 60; i += 1) {
        await writeFixture(tmp, `src/main/java/com/acme/mod${i % 5}/Service${i}.java`, `class Service${i} {}\n`);
      }
      const report = await scanRepository(tmp);
      assert.equal(report.inferences.archetype, "legacy-monolith");
      assert.ok(report.verifiedFacts.ecosystems.includes("java-maven"));
      assert.equal(report.verifiedFacts.documentation.architectureDocs.length, 0);

      const bounded = await scanRepository(tmp, { maxFiles: 20 });
      assert.equal(bounded.verifiedFacts.scale.truncated, true);
      assert.equal(bounded.verifiedFacts.scale.scannedFilesCount, 20);
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it("Scenario 4: detects polyglot monorepo with multiple stacks and conventions", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "rx-polyglot-"));
    try {
      await writeFixture(tmp, "pnpm-workspace.yaml", "packages:\n  - apps/*\n");
      await writeFixture(tmp, "apps/web/package.json", JSON.stringify({ name: "web", scripts: { test: "vitest" } }));
      await writeFixture(tmp, "services/ledger/go.mod", "module acme/ledger\ngo 1.24\n");
      await writeFixture(tmp, "services/ml/pyproject.toml", "[project]\nname = 'ml'\n");
      await writeFixture(tmp, ".gitlab-ci.yml", "stages: [test]\n");
      const report = await scanRepository(tmp);
      assert.equal(report.inferences.archetype, "polyglot-monorepo");
      assert.ok(report.verifiedFacts.ecosystems.includes("go"));
      assert.ok(report.verifiedFacts.ecosystems.includes("python"));
      assert.ok(report.verifiedFacts.ecosystems.includes("node-js-ts"));
      assert.ok(report.verifiedFacts.ciAndGovernance.ciPlatforms.includes("gitlab-ci"));
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it("Scenario 5: flags conflicting unlinked agent instruction files", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "rx-conflict-"));
    try {
      await writeFixture(tmp, "AGENTS.md", "# Agents\nRun `npm run verify`.\n");
      await writeFixture(tmp, "CLAUDE.md", "# Claude\nRun `yarn test` and ignore lint.\n");
      await writeFixture(tmp, ".cursorrules", "Always use pnpm.\n");
      const report = await scanRepository(tmp);
      assert.equal(report.inferences.preliminaryCapabilities.context_routing, "conflicting_or_duplicated");
      assert.equal(report.verifiedFacts.agentInstructions.length, 3);
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });
});

describe("Deterministic playground verifier (doctor-check.mjs) & adoption plan invariants", () => {
  it("Scenario 8: passes all checks on a clean, already-adopted repository", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "rx-adopted-"));
    try {
      await writeFixture(tmp, "docs/architecture.md", "# Architecture\n");
      await writeFixture(tmp, "AGENTS.md", "# Repo\n- Read [architecture](docs/architecture.md)\n- Run `make verify`\n");
      await writeFixture(tmp, "CLAUDE.md", "@AGENTS.md\n");
      await writeFixture(tmp, "Makefile", "verify:\n\t@echo ok\n");
      await writeFixture(
        tmp,
        ".github/CODEOWNERS",
        "/.github/ @org/owners\n/AGENTS.md @org/owners\n/docs/architecture.md @org/owners\n",
      );
      await writeFixture(
        tmp,
        ".github/workflows/protected-verify.yml",
        "name: Gate\non: [pull_request]\njobs:\n  verify-main-baseline:\n    runs-on: ubuntu-latest\n    steps:\n      - run: git rev-parse HEAD && rm -rf tests/protected\n",
      );
      await writeFixture(
        tmp,
        ".github/pull_request_template.md",
        "## Risk\nRisk tier checkboxes are communication metadata and never unlocks auto-merge.\n",
      );
      const rev = initGitRepo(tmp);
      await writeFixture(
        tmp,
        ".reflexive/adoption-plan.md",
        makePlan({
          readiness: "READY",
          approvalStatus: "approved",
          approvedBy: "@owner",
          approvedAt: "2026-12-06",
          approvedSteps: "all",
          baseRevision: rev,
          appliedRevision: rev,
          lifecycleState: "completed",
          gapsTable: "| GAP-001 | Resolvable | RESOLVED | Context routing | Created AGENTS.md | Verified | Medium | Done | No | STEP-01 |",
          stepsTable: "| STEP-01 | completed | GAP-001 | Create AGENTS.md | `AGENTS.md` | PASS |",
        }),
      );

      const report = await runDoctorCheck(tmp);
      assert.equal(report.counts.FAIL, 0);
      assert.equal(report.counts.WARN, 0);
      assert.ok(report.counts.PASS >= 7);
      assert.ok(report.semanticReviewPrompts.length >= 3);
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it("detects broken links, bloated instructions, CI security regressions, and uncovered CODEOWNERS", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "rx-broken-"));
    try {
      const bloated = ["# Agents", "- See [missing](docs/does-not-exist.md)", ...Array(310).fill("- rule")].join("\n");
      await writeFixture(tmp, "AGENTS.md", bloated);
      await writeFixture(tmp, ".github/CODEOWNERS", "/src/ @team\n");
      await writeFixture(
        tmp,
        ".github/workflows/bad.yml",
        "on: pull_request_target\njobs:\n  x:\n    steps:\n      - uses: actions/checkout@v4\n      - run: echo approved-baseline-update\n",
      );
      const report = await runDoctorCheck(tmp);
      const byId = new Map(report.mechanicalFindings.map((f) => [f.checkId, f]));
      assert.equal(byId.get("context-size-discipline").status, "FAIL");
      assert.equal(byId.get("context-broken-references").status, "FAIL");
      assert.equal(byId.get("ci-tamper-resistance").status, "FAIL");
      assert.equal(byId.get("governance-codeowners").status, "WARN");
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it("Scenario 6 & 7: enforces gap/readiness consistency and rejects hidden blockers or fabricated approvals", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "rx-plan-inv-"));
    try {
      // Invalid: OPEN Blocking gap disguised as READY + completed + fabricated approval
      const badPlanPath = path.join(tmp, "bad-plan.md");
      await writeFile(
        badPlanPath,
        makePlan({
          readiness: "READY",
          approvalStatus: "approved",
          approvedBy: "none",
          approvedAt: "tbd",
          approvedSteps: "all",
          lifecycleState: "completed",
          gapsTable: "| GAP-001 | Blocking | OPEN | Context routing | Conflict | AGENTS vs CLAUDE | High | Choose winner | Yes | STEP-02 |",
          stepsTable: "| STEP-02 | completed | GAP-001 | Merge docs | `AGENTS.md` | PASS |",
        }),
        "utf8",
      );
      const badRes = await validateAdoptionPlan(badPlanPath);
      assert.ok(badRes.issues.length >= 5, `Expected >=5 invariant errors, got ${badRes.issues.join("; ")}`);

      // Valid Scenario 6: BLOCKED with partially_approved independent safe step
      const partialPath = path.join(tmp, "partial-plan.md");
      await writeFile(
        partialPath,
        makePlan({
          readiness: "BLOCKED",
          approvalStatus: "partially_approved",
          approvedBy: "@eng-lead",
          approvedAt: "2026-12-06",
          approvedSteps: "STEP-01",
          lifecycleState: "partially_completed",
          gapsTable: [
            "| GAP-001 | Resolvable | RESOLVED | Verify command | Missing verify target | Makefile check | Medium | Add make verify | No | STEP-01 |",
            "| GAP-002 | Blocking | OPEN | Governance | Unconfirmed CODEOWNERS handles | No team list | High | Owner provides handles | Yes | STEP-02 |",
          ].join("\n"),
          stepsTable: [
            "| STEP-01 | completed | GAP-001 | Add make verify wrapper | Modify `Makefile` | make verify exits 0 |",
            "| STEP-02 | blocked | GAP-002 | Add CODEOWNERS | Create `.github/CODEOWNERS` | doctor PASS |",
          ].join("\n"),
        }),
        "utf8",
      );
      const partialRes = await validateAdoptionPlan(partialPath);
      assert.deepEqual(partialRes.issues, []);

      // Valid Scenario 7: READY_WITH_WARNINGS with Non-blocking gap
      const warnPath = path.join(tmp, "warn-plan.md");
      await writeFile(
        warnPath,
        makePlan({
          readiness: "READY_WITH_WARNINGS",
          approvalStatus: "pending",
          lifecycleState: "planning",
          gapsTable: "| GAP-001 | Non-blocking | OPEN | Observability | No runbooks found | Scan found 0 runbooks | Low | Add later if prod ops grow | No | None |",
          stepsTable: "| STEP-01 | pending | None | Create concise AGENTS.md | Create `AGENTS.md` | doctor PASS |",
        }),
        "utf8",
      );
      const warnRes = await validateAdoptionPlan(warnPath);
      assert.deepEqual(warnRes.issues, []);
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });

  it("Scenario 9: detects interrupted adoption and git drift on high-signal files since base_revision", async () => {
    const tmp = await mkdtemp(path.join(os.tmpdir(), "rx-drift-"));
    try {
      await writeFixture(tmp, "AGENTS.md", "# Repo\n- Run `make verify`\n");
      await writeFixture(tmp, "Makefile", "verify:\n\t@echo ok\n");
      const baseRev = initGitRepo(tmp);

      await writeFixture(
        tmp,
        ".reflexive/adoption-plan.md",
        makePlan({
          readiness: "READY",
          approvalStatus: "approved",
          approvedBy: "@owner",
          approvedAt: "2026-12-06",
          approvedSteps: "all",
          baseRevision: baseRev,
          appliedRevision: baseRev,
          lifecycleState: "in_progress",
          gapsTable: "| GAP-001 | Resolvable | OPEN | PR proof | Missing PR template | Scan | Low | Add PR template | No | STEP-02 |",
          stepsTable: [
            "| STEP-01 | completed | None | Create AGENTS.md | `AGENTS.md` | PASS |",
            "| STEP-02 | pending | GAP-001 | Add PR template | `.github/pull_request_template.md` | PASS |",
          ].join("\n"),
        }),
      );

      // Simulate subsequent commit changing Makefile (high-signal drift)
      await writeFixture(tmp, "Makefile", "verify:\n\t@echo updated\n");
      execFileSync("git", ["add", "Makefile"], { cwd: tmp });
      execFileSync("git", ["commit", "-q", "-m", "update makefile"], { cwd: tmp });

      const report = await runDoctorCheck(tmp);
      const byId = new Map(report.mechanicalFindings.map((f) => [f.checkId, f]));
      assert.equal(byId.get("adoption-plan-state").status, "WARN");
      assert.match(byId.get("adoption-plan-state").summary, /incomplete|open/i);
      assert.equal(byId.get("adoption-drift").status, "WARN");
      assert.ok(byId.get("adoption-drift").evidence.some((e) => e.includes("Makefile")));
    } finally {
      await rm(tmp, { recursive: true, force: true });
    }
  });
});

describe("Agensi distribution", () => {
  it("keeps the marketplace name, summary and capabilities within the submission limits", async () => {
    const copy = await readFile(path.join(repoRoot, "docs/agensi/listing.md"), "utf8");
    assert.match(copy, /^# .{1,60}$/m);
    assert.match(copy, /^## Summary\n\n.{1,300}\n\n## What it does/m);
    const capabilities = copy.split("## What it does")[1].split("## Who")[0].match(/^- /gm);
    assert.ok(capabilities.length >= 3 && capabilities.length <= 6);
    assert.doesNotMatch(copy, /https?:\/\//);
  });

  it("packages exactly three independently loadable skills with shared resources", async () => {
    const files = await packFiles();
    const skills = [...files.keys()].filter((name) => name.endsWith("SKILL.md"));
    assert.deepEqual(skills.sort(), ["doctor", "init", "setup"].map((id) => `skills/reflexive-${id}/SKILL.md`));
    for (const name of skills) {
      const body = files.get(name);
      assert.match(body, /^license: MIT$/m);
      assert.match(body, /playbook: \.\.\/\.\.\/shared\/playbook\.md/);
      assert.doesNotMatch(body, /https?:\/\/|\.\.\/reflexive-|<[^>]*skill-dir>|[`][$/]reflexive-/);
      assert.match(body, /## Using this pack/);
    }
    const setup = files.get("skills/reflexive-setup/SKILL.md");
    assert.match(setup, /shared\/references\/adoption-plan-format\.md/);
    assert.match(setup, /shared\/references\/doctor-checks\.md/);
    assert.match(setup, /pending.*rejected.*Refuse to modify/);
    assert.equal(files.get("shared/playbook.md").match(/^## 0\d · /gm).length, 5);
    assert.equal([...files.keys()].filter((name) => name.startsWith("shared/templates/")).length, 9);
    assert.doesNotMatch(files.get("shared/playbook.md"), /\[object Object\]|\bundefined\b/);
  });

  it("ships each helper unchanged and runs it without sibling files", async (t) => {
    const files = await packFiles();
    const temp = await mkdtemp(path.join(os.tmpdir(), "reflexive-standalone-"));
    t.after(() => rm(temp, { recursive: true, force: true }));
    const target = path.join(temp, "repo");
    const alias = path.join(temp, "alias");
    await mkdir(path.join(temp, "helpers"));
    await symlink(path.join(temp, "helpers"), alias, "junction");
    await mkdir(target);
    await writeFixture(target, "AGENTS.md", "# Repository\n");
    const revision = initGitRepo(target);
    for (const [id, script] of [["init", "scan-repo.mjs"], ["doctor", "doctor-check.mjs"]]) {
      const content = files.get(`shared/scripts/${script}`);
      assert.equal(content, await readFile(path.join(repoRoot, ".agents/skills", `reflexive-${id}`, "scripts", script), "utf8"));
      const filename = path.join(alias, id, script);
      await writeFixture(alias, `${id}/${script}`, content);
      const args = id === "init" ? ["."] : [".", "--json"];
      const report = JSON.parse(execFileSync(process.execPath, [filename, ...args], { cwd: target, encoding: "utf8" }));
      if (id === "init") assert.equal(report.verifiedFacts.git.headRevision, revision);
      else assert.equal(report.counts.FAIL, 0);
    }
    assert.equal(execFileSync("git", ["status", "--porcelain"], { cwd: target, encoding: "utf8" }), "");
  });
});

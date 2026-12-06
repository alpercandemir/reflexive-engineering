# Doctor Check Catalog, Fallback & Semantic Review Rubric

`reflexive-doctor` separates **mechanical facts** (reproducible, deterministic, scriptable) from **semantic assessments** (probabilistic, requiring engineering judgment). Passing every mechanical check proves structural hygiene—never semantic correctness or bug-free software.

## 1. Mechanical Checks (`scripts/doctor-check.mjs`)

| Check ID | What It Mechanically Verifies | PASS | WARN | FAIL |
| --- | --- | --- | --- | --- |
| `context-entry-point` | Presence of root agent instruction file (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.cursorrules`) | >= 1 found | — | 0 found |
| `context-size-discipline` | Line count of root agent instruction file(s) | <= 150 lines | 151–300 lines | > 300 lines |
| `context-conflict-risk` | Multiple root instruction files delegating cleanly to `AGENTS.md` | Single file or all others reference `AGENTS.md` | Multiple unlinked root instruction files | — |
| `context-broken-references` | Every relative markdown link, `@import`, and backticked `.md` path in root instructions exists on disk | All resolve | — | >= 1 missing target |
| `verify-command` | Presence of unified `verify` entrypoint across `Makefile`, `Taskfile`, `justfile`, `package.json`, or `scripts/verify*` | Unified `verify` found | Only `test` or none found | — |
| `manifest-validity` | Valid JSON in `package.json` (when present) | Valid | — | Parse error |
| `governance-codeowners` | `CODEOWNERS` covers `.github/`, `AGENTS.md`, routed docs, `tests/protected/`, `contracts/` (N/A if no CI/CODEOWNERS) | All covered | Missing file (with CI) or uncovered surfaces | — |
| `ci-tamper-resistance` | GitHub workflows free of `pull_request_target` + checkout hazard, spoofable label bypass, unclean baseline overlay, missing SHA reporting (N/A if no GH workflows) | Zero issues | — | >= 1 security regression |
| `pr-template-integrity` | PR template avoids self-reported protected-path checkboxes and labels risk tiers non-authoritative | Clean wording | Weak risk-tier wording | — |
| `adoption-plan-state` | `.reflexive/adoption-plan.md` schema, gap/readiness consistency, human approval fields, step statuses (N/A if absent) | Valid & complete | Valid with incomplete steps or warnings | Schema/invariant error or hidden blockers |
| `adoption-drift` | `git diff --name-status <rev>..HEAD` on high-signal manifests, CI, `CODEOWNERS`, and agent instructions | Zero high-signal drift | High-signal files changed since plan revision | — |

## 2. Non-Node.js Read-Only Fallback

When `node` is unavailable, run these read-only checks manually before semantic review:

1. Check instruction files & line counts: `wc -l AGENTS.md CLAUDE.md GEMINI.md .cursorrules .github/copilot-instructions.md 2>/dev/null`
2. Verify every path referenced in `AGENTS.md` exists on disk.
3. Inspect `Makefile`, `Taskfile.yml`, `justfile`, `package.json`, or `scripts/verify*` for a single repeatable `verify` command.
4. If `.github/workflows/` exists, check for `pull_request_target`, `approved-baseline-update`, `rm -rf` before `git checkout`, and `git rev-parse HEAD`.
5. If `.github/CODEOWNERS` exists, confirm it covers `.github/`, `AGENTS.md`, routed docs, and protected test/contract directories.
6. If `.reflexive/adoption-plan.md` exists, check `git diff --name-status <base_or_applied_rev>..HEAD` for drift and confirm no `OPEN` `Blocking` gaps are hidden under `READY` or `completed`.

## 3. Semantic Assessment Checklist (Label Explicitly as Agent Judgment)

1. **Command truthfulness:** Do the commands documented in `AGENTS.md` and `README.md` match actual build/test targets and work cleanly in a fresh checkout?
2. **Boundary truthfulness:** Have new services, packages, or critical domains (auth, billing, migrations) been added that are missing from the architecture map or `CODEOWNERS`?
3. **Instruction contradiction scan:** If multiple instruction files exist (`AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `CONTRIBUTING.md`), flag concrete conflicting rules with `file:line` citations.
4. **Assumption freshness:** Check `Human Decisions & Accepted Assumptions` in `.reflexive/adoption-plan.md` against recent git history to see if any accepted assumption is now false.
5. **Monthly pruning & Escalation Ladder check:**
   - Identify prose rules in `AGENTS.md` already enforced by linters, types, or tests (recommend deletion).
   - Identify rules that look stale or overly broad (recommend moving to module-local docs or pruning).
   - Note any repeated friction that belongs on Rung 1–3 (types/DB roles → linter/architecture test → local fixture) rather than prose.
6. **Honest limits:** Explicitly note what could NOT be verified from repository files alone (e.g., GitHub Branch Ruleset server-side activation, agent VCS token permissions lacking `workflows: write`, local container/OS sandbox isolation, live production behavioral monitoring).

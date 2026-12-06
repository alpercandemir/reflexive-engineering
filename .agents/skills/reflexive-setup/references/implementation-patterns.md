# Safe Playground Implementation Patterns (`reflexive-setup`)

Use these patterns to establish Reflexive Engineering artifacts cleanly without overwriting existing work, breaking builds, or imposing rigid conventions.

## 1. Non-Destructive Agent Instruction Merging (`AGENTS.md` / `CLAUDE.md`)

- **If no root instruction file exists:** Create a concise `AGENTS.md` (target 25–80 lines, never > 150 lines) containing only verified facts:
  1. Repository purpose & map (real top-level modules/directories)
  2. Context routing pointers (existing `README.md`, architecture/domain docs, contracts, module-local docs)
  3. Standard local commands (the exact verified `verify` / `test` / `build` / `lint` commands)
  4. Confirmed hard boundaries & protected paths (only confirmed facts—never fabricated invariants)
  5. Escalation rule (do not weaken checks or edit protected files to make checks pass)
- **If `AGENTS.md` already exists:** Read it completely first. Preserve all human-authored rules and structure. Add only missing verified routing pointers, the standard `verify` command, or confirmed protected boundaries—avoid duplicating existing bullets.
- **If `CLAUDE.md` already exists (without `AGENTS.md`):**
  - Respect existing `CLAUDE.md` content. Either keep `CLAUDE.md` as-is and document the relationship, OR (only when explicitly approved in the plan) extract shared repo routing into `AGENTS.md` and add `@AGENTS.md` at the top of `CLAUDE.md` while keeping Claude-specific notes intact.
- **If conflicting instruction files exist (`AGENTS.md` vs `CLAUDE.md` vs `.cursorrules`):** Never resolve contradictions silently. Follow the human decision recorded in `Human Decisions & Accepted Assumptions`; if no decision is recorded, block the step.
- **Idempotency check:** Before inserting a section or bullet, check if the same command, path, or boundary is already documented. Re-running `reflexive-setup` must produce zero diff on already-applied files.

## 2. Wrapping a Standard Local `verify` Command

Always reuse the repository's existing task runner and tooling:

| Existing Task Runner | Preferred Integration |
| --- | --- |
| `Makefile` | Add a `verify:` target composing existing `build`, `lint`, and `test` targets (do not alter existing targets). |
| `Taskfile.yml` | Add a `verify:` task delegating to existing tasks. |
| `justfile` | Add a `verify:` recipe delegating to existing recipes. |
| `package.json` | Add `"verify": "..."` script chaining existing typecheck/lint/test scripts (preserving package manager: `pnpm`, `yarn`, `bun`, or `npm`). |
| Maven / Gradle / Cargo / Python / Go (no task runner) | Add either a thin `Makefile` or a small executable `scripts/verify.sh` invoking the native tool (`./mvnw verify`, `./gradlew check`, `cargo test && cargo clippy`, `pytest`, `go test ./...`). |
| Polyglot monorepo | Provide a root `verify` wrapper that supports scoped module verification (e.g. `make verify` or per-app targets) and document both root and per-app commands in root `AGENTS.md`. |
| Empty greenfield (no stack yet) | Do not invent a fake build tool; either wire a minimal placeholder check or defer `verify` until the first stack manifest is added (recorded as `Deferred`). |

## 3. Governance & Tamper-Resistant CI Adaptation (By VCS Host)

- **GitHub + GitHub Actions:**
  - `CODEOWNERS` (`.github/CODEOWNERS`): Merge new protected paths additively with existing owners; never delete existing ownership lines. Include `.github/`, `AGENTS.md`, agent-routed engineering docs, verify scripts, and any declared protected test/contract paths.
  - Protected CI (`protected-verify.yml` or extending an existing workflow): Adapt `VERIFY_CMD`, `PROTECTED_TEST_CMD`, `BASELINE_PATHS`, and `PROTECTED_PATHS` to the repo's real commands and directories. Always preserve four hard security properties:
    1. Run on `pull_request` with `contents: read` (never `pull_request_target` running untrusted PR code).
    2. Overlay `BASELINE_PATHS` unconditionally from base branch with `rm -rf` inside `git cat-file -e` (never skipped via spoofable PR labels).
    3. Report exact `PR Head SHA`, `Base Branch SHA`, and `git rev-parse HEAD` (actual tested tree SHA).
    4. Document required GitHub Branch Ruleset settings and the 4-PR red-team selftest as an explicit **human-action item** (agents cannot assume admin access to repository rulesets).
  - PR template (`.github/pull_request_template.md`): Extend existing template or add concise intent / before-after observable behavior / untested gaps / non-authoritative risk-tier metadata section.
- **GitLab + GitLab CI:**
  - Use `.gitlab/CODEOWNERS`, `.gitlab/merge_request_templates/`, and a `.gitlab-ci.yml` baseline-overlay job concept using `$CI_MERGE_REQUEST_TARGET_BRANCH_NAME`. Never drop unused `.github/` files into a GitLab repo.
- **Bitbucket / Azure DevOps / CircleCI / Jenkins / Buildkite / Local-only:**
  - Preserve the existing pipeline format; propose equivalent protected-check jobs and branch-protection steps in the repo's native CI dialect, or mark GitHub-specific templates `Not applicable` and record platform-native owner-review instructions.
- **Solo developer repositories:**
  - Do not pretend single-user repos have multi-engineer principal separation. Document solo compensations (upstream acceptance cases before coding, unconditional main-baseline CI, fresh-context/cross-model review, flags/cohorts for risky changes).

## 4. Archetype-Specific Guardrails

- **Empty greenfield:** Create at most 3–4 files (`README.md`, `AGENTS.md`, `.gitignore`, optional `Makefile`/`scripts/verify.sh`). Keep ceremony minimal.
- **Legacy monolith:** Strictly touch only adoption/governance/routing artifacts (`AGENTS.md`, scoped module doc, optional verify wrapper, optional `CODEOWNERS`/PR template). **Zero edits to legacy production code, dependency versions, or existing test assertions.** Record missing tests or tight coupling as `Deferred` improvements under the Extraction Rule.
- **Polyglot monorepo:** Keep root `AGENTS.md` <= 80 lines acting purely as a router to each app/package's local instructions and verify command. Do not force one uniform test runner across unrelated stacks.

## 5. Rollback & Clean Diffs

- Keep setup changes cleanly scoped to the files listed in approved steps.
- Never commit or push automatically unless explicitly requested by the user.
- Never discard unrelated uncommitted work already present in the user's working tree.

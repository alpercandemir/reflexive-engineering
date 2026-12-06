---
plan_version: "1.0"
repo_archetype: established-app-or-service
adoption_scope: full-playground
readiness: READY
approval_status: approved
approved_by: @service-owner
approved_at: 2026-12-06
approved_steps: all
base_revision: 5c2019aa8f31
applied_revision: 5c2019aa8f31
lifecycle_state: in_progress
last_updated: 2026-12-06
---

# Reflexive Engineering Adoption Plan

## Repository Assessment
- **Verified facts:** Go 1.24 HTTP service (`go.mod`, `Makefile`, `.github/workflows/test.yml`, 28 `_test.go` files). Session 1 (Claude Code) completed `STEP-01` and `STEP-02` before the session timed out; Session 2 (Codex or Antigravity) resumes directly at `STEP-03`.
- **Reasonable inferences:** Single-service Go repo ready for full Reflexive Engineering verification gate.
- **Unknowns & conflicts:** None.

### Current Playbook Capability Map
| Playbook Area | Status | Observed Evidence |
| --- | --- | --- |
| Context routing | Implemented | `AGENTS.md` created in `STEP-01` |
| Architecture & boundaries | Implemented | `docs/architecture.md` present |
| Repeatable verify command | Implemented | `Makefile: verify` added in `STEP-02` |
| Durable behavioral checks & contracts | Partially implemented | `tests/protected/` created in `STEP-02` |
| Protected governance & CI | Partially implemented | `.github/workflows/protected-verify.yml` + `CODEOWNERS` pending in `STEP-03` |
| PR proof & risk tiers | Missing | Pending in `STEP-03` |
| Observability & rollout safety | Implemented | `slog` + Prometheus metrics present |
| Repo memory & pruning cadence | Missing | Lightweight note added to `AGENTS.md` |

## Capabilities to Preserve
- Existing `go.mod`, `Makefile` targets (`build`, `test`), and `.github/workflows/test.yml`.

## Human Decisions & Accepted Assumptions
- **DEC-001:** Owner `@service-owner` approved full adoption and confirmed `@acme/payments-owners` as Code Owners.

## Gaps & Readiness

| ID | Category | Status | Playbook Area | Description | Supporting Evidence | Severity & Impact | Recommended Resolution | Human Input Required | Dependent Steps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | Resolvable | RESOLVED | Context routing | Missing `AGENTS.md` | Scan verified 0 agent files | Medium | Create concise `AGENTS.md` | No | STEP-01 |
| GAP-002 | Resolvable | RESOLVED | Repeatable verify command | No unified `make verify` target | `Makefile` lacked `verify` | Medium | Add `verify:` composing `gofmt`, `go vet`, `go test -race ./...` | No | STEP-02 |
| GAP-003 | Resolvable | OPEN | Protected governance & CI | Missing `CODEOWNERS`, `protected-verify.yml`, and PR template | Scan verified absence | High: protected tests unprotected in CI | Add governance files adapted to `go test` | No | STEP-03 |

## Implementation Steps

| Step | Status | Depends On | Action & Justification | Files to Create / Modify | Verification Criteria |
| --- | --- | --- | --- | --- | --- |
| STEP-01 | completed | GAP-001 | Create concise `AGENTS.md` routing to `docs/architecture.md` and `Makefile` | Create `AGENTS.md` | File <= 60 lines; links resolve |
| STEP-02 | completed | GAP-002 | Add `verify:` target to `Makefile` without changing existing targets | Modify `Makefile` | `make verify` exits 0 |
| STEP-03 | pending | GAP-003 | Add `.github/CODEOWNERS`, `.github/workflows/protected-verify.yml`, and `.github/pull_request_template.md` | Create 3 `.github/` files | `doctor-check.mjs` reports 0 FAIL / 0 WARN |

## Integration with Existing Workflows
- New `protected-verify.yml` runs alongside existing `test.yml`; GitHub Branch Ruleset activation documented as a post-merge human step.

## Deferred Improvements
- Run 4-PR red-team selftest after enabling GitHub Branch Ruleset on `main`.

## Risks & Rollback
- **Risks:** Resuming agent must check `git status` and avoid duplicating `AGENTS.md` or `Makefile` edits from `STEP-01`/`STEP-02`.
- **Rollback:** Revert adoption PR cleanly via `git revert`.

## Execution & Verification Log
- **2026-12-06 (init):** Plan approved by `@service-owner` at `5c2019aa8f31`.
- **2026-12-06 (setup — Session 1):** Completed `STEP-01` and `STEP-02` (`make verify` -> exit 0). Interrupted before `STEP-03`; ready to resume idempotently via `/reflexive-setup`.

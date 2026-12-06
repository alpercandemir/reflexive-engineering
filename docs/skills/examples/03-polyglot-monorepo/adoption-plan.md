---
plan_version: "1.0"
repo_archetype: polyglot-monorepo
adoption_scope: full-playground
readiness: READY
approval_status: pending
approved_by: none
approved_at: none
approved_steps: none
base_revision: 4d7e2b9100aa
applied_revision: none
lifecycle_state: planning
last_updated: 2026-12-06
---

# Reflexive Engineering Adoption Plan

## Repository Assessment
- **Verified facts:** GitLab-hosted polyglot monorepo (`pnpm-workspace.yaml`, `apps/web/package.json`, `services/ledger/go.mod`, `services/ml/pyproject.toml`, `.gitlab-ci.yml`). Each package has native test commands (`pnpm --filter web test`, `go test ./...`, `pytest`).
- **Reasonable inferences:** Single monolithic rule file or forced single test runner would bloat context and fight native stacks; GitHub-specific templates are not applicable.
- **Unknowns & conflicts:** None after owner interview.

### Current Playbook Capability Map
| Playbook Area | Status | Observed Evidence |
| --- | --- | --- |
| Context routing | Missing | Zero `AGENTS.md` at root or package level |
| Architecture & boundaries | Partially implemented | `docs/services-overview.md` exists |
| Repeatable verify command | Partially implemented | Per-stack tests exist; no unified root `verify` router |
| Durable behavioral checks & contracts | Partially implemented | `services/ledger/contracts/` OpenAPI schemas exist |
| Protected governance & CI | Partially implemented | `.gitlab-ci.yml` runs tests; `.gitlab/CODEOWNERS` missing |
| PR proof & risk tiers | Missing | No `.gitlab/merge_request_templates/Default.md` |
| Observability & rollout safety | Implemented | OpenTelemetry + Prometheus configured in `services/ledger/` |
| Repo memory & pruning cadence | Missing | Not documented |

## Capabilities to Preserve
- Existing `pnpm`, Go, and Python `pytest` setups, `docs/services-overview.md`, and all existing `.gitlab-ci.yml` stages.

## Human Decisions & Accepted Assumptions
- **DEC-001:** Keep per-stack tooling native; expose `Makefile` with `verify-web`, `verify-ledger`, `verify-ml`, and `verify` (runs all).
- **DEC-002:** Owner handles: `@platform-team` (root/CI/docs), `@ledger-team` (`services/ledger/`), `@web-team` (`apps/web/`).

## Gaps & Readiness

| ID | Category | Status | Playbook Area | Description | Supporting Evidence | Severity & Impact | Recommended Resolution | Human Input Required | Dependent Steps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | Resolvable | OPEN | Context routing | Missing root router & per-service agent maps | Zero `AGENTS.md` files found | High: agents mix conventions across stacks | Add concise root `AGENTS.md` routing to per-service `AGENTS.md` | No | STEP-01 |
| GAP-002 | Resolvable | OPEN | Repeatable verify command | No uniform root/scoped `verify` command | Separate `pnpm`, `go`, `pytest` invocations | Medium | Add thin `Makefile` delegating to native tools | No | STEP-02 |
| GAP-003 | Resolvable | OPEN | Protected governance & CI | Missing `.gitlab/CODEOWNERS` and MR template | Scan verified GitLab host with neither file | High: ledger contracts and CI unprotected | Add `.gitlab/CODEOWNERS` and `.gitlab/merge_request_templates/Default.md` | No | STEP-03 |
| GAP-004 | Not applicable | RESOLVED | Protected governance & CI | GitHub Actions `protected-verify.yml` does not apply | Repo hosted on GitLab (`.gitlab-ci.yml`) | None | Use GitLab-native CODEOWNERS & MR template; track GitLab baseline job separately | No | None |
| GAP-005 | Deferred | OPEN | Protected governance & CI | GitLab CI lacks target-branch baseline overlay job for `services/ledger/contracts/` | `.gitlab-ci.yml` runs MR branch only | Medium | Add GitLab baseline-overlay job in follow-up DevOps MR | Yes (follow-up) | None |

## Implementation Steps

| Step | Status | Depends On | Action & Justification | Files to Create / Modify | Verification Criteria |
| --- | --- | --- | --- | --- | --- |
| STEP-01 | pending | GAP-001 | Create root `AGENTS.md` (<= 60 lines) routing to `apps/web/AGENTS.md`, `services/ledger/AGENTS.md`, `services/ml/AGENTS.md` | Create 4 concise `AGENTS.md` files | All links resolve; root <= 60 lines |
| STEP-02 | pending | GAP-002 | Add thin root `Makefile` wrapping `verify-web`, `verify-ledger`, `verify-ml`, and `verify` | Create `Makefile` | `make verify-ledger` exits 0 |
| STEP-03 | pending | GAP-003 | Create `.gitlab/CODEOWNERS` and `.gitlab/merge_request_templates/Default.md` | Create `.gitlab/CODEOWNERS`, MR template | `doctor-check.mjs` PASS; zero `.github/` files added |

## Integration with Existing Workflows
- Preserves native Node, Go, and Python toolchains and integrates directly with GitLab Merge Requests.

## Deferred Improvements
- `GAP-005`: Add GitLab CI target-branch baseline overlay job for `services/ledger/contracts/`.

## Risks & Rollback
- **Risks:** Root `make verify` requires all three language runtimes locally (mitigated by per-service `verify-<name>` targets).
- **Rollback:** Revert the adoption commit cleanly via `git revert`.

## Execution & Verification Log
- **2026-12-06 (init):** Plan generated at `4d7e2b9100aa`. Awaiting human approval.

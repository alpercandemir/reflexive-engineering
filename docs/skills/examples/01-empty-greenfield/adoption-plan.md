---
plan_version: "1.0"
repo_archetype: empty-greenfield
adoption_scope: minimal-day1
readiness: READY_WITH_WARNINGS
approval_status: pending
approved_by: none
approved_at: none
approved_steps: none
base_revision: 1a2b3c4d5e6f
applied_revision: none
lifecycle_state: planning
last_updated: 2026-12-06
---

# Reflexive Engineering Adoption Plan

## Repository Assessment
- **Verified facts:** Git repository on `main` (`1a2b3c4d5e6f`) with `README.md` only; zero language manifests, tests, or CI workflows.
- **Reasonable inferences:** Empty greenfield repository; full governance scaffolding (`tests/protected/`, `contracts/`, `CODEOWNERS`) is premature before the first vertical slice exists.
- **Unknowns & conflicts:** Primary language/runtime is not yet committed (owner chose to keep setup stack-agnostic for now).

### Current Playbook Capability Map
| Playbook Area | Status | Observed Evidence |
| --- | --- | --- |
| Context routing | Missing | Zero root agent instruction files |
| Architecture & boundaries | Missing | No source modules yet |
| Repeatable verify command | Missing | No build or test runner yet |
| Durable behavioral checks & contracts | Not applicable | Deferred until first domain module exists |
| Protected governance & CI | Not applicable | No remote CI workflows yet |
| PR proof & risk tiers | Missing | Optional once team/PRs start |
| Observability & rollout safety | Not applicable | No production deployment yet |
| Repo memory & pruning cadence | Missing | Lightweight note sufficient on day 1 |

## Capabilities to Preserve
- Existing `README.md` project description.

## Human Decisions & Accepted Assumptions
- **DEC-001:** Solo developer starting a new service; keep day-1 ceremony minimal and stack-agnostic until the first vertical slice lands.
- **DEC-002:** Accepted assumption (`GAP-002`): local `verify` wrapper will be wired once the stack manifest (`go.mod` or `package.json`) is committed.

## Gaps & Readiness

| ID | Category | Status | Playbook Area | Description | Supporting Evidence | Severity & Impact | Recommended Resolution | Human Input Required | Dependent Steps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | Resolvable | OPEN | Context routing | No root `AGENTS.md` entry router | `scan-repo.mjs` verified 0 agent files | Low: fresh sessions lack entry pointer | Create minimal 25-line `AGENTS.md` and `.gitignore` | No | STEP-01 |
| GAP-002 | Non-blocking | OPEN | Repeatable verify command | No language stack committed yet to bind `verify` | Zero manifests in repo root | Low: reversible once stack is chosen | Add `verify` command as soon as first stack manifest lands | No | None |
| GAP-003 | Deferred | OPEN | Protected governance & CI | No protected CI or ruleset yet | Zero `.github/` workflows | Low on day 1; required before prod launch | Add `protected-verify.yml` + `CODEOWNERS` before first external users | Yes (pre-launch) | None |

## Implementation Steps

| Step | Status | Depends On | Action & Justification | Files to Create / Modify | Verification Criteria |
| --- | --- | --- | --- | --- | --- |
| STEP-01 | pending | GAP-001 | Create minimal `AGENTS.md` (<= 30 lines) and baseline `.gitignore` without imposing premature folders | Create `AGENTS.md`, `.gitignore` | `AGENTS.md` <= 30 lines; `doctor-check.mjs` PASS on context checks |

## Integration with Existing Workflows
- Adds zero dependencies and zero empty placeholder directories; grows naturally when the first vertical slice is built.

## Deferred Improvements
- `GAP-003`: Wire repeatable `verify` command, durable behavioral tests, and protected CI before shipping production traffic.

## Risks & Rollback
- **Risks:** Minimal—only two small text files created.
- **Rollback:** Delete `AGENTS.md` and `.gitignore` or run `git revert`.

## Execution & Verification Log
- **2026-12-06 (init):** Plan generated at `1a2b3c4d5e6f`. Awaiting explicit user approval.

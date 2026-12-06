---
plan_version: "1.0"
repo_archetype: established-app-or-service
adoption_scope: full-playground
readiness: BLOCKED
approval_status: partially_approved
approved_by: @staff-eng
approved_at: 2026-12-06
approved_steps: STEP-01
base_revision: 99a12b4c7710
applied_revision: 99a12b4c7710
lifecycle_state: partially_completed
last_updated: 2026-12-06
---

# Reflexive Engineering Adoption Plan

## Repository Assessment
- **Verified facts:** TypeScript service (`package.json`, Vitest, GitHub Actions `.github/workflows/ci.yml`). Contains three unlinked root agent instruction files: `AGENTS.md` (95L, prescribes `pnpm` + strict Zod validation), `CLAUDE.md` (140L, prescribes `npm` + skips lint on WIP), and `.cursorrules` (60L, prescribes `yarn`).
- **Reasonable inferences:** Multiple engineers added tool-specific files independently, causing silent instruction drift across coding agents.
- **Unknowns & conflicts:** `AGENTS.md`, `CLAUDE.md`, and `.cursorrules` directly contradict each other on package manager and lint policy (`GAP-002`).

### Current Playbook Capability Map
| Playbook Area | Status | Observed Evidence |
| --- | --- | --- |
| Context routing | Conflicting | `AGENTS.md`, `CLAUDE.md`, `.cursorrules` contradict each other |
| Architecture & boundaries | Partially implemented | `docs/architecture.md` exists |
| Repeatable verify command | Partially implemented | `pnpm lint` and `pnpm test` exist; no single `verify` script |
| Durable behavioral checks & contracts | Partially implemented | `tests/integration/` covers auth |
| Protected governance & CI | Partially implemented | `.github/workflows/ci.yml` exists; no `CODEOWNERS` |
| PR proof & risk tiers | Missing | No PR template |
| Observability & rollout safety | Partially implemented | Sentry + structured logging detected |
| Repo memory & pruning cadence | Missing | Not documented |

## Capabilities to Preserve
- Existing `docs/architecture.md`, Vitest suite, and `.github/workflows/ci.yml`.

## Human Decisions & Accepted Assumptions
- **DEC-001:** `@staff-eng` approved `STEP-01` immediately (`package.json` `verify` script using `pnpm`, verified by `pnpm-lock.yaml`) while deferring instruction-file reconciliation (`GAP-002`) until the team aligns on Friday.

## Gaps & Readiness

| ID | Category | Status | Playbook Area | Description | Supporting Evidence | Severity & Impact | Recommended Resolution | Human Input Required | Dependent Steps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | Resolvable | RESOLVED | Repeatable verify command | No unified `verify` script in `package.json` | `package.json` had `lint` + `test` separately | Medium | Add `"verify": "pnpm lint && pnpm test"` | No | STEP-01 |
| GAP-002 | Blocking | OPEN | Context routing | Conflicting instructions across `AGENTS.md`, `CLAUDE.md`, and `.cursorrules` | `AGENTS.md:14` (`pnpm`), `CLAUDE.md:22` (`npm`), `.cursorrules:8` (`yarn`) | High: agents receive contradictory rules; auto-merging risks deleting team-intended constraints | Team confirms authoritative source (`AGENTS.md` recommended) and delegates `CLAUDE.md` via `@AGENTS.md` | Yes | STEP-02 |
| GAP-003 | Blocking | OPEN | Protected governance & CI | Unconfirmed GitHub Code Owner handles for `CODEOWNERS` | Zero `.github/CODEOWNERS` and no team handles in repo | High: invalid handles silently disable Code Owner review | Confirm `@org/team` handles before creating `.github/CODEOWNERS` | Yes | STEP-03 |

## Implementation Steps

| Step | Status | Depends On | Action & Justification | Files to Create / Modify | Verification Criteria |
| --- | --- | --- | --- | --- | --- |
| STEP-01 | completed | GAP-001 | Add `"verify": "pnpm lint && pnpm test"` to `package.json` without changing existing scripts | Modify `package.json` | `pnpm run verify` exits 0 |
| STEP-02 | blocked | GAP-002 | Consolidate authoritative routing in `AGENTS.md` and delegate `CLAUDE.md` via `@AGENTS.md` | Modify `AGENTS.md`, `CLAUDE.md` | `doctor-check.mjs` PASS on `context-conflict-risk` |
| STEP-03 | blocked | GAP-003 | Add `.github/CODEOWNERS` covering `.github/`, `AGENTS.md`, `docs/architecture.md`, and `tests/integration/` | Create `.github/CODEOWNERS` | `doctor-check.mjs` PASS on `governance-codeowners` |

## Integration with Existing Workflows
- `STEP-01` integrates cleanly with existing `pnpm` scripts without modifying CI yet.

## Deferred Improvements
- None beyond resolving `GAP-002` and `GAP-003`.

## Risks & Rollback
- **Risks:** Until `GAP-002` is resolved, Claude Code and Cursor sessions still see divergent instructions (explicitly flagged—never hidden behind a `completed` status).
- **Rollback:** Revert the one-line `package.json` script addition.

## Execution & Verification Log
- **2026-12-06 (init):** Detected conflicting instruction files; marked `BLOCKED` with `STEP-01` eligible for safe partial execution.
- **2026-12-06 (setup):** Applied approved `STEP-01` only (`pnpm run verify` -> exit 0). `STEP-02` and `STEP-03` paused cleanly pending `GAP-002` and `GAP-003`.

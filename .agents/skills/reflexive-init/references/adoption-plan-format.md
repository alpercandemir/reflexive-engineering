# Adoption Plan Schema (`.reflexive/adoption-plan.md`)

One minimal, versionable Markdown file with YAML frontmatter serves both human engineering managers (readable PR/plan review) and stateless coding agents (deterministic resumption and drift checks).

- **Do not duplicate repository documentation** inside this file; link to `AGENTS.md`, `README.md`, contracts, or CI workflows once created.
- **Location:** `.reflexive/adoption-plan.md` (override only if the repo's `AGENTS.md` explicitly designates another path).

## YAML Frontmatter Schema

```yaml
---
plan_version: "1.0"
repo_archetype: empty-greenfield | early-stage | established-app-or-service | monorepo | polyglot-monorepo | legacy-monolith
adoption_scope: minimal-day1 | incremental-module | full-playground | refresh-existing
readiness: READY | READY_WITH_WARNINGS | BLOCKED
approval_status: pending | partially_approved | approved | rejected | stale
approved_by: <@handle or human name, or "none">
approved_at: <YYYY-MM-DD, or "none">
approved_steps: all | STEP-01,STEP-02 | none
base_revision: <git commit SHA or "untracked">
applied_revision: <git commit SHA or "none">
lifecycle_state: planning | blocked | ready | in_progress | partially_completed | completed
last_updated: <YYYY-MM-DD>
---
```

### Frontmatter Invariants (Checked Deterministically by `doctor-check.mjs`)

1. If any gap has `Category: Blocking` and `Status: OPEN`, `readiness` **must** be `BLOCKED`.
2. If zero `OPEN` `Blocking` gaps exist and `readiness` is `BLOCKED`, fix `readiness` to `READY` or `READY_WITH_WARNINGS`.
3. If zero `OPEN` `Blocking` gaps exist and >=1 `OPEN` `Non-blocking` gap exists, `readiness` **must** be `READY_WITH_WARNINGS`.
4. If `approval_status` is `approved` or `partially_approved`, both `approved_by` and `approved_at` **must** be non-placeholder values (never fabricated by an agent).
5. `lifecycle_state` **cannot** be `completed` while any `OPEN` `Blocking` gap or `pending`/`blocked` step remains.
6. No step depending on an `OPEN` `Blocking` gap may be marked `completed`.

## Required Sections

```markdown
# Reflexive Engineering Adoption Plan

## Repository Assessment
- **Verified facts:** <concrete files, stack, commands, CI, tests, git host>
- **Reasonable inferences:** <archetype, probable boundaries, evidence>
- **Unknowns & conflicts:** <what could not be inferred or conflicted>

### Current Playbook Capability Map
| Playbook Area | Status | Observed Evidence |
| --- | --- | --- |
| Context routing | Implemented / Partially implemented / Missing / Conflicting / Not applicable | <paths> |
| Architecture & boundaries | ... | ... |
| Repeatable verify command | ... | ... |
| Durable behavioral checks & contracts | ... | ... |
| Protected governance & CI | ... | ... |
| PR proof & risk tiers | ... | ... |
| Observability & rollout safety | ... | ... |
| Repo memory & pruning cadence | ... | ... |

## Capabilities to Preserve
- <Existing tools, docs, CI jobs, conventions, and tests that setup must NOT overwrite or break.>

## Human Decisions & Accepted Assumptions
- **DEC-001:** <Explicit human decision, or explicitly accepted reversible assumption / "unknown" deferral.>

## Gaps & Readiness

| ID | Category | Status | Playbook Area | Description | Supporting Evidence | Severity & Impact | Recommended Resolution | Human Input Required | Dependent Steps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | Resolvable | OPEN | Context routing | No root AGENTS.md router exists | Scanner verified 0 root agent files | Medium: stateless agents lack entry routing | Create concise AGENTS.md citing verified commands | No | STEP-01 |

## Implementation Steps

| Step | Status | Depends On | Action & Justification | Files to Create / Modify | Verification Criteria |
| --- | --- | --- | --- | --- | --- |
| STEP-01 | pending | GAP-001 | Create concise root AGENTS.md routing to verified setup and commands | Create `AGENTS.md` | File <= 150 lines; all links resolve; `doctor-check` PASS |

## Integration with Existing Workflows
- <How new/updated artifacts plug into existing Make/npm/CI/PR flows without disrupting delivery.>

## Deferred Improvements
- <Explicit list of Deferred gaps and recommended future triggers (e.g., Twice Rule, next milestone).>

## Risks & Rollback
- **Risks:** <e.g., CI check name mismatch before ruleset update; stale doc drift>
- **Rollback:** <Every setup change is isolated to reviewable git commits; revert cleanly via `git revert` with zero application behavior impact.>

## Execution & Verification Log
- **YYYY-MM-DD (init):** Plan generated at `<base_revision>`.
```

## Partial Execution & Approval Rules

- **`approved` + `approved_steps: all`:** `reflexive-setup` may execute all `pending` steps whose `Depends On` gaps contain zero `OPEN` `Blocking` gaps. Steps depending on an `OPEN` `Blocking` gap stay `blocked`.
- **`partially_approved` + `approved_steps: STEP-01,STEP-02`:** `reflexive-setup` may execute ONLY the explicitly listed steps (provided none depend on an `OPEN` `Blocking` gap), leaving all other steps untouched.
- **`pending` / `rejected` / `stale`:** `reflexive-setup` must not modify repository files.

# Repository Adoption Plan Template (`.reflexive/adoption-plan.md`)

Use this single, versionable Markdown file when establishing the Reflexive Engineering playground in a repository—either generated automatically by `/reflexive-init` or filled out manually without installing any skills.

- Keep it minimal and actionable for both an engineering manager and a stateless coding agent.
- Do **not** duplicate existing repository docs (`AGENTS.md`, `README.md`, contracts); link to them instead.
- Never pre-fill human approval (`approved_by` / `approved_at`) and never mark `lifecycle_state: completed` while `OPEN` `Blocking` gaps or unfinished steps remain.

```markdown
---
plan_version: "1.0"
repo_archetype: empty-greenfield | early-stage | established-app-or-service | monorepo | polyglot-monorepo | legacy-monolith
adoption_scope: minimal-day1 | incremental-module | full-playground | refresh-existing
readiness: READY | READY_WITH_WARNINGS | BLOCKED
approval_status: pending | partially_approved | approved | rejected | stale
approved_by: none
approved_at: none
approved_steps: none
base_revision: <git commit SHA or untracked>
applied_revision: none
lifecycle_state: planning | blocked | ready | in_progress | partially_completed | completed
last_updated: <YYYY-MM-DD>
---

# Reflexive Engineering Adoption Plan

## Repository Assessment
- **Verified facts:** <Languages, manifests, existing commands, tests, CI host, existing agent instructions.>
- **Reasonable inferences:** <Repo archetype and candidate critical boundaries with evidence.>
- **Unknowns & conflicts:** <What cannot be inferred from source code, or conflicting instructions.>

### Current Playbook Capability Map
| Playbook Area | Status | Observed Evidence |
| --- | --- | --- |
| Context routing | Missing / Partially implemented / Implemented / Conflicting / Not applicable | <paths> |
| Architecture & boundaries | ... | <paths> |
| Repeatable verify command | ... | <paths> |
| Durable behavioral checks & contracts | ... | <paths> |
| Protected governance & CI | ... | <paths> |
| PR proof & risk tiers | ... | <paths> |
| Observability & rollout safety | ... | <paths> |
| Repo memory & pruning cadence | ... | <paths> |

## Capabilities to Preserve
- <Existing build scripts, tests, CI workflows, docs, and conventions that setup must not overwrite or break.>

## Human Decisions & Accepted Assumptions
- **DEC-001:** <Explicit human decision, deferred "unknown", or reversible assumption accepted by the owner.>

## Gaps & Readiness

| ID | Category | Status | Playbook Area | Description | Supporting Evidence | Severity & Impact | Recommended Resolution | Human Input Required | Dependent Steps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | Resolvable | OPEN | Context routing | No root AGENTS.md context router exists | Scanner verified 0 root agent instruction files | Medium: stateless sessions lack repo navigation | Create concise AGENTS.md citing verified commands | No | STEP-01 |
| GAP-002 | Deferred | OPEN | Durable behavioral checks | Legacy module lacks characterization tests | Zero tests under `src/test/` for billing module | Medium: high refactor risk later | Extract behavioral tests incrementally before touching billing | Yes (future sprint) | None |

## Implementation Steps

| Step | Status | Depends On | Action & Justification | Files to Create / Modify | Verification Criteria |
| --- | --- | --- | --- | --- | --- |
| STEP-01 | pending | GAP-001 | Create concise root AGENTS.md routing to verified setup, modules, and commands | Create `AGENTS.md` | `AGENTS.md` <= 150 lines; all links resolve; `doctor-check` PASS |

## Integration with Existing Workflows
- <How the new/updated artifacts plug into existing task runners, PR flows, and CI without disrupting delivery.>

## Deferred Improvements
- <Explicit list of Deferred items and triggers for revisiting them (e.g., Twice Rule, next milestone).>

## Risks & Rollback
- **Risks:** <e.g., CI check name alignment before enabling Branch Ruleset; doc drift over time.>
- **Rollback:** <Every change lives in reviewable git commits touching adoption/governance files only; revert cleanly with `git revert`.>

## Execution & Verification Log
- **YYYY-MM-DD (init):** Adoption plan generated at `<base_revision>`.
```

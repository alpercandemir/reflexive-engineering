---
plan_version: "1.0"
repo_archetype: legacy-monolith
adoption_scope: incremental-module
readiness: READY_WITH_WARNINGS
approval_status: approved
approved_by: @billing-tech-lead
approved_at: 2026-12-06
approved_steps: all
base_revision: 8f91c2a01b22
applied_revision: none
lifecycle_state: in_progress
last_updated: 2026-12-06
---

# Reflexive Engineering Adoption Plan

## Repository Assessment
- **Verified facts:** Mature Java 17 Maven monolith (`pom.xml`, 2,500+ files; scanner truncated at 2,500). Existing Jenkinsfile runs `mvn test` in ~14 minutes. Zero `AGENTS.md`, zero `docs/architecture.md`, sparse unit tests under `src/test/java/`.
- **Reasonable inferences:** Legacy monolith with high coupling risk; attempting whole-repo documentation or refactoring during adoption would stall delivery and risk regressions.
- **Unknowns & conflicts:** Several billing rounding rules exist only inside `BillingCalculator.java` conditionals (candidate for Extraction Rule before any future refactor).

### Current Playbook Capability Map
| Playbook Area | Status | Observed Evidence |
| --- | --- | --- |
| Context routing | Missing | Zero root or module agent files |
| Architecture & boundaries | Missing | No architecture docs or ArchUnit tests |
| Repeatable verify command | Partially implemented | `mvn test` exists (14m full suite), no fast scoped verify wrapper |
| Durable behavioral checks & contracts | Missing | Legacy tests couple to internals |
| Protected governance & CI | Partially implemented | `Jenkinsfile` runs full build; GitHub `CODEOWNERS` absent |
| PR proof & risk tiers | Missing | No `.github/pull_request_template.md` |
| Observability & rollout safety | Partially implemented | Micrometer + SLF4J detected in `pom.xml` |
| Repo memory & pruning cadence | Missing | Tribal knowledge only |

## Capabilities to Preserve
- Existing `pom.xml`, `Jenkinsfile`, and all existing Java production code and tests remain untouched.

## Human Decisions & Accepted Assumptions
- **DEC-001:** Pilot incremental adoption strictly on `com.acme.billing` (the highest-change critical module) without refactoring production code.
- **DEC-002:** Owner `@billing-tech-lead` confirmed GitHub hosts the repo while Jenkins runs CI; add `.github/CODEOWNERS` and PR template, defer Jenkins baseline-overlay job to DevOps Q2.

## Gaps & Readiness

| ID | Category | Status | Playbook Area | Description | Supporting Evidence | Severity & Impact | Recommended Resolution | Human Input Required | Dependent Steps |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | Resolvable | OPEN | Context routing | No root `AGENTS.md` or billing module context | `scan-repo.mjs` verified 0 agent files | High: agents explore 2,500+ files blindly | Add short root `AGENTS.md` + `src/main/java/com/acme/billing/README.md` | No | STEP-01 |
| GAP-002 | Resolvable | OPEN | Repeatable verify command | Full `mvn test` takes 14m; no fast scoped billing verify wrapper | `Jenkinsfile` runs full Maven build | Medium: slow inner loop | Add `scripts/verify-billing.sh` running scoped Maven compile + billing tests | No | STEP-02 |
| GAP-003 | Resolvable | OPEN | Protected governance & CI | No `.github/CODEOWNERS` or PR proof template | Scan found neither file | Medium: billing & agent docs unprotected | Add `.github/CODEOWNERS` (billing + `AGENTS.md`) and lean PR template | No | STEP-03 |
| GAP-004 | Non-blocking | OPEN | Architecture & boundaries | Module seams outside billing remain unmapped | Scanner truncated at 2,500 files | Low: reversible; map incrementally as touched | Document other modules only when actively edited | No | None |
| GAP-005 | Deferred | OPEN | Durable behavioral checks | Implicit rounding rules inside legacy `BillingCalculator.java` | Manual inspection | High before refactoring; safe if code untouched | Apply Extraction Rule to add characterization tests before any billing refactor | Yes (next sprint) | None |
| GAP-006 | Deferred | OPEN | Protected governance & CI | Jenkins lacks untouched `main`-baseline overlay stage | `Jenkinsfile` single-tree run | Medium | Coordinate with DevOps to add baseline overlay stage in Jenkins | Yes (DevOps) | None |

## Implementation Steps

| Step | Status | Depends On | Action & Justification | Files to Create / Modify | Verification Criteria |
| --- | --- | --- | --- | --- | --- |
| STEP-01 | pending | GAP-001 | Add concise root `AGENTS.md` routing to billing module README and Extraction Rule warning | Create `AGENTS.md`, `src/main/java/com/acme/billing/README.md` | `AGENTS.md` <= 80 lines; all links resolve |
| STEP-02 | pending | GAP-002 | Add non-destructive scoped verify script wrapping Maven (`./mvnw test -Dtest=*Billing*`) | Create `scripts/verify-billing.sh` | Script exits 0 without editing `pom.xml` |
| STEP-03 | pending | GAP-003 | Add `.github/CODEOWNERS` (protecting billing, `AGENTS.md`, `scripts/verify-billing.sh`) and PR template | Create `.github/CODEOWNERS`, `.github/pull_request_template.md` | `doctor-check.mjs` PASS on governance & PR checks |

## Integration with Existing Workflows
- Preserves existing Maven build and Jenkins pipeline with zero changes to production Java source or dependencies.

## Deferred Improvements
- `GAP-005`: Characterization test extraction on `BillingCalculator.java` prior to refactoring.
- `GAP-006`: Jenkins main-baseline overlay stage + GitHub Branch Ruleset activation.

## Risks & Rollback
- **Risks:** Scoped Maven test pattern could miss cross-module integration tests (mitigated by keeping full Jenkins suite mandatory).
- **Rollback:** Revert the single adoption PR (`git revert`); zero production runtime impact.

## Execution & Verification Log
- **2026-12-06 (init):** Progressive scan + interview complete; approved by `@billing-tech-lead`.

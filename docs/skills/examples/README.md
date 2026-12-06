# Worked Repository Adoption Examples

These five validated `.reflexive/adoption-plan.md` examples show how the adoption toolkit adapts to different repository archetypes without forcing a single folder layout or hiding unresolved gaps.

Every example plan below is checked deterministically by `node scripts/validate-skills.mjs` as part of `make verify`.

| Example | Archetype / Scenario | Readiness | Approval / Lifecycle | Key Behavior Demonstrated |
| --- | --- | --- | --- | --- |
| [01 — Empty Greenfield](01-empty-greenfield/adoption-plan.md) | New repo with only `README.md` | `READY_WITH_WARNINGS` | `pending` / `planning` | Minimal day-1 setup (no 15 empty folders); defers CI & protected tests until code exists |
| [02 — Legacy Java Monolith](02-legacy-java-monolith/adoption-plan.md) | 180k-LOC Maven monolith, sparse docs | `READY_WITH_WARNINGS` | `approved` / `in_progress` | Strictly incremental around 1 critical module (Billing); applies Extraction Rule; zero legacy refactoring |
| [03 — Polyglot Monorepo](03-polyglot-monorepo/adoption-plan.md) | Node + Go + Python on GitLab CI | `READY` | `pending` / `planning` | Root `AGENTS.md` routes to per-service docs; uses `.gitlab/CODEOWNERS` instead of `.github/` |
| [04 — Conflicting Instructions (Blocked + Partial)](04-conflicting-instructions-blocked/adoption-plan.md) | Contradictory `AGENTS.md` vs `CLAUDE.md` | `BLOCKED` | `partially_approved` / `partially_completed` | Blocks conflicting doc merge (`GAP-001`) while safely applying independent `make verify` step (`STEP-01`) |
| [05 — Interrupted Adoption Resume](05-interrupted-resumed-adoption/adoption-plan.md) | Mid-setup pause across agents/sessions | `READY` | `approved` / `in_progress` | `STEP-01` & `STEP-02` completed on disk; fresh session resumes cleanly at `STEP-03` without duplicating work |

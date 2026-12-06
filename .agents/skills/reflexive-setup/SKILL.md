---
name: reflexive-setup
description: >-
  Apply an approved Reflexive Engineering repository adoption plan
  (.reflexive/adoption-plan.md) idempotently and non-destructively, adapting to
  the repository's native stack and workflows, then verify the resulting playground.
  Invoke explicitly ONLY to apply or resume repository-level Reflexive Engineering
  adoption; NEVER trigger for individual product features or bug fixes.
license: MIT
compatibility: Portable across Agent Skills hosts (Claude Code, OpenAI Codex, Google Antigravity). Optional Node.js 22+ enables deterministic post-setup doctor verification.
metadata:
  author: reflexive-engineering
  version: "2.0.0"
  playbook: https://alpercandemir.github.io/reflexive-engineering/
---

# reflexive-setup — Idempotent, Approval-Gated Playground Implementation

Consume an approved `.reflexive/adoption-plan.md` and establish the Reflexive Engineering playground inside the target repository while preserving existing application behavior, tools, conventions, and human-authored instructions.

> **Explicit authorization guard:** On hosts without platform-level explicit-only invocation (such as Google Antigravity), confirm the user explicitly requested running repository adoption setup before modifying any file. Never fabricate approval, never weaken existing checks, and never turn playground adoption into an uncontrolled code refactor.

## Workflow

1. **Locate and validate `.reflexive/adoption-plan.md`.**
   - If `.reflexive/adoption-plan.md` does not exist, stop without modifying repository files and direct the user to run `reflexive-init` first.
   - Read `.reflexive/adoption-plan.md` in full, along with existing root agent instructions (`AGENTS.md`, `CLAUDE.md`, etc.) and target files named in the plan.
   - Check structural validity (via `node <doctor-skill-dir>/scripts/doctor-check.mjs .` if available, or self-check frontmatter invariants from [../reflexive-init/references/adoption-plan-format.md](../reflexive-init/references/adoption-plan-format.md)).

2. **Enforce the explicit human approval boundary.**
   - **`approval_status: pending` or `rejected`:** Refuse to modify repository files. Summarize the pending steps and open gaps, and ask the user to review and explicitly approve the plan (or specific independent safe steps).
   - **`approval_status: stale`:** Refuse to apply stale steps; explain what drifted and direct the user to refresh via `reflexive-init`.
   - **`approval_status: approved`:** Eligible to run all `pending` steps whose `Depends On` gaps contain zero `OPEN` `Blocking` gaps.
   - **`approval_status: partially_approved`:** Eligible to run **only** steps listed in `approved_steps` whose `Depends On` gaps contain zero `OPEN` `Blocking` gaps.
   - Confirm `approved_by` and `approved_at` are populated by a real human decision—never manufacture them.

3. **Revalidate assumptions and detect drift since analysis.**
   - Compare `base_revision` (or `applied_revision` when resuming) against current `git rev-parse HEAD` and inspect uncommitted changes.
   - Check whether any target file (`AGENTS.md`, `CLAUDE.md`, build manifests, `Makefile`/`Taskfile.yml`, `CODEOWNERS`, CI workflows) changed unexpectedly since planning.
   - **If drift invalidates an approved step's assumptions:** Mark only the affected step(s) `blocked`, record a new `OPEN` `Blocking` gap describing the drift, explain the conflict clearly, and continue other independent approved steps only if they remain completely safe.

4. **Execute approved steps idempotently and non-destructively.**
   Follow [references/implementation-patterns.md](./references/implementation-patterns.md):
   - **Adapt to the repo, never impose a template tree:** Create only the artifacts listed in approved steps. Do not create empty `contracts/`, `docs/adr/`, or `tests/protected/` directories unless explicitly planned and justified by the repo's archetype and risk profile.
   - **Preserve existing files & human decisions:** Extend existing `AGENTS.md`, `CLAUDE.md`, `Makefile`, `package.json`, `CODEOWNERS`, or CI workflows additively without clobbering unrelated sections or duplicating prior additions.
   - **Idempotency:** Before editing any file, inspect its current content. If a step's target outcome is already present and accurate, mark the step `completed` with zero redundant edits.
   - **Greenfield vs. Legacy discipline:**
     - *Greenfield:* Keep foundations minimal and clean (`README.md`, short `AGENTS.md`, one verify command, `.gitignore`).
     - *Legacy monolith / mature app:* Never modify production application logic, dependencies, or existing test assertions; establish incremental context routing, verify wrapper, and governance around chosen critical boundaries only.
     - *Polyglot monorepo:* Keep root `AGENTS.md` as a short cross-stack map routing to module/app-level instructions and per-stack verification commands.
   - **Handle mid-setup blockers cleanly:** If an approved step hits an unexpected conflict (e.g., broken legacy build, missing CI credentials, ambiguous owner), do **not** guess or force through. Mark that step `blocked`, append a clear `OPEN` `Blocking` gap to `.reflexive/adoption-plan.md`, keep existing application behavior intact, and continue independent approved steps where safe.
   - **Checkpoint after each step:** Update the step's `Status` (`completed` | `blocked` | `deferred`) and corresponding `Resolvable` gap status (`RESOLVED` when finished) in `.reflexive/adoption-plan.md` so an interrupted run can resume cleanly in a new session.

5. **Verify the resulting playground.**
   - Run the repository's local verification command (e.g., `make verify`, `npm run verify`, `go test ./...`, etc.) when established and safe to execute locally, recording raw command + exit code in the plan's Execution & Verification Log. Confirm existing application tests still pass.
   - Run the deterministic playground health check (`node <doctor-skill-dir>/scripts/doctor-check.mjs .`, or the checklist in [../reflexive-doctor/references/doctor-checks.md](../reflexive-doctor/references/doctor-checks.md) when Node.js or the doctor skill is absent).
   - Update `.reflexive/adoption-plan.md` frontmatter honestly:
     - `applied_revision`: current `git rev-parse --short HEAD` (or `working-tree` before commit).
     - `lifecycle_state`:
       - `completed` — **only** when zero `OPEN` `Blocking` gaps and zero `pending`/`blocked` steps remain and verification passed.
       - `partially_completed` — when approved independent steps succeeded while blocked/unapproved steps remain.
       - `blocked` — when no remaining approved steps can proceed safely.
   - **Never hide unresolved blocking or deferred gaps** behind a `completed` status.

6. **Report concrete outcome and next actions.**
   - List every created/modified file, verified command output, doctor check summary (separating mechanical facts from human-action items like enabling a GitHub Branch Ruleset in Repository Settings), any remaining blocked/deferred items, and rollback instructions (`git diff` / `git revert`).

## Supporting References

- [references/implementation-patterns.md](./references/implementation-patterns.md) — Non-destructive merge patterns, stack/VCS adaptation rules, greenfield vs. legacy vs. monorepo playbooks, and idempotency guarantees.
- [../reflexive-init/references/adoption-plan-format.md](../reflexive-init/references/adoption-plan-format.md) — Shared `.reflexive/adoption-plan.md` schema and approval invariants.

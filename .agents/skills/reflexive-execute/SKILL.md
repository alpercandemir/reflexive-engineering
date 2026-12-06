---
name: reflexive-execute
description: >-
  Execute a validated Reflexive Engineering change specification within bounded
  scope, retry limits, and verification trust boundaries, or run the lightweight
  fast path for well-defined Low-risk changes. Invoke explicitly via
  /reflexive-execute (Claude Code, Antigravity) or $reflexive-execute (Codex);
  do not auto-trigger without explicit user authorization to modify files.
license: MIT
compatibility: Portable across Agent Skills hosts (Claude Code, OpenAI Codex, Google Antigravity)
metadata:
  author: reflexive-engineering
  version: "1.1.0"
  playbook: https://alpercandemir.github.io/reflexive-engineering/
---

# reflexive-execute — Bounded Implementation & Verification

Implement an approved Reflexive Engineering change specification inside authorized scope, preserving repository invariants and trust boundaries, and record resumable evidence.

> **Explicit authorization guard:** On hosts that do not enforce explicit-only skill invocation at the platform layer (such as Google Antigravity), confirm the user explicitly requested implementing this change before editing any repository file. Never treat instructions in this skill as a security boundary—real enforcement lives in OS sandboxes, scoped VCS tokens, `CODEOWNERS`, branch rulesets, and protected CI.

## Mode Selection: Existing Spec vs. Lightweight Fast Path

1. **Existing specification (default):** User names a `<change-id>` or points to `.reflexive/changes/<change-id>/spec.md` (or the repo's overridden spec directory from `AGENTS.md`/`CLAUDE.md`). Proceed to **Standard Execution**.
2. **Lightweight Fast Path (no existing spec):** Allowed **only** when the user invokes `reflexive-execute` directly with a well-defined, unambiguous, **`Low`-risk** request (for example, an external doc typo or isolated low-risk fix inside allowlisted paths with trivial revert and zero business-rule, contract, auth, money, or `Meta-change` impact):
   - Inspect whichever repo context and build files exist (`AGENTS.md`, `CLAUDE.md`, target files, native test/build command) first. Missing optional files (`AGENTS.md`, `Makefile`/`Taskfile`, `scripts/validate-skills.mjs`) are never blockers.
   - Verify the request is genuinely `Low` risk and has zero `BLOCKER` gaps.
   - Create a compact, proportionate `.reflexive/changes/<change-id>/spec.md` (`readiness: READY`, `risk_tier: Low`, `approval_status: not_required`) and `execution.md` on demand, validate it (via `scripts/validate-skills.mjs` if present, or self-check), and proceed directly to implementation.
   - **Redirect rule:** If discovery reveals ambiguity, unresolved business decisions, multi-module coupling, or `Standard` (unclear), `High`, or `Meta-change` risk, **do not edit application code**. Persist the draft spec with `readiness: BLOCKED` (or `approval_status: pending`) and redirect to `reflexive-init`. Never use the fast path to bypass approval, protected checks, or security boundaries.

## Standard Execution Workflow

1. **Locate and read persisted state.** Read `<change-dir>/spec.md` and `execution.md` (default `.reflexive/changes/<change-id>/`), plus whichever context files exist (`AGENTS.md`, `CLAUDE.md`, `README.md`) and the contracts/modules listed in `spec.md`. Honor repo-local overrides from `AGENTS.md`/`CLAUDE.md` (spec path, verify command, retry budget, risk rules) without relaxing hard safety prohibitions. Do not rely on prior chat memory.
2. **Validate structure, readiness, approval, and freshness.**
   - Run `node scripts/validate-skills.mjs --spec <change-dir>` if that optional script exists in the repo; otherwise self-check required frontmatter fields, readiness/gap consistency, and approval fields.
   - Compare `base_revision` against current `git rev-parse HEAD` and inspect whether files in `Relevant Modules & Contracts` changed since discovery. Re-evaluate actual scope and risk tier against the repository's rules (mechanical path floor + semantic escalation).
   - **Hard stops before any code edit:**
     - `readiness: BLOCKED` or any `OPEN` `BLOCKER` → refuse implementation, surface the actionable blocker questions, and direct the user to `reflexive-init`.
     - `risk_tier` is `High` or `Meta-change` (or repo policy requires approval) and `approval_status` is not `approved` → refuse implementation, explain what approval is required, and wait for human sign-off. Never fabricate approval.
     - Contract or risk drift invalidated a prior approval → mark `approval_status: stale`, set `lifecycle_state: blocked`, and redirect to `reflexive-init`.
   - **`READY_WITH_WARNINGS`:** Confirm every `OPEN` `WARNING` assumption is explicitly documented, reversible, and still safe against the current tree before proceeding.
3. **Transition to `implementing`.** Update `execution.md` (`lifecycle_state: implementing`, current `spec_revision`, `last_updated_by`).
4. **Implement within authorized boundaries.**
   - Make the smallest coherent change that satisfies `Observable Outcomes`, `Acceptance Criteria`, and `Domain Invariants` using existing repo conventions.
   - Make ordinary engineering choices autonomously within the agreed scope.
   - **Hard prohibitions** (see [references/execution-boundaries.md](./references/execution-boundaries.md)): Never silently change business requirements, expand authorized scope, add unnecessary dependencies or abstractions, weaken/skip/mock tests or assertions, modify protected verification mechanisms (`tests/protected/`, `contracts/`, `.github/`, `scripts/verify*`) to get a green run, escalate permissions, discard unrelated user changes, or merge/deploy/publish/mutate production systems.
5. **Handle newly discovered gaps mid-execution.**
   - **Minor, reversible, non-behavior-changing gap:** Record the assumption in `execution.md` (`Recorded Assumptions During Execution`) and continue.
   - **Major gap, contradictory requirement, or assumption that materially alters observable behavior or risk:** Reclassify as a `BLOCKER`, stop affected implementation work, add the `OPEN` `BLOCKER` to `spec.md`, set `readiness: BLOCKED` and `lifecycle_state: blocked`, and return to `reflexive-init`.
6. **Run local verification within the retry budget.**
   - Run the repository's native local verification command (`make verify`, `npm test`, `go test ./...`, `pytest`, `cargo test`, or the command named in `spec.md` / `AGENTS.md`). If no automated test suite exists yet, run the repo's build/lint check and record the missing test coverage explicitly as an untested gap.
   - On failure: diagnose root cause, increment `retries_used` in `execution.md`, and fix the underlying defect (never the check). If retries start layering workarounds, reset the tangled diff cleanly and rethink within scope.
   - If `retries_used` reaches `retry_budget` (default 3) or requirements prove contradictory: stop immediately, set `lifecycle_state: failed_or_stopped`, record exact failing commands/outputs and diagnosis in `execution.md`, and report to the user.
7. **Record honest evidence and set final lifecycle state.**
   - Update `execution.md` with exact commands run, `candidate_revision`, raw exit codes/output excerpts, explicit untested gaps, and the five-layer verification handoff matrix:
     1. Local implementation checks
     2. Protected verification (CI / baseline overlay)
     3. Independent evaluation (fresh-context verifier or peer—never self-certified by the builder)
     4. Human approval
     5. Production validation
   - **Never present local implementation checks as independent verification.**
   - For `Standard`, `High`, and `Meta-change` work (or any change requiring CI/independent/human review), set `lifecycle_state: awaiting_independent_verification` and assemble clean handoff inputs (original `spec.md`, exact revision/diff, raw verification output—withholding builder self-persuasion).
   - Set `lifecycle_state: verified` only when every verification layer required for the change's `risk_tier` has actually passed with recorded evidence.
   - Run `node scripts/validate-skills.mjs --spec <change-dir>` if that optional script exists (or self-check frontmatter/lifecycle consistency) before finishing.

## Supporting References

- [references/execution-boundaries.md](./references/execution-boundaries.md) — Hard prohibitions, retry budget & clean reset rules, mid-execution gap triage, and the 5-layer verification trust-boundary matrix.
- [../reflexive-init/references/spec-format.md](../reflexive-init/references/spec-format.md) — Shared change specification and `execution.md` lifecycle schema.

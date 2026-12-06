---
name: reflexive-init
description: >-
  Analyze a repository and produce an actionable Reflexive Engineering adoption plan
  (.reflexive/adoption-plan.md) through progressive evidence-based discovery,
  contextual questions, and gap classification—without modifying application code or
  CI behavior. Invoke explicitly ONLY for repository-level Reflexive Engineering
  adoption or re-planning; NEVER trigger for individual features, bug fixes, or
  routine PR tasks.
license: MIT
compatibility: Portable across Agent Skills hosts (Claude Code, OpenAI Codex, Google Antigravity). Optional Node.js 22+ accelerates repo scanning; shell/file fallback works without Node.
metadata:
  author: reflexive-engineering
  version: "2.0.0"
  playbook: https://alpercandemir.github.io/reflexive-engineering/
---

# reflexive-init — Repository Discovery, Readiness Assessment & Adoption Planning

Inspect a target repository—whether empty greenfield, early-stage app, established microservice, polyglot monorepo, or legacy monolith—assess its current Reflexive Engineering readiness, gather missing context through targeted questions, classify gaps, and persist a minimal, actionable adoption plan in `.reflexive/adoption-plan.md`.

> **Scope & safety boundary:** This skill is strictly for **repository-level adoption planning**, not implementing features or bug fixes. During analysis, **never modify application source code, existing build files, existing agent instructions, or CI/CD workflows**. Only write or update `.reflexive/adoption-plan.md` (and never proceed to apply changes until the user explicitly approves the plan).

## Workflow

1. **Confirm repository-adoption scope.**
   - If the user is asking to build a feature, fix a bug, or review a PR, stop immediately and clarify that `reflexive-init` is for establishing the Reflexive Engineering playground in a repository.
   - If `.reflexive/adoption-plan.md` already exists, read it first to resume, refresh after drift, or resolve open blockers without discarding human-authored decisions.

2. **Run progressive, evidence-first discovery before asking any question.**
   - Prefer the bundled zero-dependency scanner to collect bounded repository facts without flooding context:
     ```bash
     node <skill-dir>/scripts/scan-repo.mjs . --summary
     ```
     (Run without `--summary` when you need full JSON details. If Node.js is unavailable, follow the shell/file fallback in [references/discovery-and-gaps.md](./references/discovery-and-gaps.md).)
   - **Progressive scoping for large repos:** When `truncated: true` or the repository is a monorepo / legacy monolith, inspect root manifests, top-level directories, CI workflows, existing agent instructions (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursorrules`, `.github/copilot-instructions.md`), and key docs first. Drill only into the actively changed or critical modules—never indiscriminately read the whole codebase.
   - Read existing agent instructions, build/task files (`Makefile`, `Taskfile.yml`, `justfile`, `package.json`, `go.mod`, `pom.xml`, `build.gradle*`, `pyproject.toml`, `Cargo.toml`), CI workflows, `CODEOWNERS`, PR templates, and top-level docs (`README.md`, `CONTRIBUTING.md`, `docs/`).
   - **Separate evidence tiers explicitly:**
     - *Verified facts* (directly observed files, commands, configs)
     - *Reasonable inferences* (archetype, probable stack conventions, candidate critical boundaries)
     - *Assumptions* (explicitly marked, never presented as verified)
     - *Unknowns* (cannot be reliably inferred from source code)
     - *Conflicting evidence* (e.g., contradictory `AGENTS.md` vs `CLAUDE.md` or broken verify targets)

3. **Map existing practices functionally (terminology-agnostic).**
   - Evaluate the eight playbook capability areas in [references/discovery-and-gaps.md](./references/discovery-and-gaps.md) (`Context routing`, `Architecture & local reasoning`, `Repeatable verify command`, `Durable behavioral checks & contracts`, `Protected governance & tamper-resistant CI`, `PR proof & risk tiers`, `Observability & rollout safety`, `Repo memory & pruning cadence`).
   - Classify each area as `Implemented`, `Partially implemented`, `Missing`, `Conflicting`, or `Not applicable`.
   - **Recognize equivalent practices under different names:** Do not mark a capability missing just because a repo uses `CLAUDE.md` instead of `AGENTS.md`, `justfile` or `npm run check` instead of `Taskfile.yml`, `src/test/arch` instead of `tests/architecture/`, or GitLab CI / Buildkite instead of GitHub Actions.

4. **Collect missing high-impact context interactively.**
   - Ask **only** consequential questions that cannot be answered from repository evidence and materially affect safe adoption—never run a fixed questionnaire.
   - **Runtime tool detection:** Use the host's native interactive question tool when present (`AskUserQuestion` in Claude Code, `request_user_input` in Codex, `ask_question` in Antigravity). If unavailable or running non-interactively, present concise numbered Markdown questions.
   - Prioritize by impact on safe adoption (critical invariants & sensitive boundaries, protected vs editable areas, team size & human approval policy, CI/VCS constraints, intended adoption scope & effort budget, resolution of conflicting existing instructions).
   - Explain **why** a question matters when non-obvious, provide concrete options with a recommended default, and explicitly allow `"unknown"`, deferring a decision, or accepting the default.
   - **Never fabricate domain knowledge** or promote uncertain assumptions into authoritative repository rules. If a question remains unanswered in a non-interactive run, record it as an `OPEN` `Blocking` (or `Deferred`/`Non-blocking`) gap.

5. **Classify every gap and determine execution readiness.**
   - Use the five gap categories in [references/discovery-and-gaps.md](./references/discovery-and-gaps.md):
     - **`Blocking`** — Missing consequential decision or conflicting requirement that prevents safe implementation of affected steps.
     - **`Resolvable`** — Missing capability the agent can safely implement within approved scope (e.g., missing `AGENTS.md`, missing unified `verify` wrapper, missing starter behavioral test scaffold).
     - **`Non-blocking`** — Minor deficiency or reversible assumption that does not prevent safe adoption.
     - **`Deferred`** — Valuable improvement requiring longer-term engineering effort or organizational decisions (e.g., legacy monolith characterization suite, org-wide GitHub Ruleset rollout, observability expansion).
     - **`Not applicable`** — Practice that does not apply to this repository (e.g., GitHub Actions templates in a GitLab repo; multi-engineer principal separation in a solo repo, paired with honest solo compensations).
   - A missing capability (such as no test suite yet) is **not** automatically `Blocking`.
   - Record every gap with: `ID` (`GAP-001`, ...), `Category`, `Status` (`OPEN` | `RESOLVED`), `Playbook Area`, `Description`, `Supporting Evidence`, `Severity & Impact`, `Recommended Resolution`, `Human Input Required`, and `Dependent Steps`.
   - Compute readiness cleanly:
     - `BLOCKED` — at least one `OPEN` `Blocking` gap.
     - `READY_WITH_WARNINGS` — zero `OPEN` `Blocking` gaps, and at least one `OPEN` `Non-blocking` gap or accepted assumption.
     - `READY` — zero `OPEN` `Blocking` and zero `OPEN` `Non-blocking` gaps.
   - **Enable safe partial progress:** Even when `readiness: BLOCKED`, identify independent implementation steps (`STEP-01`, ...) whose `Depends On` column has zero open `Blocking` gaps so safe, unrelated foundation work can proceed if approved.

6. **Generate and persist `.reflexive/adoption-plan.md`.**
   - Follow the exact schema in [references/adoption-plan-format.md](./references/adoption-plan-format.md).
   - Adapt the proposed plan to the repository's native stack, directory layout, task runner, and VCS/CI host—never force a predefined folder tree or unnecessary stack changes.
   - Keep the plan concise and understandable to both an engineering manager and a fresh implementation agent: current state, preserved capabilities, proposed changes & justification, human decisions & accepted assumptions, gaps table, ordered step table with dependencies & file targets, verification criteria, deferred improvements, and risks/rollback notes.
   - Set `approval_status: pending`, `approved_by: none`, `approved_at: none` (**never pre-fill human approval**), and record current `base_revision` (`git rev-parse HEAD` or `untracked`).
   - Self-check structural integrity (or run `node <doctor-skill-dir>/scripts/doctor-check.mjs .` if available).

7. **Present summary and offer explicit approval handoff.**
   - Summarize: inferred archetype, verified facts vs unknowns, readiness state, proposed changes, open gaps (highlighting any `Blocking` questions), and rollback safety.
   - **Single-session guided setup OR cross-session handoff:** Ask the user to review `.reflexive/adoption-plan.md`. State clearly:
     - If they explicitly approve the full plan (or explicitly approve specific unblocked steps) right now, record their approval (`approved` or `partially_approved`, handle/name, date) in `.reflexive/adoption-plan.md` and proceed directly into the `reflexive-setup` workflow.
     - Otherwise, stop cleanly so the plan can be reviewed, edited, and applied later via `/reflexive-setup` (or `$reflexive-setup` in Codex) in any session or coding agent.

## Supporting References

- [references/discovery-and-gaps.md](./references/discovery-and-gaps.md) — Functional capability mapping, repository archetype heuristics, non-Node fallback commands, dynamic questioning rules, and gap taxonomy.
- [references/adoption-plan-format.md](./references/adoption-plan-format.md) — Canonical `.reflexive/adoption-plan.md` frontmatter, required sections, step dependency model, and partial-approval rules.
- [scripts/scan-repo.mjs](./scripts/scan-repo.mjs) — Zero-dependency progressive repository scanner.

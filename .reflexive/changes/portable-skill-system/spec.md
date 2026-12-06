---
change_id: portable-skill-system
title: Implement Portable Reflexive Engineering Skill System
readiness: READY
risk_tier: Meta-change
approval_status: approved
approved_by: user (explicit task authorization in session)
approved_at: 2026-12-06
base_revision: 3837d5c
owner: repository maintainer
---

# Change Specification: Portable Reflexive Engineering Skill System

## Problem & Business Intent

Reflexive Engineering is currently documented as a handbook and a set of copy-paste starter kit templates in `forge-relay`. Developers using AI coding agents (Claude Code, OpenAI Codex, Google Antigravity) still have to translate the playbook manually into ad-hoc prompts on every session.

Deliver a lightweight, portable, repository-native skill system (`reflexive-init` and `reflexive-execute`) following the open Agent Skills standard so developers can move from uncertain requirements to bounded, verified implementation and resume changes across sessions and agents with minimal ceremony.

## Observable Outcomes

1. Canonical `reflexive-init` and `reflexive-execute` skills exist under `.agents/skills/` and comply with the open Agent Skills standard (`agentskills.io`).
2. Cross-agent discovery and explicit invocation work across Claude Code (`.claude/skills/` + `CLAUDE.md`), OpenAI Codex (`.agents/skills/*/agents/openai.yaml`), and Google Antigravity (`.agents/skills/`) from a single authoritative procedure per skill.
3. A drop-in change specification template (`templates/change-spec-template.md`) separates approved engineering intent (`spec.md`) from mutable execution progress and verification evidence (`execution.md`).
4. A zero-dependency Node.js validator (`scripts/validate-skills.mjs`) and adapter sync tool (`scripts/sync-skill-adapters.mjs`) verify structural invariants and adapter consistency, covered by automated tests (`tests/skills.test.mjs`) and integrated into `make verify`.
5. Eight realistic Order & Payment Lifecycle Service example specifications plus behavioral evaluation scenarios and a concise usage guide document every workflow path honestly.

## Acceptance Criteria

1. `node scripts/sync-skill-adapters.mjs --check` exits 0 with zero drift between canonical `.agents/skills/` and `.claude/skills/`.
2. `node scripts/validate-skills.mjs` validates canonical skills, Codex sidecars, Claude adapters, `CLAUDE.md`, all 8 example specs under `docs/skills/examples/`, and this active change spec.
3. `node --test tests/skills.test.mjs` passes all positive and negative invariant tests (blocker/readiness consistency, warning/readiness consistency, duplicate gap IDs, approval enforcement, retry bounds, adapter drift, frontmatter compliance).
4. `make verify` builds all 11 handbook pages (including the dedicated `Agent Skills` page with per-harness installation guidelines), verifies all 9 starter kit templates, internal links, anchors, search entries, skill-doc links/copy guardrails, skill validation, and unit tests with zero external npm packages added.
5. No existing checks in `scripts/verify.mjs` or `.github/workflows/pages.yml` are weakened or bypassed.

## Domain Invariants

- Exactly one authoritative procedure exists per skill (under `.agents/skills/<name>/SKILL.md`); vendor adapters never duplicate engineering workflow logic.
- Readiness (`BLOCKED`, `READY_WITH_WARNINGS`, `READY`) remains independent from risk classification (`Low`, `Standard`, `High`, `Meta-change`) and approval status (`not_required`, `pending`, `approved`, `rejected`, `stale`).
- Skill instructions are never treated as a security boundary; hard boundaries live in OS/container sandboxes, scoped tokens, `CODEOWNERS`, branch rulesets, and protected CI.
- The implementation agent never claims its own local verification as independent verification.
- Zero npm dependencies are added to `forge-relay` (standard Node.js 22+ only).

## Scope & Non-Goals

### In Scope
- `.agents/skills/reflexive-init/` and `.agents/skills/reflexive-execute/` (with `references/` and `agents/openai.yaml`).
- `.claude/skills/reflexive-init/SKILL.md`, `.claude/skills/reflexive-execute/SKILL.md`, and minimal `CLAUDE.md` importing `@AGENTS.md`.
- `templates/change-spec-template.md`, Starter Kit integration (`templates/README.md`, `site/content/starter-kit.mjs`), and the dedicated playbook `Agent Skills` page (`site/content/skills.mjs`, `site/build.mjs`, `site/icons.mjs`) with per-harness installation guidelines.
- `scripts/sync-skill-adapters.mjs`, `scripts/validate-skills.mjs`, `tests/skills.test.mjs`, and additive integration into `scripts/verify.mjs` (including recursive Markdown link and copy guardrails across `docs/skills/`, `.agents/skills/`, and `.claude/skills/`), `Makefile`, and `.github/workflows/pages.yml`.
- `docs/skills/guide.md`, `docs/skills/examples/` (8 Order & Payment scenarios), and `docs/skills/evals/behavioral-scenarios.md` (with observed non-interactive live Google Antigravity eval results and honest external CLI blockers).
- Minimal routing updates to `AGENTS.md`, `README.md`, and `.gitignore`.
- Follow-up authorized mirror of the canonical skill system into `/Users/alpercandemir/Development/sandbox/reflexive-showcase` (tracked separately in `reflexive-showcase/.reflexive/changes/adopt-portable-skills/`).

### Non-Goals
- Do not build an orchestration framework, MCP server, database, or multi-agent runtime.
- Do not add a `reflexive-verify` skill in v1 (evaluate and document proposed interface only).
- Do not modify global agent configurations outside the repositories.
- Do not alter remote URLs or GitHub Pages paths.

## Relevant Modules & Contracts

- `AGENTS.md` — Repository context router and editorial/protected rules.
- `templates/` & `site/content/starter-kit.mjs` — Starter Kit source templates rendered into `site/dist/starter-kit/index.html`.
- `scripts/verify.mjs` — Repository build, link, anchor, search index, and security/editorial guardrail harness.
- `.github/workflows/pages.yml` — CI gate and GitHub Pages publisher.

## Decisions & Assumptions

- **DEC-001 (Target repo):** User explicitly confirmed implementing in `forge-relay`, adapting deliverables to the playbook repository while retaining the playbook's Order & Payment Lifecycle Service for the 8 worked example scenarios.
- **DEC-002 (Claude adapter mechanism):** Use generated thin pointer files under `.claude/skills/<name>/SKILL.md` rather than git symlinks so canonical `.agents/skills/*/SKILL.md` stays strictly `agentskills.io`-compliant (without vendor-only `disable-model-invocation` frontmatter), Claude Code gets native `disable-model-invocation: true`, and Windows/no-symlink checkouts do not break.
- **DEC-003 (Artifact split):** Separate approved intent (`spec.md`) from mutable execution state and verification evidence (`execution.md`) inside `.reflexive/changes/<change-id>/`, with `.reflexive/scratch/` gitignored.
- **DEC-004 (`reflexive-verify` deferred):** Defer separate `reflexive-verify` skill in v1 because running verification inside the builder session breaks context isolation; document proposed fresh-session interface in `docs/skills/guide.md`.

## Execution Boundaries

- **Authorized paths:** `.agents/skills/`, `.claude/skills/`, `CLAUDE.md`, `AGENTS.md`, `README.md`, `Makefile`, `.gitignore`, `.github/workflows/pages.yml`, `.reflexive/changes/portable-skill-system/`, `templates/`, `site/content/starter-kit.mjs`, `site/content/skills.mjs`, `site/build.mjs`, `site/icons.mjs`, `scripts/`, `tests/`, `docs/skills/`.
- **Protected boundaries:** Do not weaken existing assertions or guardrails in `scripts/verify.mjs` or `.github/workflows/pages.yml`; do not edit unrelated playbook stage content or diagrams.
- **Retry budget:** 3 attempts on local verification failures before stopping and reporting.

## Implementation Plan

1. Create dogfooded change spec (`spec.md` + `execution.md`) and drop-in `templates/change-spec-template.md`.
2. Author canonical `.agents/skills/reflexive-init/` and `.agents/skills/reflexive-execute/` with supporting `references/` and Codex `agents/openai.yaml`.
3. Add `scripts/sync-skill-adapters.mjs`, generate `.claude/skills/*/SKILL.md`, and add minimal `CLAUDE.md`.
4. Implement `scripts/validate-skills.mjs` and automated test suite `tests/skills.test.mjs`.
5. Author 8 realistic Order & Payment example specifications under `docs/skills/examples/` and behavioral evals under `docs/skills/evals/behavioral-scenarios.md`.
6. Write `docs/skills/guide.md` and integrate minimally with `AGENTS.md`, `README.md`, `templates/README.md`, `site/content/starter-kit.mjs`, `Makefile`, `scripts/verify.mjs`, and `.github/workflows/pages.yml`.
7. Run `make verify`, `node --test tests/skills.test.mjs`, and a fresh-context independent verification pass via subagent (withholding builder narrative) to catch blind spots.

## Verification Strategy

- **Local implementation checks:** `node scripts/sync-skill-adapters.mjs --check`, `node scripts/validate-skills.mjs`, `node --test tests/skills.test.mjs`, `make verify`.
- **Protected verification:** Existing `scripts/verify.mjs` site/template/security/editorial checks remain intact and run via `.github/workflows/pages.yml`.
- **Independent evaluation:** Run a fresh read-only subagent pass using `templates/independent-verifier-prompt.md` against `spec.md`, raw `git diff`, and raw test outputs (without builder summary).
- **Human approval:** Maintainer reviews the final diff and report before committing/merging.

## Rollout & Recovery Considerations

- Changes are additive static files, templates, scripts, and docs in a static handbook repository.
- Rollback is a standard `git revert`; no external state, migrations, or production services are mutated.

## Gaps (Blockers, Warnings, Info)

| ID | Classification | Status | Description | Impact | Proposed Resolution / Assumption | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | BLOCKER | RESOLVED | Active workspace (`forge-relay`) differed from prompt reference (`reflexive-showcase`). | Editing the wrong repo would misplace all deliverables. | Asked user via `ask_question`; user confirmed implementing in `forge-relay`. | User response A1 on 2026-12-06 |
| GAP-002 | INFO | OPEN | Claude Code and OpenAI Codex runtimes are not executed live in this environment. | Cross-agent runtime discovery cannot be claimed as experimentally executed for Claude Code or Codex. | Validate statically against official specs and document honestly what was vs. was not runtime-tested. | Local workspace inspection |

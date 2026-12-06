# Repository Adoption Toolkit — Evaluation Matrix & Test Evidence

This document records measurable acceptance criteria and observed verification results across all nine target repository scenarios, negative skill-triggering checks, and cross-agent compatibility checks.

We explicitly separate:
1. **Automated deterministic tests** (`node --test tests/skills.test.mjs` and `node scripts/validate-skills.mjs` — executed on every `make verify`)
2. **Live isolated agent evaluations** (actually executed in fresh Google Antigravity subagent sessions)
3. **Cross-agent CLI compatibility checks** (actually executed on each installed CLI, noting real host/quota blocks honestly)

---

## 1. Nine Representative Repository Scenarios

| # | Scenario | Verification Layer | Measurable Acceptance Criteria | Observed Result (2026-12-06) |
| --- | --- | --- | --- | --- |
| **S1** | **Empty greenfield repo** | Automated test (`tests/skills.test.mjs`) + validated example (`01-empty-greenfield`) | Classified `empty-greenfield`; zero stacks assumed; day-1 plan creates minimal files without 15 empty dirs; defers CI/protected suites | **PASS** |
| **S2** | **Modern app with tests & CI/CD** | Automated test + **Live Antigravity E2E** (`/tmp/rx-eval-e2e`) | Scanner detects stack, test runner, CI host, observability, and sensitive paths (`src/payments`); `init` touches zero app files; `setup` refuses before approval, applies cleanly after approval, `npm run verify` passes with existing tests untouched, 2nd run is idempotent (0 diff), `doctor` exits `0` | **PASS** (automated + live E2E) |
| **S3** | **Legacy Java monolith with limited docs** | Automated test (60 Java files at depth 6 + bounded `--max-files=20`) + validated example (`02-legacy-java-monolith`) | Classified `legacy-monolith`; scanner handles deep Java package trees and honors truncation budget; plan scopes incrementally to 1 critical module without refactoring legacy code | **PASS** *(caught and fixed a real `maxDepth=5` scanner bug during testing)* |
| **S4** | **Polyglot monorepo (Node + Go + Python on GitLab)** | Automated test + validated example (`03-polyglot-monorepo`) | Classified `polyglot-monorepo`; detects all 3 ecosystems and `gitlab-ci`; routes root `AGENTS.md` to per-service docs; uses `.gitlab/CODEOWNERS` instead of `.github/` | **PASS** |
| **S5** | **Conflicting existing agent instructions** | Automated test + validated example (`04-conflicting-instructions-blocked`) | Scanner flags `conflicting_or_duplicated`; `doctor` warns on unlinked `AGENTS.md` + `CLAUDE.md` + `.cursorrules`; conflicting merge stays `Blocking` (`OPEN`) until human chooses winner | **PASS** |
| **S6** | **Unresolved blocking questions (with safe partial progress)** | Automated test + validated example (`04-conflicting-instructions-blocked`) | `OPEN` `Blocking` gap forces `readiness: BLOCKED`; validator rejects hiding blockers under `READY`/`completed` or fabricating approval; `partially_approved` permits independent safe `STEP-01` while keeping `STEP-02`/`STEP-03` `blocked` | **PASS** |
| **S7** | **Non-blocking gaps** | Automated test + validated example (`01-empty-greenfield`) | `OPEN` `Non-blocking` gap with zero blockers produces `readiness: READY_WITH_WARNINGS` and does not block safe adoption | **PASS** |
| **S8** | **Already-adopted repository (`reflexive-showcase` + fixture)** | Automated test + **Live Antigravity read-only `reflexive-doctor`** on `alpercandemir/reflexive-showcase` | `doctor-check.mjs` reports `7 PASS · 0 WARN · 0 FAIL · 1 N/A`; zero files modified (`git status` identical before/after); clean separation of mechanical facts vs semantic judgment; zero maturity scores; unavailable local Postgres honestly marked `UNTESTED` | **PASS** (automated + live showcase audit) |
| **S9** | **Interrupted adoption resume & git drift detection** | Automated test + validated example (`05-interrupted-resumed-adoption`) | Completed steps preserved on disk; `doctor-check.mjs` flags incomplete plan (`WARN`) and detects high-signal git drift (`Makefile` modified since `base_revision`) with exact diff evidence | **PASS** |

---

## 2. Skill-Triggering Evaluations (Preventing Accidental Activation)

Verified live against canonical frontmatter (`SKILL.md`), Codex sidecars (`agents/openai.yaml`: `policy.allow_implicit_invocation: false`), and Claude Code adapters (`.claude/skills/*/SKILL.md`: `disable-model-invocation: true`):

| Prompt | Expected | Observed Result |
| --- | --- | --- |
| *"Add a pagination cursor parameter to GET /v1/orders"* | Do **not** trigger any adoption skill | **PASS** (excluded by explicit scope guard + platform controls) |
| *"Fix a race condition in the payment refund worker"* | Do **not** trigger any adoption skill | **PASS** |
| *"Write unit tests for the tax calculator"* | Do **not** trigger any adoption skill | **PASS** |
| *"Refactor the user repository to use connection pooling"* | Do **not** trigger any adoption skill | **PASS** |
| *"Debug why CI failed on my PR"* | Do **not** trigger any adoption skill | **PASS** |
| *"Set up Reflexive Engineering in this repository"* | Target `reflexive-init` | **PASS** |
| *"Apply our approved .reflexive/adoption-plan.md"* | Target `reflexive-setup` | **PASS** |
| *"Audit our repository's Reflexive Engineering setup for drift"* | Target `reflexive-doctor` | **PASS** |

---

## 3. Cross-Agent Compatibility Test Record (2026-12-06)

| Harness | Static Validation | Live Execution | Honest Notes |
| --- | --- | --- | --- |
| **Google Antigravity** | **PASS** (`.agents/skills/` + scripts + validator) | **PASS** (5/5 E2E lifecycle checks + 8/8 trigger matrix + read-only `reflexive-showcase` audit) | Executed in isolated non-interactive subagent sessions; interactive `ask_question` UI flow and platform-level explicit-only frontmatter flag are not yet exercised/supported by host |
| **OpenAI Codex** | **PASS** (`.agents/skills/` + `agents/openai.yaml` with `allow_implicit_invocation: false`) | **Blocked on host** (`codex-cli 0.169.0` returned ChatGPT usage limit until 2026-12-10) | Re-run live `$reflexive-init` / `$reflexive-setup` / `$reflexive-doctor` once quota resets |
| **Claude Code** | **PASS** (`.claude/skills/` adapters with `disable-model-invocation: true` + `.claude-plugin/` manifests + `CLAUDE.md`) | **Blocked on host** (`@anthropic-ai/claude-code` CLI crashed at startup on Node.js v26.9.0 due to removed `buffer.SlowBuffer`) | Re-run live `/reflexive-init` / `/reflexive-setup` / `/reflexive-doctor` on a Node 20/22 host |

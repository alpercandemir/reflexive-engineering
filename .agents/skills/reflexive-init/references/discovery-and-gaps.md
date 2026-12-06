# Discovery, Playbook Capability Mapping & Gap Classification

This reference guides `reflexive-init` when mapping any repository onto Reflexive Engineering practices without imposing rigid directory names or fixed questionnaires.

## 1. Playbook Capability Matrix (Mandatory vs. Recommended)

The Reflexive Engineering playbook is incremental: adopt only what removes real friction and matches blast radius. Map practices **by function, not by file name**:

| Playbook Area | Day-1 Core vs. Risk-Scaled | Native Equivalents to Recognize | Can Automate? | Requires Human Judgment? |
| --- | --- | --- | --- | --- |
| **1. Context routing** (`AGENTS.md`) | **Core** (concise entry point <= 150 lines) | `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, module `README.md`s | Draft from verified facts & commands | Domain rules, conflict resolution, what stays out of scope |
| **2. Architecture & boundaries** | **Core** (for multi-module / service repos) | `docs/architecture.md`, ADRs, package diagrams, ArchUnit / import-linter / Go AST tests, DB roles | Map observed dirs/packages | True ownership seams, critical invariants, Extraction Rule priorities |
| **3. Repeatable local `verify` command** | **Core** (one predictable command) | `Makefile`, `Taskfile.yml`, `justfile`, `package.json` scripts, `scripts/verify.*`, Maven/Gradle/Cargo/pytest wrappers | Wrap existing build/lint/test commands | Acceptable local runtime cost, disposable fixture setup |
| **4. Durable behavioral checks & contracts** | **Risk-scaled** (Core on High-risk paths) | `tests/protected/`, `contracts/`, OpenAPI/Protobuf schemas, characterization tests, contract/integration tests | Scaffold structure & wire into CI | Which invariants are durable vs replaceable; business edge cases |
| **5. Tamper-resistant CI & governance** | **Risk-scaled** (Core for team/prod repos) | `CODEOWNERS` (GitHub/GitLab), branch rulesets/protections, main-baseline CI job, scoped tokens | Generate adapted CI/CODEOWNERS templates | Owner handles, VCS plan limits, branch ruleset activation (external UI/API), token scoping |
| **6. Commit-checked PR proof & risk tiers** | **Recommended / Risk-scaled** | `.github/pull_request_template.md`, GitLab MR templates, CI path allowlists | Create/extend PR template with non-authoritative risk wording | Auto-merge allowlist (if any), escalation rules |
| **7. Observability & rollout safety** | **Risk-scaled** (High-risk / prod services) | OpenTelemetry, metrics, feature flags, canary/cohort runbooks, reconciliation scripts | Detect existing telemetry & runbooks | Customer-promise behavioral signals, pause/rollback criteria |
| **8. Repo memory & pruning cadence** | **Recommended** (ongoing habit) | Weekly 15-min review triage ("Twice Rule"), 4-rung Escalation Ladder, monthly `AGENTS.md` pruning | Document concise pointer or schedule note | Team retro ownership and pruning discipline |

## 2. Repository Archetypes & Proportionality

Adapt the adoption plan to the repository rather than forcing one layout:

- **Empty greenfield:** Establish minimal day-one foundations only (`README.md`, concise `AGENTS.md`, one verify command once stack is chosen, basic git hygiene). Do NOT generate 15 empty folders (`contracts/`, `docs/adr/`, `tests/protected/`) before code exists.
- **Early-stage app:** Reuse native stack/test runner, add concise `AGENTS.md` + unified `verify` target + lean PR template; keep governance lightweight until blast radius grows.
- **Established microservice / app:** Map existing modules and contracts, wire a single `verify` command, protect critical invariants & agent-routed docs with `CODEOWNERS` and main-baseline CI (adapted to the repo's CI host).
- **Polyglot monorepo:** Keep root `AGENTS.md` strictly as a short map routing to per-app/per-package local instructions (`apps/<name>/AGENTS.md` or `README.md`) and per-stack verify commands; scope initial adoption to high-churn or critical services first.
- **Legacy monolith:** Strictly incremental. Map the most-changed or highest-risk modules, preserve existing build/test behavior untouched, apply the **Extraction Rule** before refactoring mature code, and defer broad modernization or repo-wide rewrites. Never turn playground adoption into a refactoring project.
- **Already adopted:** Recognize existing conventions, detect drift or gaps (via `reflexive-doctor` logic), and propose only targeted upgrades—never duplicate or overwrite human-authored setup.

## 3. Non-Node.js Discovery Fallback

If `node` is unavailable in the environment, run these read-only commands (never printing `.env*` or secret files) to gather equivalent verified facts:

```bash
git status -sb 2>/dev/null; git rev-parse --short HEAD 2>/dev/null; git remote -v 2>/dev/null
ls -la
find . -maxdepth 3 -not -path '*/.git/*' -not -path '*/node_modules/*' -not -path '*/target/*' -not -path '*/vendor/*' -not -path '*/dist/*' -not -path '*/build/*' | head -n 200
```

Then read root manifests, `AGENTS.md`/`CLAUDE.md`, `Makefile`/`Taskfile.yml`, `CODEOWNERS`, and CI configs selectively.

## 4. Dynamic Interactive Questioning Rules

- **Never use a fixed questionnaire.** Generate questions strictly from unresolved unknowns discovered in Steps 2–3.
- **Never ask what the repo already answers** (stack, existing commands, CI provider, existing test runner).
- **Prioritize high-impact unknowns:**
  1. **Conflicting existing instructions:** When `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, or `CONTRIBUTING.md` disagree, ask which is authoritative.
  2. **Critical boundaries & business invariants:** Confirm which detected sensitive areas (payments, auth, migrations, tenant isolation, public APIs) carry irreversible blast radius.
  3. **Team & governance reality:** Solo developer vs multi-engineer team, owner handles for `CODEOWNERS`, and whether VCS plan supports branch rulesets/CODEOWNERS.
  4. **Adoption scope & effort budget:** Minimal day-one setup vs full protected CI + PR proof + boundary docs; for monorepos/monoliths, which pilot module(s) to target first.
  5. **Verification & local environment constraints:** Required services (Docker, DBs) or slow suites that should stay separated from fast local `verify`.
  6. **Greenfield stack decision (only if empty repo):** Ask whether to keep the foundation stack-agnostic for now or wire a specific language/build tool.
- **Every question must:**
  - Explain *why* it matters when non-obvious.
  - Offer concrete options with a `(Recommended)` default where appropriate.
  - Allow the user to reply `"unknown"` or `"defer"` without failing the session.

## 5. Gap Classification Taxonomy

| Category | Meaning | Affects Readiness? | Example |
| --- | --- | --- | --- |
| **`Blocking`** | Missing consequential decision or conflicting requirement that makes applying dependent steps unsafe | Forces `readiness: BLOCKED` while `OPEN` | Conflicting `AGENTS.md` vs `CLAUDE.md` with no authoritative winner; unconfirmed owner handles for `CODEOWNERS` enforcement; unclear scope on regulated/prod CI workflow edits |
| **`Resolvable`** | Missing capability the agent can safely build inside approved scope during `reflexive-setup` | Does **not** block (`READY` or `READY_WITH_WARNINGS`) | No `AGENTS.md` yet; existing `npm test` + `npm run lint` not wrapped in one `verify` command; missing PR template |
| **`Non-blocking`** | Minor deficiency or reversible assumption that does not prevent safe setup | Yields `READY_WITH_WARNINGS` while `OPEN` | Unverified Docker availability for optional integration tests; minor doc convention choice |
| **`Deferred`** | Valuable improvement needing longer-term engineering or org work beyond initial adoption | Does **not** block (`READY` / `READY_WITH_WARNINGS`) | Building characterization tests for a 200k-LOC legacy Java monolith; migrating from Jenkins to main-baseline overlay; setting up production behavioral alerts |
| **`Not applicable`** | Playbook practice that does not fit this repo's context | Does **not** block | GitHub Actions `protected-verify.yml` in a GitLab CI repo; multi-engineer principal separation in a solo developer repo (document solo compensations instead) |

### Handling Missing Capabilities Honestly

- Absence of an automated test suite is **not** automatically `Blocking`. Classify it as `Resolvable` (add a minimal smoke/build verify command now) + `Deferred` (add behavioral tests around critical paths incrementally).
- Never hide unresolved `Blocking` or `Deferred` gaps behind a clean `READY` or `completed` status.

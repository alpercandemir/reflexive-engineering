# Reflexive Engineering Repository Adoption Toolkit — Usage & Compatibility Guide

This repository ships a lightweight, portable **Repository Adoption Toolkit**—three focused open-standard Agent Skills (`reflexive-init`, `reflexive-setup`, `reflexive-doctor`) paired with two zero-dependency deterministic Node.js scripts—so engineering teams can establish and maintain the Reflexive Engineering playground inside any repository across **Claude Code**, **OpenAI Codex**, and **Google Antigravity**.

> **Repository adoption, not daily feature coding:** These skills establish and maintain your repository's Reflexive Engineering foundation (`AGENTS.md`, repeatable `verify` command, module boundaries, protected governance, and drift checks). They are explicitly guarded against triggering during normal feature development, bug fixes, or routine PR work.
>
> **Usable without installing skills:** Every artifact is plain Markdown and standard Git. You can copy [`templates/adoption-plan-template.md`](../../templates/adoption-plan-template.md) and the Starter Kit templates manually without installing any skill.

---

## 1. Architecture & Responsibilities

| Skill | Purpose | Modifies Repo Files? | Bundled Deterministic Helper |
| --- | --- | --- | --- |
| **`reflexive-init`** | Progressive repository discovery, readiness assessment, targeted contextual questions, gap classification, and actionable plan generation | **Analysis only** (writes `.reflexive/adoption-plan.md` only; never touches app code, build files, or CI) | `scripts/scan-repo.mjs` (bounded repo scanner, zero external deps; shell fallback without Node) |
| **`reflexive-setup`** | Revalidates approval & git drift, applies approved plan steps idempotently and non-destructively, adapts to native stack/CI, and verifies the resulting playground | **Yes** (strictly within approved plan steps; pauses on blockers) | Reuses repo's native `verify` command + `doctor-check.mjs` |
| **`reflexive-doctor`** | Read-only verification, drift detection, broken-link/bloat checks, CI tamper-resistance checks, and clearly separated semantic audit (no arbitrary maturity scores) | **No** (strictly read-only by default) | `scripts/doctor-check.mjs` (deterministic verifier, zero external deps; shell fallback without Node) |

### Single-Session Guided Setup OR Multi-Session Handoff

- **Guided single session:** Run `/reflexive-init` (or `$reflexive-init`). Review the generated `.reflexive/adoption-plan.md`, answer any high-impact questions, and explicitly approve the full plan (or specific independent safe steps). The agent records your approval and transitions directly into `reflexive-setup`, finishing with `reflexive-doctor` verification.
- **Cross-session / cross-agent handoff:** Run `/reflexive-init` in one session or tool (e.g., Claude Code), open a PR or review `.reflexive/adoption-plan.md` with your team, record approval (`approval_status: approved` or `partially_approved`, `approved_by`, `approved_at`), and run `$reflexive-setup` in a fresh session (e.g., Codex or Antigravity).

---

## 2. Installation (One Line — No Need to Clone This Repo)

For an overview of the workflow, see the [Agent Skills page in the playbook](https://alpercandemir.github.io/reflexive-engineering/skills/).

### Standard Open Skills Installer (`skills.sh`)

Install all three adoption skills (`reflexive-init`, `reflexive-setup`, `reflexive-doctor`) including their bundled `scripts/` and `references/`:

```bash
# Global install (recommended for adopting across multiple repositories)
npx skills add alpercandemir/reflexive-engineering -g

# Or project-local install inside a single repository
npx skills add alpercandemir/reflexive-engineering
```

Useful flags & native installers:
- Target a single agent harness: `-a claude-code`, `-a codex`, or `-a antigravity`
- Install a single skill: `--skill reflexive-init`, `--skill reflexive-setup`, or `--skill reflexive-doctor`
- **Claude Code native plugin (with built-in updates):**
  ```bash
  claude plugin install reflexive --marketplace alpercandemir/reflexive-engineering
  ```
- **OpenAI Codex native installer:**
  ```text
  $skill-installer install https://github.com/alpercandemir/reflexive-engineering
  ```

> **Transparent and non-destructive:** Installation copies only the skill directories (`reflexive-init/`, `reflexive-setup/`, `reflexive-doctor/`). It never overwrites your existing `AGENTS.md`, `CLAUDE.md`, `Makefile`, `CODEOWNERS`, or CI workflows, and never requires cloning the Reflexive Engineering website repository.

---

## 3. Adapting to Every Repository Archetype

The toolkit adapts to the repository rather than imposing a fixed folder tree or stack:

- **Empty greenfield:** Minimal day-1 setup (`README.md`, short `AGENTS.md`, `.gitignore`, optional `verify` command once stack is chosen). Zero premature empty folders.
- **Early-stage app:** Reuses native stack/test runner; adds concise `AGENTS.md`, unified `verify` command, and lean PR template.
- **Established microservice / app:** Maps real modules and critical boundaries, wires `verify`, and adapts `CODEOWNERS` + main-baseline CI to the repo's VCS/CI host.
- **Polyglot monorepo:** Keeps root `AGENTS.md` as a concise cross-stack router pointing to per-app/per-service local docs and scoped verify commands.
- **Legacy monolith:** Strictly incremental. Uses bounded progressive scanning (`--max-files`), targets actively changed or high-risk modules first, applies the **Extraction Rule** before future refactors, and **never** alters legacy production code or turns adoption into an uncontrolled rewrite.
- **Already adopted:** Recognizes existing practices regardless of naming (`CLAUDE.md`, `justfile`, GitLab `CODEOWNERS`, ArchUnit), detects drift via `reflexive-doctor`, and proposes only targeted upgrades.

---

## 4. Gap Classification, Readiness & Partial Progress

Every gap discovered by `reflexive-init` is recorded in `.reflexive/adoption-plan.md` with supporting evidence and one of five categories:

| Category | Meaning | Blocks Safe Adoption? |
| --- | --- | --- |
| **`Blocking`** | Missing consequential decision or conflicting instruction that makes dependent steps unsafe | Yes (`readiness: BLOCKED` while `OPEN`) — independent unblocked steps may still run under `partially_approved` |
| **`Resolvable`** | Missing capability the agent can safely build inside approved scope (e.g., `AGENTS.md`, `verify` wrapper) | No |
| **`Non-blocking`** | Minor deficiency or accepted reversible assumption | No (`readiness: READY_WITH_WARNINGS`) |
| **`Deferred`** | Improvement needing longer-term engineering or org work (e.g., legacy characterization tests, DevOps CI migration) | No (tracked explicitly, never hidden) |
| **`Not applicable`** | Playbook practice that does not apply (e.g., GitHub Actions on a GitLab repo; multi-engineer principal separation on a solo repo) | No (compensated honestly) |

---

## 5. Cross-Agent Compatibility & Honest Limitations

One canonical implementation lives under `.agents/skills/<name>/SKILL.md` following the open [`agentskills.io`](https://agentskills.io) standard. Platform adapters add only discovery and explicit-invocation guards—zero duplicated workflow logic.

| Agent Host | Discovery Path | Invocation | Explicit-Only Control | Interactive Questions | Runtime Status (2026-12-06) |
| --- | --- | --- | --- | --- | --- |
| **Google Antigravity** | `.agents/skills/<name>/SKILL.md` (workspace) or `~/.gemini/config/skills/` (global) | `/reflexive-init`, `/reflexive-setup`, `/reflexive-doctor` | Negative-trigger description + in-skill scope/authorization guard *(no frontmatter flag yet)* | Native `ask_question` (fallback: numbered Markdown) | **Live PASS** (E2E lifecycle + showcase doctor + trigger checks verified in isolated non-interactive runs; interactive UI prompt untested live) |
| **OpenAI Codex** | `.agents/skills/<name>/SKILL.md` + `agents/openai.yaml` | `$reflexive-init`, `$reflexive-setup`, `$reflexive-doctor` | `policy.allow_implicit_invocation: false` in `agents/openai.yaml` | Native `request_user_input` when supported (fallback: numbered Markdown) | **Static PASS**; live CLI run (`codex-cli 0.169.0`) blocked by host ChatGPT usage limit |
| **Claude Code** | `.claude/skills/<name>/SKILL.md` (thin generated adapter) or `.claude-plugin/` plugin | `/reflexive-init`, `/reflexive-setup`, `/reflexive-doctor` | `disable-model-invocation: true` in `.claude/skills/` | Native `AskUserQuestion` (fallback: numbered Markdown) | **Static PASS**; live CLI run blocked on this host by Node.js v26 `SlowBuffer` startup crash (requires Node 20/22) |

### Explicit Limitations

- **Skills are guidance, not a security wall:** Real enforcement lives in OS/container sandboxes, scoped VCS tokens lacking `workflows: write`, `CODEOWNERS`, server-side Branch Rulesets, and protected CI.
- **No Node.js in target environment:** `scan-repo.mjs` and `doctor-check.mjs` require only standard Node.js 22+ with zero npm packages. When Node.js is absent, each skill includes a documented read-only shell fallback.
- **Mechanical vs. semantic verification:** `doctor-check.mjs` proves structural hygiene and drift signals; it never assigns maturity scores or claims structural checks guarantee bug-free software.

---

## 6. Standalone Script Usage (Optional CI Integration)

Because both helper scripts are zero-dependency Node.js files, teams can also run them directly from the command line or CI:

```bash
# Progressive read-only repository scan
node .agents/skills/reflexive-init/scripts/scan-repo.mjs . --summary

# Read-only deterministic playground & drift verification (exits 1 on FAIL; add --strict to fail on WARN)
node .agents/skills/reflexive-doctor/scripts/doctor-check.mjs .
```

---

## 7. Maintaining the Toolkit in This Repository

- Edit canonical skill workflows only under `.agents/skills/<name>/`.
- Regenerate thin Claude Code adapters with `make sync-skills` (`node scripts/sync-skill-adapters.mjs`).
- Validate skills, adapters, plugin manifests, example plans, and run all automated scenario tests with `make verify` (or `make verify-skills` + `make test`).
- See worked adoption plans under [`docs/skills/examples/README.md`](examples/README.md) and evaluation results in [`docs/skills/evals/adoption-evals.md`](evals/adoption-evals.md).

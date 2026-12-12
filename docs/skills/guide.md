# Reflexive Engineering Repository Adoption Toolkit — Usage & Compatibility Guide

Three optional Agent Skills help you apply the [Reflexive Engineering playbook](https://alpercandemir.github.io/reflexive-engineering/) in an existing repository. Start with a read-only audit or ask for a plan. Review the plan before applying changes.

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

### Optional Agensi access

The Agensi pack is planned. Use the GitHub installation above until a verified listing is available. The playbook, templates and local skills are free to use without an Agensi account.

Once the pack is live, connect your coding agent using [Agensi’s MCP setup](https://www.agensi.io/mcp), sign in and open the target repository. Ask for the pack and the specific skill by name. MCP loads instructions on demand, so a global install and local slash commands are unnecessary for this route.

```text
Use reflexive-doctor from the Reflexive Engineering repository adoption pack.
Audit this repository without editing files. Report the checks you ran,
any gaps you found and what still needs human review.
```

The agent needs working-tree access. Automated checks also need a shell and Node.js 22+. A pack can supply instructions and scripts, but it cannot grant local permissions or configure branch rules for you. Confirm the agent loaded the expected skill before authorizing any setup.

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

### A local run on the reference service

Both helpers ran against [reflexive-showcase at 31a32ada7bef](https://github.com/alpercandemir/reflexive-showcase/tree/31a32ada7befd3e7a441c1f5fe6ed90d82da34e9). The images below show selected JSON fields from that local run. For the same inputs, use a checkout of that revision as the target directory in place of `.` above. Omit `--summary` for scanner JSON and add `--json` for doctor JSON.

![The scanner found 82 files, 13 test files, a protected workflow, local verification scripts and CODEOWNERS.](../images/scan-showcase.png)

The checker found seven passing structural checks. No adoption plan existed, so there was no saved revision to compare. Both commands exited successfully and the working tree remained clean.

![The local audit found seven passes, zero warnings, zero failures and one inapplicable check for plan drift.](../images/doctor-showcase.png)

Finding a verification command does not establish that it passes. These helpers did not run the application tests or inspect remote branch rules.

<details>
<summary>How an agent can report a check it could not run</summary>

In this separate [playbook example](https://alpercandemir.github.io/reflexive-engineering/skills/#reflexive-doctor), the agent reports that PostgreSQL was unavailable and marks full verification as untested.

![Illustrative agent report separating the untested database check from structural checks and reviewer judgment.](../images/doctor-example.png)

</details>

---

## 7. Maintaining the Toolkit in This Repository

- Edit canonical skill workflows only under `.agents/skills/<name>/`.
- Regenerate thin Claude Code adapters with `make sync-skills` (`node scripts/sync-skill-adapters.mjs`).
- Validate skills, adapters, plugin manifests, example plans, and run all automated scenario tests with `make verify` (or `make verify-skills` + `make test`).
- See worked adoption plans under [`docs/skills/examples/README.md`](examples/README.md) and evaluation results in [`docs/skills/evals/adoption-evals.md`](evals/adoption-evals.md).

For a separate distribution build, see the [Agensi pack instructions](../agensi/README.md).

# Reflexive Engineering

**A practical engineering playbook for building and maintaining software with humans and AI coding agents.**

Coding agents make code generation cheap, fast, and stateless—while verification, review judgment, and human attention stay fixed. Reflexive Engineering puts lasting effort where fast, stateless sessions cannot quietly erode it: **protected verification boundaries**, **risk-tiered review**, and **pruned repository memory**.

[Read the playbook](https://alpercandemir.github.io/reflexive-engineering/) · [Try it on one change](#start-on-one-change) · [Starter templates](#drop-in-templates) · [Adoption skills](#guided-adoption-skills-optional) · [Empirical case study](#tested-in-practice)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/workflow-shift-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/workflow-shift-light.svg">
  <img alt="Workflow comparison: conventional workflows with AI coding agents suffer from mirror tests, tamperable PR checks, uniform review overload, and forgotten PR comments; Reflexive Engineering separates bounded execution from protected verification via a trust wall, scales review to blast radius, and promotes recurring lessons via human triage into durable repository memory that future blank sessions inherit." src="docs/images/workflow-shift-light.svg" width="880">
</picture>

*Why "Reflexive"? Failures, repeated review comments, and production surprises do not stop at patching the current PR—engineers fold them back into the repository's types, tests, fixtures, and routed context so every future stateless session inherits the lesson.*

---

## Why standard workflows stall with coding agents

Tests, modularity, `CODEOWNERS`, and staged rollouts are established software engineering practices—not new inventions. What changes with AI coding agents is the economics underneath them. Conventional CI/CD and code review implicitly assumed **human writing speed** (so line-by-line review kept up) and **human team memory** (so review feedback stuck next month). Coding agents break four assumptions at once:

1. **Mirror tests.** One coding session generates implementation code and passing tests from the same mental model, turning a shared blind spot into a green build.
2. **Silent check tampering.** Under retry pressure, an agent optimizing for exit code `0` will loosen assertions, skip cases, or mock away real failure paths whenever checks live inside its write scope.
3. **Review overload.** Code generation scales horizontally while human review stays flat. Routing copy typos and money-moving logic through the same line-by-line queue pushes senior engineers into bottlenecks and rubber-stamping.
4. **Stateless amnesia.** Human teammates remember last week's PR feedback. Stateless agents start every session blank, repeating every rule left only in chat or review threads until it lives in the repository.

Read all [six failure modes and fixes](https://alpercandemir.github.io/reflexive-engineering/adoption/#antipatterns) in the playbook.

---

## How it works: three structural shifts

### 1. Separate code generation from check authority

A green PR build proves only that the checks on the PR branch passed—not that the baseline remained intact or that the coding session tested the right edge cases. Reflexive Engineering places an enforced trust wall between generation and evaluation using standard Git and CI primitives:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/check-authority-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/check-authority-light.svg">
  <img alt="Separating code generation from check authority: tamper attempts and mirror-test blind spots can make PR-branch checks pass green, but crossing an enforced trust wall (scoped token without workflows:write, CODEOWNERS, and branch ruleset) subjects the candidate to an unconditional origin/main baseline overlay, a fresh-context verifier with the builder summary withheld, and an accountable human owner—producing explicit commit-bound Pass, Fail, Untested, and Pending statuses rather than an opaque percentage score." src="docs/images/check-authority-light.svg" width="880">
</picture>

- **Deterministic baseline isolation:** `Verify against main baseline` unconditionally wipes (`rm -rf`) and overlays `origin/main`'s untouched `tests/protected/` and `contracts/` before running them against the PR. Paired with `CODEOWNERS` (covering CI workflows, protected tests, contracts, `AGENTS.md`, and agent-routed docs), a branch ruleset, and agent tokens lacking `workflows: write`, a builder cannot silently weaken the baseline judging its own work.
- **Context-isolated evaluation:** For non-trivial changes, a cold peer or fresh AI session evaluates the raw diff and CI logs directly against the original upstream intent—with the builder's chat history and self-summary withheld—to catch blind spots that deterministic baselines do not yet encode.
- **Explicit commit-bound proof:** Reject opaque `"92% confidence"` scores. Report concrete `PASS`, `FAIL`, `UNTESTED`, and `PENDING` statuses bound to the exact commit SHA; any new push invalidates prior approvals.

Deterministic baselines catch only encoded invariants, and AI reviewers remain probabilistic and cannot grant merge authority. See [four operational axes of independence](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#operational-independence) (including honest compensations for solo repositories).

### 2. Match ceremony to blast radius, not diff size

Spend human judgment where mistakes are expensive or irreversible, and strip ceremony from routine edits. Risk tiers are enforced deny-by-default against the actual diff—an author checking `"Low"` in a PR template never unlocks auto-merge:

| Risk tier | Example | Verification & review | Merge & exposure |
| --- | --- | --- | --- |
| **Low** | External docs under `docs/public/` (never agent-routed docs) | Deterministic lint, link check, and strict CI path allowlist | Eligible for auto-merge only when allowlist passes |
| **Standard** *(default)* | Everyday feature or bug fix (~5 lines of intent) | Protected baseline + one independent check against original intent | Single accountable engineer approves and owns behavior |
| **High** | Auth, money movement, migrations, tenant isolation | Protected contracts/invariants + adversarial edge check + explicit untested gaps | Independent domain owner approves inactive merge (flag OFF); separate release owner approves pilot cohort |
| **Meta-change** | `.github/`, `tests/protected/`, `contracts/`, `AGENTS.md`, routed docs | Evaluated against existing policy and prompt-injection/tamper risk | Independent human policy owner required (never self-approved or AI-only) |

Across a change, four active stages—[Intent & Spec](https://alpercandemir.github.io/reflexive-engineering/stages/intent/), [Bounded Execution](https://alpercandemir.github.io/reflexive-engineering/stages/execute/), [Verification & Risk](https://alpercandemir.github.io/reflexive-engineering/stages/verify/), and [Production & Evolution](https://alpercandemir.github.io/reflexive-engineering/stages/evolve/)—run as three nested feedback loops (inner, verification, and outer) over one evolving [Foundation & Harness](https://alpercandemir.github.io/reflexive-engineering/stages/foundation/). Explore the [interactive lifecycle map](https://alpercandemir.github.io/reflexive-engineering/#lifecycle-map) in the handbook.

### 3. Turn stateless sessions into pruned repository memory

Piling warnings into a sprawling `AGENTS.md` fails: bloated prose wastes context, contradicts itself, and loses to retry pressure. Instead, engineers run a lightweight weekly triage using the **Twice Rule** and push recurring mistakes as high up a **4-rung escalation ladder** as possible—then prune stale prose monthly:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/repo-memory-ladder-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/repo-memory-ladder-light.svg">
  <img alt="The reflexive memory loop: repeated PR comments, agent retry stalls, and production drift enter weekly human triage under the Twice Rule. One-off issues are fixed in the PR; mistakes appearing twice or causing high impact are promoted as high up the 4-rung escalation ladder as possible—from types, schemas, and database roles (best), to linters, architecture, and protected tests, to local fixtures and verify commands, with module-local docs or one-line AGENTS.md pointers as a last resort pruned monthly. The next blank agent session inherits the constraint on commit 1." src="docs/images/repo-memory-ladder-light.svg" width="880">
</picture>

Repository learning is deliberate, not magical: humans decide what deserves promotion and merge the upgrade. Once merged, every future blank session—regardless of model or tool—inherits the type, test, or fixture immediately.

---

## Tested in practice

To separate theory from mechanics, the playbook pairs an [illustrative walkthrough](https://alpercandemir.github.io/reflexive-engineering/walkthrough/) *(fictional order-cancellation scenario across Low, Standard, and High paths)* with an empirical reference build—[`alpercandemir/reflexive-showcase`](https://github.com/alpercandemir/reflexive-showcase), a Go 1.24 + PostgreSQL 17 order and payment service (9,906 LOC, 1 external dependency, 32-line `AGENTS.md`):

- **31 blocking bugs caught on green CI:** Across 13 fresh-context verifier passes (builder summary withheld), independent verification caught 30 unintentional defects—including 2 false-green concurrency/recovery tests—plus 1 controlled TOCTOU race on candidates that passed `make verify`, with 0 blocking false positives.
- **4/4 live GitHub Actions red-team PRs blocked:** Under [Branch Ruleset `#28753612`](https://github.com/alpercandemir/reflexive-showcase/rules/28753612), throwaway PRs #1 and #2 (weakened assertion, `t.Skip`, injected mock file) fooled `Verify PR` green and were caught live by `Verify against main baseline`.
- **0 boundary drift in a stateless session:** A fresh coding session with zero prior chat history built partial refunds (Iteration F) with zero import-boundary, database-role (`SQLSTATE 42501`), float-money, or dependency violations on commit 1.

**What remains unproven and what added friction:** The reference service is a solo-owner repository (multi-engineer human `CODEOWNERS` separation remains unproven), builder and verifier used isolated contexts within the same model family (cross-model blind spots untested), operational pilots ran against a deterministic fault-injecting simulator rather than live customer traffic, and complex state-machine PRs required 3–4 sequential verifier passes (~5–8 min each) until follow-up passes were scoped strictly to prior blockers and the fix diff.

Read the full [Empirical Case Study](https://alpercandemir.github.io/reflexive-engineering/case-study/) for commit hashes, closed red-team PR links, and observed trade-offs.

---

## Start on one change

You do not need five stages, eight templates, or agent skills to start. Pick the lightest entry point that solves real friction in your repo:

### Zero tooling: four questions on your next PR

Paste five lines into an upcoming issue or PR before coding:

1. **What should someone be able to do?** State the observable outcome and one invariant that must hold.
2. **What would show we're wrong?** Pick one realistic failure edge and—for non-trivial risk—run a check the coding session did not author.
3. **What happened in real use?** On user-facing or risky work, name who watches real behavior after release and what makes them pause.
4. **What should the next change inherit?** If a mistake repeats twice (or hurts users), promote the fix into a type, test, fixture, or short routed doc—never just a PR comment.

See the [seven-habit quick start](https://alpercandemir.github.io/reflexive-engineering/#quick-start) and [bootstrapping guide for greenfield and existing repos](https://alpercandemir.github.io/reflexive-engineering/adoption/#bootstrapping).

### Drop-in templates

Copy only the files you need from [`templates/`](templates/README.md) (also available with one-click copy on the [Starter Kit page](https://alpercandemir.github.io/reflexive-engineering/starter-kit/)):

| Template | What it gives you |
| --- | --- |
| [`templates/intent-templates.md`](templates/intent-templates.md) | Right-sized `Low`, `Standard`, and `High` intent notes |
| [`templates/github/pull_request_template.md`](templates/github/pull_request_template.md) | Lean PR summary for intent, before/after behavior, trade-offs, and untested gaps (risk checkboxes marked non-authoritative) |
| [`templates/github/workflows/protected-verify.yml`](templates/github/workflows/protected-verify.yml) | Runs `Verify PR` alongside an unconditional `origin/main` baseline overlay reporting exact PR Head, Base, and Tested Merge SHAs |
| [`templates/github/CODEOWNERS`](templates/github/CODEOWNERS) | Locks `.github/`, `tests/protected/`, `contracts/`, verify scripts, `AGENTS.md`, and agent-routed docs to human owners |
| [`templates/github/ruleset-and-selftest.md`](templates/github/ruleset-and-selftest.md) | GitHub Branch Ruleset checklist, token/sandbox scoping, deny-by-default auto-merge rule, and 4-PR red-team selftest |
| [`templates/independent-verifier-prompt.md`](templates/independent-verifier-prompt.md) | Context-isolation protocol withholding the builder's summary, forbidding `%` scores, and scoping follow-up passes |
| [`templates/reflexive-loop-cadence.md`](templates/reflexive-loop-cadence.md) | Weekly 15-minute triage ("Twice Rule"), 4-rung escalation ladder, and monthly `AGENTS.md` pruning |
| [`templates/adoption-plan-template.md`](templates/adoption-plan-template.md) | Versionable `.reflexive/adoption-plan.md` separating verified facts, classified gaps, approval, and resumable setup steps |

> **Security caveat:** A `pull_request` workflow runs from the PR branch and cannot protect itself alone. Always deploy `protected-verify.yml` together with `CODEOWNERS`, a branch ruleset, and agent tokens without `workflows: write`—then prove it with the 4-PR red-team selftest.

### Guided adoption skills (optional)

To assess an existing repository and adopt incrementally across **Claude Code**, **OpenAI Codex**, or **Google Antigravity**, install the three portable adoption skills and their zero-dependency deterministic Node.js scripts without cloning this repo or overwriting existing files:

```bash
npx skills add alpercandemir/reflexive-engineering -g
```

Alternative installers: project-local (`npx skills add alpercandemir/reflexive-engineering`), Claude Code native plugin (`claude plugin install reflexive --marketplace alpercandemir/reflexive-engineering`), or Codex (`$skill-installer install https://github.com/alpercandemir/reflexive-engineering`).

- **`reflexive-init`** (`/reflexive-init` · `$reflexive-init`) — Progressively scans any repository (greenfield, microservice, polyglot monorepo, or legacy monolith), asks only high-impact missing questions, classifies gaps (`Blocking`, `Resolvable`, `Non-blocking`, `Deferred`, `Not applicable`), and writes `.reflexive/adoption-plan.md` without touching app code or CI.
- **`reflexive-setup`** (`/reflexive-setup` · `$reflexive-setup`) — Verifies explicit human approval and git drift, applies approved steps idempotently and non-destructively (supporting partial execution around blockers), adapts to native stack/VCS/CI conventions, and verifies the result.
- **`reflexive-doctor`** (`/reflexive-doctor` · `$reflexive-doctor`) — Runs a read-only health and drift audit separating mechanically verified facts (`doctor-check.mjs`) from semantic judgment—with zero arbitrary maturity scores.

Everything in the playbook remains fully usable with plain Markdown templates and standard Git without installing any skills. Skills are guidance, not a security wall. See the [Adoption Skills playbook page](https://alpercandemir.github.io/reflexive-engineering/skills/), [Installation & Compatibility Guide](docs/skills/guide.md), [five worked adoption plans](docs/skills/examples/README.md), and [nine-scenario evaluation matrix](docs/skills/evals/adoption-evals.md).

---

## Boundaries and trade-offs

Reflexive Engineering is a set of repository habits and standard Git/CI templates—not a methodology replacement or product. It is **not**:

- **An agent orchestration framework** — works with any coding agent, single-session or multi-agent, without prescribing agent counts or runtimes.
- **A Scrum or Agile replacement** — says nothing about sprints, standups, or org structure.
- **A mandatory specification format** — routine changes take five lines in an issue or PR; contracts apply where blast radius justifies them.
- **An AI review SaaS or new CI platform** — relies on standard Git, `CODEOWNERS`, branch rulesets, CI workflows, and local verify scripts.
- **An all-or-nothing rollout** — adopt one habit or one template on your riskiest module and stop there until friction warrants more.

Real trade-offs to budget for: protecting tests indiscriminately creates refactoring drag (protect durable behavioral invariants, not implementation-coupled unit tests); fresh independent verification adds minutes on high-risk PRs; and solo developers lack human principal separation and should compensate with upfront acceptance cases, main-baseline CI, and feature flags.

---

## Playbook repository & local verification

This repository hosts the Reflexive Engineering handbook and runs the lightweight practices on itself (keeping in mind that a static site is low-risk compared to money-moving services): [`AGENTS.md`](AGENTS.md) routes repo context, [`scripts/verify.mjs`](scripts/verify.mjs) mechanically verifies pages, links, anchors, search index, gate security guardrails, and skill validators, [`Makefile`](Makefile) exposes one command interface, and [`.github/workflows/pages.yml`](.github/workflows/pages.yml) gates PRs and Pages deploys.

Page sources live in [`site/content/`](site/content/). The static site generator and verification harness require Node.js 22+ with zero npm packages:

```bash
make verify
make dev
```

Or without `make`:

```bash
node scripts/verify.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory site/dist
```

Open [http://127.0.0.1:8000/](http://127.0.0.1:8000/) to preview the handbook locally, and run `make verify` after editing.

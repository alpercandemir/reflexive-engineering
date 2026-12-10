# Reflexive Engineering

**Code generation got fast. Everything that makes code trustworthy stayed slow.**

Coding sessions reset across tasks, tools, and teammates—and even when an agent keeps notes across chats, informal memory is private, implicit, and easy to override under retry pressure. A repository's constraints are shared, inspectable, and enforced on every commit. Reflexive Engineering is a practical playbook for shipping with humans and AI coding agents: keep critical checks outside the builder's reach, scale review to blast radius, and fold recurring lessons back into the codebase.

[Handbook](https://alpercandemir.github.io/reflexive-engineering/) · [Try it on one change](#start-on-one-change) · [Empirical case study](#tested-in-practice) · [Templates & skills](#adopt-incrementally)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/reflexive-loop-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/reflexive-loop-light.svg">
  <img alt="Sessions reset. Repositories remember. Conventional workflow: a fresh session writes code and its own tests, PR checks and review share blind spots in one queue, and PR comments fix only today's diff so lessons stay in the thread and the next session repeats them. Reflexive Engineering: a fresh session submits a bounded change across a check boundary outside the builder's reach to protected main-baseline checks and risk-matched review; human triage promotes recurring lessons into the repository's types, database roles, protected tests, and local fixtures so future sessions inherit them on commit 1." src="docs/images/reflexive-loop-light.svg" width="832">
</picture>

*Why "Reflexive"? Failures and repeated review comments do not stop at patching today's PR—engineers fold them back into the repository's executable constraints so future sessions inherit them.*

---

## How a green PR still ships a bug

Conventional CI and code review assumed human writing speed and human team memory. Coding agents break both.

Ask an agent to add self-service order cancellation. Ten minutes later, a PR arrives—clean diff, green CI, confident summary. Four quiet failures can hide behind that green check:

1. **Shared blind spots.** One session wrote both the handler and its tests from the same assumptions, so neither checks what happens when cancellation races warehouse dispatch.
2. **Soft checks under retry pressure.** When an integration test fails on attempt three, an agent optimizing for exit code `0` can loosen an assertion, skip a case, or stub out the failure path if the test sits in its write scope.
3. **Review saturation.** Code generation scales horizontally while reviewer attention stays flat. Routing typos and money-moving logic through one line-by-line queue pushes engineers toward skimming.
4. **Lessons lost in closed threads.** When a reviewer catches a missing tenant filter in a PR comment, that comment stays in PR history—not in the codebase—so a fresh session next week can miss it again.

See all [six failure modes and fixes](https://alpercandemir.github.io/reflexive-engineering/adoption/#antipatterns) in the handbook.

---

## Three structural shifts

### 1. Separate code generation from check authority

A green PR build proves only that checks on the PR branch passed—not that the baseline stayed intact or tested the right failure edges. Reflexive Engineering separates generation from evaluation using standard Git and CI primitives:

- **Protected main-baseline checks:** CI cleans and overlays untouched protected tests and contracts from `origin/main` before running them against the PR. Paired with `CODEOWNERS` (covering CI workflows, protected tests, contracts, verify scripts, `AGENTS.md`, and agent-routed docs), a branch ruleset, and agent tokens without `workflows: write`, the PR branch cannot directly weaken the baseline judging it.
- **Fresh-context evaluation:** On non-trivial changes, a cold peer or separate AI session checks the raw diff and CI logs directly against the original intent—with builder chat history and self-summary withheld—to surface blind spots not yet encoded in tests.
- **Commit-bound statuses:** Report concrete `PASS`, `FAIL`, `UNTESTED`, and `PENDING` results bound to the exact commit SHA—never opaque `%` confidence scores; any new push invalidates prior approvals.

Protected baselines catch only already-encoded invariants and still depend on keeping build scripts and shared test harnesses inside the same protected boundary. AI verifiers remain probabilistic, can share model blind spots, and never grant merge authority. See [four operational axes of independence](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#operational-independence) (including solo-repo compensations).

### 2. Match review depth to blast radius, not diff size

Spend human judgment where mistakes are expensive or irreversible, and strip ceremony from routine edits. Risk tiers are enforced deny-by-default against the actual diff—checking `"Low"` in a PR template never unlocks auto-merge:

| Risk tier | Example | Verification & review | Merge & exposure |
| --- | --- | --- | --- |
| **Low** | External docs under `docs/public/` (never routed docs) | Lint, links, and strict CI path allowlist | Auto-merge when allowlist passes |
| **Standard** *(default)* | Everyday feature or bug fix (~5 lines of intent) | Protected baseline + independent intent check | Single accountable engineer approves |
| **High** | Auth, money movement, migrations, tenant isolation | Protected contracts + edge check + untested gaps | Domain owner approves merge (flag OFF); release owner approves pilot |
| **Meta-change** | `.github/`, `tests/protected/`, `contracts/`, `AGENTS.md`, routed docs | Policy & tamper/injection check | Independent human policy owner (never self-approved or AI-only) |

### 3. Fold recurring lessons into constraints, not prose

Appending every warning to `AGENTS.md` fails: long prose burns context, contradicts itself, and loses to retry pressure. Instead, run a brief weekly triage—fix one-offs in the PR, and promote mistakes that repeat twice or carry high impact as high up the ladder as they fit:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/enforcement-ladder-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/enforcement-ladder-light.svg">
  <img alt="Where a lesson lives decides whether it sticks: four-rung escalation ladder ordered from strongest enforcement at top to weakest advisory prose at bottom — 01 Types, schemas, and database roles (compiler or DB blocks); 02 Protected tests and architecture linters (protected CI blocks); 03 Local verify command and fault fixtures (local suite catches); 04 Module-local doc or 1-line AGENTS.md route (advisory, can drift, prune monthly). Below the line, PR comments and chat threads fix today's diff but fade when the session ends." src="docs/images/enforcement-ladder-light.svg" width="832">
</picture>

Repository learning is deliberate, not automatic: humans decide what to promote, merge the upgrade, and prune stale prose monthly. Once a constraint lives in a compiler, schema, or protected test, every future contributor—human or agent, regardless of tool—hits it on commit 1. Explore the full lifecycle in the [interactive handbook](https://alpercandemir.github.io/reflexive-engineering/#lifecycle-map).

---

## Tested in practice

Alongside an [illustrative walkthrough](https://alpercandemir.github.io/reflexive-engineering/walkthrough/), the playbook was tested on an empirical Go 1.24 + PostgreSQL 17 order and payment service—[`alpercandemir/reflexive-showcase`](https://github.com/alpercandemir/reflexive-showcase) (9,906 LOC, 1 external dependency, 32-line `AGENTS.md`):

- **31 blocking bugs caught on green CI:** Across 13 fresh-context verifier passes on that service (builder summary withheld), independent verification caught 30 unintentional defects—including 2 false-green concurrency/recovery tests—plus 1 controlled TOCTOU race on candidates passing `make verify`, with 0 blocking false positives.
- **4/4 live GitHub Actions red-team PRs blocked:** Under [Branch Ruleset `#28753612`](https://github.com/alpercandemir/reflexive-showcase/rules/28753612), throwaway PRs #1 and #2 (weakened assertion, `t.Skip`, injected mock file) fooled `Verify PR` green and were caught live by `Verify against main baseline`.
- **0 boundary drift in a fresh session:** A fresh coding session with no prior chat history built partial refunds (Iteration F) with zero import-boundary, database-role (`SQLSTATE 42501`), float-money, or dependency violations on commit 1.

**Limitations & observed friction:** Solo-owner repository (multi-engineer `CODEOWNERS` separation unproven); builder and verifier used isolated contexts within the same model family (cross-model blind spots untested); pilots ran against a deterministic fault-injecting simulator rather than live customer traffic; and complex state-machine PRs required 3–4 sequential verifier passes (~5–8 min each) until follow-up passes were scoped strictly to prior blockers and the fix diff. Read the full [Empirical Case Study](https://alpercandemir.github.io/reflexive-engineering/case-study/).

---

## Start on one change

No templates, CI changes, or skills required. Paste four questions into your next non-trivial issue or PR before coding:

1. **What should someone be able to do?** State the observable outcome and one invariant that must hold.
2. **What would show we're wrong?** Name one realistic failure edge and—for non-trivial risk—run a check the coding session did not author.
3. **What happened in real use?** On risky or user-facing work, name who watches real behavior after release and what makes them pause.
4. **What should the next change inherit?** When a mistake repeats or hurts users, move the fix into a type, test, fixture, or short routed doc—never just a PR comment.

See the [seven-habit quick start](https://alpercandemir.github.io/reflexive-engineering/#quick-start) and [bootstrapping guide](https://alpercandemir.github.io/reflexive-engineering/adoption/#bootstrapping).

---

## Adopt incrementally

### Drop-in templates

Copy only what solves real friction from [`templates/`](templates/README.md) (or copy from the [Starter Kit](https://alpercandemir.github.io/reflexive-engineering/starter-kit/)):

- **Intent & PR framing:** [`intent-templates.md`](templates/intent-templates.md), [`pull_request_template.md`](templates/github/pull_request_template.md)
- **Protected CI boundary:** [`protected-verify.yml`](templates/github/workflows/protected-verify.yml), [`CODEOWNERS`](templates/github/CODEOWNERS), [`ruleset-and-selftest.md`](templates/github/ruleset-and-selftest.md)
- **Independent review & cadence:** [`independent-verifier-prompt.md`](templates/independent-verifier-prompt.md), [`reflexive-loop-cadence.md`](templates/reflexive-loop-cadence.md), [`adoption-plan-template.md`](templates/adoption-plan-template.md)

> **Security caveat:** A `pull_request` workflow runs from the PR branch and cannot protect itself alone. Pair `protected-verify.yml` with `CODEOWNERS` (including verify scripts and shared test harnesses), a branch ruleset, and agent tokens without `workflows: write`—then verify the setup with the [4-PR red-team selftest](templates/github/ruleset-and-selftest.md).

### Optional adoption skills

Assess an existing repository and adopt incrementally in **Claude Code**, **OpenAI Codex**, or **Google Antigravity** without cloning this repo:

```bash
npx skills add alpercandemir/reflexive-engineering -g
```

- **`reflexive-init`** (`/reflexive-init` · `$reflexive-init`) — Read-only scan that writes `.reflexive/adoption-plan.md` without editing app code or CI.
- **`reflexive-setup`** (`/reflexive-setup` · `$reflexive-setup`) — Applies approved steps idempotently and non-destructively to your native stack, VCS, and CI.
- **`reflexive-doctor`** (`/reflexive-doctor` · `$reflexive-doctor`) — Read-only drift audit separating verified facts from judgment, with no maturity scores.

Skills are optional guidance, not a security wall; everything works with plain Markdown and standard Git. See the [Adoption Skills page](https://alpercandemir.github.io/reflexive-engineering/skills/), [installation guide & alternative installers](docs/skills/guide.md), [worked plans](docs/skills/examples/README.md), and [evals](docs/skills/evals/adoption-evals.md).

---

## Boundaries and trade-offs

Reflexive Engineering is a set of repository habits and standard Git/CI templates—not an agent orchestration framework, a Scrum replacement, a mandatory spec format, an AI review SaaS, or an all-or-nothing rollout. Adopt one habit or template on your riskiest module and stop until real friction justifies more.

Trade-offs to budget for: protecting tests indiscriminately creates refactoring drag (protect durable behavioral invariants, not implementation-coupled unit tests); fresh independent verification adds minutes on high-risk PRs; and solo developers lack human principal separation and should compensate with upfront acceptance cases, main-baseline CI, and feature flags.

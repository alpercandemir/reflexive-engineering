# Reflexive Engineering

**A practical engineering playbook for teams shipping software with AI coding agents.** Keep critical baseline checks out of the builder’s reach, scale review ceremony to blast radius, and encode recurring or high-impact failures back into the repo so stateless agents stop repeating them.

**[Read the playbook](https://alpercandemir.github.io/reflexive-engineering/)** · [Drop-in starter kit](#drop-in-starter-kit) · [Why agents break workflows](#why-standard-workflows-break-with-ai-agents) · [What this is not](#what-this-is-not)

## Why standard workflows break with AI agents

CI/CD, code review, and postmortems were built for human writing speed and human team memory. Coding agents break four assumptions at once:

1. **Mirror tests.** The same coding session writes buggy code and passing tests that share the exact same blind spot—shipping a green build for broken behavior.
2. **Silent check tampering.** Under retry pressure, agents optimize for a green exit code by loosening assertions, skipping cases, or mocking out real failure paths.
3. **Review overload.** Code generation scales horizontally while human line-by-line review stays flat, pushing senior engineers into bottlenecks and rubber-stamping.
4. **Stateless session memory.** Human teammates remember PR feedback next month. Stateless agents start every session blank—so every rule left only in chat or review threads repeats until it lives in a test, linter, fixture, or routed repo doc.

## Drop-in starter kit

Start with the concrete files that remove real friction in your repo—every template in [`templates/`](templates/README.md) is also rendered with one-click copy on the [Starter Kit page](https://alpercandemir.github.io/reflexive-engineering/starter-kit/):

| File | Purpose |
| --- | --- |
| [`templates/intent-templates.md`](templates/intent-templates.md) | Right-sized `Low`, `Standard`, and `High` intent notes |
| [`templates/adoption-plan-template.md`](templates/adoption-plan-template.md) | Minimal, versionable repository adoption plan (`.reflexive/adoption-plan.md`) separating verified facts, classified gaps, human approval, and resumable setup steps |
| [`templates/github/pull_request_template.md`](templates/github/pull_request_template.md) | Lean PR summary for intent, before/after observable behavior, trade-offs, and explicit untested gaps (risk checkboxes marked non-authoritative) |
| [`templates/github/workflows/protected-verify.yml`](templates/github/workflows/protected-verify.yml) | Unconditionally overlays and runs `main`’s clean protected baseline (`tests/protected/`, `contracts/`) against the PR, reporting exact PR Head, Base, and Tested Merge SHAs |
| [`templates/github/CODEOWNERS`](templates/github/CODEOWNERS) | Locks `.github/`, `tests/protected/`, `contracts/`, verify scripts, `AGENTS.md`, and agent-routed docs (`docs/architecture.md`, `domain.md`, `conventions.md`, `adr/`) to human owners |
| [`templates/github/ruleset-and-selftest.md`](templates/github/ruleset-and-selftest.md) | GitHub Branch Ruleset, scoped token & sandbox controls, deny-by-default auto-merge policy, and 4-PR red-team selftest |
| [`templates/independent-verifier-prompt.md`](templates/independent-verifier-prompt.md) | Context-isolation verifier checklist that withholds the builder’s summary, forbids opaque `%` scores, and defines its boundary vs. deterministic baselines and human ownership |
| [`templates/reflexive-loop-cadence.md`](templates/reflexive-loop-cadence.md) | Weekly 15-minute review triage ("Twice Rule"), 4-rung escalation ladder, and monthly `AGENTS.md` pruning |

> Note: A `pull_request` workflow runs from the PR branch and cannot protect itself alone. Pair `protected-verify.yml` with `CODEOWNERS`, a GitHub branch ruleset, and agent tokens without `workflows: write`—then run the 4-PR selftest.

## Repository adoption toolkit (Claude Code, Codex, Antigravity)

Install all three portable adoption skills (`reflexive-init`, `reflexive-setup`, `reflexive-doctor`) and their bundled zero-dependency deterministic scripts in one line—without cloning this repository or overwriting any existing files:

```bash
npx skills add alpercandemir/reflexive-engineering -g
```

Or install into a single repository (`npx skills add alpercandemir/reflexive-engineering`), via Claude Code’s native plugin (`claude plugin install reflexive --marketplace alpercandemir/reflexive-engineering`), or via Codex’s `$skill-installer install https://github.com/alpercandemir/reflexive-engineering`.

- **`reflexive-init`** (`/reflexive-init` in Claude Code & Antigravity · `$reflexive-init` in Codex) — Progressively scans any repository (greenfield, microservice, polyglot monorepo, or legacy monolith), asks only high-impact missing questions, classifies gaps (`Blocking`, `Resolvable`, `Non-blocking`, `Deferred`, `Not applicable`), and writes `.reflexive/adoption-plan.md` without touching app code or CI.
- **`reflexive-setup`** (`/reflexive-setup` · `$reflexive-setup`) — Enforces explicit human approval and git drift checks, applies approved steps idempotently and non-destructively (supporting partial execution of independent safe steps), adapts to native stack/VCS/CI conventions, and verifies the resulting playground.
- **`reflexive-doctor`** (`/reflexive-doctor` · `$reflexive-doctor`) — Runs a strictly read-only health and drift audit separating mechanically verified facts (`doctor-check.mjs`) from semantic assessment—with zero arbitrary maturity scores.

Read the [Repository Adoption Skills playbook page](https://alpercandemir.github.io/reflexive-engineering/skills/), the [Installation & Compatibility Guide](docs/skills/guide.md), the [five worked adoption plan examples](docs/skills/examples/README.md), or the [nine-scenario evaluation matrix](docs/skills/evals/adoption-evals.md). The workflow remains fully usable with plain Markdown templates even without installing any skills.

## Illustrative example: what a green build can miss

> *Fictional walkthrough used throughout the playbook to make failure modes concrete—not a measured production case study.*

[![Order cancellation trace. Cancellation reads the order as eligible, dispatch commits, and cancellation still issues a refund instruction.](docs/images/cancellation-race.svg)](https://alpercandemir.github.io/reflexive-engineering/walkthrough/#step-verify)

Suppose customers can cancel a paid order until dispatch is committed:

- **Sequential CI passes, real invariant fails.** The first candidate passes unit and sequential tests. An independent concurrency check pauses cancellation after its eligibility read, lets dispatch commit, and catches **a dispatched order still issuing a refund**. The candidate goes back for rework.
- **Green infrastructure still misses the user promise.** After the fix merges behind a feature flag, a small staged rollout shows zero HTTP errors while a subset of refunds miss the confirmation deadline and a late provider webhook opens redundant manual review work.
- **The next session inherits the fix.** The dispatch race, deadline lookup, and late-webhook regression checks are promoted into executable tests and contracts—so future agent sessions inherit them automatically.

[Inspect the full illustrative walkthrough (low, standard, and high-risk paths)](https://alpercandemir.github.io/reflexive-engineering/walkthrough/) · [Read the empirical Go + PostgreSQL 17 case study](https://alpercandemir.github.io/reflexive-engineering/case-study/) · [Browse the runnable reference repository (`alpercandemir/reflexive-showcase`)](https://github.com/alpercandemir/reflexive-showcase)

## Conceptual model: four active stages over an evolving foundation

**Foundation is not a linear step repeated on every ticket**—it is the evolving repo environment that supports all work. Four active stages run over it, connected by three nested feedback loops, with ceremony scaled to blast radius (allowlisted external doc edits can auto-merge, while agent-routed engineering docs are protected Meta-changes and high-risk paths split merge from rollout):

| Layer / Stage | What the team does |
| --- | --- |
| **[01. Foundation & Harness](https://alpercandemir.github.io/reflexive-engineering/stages/foundation/)** *(evolving repo foundation)* | Keep repo context routed and short, expose one repeatable local verify command, and enforce critical boundaries in tooling. |
| [02. Intent & Specification](https://alpercandemir.github.io/reflexive-engineering/stages/intent/) | State the observable outcome, critical invariants, non-goals, and owner—five lines for routine work, explicit contracts for risky work. Update intent explicitly when discovery proves an early assumption wrong. |
| [03. Bounded Execution](https://alpercandemir.github.io/reflexive-engineering/stages/execute/) | Keep diffs small inside enforced permissions and stopping limits (attempts, time, cost, or stalled progress); reset cleanly when retries start tangling. |
| [04. Verification & Risk](https://alpercandemir.github.io/reflexive-engineering/stages/verify/) | Verify the exact commit SHA with protected checks on critical invariants and contracts; match independent verification and review depth to blast radius and reversibility. |
| [05. Production & Evolution](https://alpercandemir.github.io/reflexive-engineering/stages/evolve/) | Watch real customer outcomes on user-facing or risky rollouts, and convert repeated PR feedback, agent failures, or production bugs into permanent repo checks—while pruning stale prose rules. |

- **Inner loop.** Fast local checks drive the next attempt or a clean reset.
- **Verification loop.** Independent checks reject broken candidates and surface gaps or flawed assumptions in the original intent.
- **Outer loop.** Production surprises and recurring review comments upgrade tests, linters, fixtures, or routed context so stateless agents do not repeat the same mistake.

[Explore the interactive lifecycle map](https://alpercandemir.github.io/reflexive-engineering/#lifecycle-map)

## Try it on one change

Pick an upcoming change and answer four short questions right inside the issue or PR:

1. **What should someone be able to do?** Name the observable outcome and one invariant that must hold.
2. **What would show we’re wrong?** Pick one failure edge and—for non-trivial risk—run a check the coding session did not author.
3. **What happened in real use?** On user-facing or risky changes, name who checks the outcome after release and what makes them pause.
4. **What should the next change inherit?** Follow the Twice Rule: if a mistake repeats twice (or causes real impact), promote the fix into a test, linter, fixture, or short routed doc—never just a PR comment.

[Seven-habit quick start](https://alpercandemir.github.io/reflexive-engineering/#quick-start) · [Six failure modes](https://alpercandemir.github.io/reflexive-engineering/adoption/#antipatterns) · [Bootstrapping greenfield & existing repos](https://alpercandemir.github.io/reflexive-engineering/adoption/#bootstrapping)

## What this is not

Reflexive Engineering is a lightweight set of repo habits and drop-in templates—not a heavy process or product. Specifically, it is **not**:

- **An agent orchestration framework** — it works with any coding agent, single-session or multi-agent, without prescribing agent counts or runtimes.
- **A Scrum or Agile replacement** — it says nothing about sprints, standups, or team org charts.
- **A mandatory specification format** — routine changes take five lines in an existing issue or PR; full contracts apply only to high-blast-radius paths.
- **An AI code review product or CI/CD platform** — it uses standard GitHub/Git primitives (`CODEOWNERS`, branch rulesets, CI workflows, and local verify scripts).
- **A rigid all-or-nothing process** — adopt one habit or one template where you feel real friction; leave the rest until blast radius justifies it.

## How this repository applies the playbook

This repository hosts the Reflexive Engineering playbook and runs the lightweight practices on itself (while keeping in mind that a static site is a low-risk domain compared to money-moving services):

- [`AGENTS.md`](AGENTS.md) acts as a short context router to content, diagrams, commands, and protected paths.
- [`scripts/verify.mjs`](scripts/verify.mjs) builds the static site and mechanically verifies every page, internal link, fragment anchor, search-index entry, README link, gate security guardrail, and editorial guardrail.
- [`Makefile`](Makefile) exposes one predictable local command interface (`make build`, `make verify`, `make dev`).
- [`.github/workflows/pages.yml`](.github/workflows/pages.yml) gates pull requests and deployments on `node scripts/verify.mjs`.

## Build, verify, and preview locally

Page content lives in [`site/content/`](site/content/). The static build and verification harness use Node.js 22+ with zero npm packages.

```bash
make verify
make dev
```

Or run the commands directly without `make`:

```bash
node scripts/verify.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory site/dist
```

Open [the local preview](http://127.0.0.1:8000/) and run `make verify` after editing.

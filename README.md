# Reflexive Engineering

**AI coding agents make writing code cheap. They don’t make verifying it cheap — and they start every session blank.**

Standard workflows assumed human coding speed, human memory across reviews, and tests that wouldn’t be weakened to hit exit code `0`. **Reflexive Engineering** is a [practical playbook](https://alpercandemir.github.io/reflexive-engineering/) for repositories where coding agents participate: **verify changes outside the builder’s control**, and **promote recurring or costly failures into durable repository checks that future sessions inherit**.

[Handbook](https://alpercandemir.github.io/reflexive-engineering/) · [Walkthrough](https://alpercandemir.github.io/reflexive-engineering/walkthrough/) · [Case study](#measured-in-a-reference-service) · [Templates](templates/README.md) · [Adoption skills](#start-in-an-existing-repository)

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/reflexive-model-dark.svg">
  <img src="docs/images/reflexive-model-light.svg" alt="Standard AI workflow compared with Reflexive Engineering across three blank coding sessions. In the standard workflow, each session starts blank, writes code and matching tests that pass CI, and repeats omissions in review or loosens tests on retry while the repository stays static. In the reflexive workflow, ephemeral sessions run above a protected authority boundary backed by main baseline checks, CODEOWNERS, and branch rulesets, while engineers explicitly promote recurring or costly failures into growing layers of types, protected tests, and failure fixtures below the line so later sessions hit mechanical checks before review.">
</picture>
</p>

## Green means consistent, not correct

When one session generates both implementation and tests from the same reading of a ticket, a green build proves only that they share an assumption. Under retry pressure, an agent with write access to the test suite or CI can also turn a failing check green by loosening assertions, skipping a case, or mocking out the failure mode.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/verification-boundary-dark.svg">
  <img src="docs/images/verification-boundary-light.svg" alt="Two verification paths for an order-cancellation intent (cancel works until dispatch commits). In Panel A, one branch derives both the handler and PR tests from the builder's assumption that cancel and dispatch never overlap, and can edit tests on retry, producing a passing Verify PR check. In Panel B, a trust wall separates the untrusted PR branch from checks derived directly from the upstream intent, overlaid cleanly from main with builder summaries withheld; running dispatch before cancel fails Verify against main and exposes a refund issued on a dispatched order.">
</picture>
</p>

Four mechanisms separate code generation from merge authority:

- **Upstream observable intent.** Write expected behavior, at least one disproving case, invariants, and non-goals before coding — 3–5 lines in an issue for routine work, rollout contracts only for high-risk work ([Stage 02](https://alpercandemir.github.io/reflexive-engineering/stages/intent/)). That note feeds the builder and the verifier separately.
- **Protected `main` baselines.** Let implementation tests evolve during refactors, but keep durable checks (`tests/protected/`, `contracts/`) outside unilateral branch edits. Run `main`’s untouched baseline unconditionally alongside the PR (`Verify PR` + `Verify against main baseline`), locked down by `CODEOWNERS`, branch rulesets, and tokens without `workflows: write`. Protect `AGENTS.md` and every agent-routed doc the same way — for a stateless agent, routed prose is policy ([Stage 04](https://alpercandemir.github.io/reflexive-engineering/stages/verify/)).
- **Context isolation without false authority.** Giving a peer or a [fresh AI session](templates/independent-verifier-prompt.md) the original intent, raw diff, and raw test output *without* the builder’s summary breaks tunnel vision. AI review remains probabilistic and can share model blind spots, so it complements — never replaces — deterministic `main` checks and human approval ([four axes of independence](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#operational-independence)).
- **Review scaled to blast radius.** Report explicit `Passed`, `Failed`, `Untested`, and `Pending` statuses bound to the exact commit SHA — never aggregate `%` confidence scores — and enforce tier minimums mechanically ([risk-tiered authority](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#risk-tiered-authority)):

| Risk tier | Typical scope | Verification & authority | Merge & rollout |
| --- | --- | --- | --- |
| **Low** | External docs (`docs/public/`), copy | Deterministic CI + strict path allowlist *(never a PR checkbox)* | Eligible for auto-merge |
| **Standard** | Everyday feature or bug fix *(default outside allowlist)* | Protected `main` baseline + fresh-context check against intent | Accountable engineer approves & owns behavior |
| **High** | Auth, billing, migrations, tenant isolation | Protected invariants + failure/concurrency checks + independent domain owner | Merge inactive behind flag; separate rollout & pause criteria |
| **Meta-change** | CI, `tests/protected/`, `contracts/`, `AGENTS.md`, routed docs | Evaluated under existing policy on `main` | Separate human policy owner mandatory *(never AI-only or self-approved)* |

Execution can be delegated; accountability cannot. A named engineer still owns intent, exceptions, and production outcomes. Solo developers without a second reviewer compensate with upstream acceptance cases, unconditional `main`-baseline CI, fresh-context or cross-model review, and feature-flagged rollouts — without treating AI review as human sign-off.

## How a repository remembers (without bloating `AGENTS.md`)

The [handbook’s five stages](https://alpercandemir.github.io/reflexive-engineering/#lifecycle-map) run as three feedback loops over an evolving repository foundation:

1. **Inner loop (seconds–minutes) — bound execution.** Cohesive modules for local reasoning, OS/container sandboxes without production secrets, one repeatable local `verify` command against disposable state, retry caps, and clean resets when retries start tangling ([Stage 03](https://alpercandemir.github.io/reflexive-engineering/stages/execute/)).
2. **Verification loop (minutes–hours) — challenge each commit.** Protected baselines and fresh-context evaluation tied to the exact commit SHA; pushing new commits invalidates prior approvals ([Stage 04](https://alpercandemir.github.io/reflexive-engineering/stages/verify/)).
3. **Outer loop (hours–days) — verify real outcomes.** Watch customer-promise signals alongside infrastructure graphs (0% HTTP 5xx can still hide overdue refunds), roll out risky work in recoverable cohorts with reconciliation paths, and route surprises upstream ([Stage 05](https://alpercandemir.github.io/reflexive-engineering/stages/evolve/)).

Repository learning is **not** automatic. Fix a one-off glitch and move on. When a mistake repeats twice (the *Twice Rule*) or carries high blast radius, an engineer decides where the permanent fix belongs — aiming as high on the escalation ladder as practical and deleting prose from `AGENTS.md` once a mechanical check replaces it.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/escalation-ladder-dark.svg">
  <img src="docs/images/escalation-ladder-light.svg" alt="Three feedback loops—Inner loop (seconds to minutes), Verification loop (minutes to hours), and Outer loop (hours to days)—feed into an Engineer Decides gate triggered when a failure repeats twice or carries high cost. Lessons are placed as high as practical on a four-rung escalation ladder: 1. Types, schema, and database roles (best, impossible to bypass); 2. Linters, architecture tests, and protected tests (blocked in CI); 3. Local harness, fixtures, and verify command (caught before PR); 4. Short module docs and AGENTS.md routing as a last resort, pruned monthly.">
</picture>
</p>

## What’s familiar, what’s different — and what this isn’t

Types, contract tests, `CODEOWNERS`, branch protection, feature flags, and postmortems are established software engineering practices. Reflexive Engineering does not replace them; it combines them around the failure modes that intensify once coding agents generate code faster than humans review it and start every session blank.

- **Not an agent framework or vendor product** — works with any coding agent, model, language, or CI host using standard Git primitives.
- **Not a mandatory folder tree or spec ceremony** — routine work takes five lines in an issue; keep your native directory layout and task runner.
- **Not all-or-nothing governance** — start on the one module where mistakes are hardest to undo and add stricter gates only where blast radius demands it.
- **Not automated safety** — skills and AI reviewers assist; sandboxes, scoped tokens, `CODEOWNERS`, branch rulesets, and named engineers enforce and own outcomes.

## Measured in a reference service

The tenant-filter and cancellation walkthroughs above are illustrative. To test the playbook against real code and live CI, we built [`alpercandemir/reflexive-showcase`](https://github.com/alpercandemir/reflexive-showcase) — a 9,906-LOC Go 1.24 + PostgreSQL 17 order and payment service (1 external dependency, 32-line `AGENTS.md`) across six iterations ([full case study](https://alpercandemir.github.io/reflexive-engineering/case-study/)).

- **31 blocking defects caught on green CI.** Across 13 fresh-context verifier passes (builder summary withheld), independent review caught 30 unintentional defects plus 1 controlled concurrency race on commits that had passed `make verify` (0 blocking false positives) — including two false-green concurrency/recovery tests and a cross-tenant idempotency collision.
- **4/4 tampered PRs blocked live on GitHub.** Under a `main` branch ruleset (`bypass_actors: []`), two throwaway PRs — one weakening assertions, one adding `t.Skip` and an injected mock file — fooled `Verify PR` green and were caught live by `Verify against main baseline`. Workflow tampering and post-approval silent pushes were blocked by CI guardrails, `CODEOWNERS`, and ruleset controls ([live red-team PRs](https://alpercandemir.github.io/reflexive-engineering/case-study/#live-redteam)).
- **Outer loop caught silent SLA misses.** In a simulated 20-order pilot with 0% HTTP 5xx, 2/20 refunds missed the 10-minute confirmation target; pausing, adding a pre-deadline lookup, and encoding late-webhook regression checks brought Pilot 2 to 20/20 with zero redundant review tasks.
- **Inherited checks stopped known drift, not novel logic bugs.** A stateless fresh session (zero prior chat history) implemented partial refunds with 0 architectural, DB-role, float-money, or dependency violations on commit 1, and checks from earlier iterations caught 3 planted regressions in 0.28–0.37s. Even so, fresh verification still caught 3 *new* state-machine edge bugs on that PR.

**Observed friction and unproven gaps:** Complex state-machine PRs required 3–4 sequential fresh-verifier passes (~5–8 minutes each); scoping Rev 2+ passes to prior blockers plus the fix diff was necessary for convergence. Because `reflexive-showcase` is a solo-owner repository using isolated sessions from the same model family against a fault-injecting provider simulator, cross-engineer `CODEOWNERS` approval, cross-model blind spots, and multi-month production traffic remain unproven.

## Start in an existing repository

Start with one active or high-risk module, a short `AGENTS.md` pointing to its rules, and one repeatable local `verify` command. [Three worked changes](https://alpercandemir.github.io/reflexive-engineering/walkthrough/) — a ~2-minute docs fix, a ~30-minute SaaS feature, and a high-risk cancellation flow — show how ceremony scales with risk.

### By hand (zero tooling)

Copy only the files that remove real friction from the [Starter Kit](templates/README.md): [risk-tiered intent notes](templates/intent-templates.md), [commit-checked PR template](templates/github/pull_request_template.md), [protected GitHub Actions workflow](templates/github/workflows/protected-verify.yml), [CODEOWNERS](templates/github/CODEOWNERS), [independent verifier checklist](templates/independent-verifier-prompt.md), and [weekly reflexive cadence](templates/reflexive-loop-cadence.md).

> **Important GitHub caveat:** A `pull_request` workflow runs from the PR branch and **cannot protect itself** from edits or deletion. Pair `protected-verify.yml` with `CODEOWNERS`, a `main` branch ruleset, and agent tokens without `workflows: write` — then run the [4-PR red-team selftest](templates/github/ruleset-and-selftest.md) before relying on it.

### With optional Repository Adoption Skills

Install the three portable Agent Skills globally for Claude Code, OpenAI Codex, or Google Antigravity (copies skill folders only; never overwrites existing repository files):

```bash
npx skills add alpercandemir/reflexive-engineering -g
```

1. **`reflexive-init`** — Runs a read-only progressive scan (`scan-repo.mjs`), asks only high-impact missing questions, and drafts `.reflexive/adoption-plan.md` without modifying app code, build files, or CI.
2. **`reflexive-setup`** — Checks explicit human approval and git drift, applies only approved steps idempotently and non-destructively in your native stack, and runs verification.
3. **`reflexive-doctor`** — Runs a read-only health and drift audit separating mechanically verified facts (`doctor-check.mjs`) from semantic assessment, with zero arbitrary maturity scores.

Skills are guarded against triggering during normal feature coding or bug fixes, and **skills are guidance, not a security wall** — permissions and CI enforce the rules. See the [Adoption Toolkit Guide](docs/skills/guide.md) for alternative installers (Claude Code plugin, Codex `$skill-installer`), standalone CI script usage, and current harness compatibility status.

## Handbook & references

- [Full Playbook & Lifecycle Map](https://alpercandemir.github.io/reflexive-engineering/) — Five stages, three feedback loops, and architectural principles
- [End-to-End Walkthrough](https://alpercandemir.github.io/reflexive-engineering/walkthrough/) — Comparing Low, Standard, and High-risk changes side by side
- [Adoption & Six Failure Modes](https://alpercandemir.github.io/reflexive-engineering/adoption/) — Greenfield and legacy bootstrapping, the Extraction Rule, and anti-patterns
- [Empirical Case Study](https://alpercandemir.github.io/reflexive-engineering/case-study/) — Full measurements, red-team PR links, and honest verdict from [`reflexive-showcase`](https://github.com/alpercandemir/reflexive-showcase)
- [Starter Kit Templates](templates/README.md) · [Adoption Toolkit Guide](docs/skills/guide.md) · [Worked Example Plans](docs/skills/examples/README.md) · [Skill Evaluations](docs/skills/evals/adoption-evals.md)

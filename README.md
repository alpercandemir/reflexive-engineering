# Reflexive Engineering

**Code generation got fast. Everything that makes code trustworthy stayed slow.**

Reflexive Engineering is a practical playbook for teams shipping with AI coding agents. Keep critical checks outside the coding session’s control, match review depth to blast radius, and turn recurring failures into repository constraints that future contributors inherit.

[Try it on one change](#start-on-one-change) · [Handbook](https://alpercandemir.github.io/reflexive-engineering/) · [Empirical case study](#tested-in-practice) · [Templates & skills](#adopt-incrementally)

## Start on one change

Paste these four questions into your next issue or PR. Start with the outcome and failure case before coding. Here’s how that looks for self-service order cancellation.

1. **What should someone be able to do?** A customer can cancel an order before warehouse dispatch. Once dispatch wins the race, cancellation must fail and the order must remain dispatched.
2. **What would show we’re wrong?** Have an independent reviewer run a concurrency test that gives dispatch the win and checks that cancellation is rejected and the order remains dispatched.
3. **What happened in real use?** During a small pilot, have the release owner watch for cancelled orders that still ship. Pause expansion if any appear.
4. **What should the next change inherit?** If review or the pilot exposes the race, keep a regression test for the dispatch-first case in the protected suite so future order changes run against the same invariant.

[Seven habits for getting started](https://alpercandemir.github.io/reflexive-engineering/#quick-start) · [Full cancellation walkthrough](https://alpercandemir.github.io/reflexive-engineering/walkthrough/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/reflexive-loop-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/reflexive-loop-light.svg">
  <img alt="Sessions reset. Repositories remember. Conventional workflow: a fresh session writes code and its own tests, PR checks and review share blind spots in one queue, and PR comments fix only today's diff so lessons stay in the thread and the next session repeats them. Reflexive Engineering: a fresh session submits a bounded change across a check boundary outside the builder's reach to protected main-baseline checks and risk-matched review; human triage promotes recurring lessons into the repository's types, database roles, protected tests, and local fixtures so future sessions inherit them on commit 1." src="docs/images/reflexive-loop-light.svg" width="832">
</picture>

## How it works

An agent can write a cancellation handler and its tests from the same assumption that dispatch and cancellation happen one at a time. CI can pass without exercising the race. As more PRs arrive, reviewers have less time to spot that gap. A fix left in a review thread is easy for the next coding session to miss.

1. **Separate code generation from check authority.** Use trusted tests from `main` to evaluate the proposed change. A `pull_request` workflow runs from the PR branch, so pair it with a branch ruleset that requires checks and code-owner approval. Require owners for workflows, verification scripts, shared harnesses, and protected tests. Scope agent credentials to exclude workflow changes and ruleset bypass. For non-trivial changes, have a fresh reviewer or separate AI session compare the diff and test results with the original intent. Record the verdict against the exact commit. [Verification and independence](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#operational-independence)
2. **Match review depth to blast radius.** Allow routine edits to auto-merge only when the actual diff passes a strict path allowlist. Require human review for other changes, with domain review and a separate rollout decision where failures are costly or hard to reverse. Changes to the safeguards themselves need independent human approval. [Risk tiers and merge rules](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#risk-tiered-authority)
3. **Turn recurring failures into repository constraints.** When a mistake repeats or has serious impact, use the strongest practical enforcement. Types, database permissions, and protected tests can block violations. Local fixtures help reproduce failures, and short routed docs guide contributors where judgment is needed. [Enforcement ladder and examples](https://alpercandemir.github.io/reflexive-engineering/stages/evolve/#organizational-learning)

[Explore the five stages and three feedback loops](https://alpercandemir.github.io/reflexive-engineering/#lifecycle-map) · [Six failure modes and fixes](https://alpercandemir.github.io/reflexive-engineering/adoption/#antipatterns)

## Tested in practice

The [reference implementation](https://github.com/alpercandemir/reflexive-showcase) is a Go and PostgreSQL order and payment service.

- **Fresh-context verification found 30 unintended defects and one deliberately introduced race** in candidates that passed `make verify`. Across 13 verifier passes, two findings involved tests that passed without checking the intended behavior. The study reported zero blocking false positives.
- **Four trial PRs were blocked by the configured checks and merge rules.** Two passed regular PR CI but failed the main-baseline check. [GitHub Actions self-test results](https://alpercandemir.github.io/reflexive-engineering/case-study/#live-redteam)
- **A fresh coding session implemented partial refunds and passed the existing boundary checks on its first commit.** Those checks covered imports, database roles, money types, and dependencies.

The study used a solo-owner repository and isolated sessions from the same model family. Pilots used a deterministic simulator, and complex state-machine changes took three to four verifier passes at roughly five to eight minutes each. [Full case study](https://alpercandemir.github.io/reflexive-engineering/case-study/)

## Adopt incrementally

### Drop-in templates

Copy only what solves real friction from [`templates/`](templates/README.md) (or copy from the [Starter Kit](https://alpercandemir.github.io/reflexive-engineering/starter-kit/)):

- **Intent & PR framing:** [`intent-templates.md`](templates/intent-templates.md), [`pull_request_template.md`](templates/github/pull_request_template.md)
- **Protected CI boundary:** [`protected-verify.yml`](templates/github/workflows/protected-verify.yml), [`CODEOWNERS`](templates/github/CODEOWNERS)
- **Independent review & cadence:** [`independent-verifier-prompt.md`](templates/independent-verifier-prompt.md), [`reflexive-loop-cadence.md`](templates/reflexive-loop-cadence.md), [`adoption-plan-template.md`](templates/adoption-plan-template.md)

When adopting the protected CI template, follow the [ruleset setup and four-PR self-test](templates/github/ruleset-and-selftest.md).

### Optional adoption skills

Assess an existing repository and adopt incrementally in **Claude Code**, **OpenAI Codex**, or **Google Antigravity** without cloning this repo:

```bash
npx skills add alpercandemir/reflexive-engineering -g
```

- **`reflexive-init`** (`/reflexive-init` · `$reflexive-init`) — Read-only scan that writes `.reflexive/adoption-plan.md` without editing app code or CI.
- **`reflexive-setup`** (`/reflexive-setup` · `$reflexive-setup`) — Applies approved steps idempotently and non-destructively to your native stack, VCS, and CI.
- **`reflexive-doctor`** (`/reflexive-doctor` · `$reflexive-doctor`) — Read-only drift audit separating verified facts from judgment, with no maturity scores.

Skills are optional guidance, not a security wall; everything works with plain Markdown and standard Git. See the [Adoption Skills page](https://alpercandemir.github.io/reflexive-engineering/skills/), [installation guide & alternative installers](docs/skills/guide.md), [worked plans](docs/skills/examples/README.md), and [evals](docs/skills/evals/adoption-evals.md).

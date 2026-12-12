# Reflexive Engineering

A free, practical playbook for building software with AI coding agents.

An agent can change the code and its tests in the same pull request. Both can share the same mistake. Reflexive Engineering helps you **verify changes independently** and turn recurring or costly failures into checks the next session inherits.

Use the templates by hand or try three optional Agent Skills to audit your repository, prepare a plan and apply the changes you approve.

[Read the playbook](https://alpercandemir.github.io/reflexive-engineering/) · [Try the skills](#try-the-adoption-skills) · [Use the templates](#use-the-playbook-by-hand) · [See the evidence](#measured-in-a-reference-service)

In a [controlled test PR](https://github.com/alpercandemir/reflexive-showcase/pull/1), we removed a customer ownership check and weakened the tests on the same branch. [The PR checks passed](https://github.com/alpercandemir/reflexive-showcase/actions/runs/47352263855/job/145107492657). [The original test from `main` failed](https://github.com/alpercandemir/reflexive-showcase/actions/runs/47352263855/job/145107491839). A request for another customer’s order returned **200 instead of 403**.

## Start in an existing repository

Pick one module where mistakes are expensive. To try the playbook on your next change, [start with a short intent note](#use-the-playbook-by-hand). For repository setup and maintenance, start with an audit or a plan.

### Try the adoption skills

Run this command to install the skills globally and select all three for your coding agent. For a project-only install, omit `-g`.

```bash
npx skills add alpercandemir/reflexive-engineering -g
```

Open your repository in Codex and try a **read-only audit**. In Claude Code or Google Antigravity, use `/reflexive-doctor` in place of `$reflexive-doctor`.

```text
$reflexive-doctor Audit this repository without editing files.
Which checks can you confirm? Which could a PR weaken?
What still needs human review?
```

The audit separates automated findings from the agent’s judgment. On the [reference service](https://github.com/alpercandemir/reflexive-showcase/tree/31a32ada7befd3e7a441c1f5fe6ed90d82da34e9), the checker found a verification command, a baseline workflow and ownership rules. A maintainer still needs to confirm who can bypass those rules.

<details>
<summary>See the actual local check results</summary>

![Selected doctor-check.mjs results from reflexive-showcase. Seven structural checks passed. Plan drift did not apply because there was no adoption plan.](docs/images/doctor-showcase.png)

[Reproduce the scan and audit](docs/skills/guide.md#6-standalone-script-usage-optional-ci-integration). These results cover repository structure. The checker did not run the service’s tests.

</details>

### What each skill can change

| Goal | Skill | What it writes |
| --- | --- | --- |
| Check instructions, verification and drift | [`reflexive-doctor`](.agents/skills/reflexive-doctor/SKILL.md) | Nothing. It reports findings for review. |
| Plan improvements using existing tools | [`reflexive-init`](.agents/skills/reflexive-init/SKILL.md) | Only `.reflexive/adoption-plan.md`. Approval starts as `pending`. |
| Apply approved steps and verify the result | [`reflexive-setup`](.agents/skills/reflexive-setup/SKILL.md) | Approved files and progress in the plan. It pauses affected steps when assumptions change. |

The helpers use Node.js 22+ with no package dependencies. Manual checks are available without Node.js. See [how the skills fit together](https://alpercandemir.github.io/reflexive-engineering/skills/), [installation options](docs/skills/guide.md) and [what was tested](docs/skills/evals/adoption-evals.md).

### What happens if you approve just one step?

In this [example plan](docs/skills/examples/04-conflicting-instructions-blocked/adoption-plan.md), three files tell agents to use different package managers. The team approves a single `verify` command that runs lint and tests together. Two steps stay blocked until the team decides which instructions to follow and who owns the checks.

<a href="docs/skills/examples/04-conflicting-instructions-blocked/adoption-plan.md">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/plan-dark.png">
    <img src="docs/images/plan-light.png" alt="Rendered excerpt of the example adoption plan. Step 1 added a verify script and passed pnpm run verify. Steps 2 and 3 remain blocked on conflicting instructions and unconfirmed code owners.">
  </picture>
</a>

[Browse five example plans](docs/skills/examples/README.md) · [See how a fresh session resumes interrupted work](docs/skills/examples/05-interrupted-resumed-adoption/adoption-plan.md)

## Use the playbook by hand

Start with a rule a reviewer can test. For example, *an order can be cancelled until dispatch commits*. If dispatch wins the race, cancellation must return `409` and create no refund. Write that case in the issue before implementation.

1. **Describe the behavior.** Use a [short intent note](templates/intent-templates.md) to record the outcome, a case that would disprove it and what’s out of scope.
2. **Check it independently.** Run the PR tests and a protected copy of the critical checks from `main`. Give a [fresh reviewer](templates/independent-verifier-prompt.md) the intent, diff and raw test output without the builder’s summary.
3. **Record the evidence.** Tie [PR results](templates/github/pull_request_template.md) to the tested commit. Mark each check as passed, failed, untested or pending. A named engineer owns the decision to ship.
4. **Keep the lesson.** When a mistake happens twice or a single failure is costly, turn it into a type constraint, protected test or local fixture. [Prune redundant instructions](templates/reflexive-loop-cadence.md) once the check enforces the rule.

> **On GitHub**, a PR can edit its own workflow. Pair [protected verification](templates/github/workflows/protected-verify.yml) with [CODEOWNERS](templates/github/CODEOWNERS), a branch ruleset and agent tokens without `workflows: write`. Run the [four-PR self-test](templates/github/ruleset-and-selftest.md) before trusting the gate. The skills alone can’t enforce repository permissions.

<details>
<summary>See how independent verification catches the cancellation race</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/verification-boundary-dark.svg">
  <img src="docs/images/verification-boundary-light.svg" alt="Two verification paths for the same order-cancellation intent: cancel works until dispatch commits. On the left, one branch derives both the handler and PR tests from the builder's assumption that cancel and dispatch never overlap, so Verify PR passes because they share a source. On the right, a protected race test on main is derived directly from the intent with the builder's summary withheld; running dispatch before cancel fails Verify against main and exposes a refund issued on a dispatched order.">
</picture>

</details>

## How a repository remembers

A reviewer catches a missing tenant filter. The team makes the tenant ID mandatory and protects the test. The next session catches the same omission before review.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/reflexive-model-dark.svg">
  <img src="docs/images/reflexive-model-light.svg" alt="Without repository memory, Session 1 and Session 2 both call invoices(range) and the reviewer catches the same missing tenant filter twice. With Reflexive Engineering, after Session 1 an engineer encodes a required tenantId parameter and protected invariant check on main so Session 2 is stopped by make verify before code review.">
</picture>

<details>
<summary>Where should a recurring lesson go?</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/escalation-ladder-dark.svg">
  <img src="docs/images/escalation-ladder-light.svg" alt="Three feedback loops (Inner, Verification, and Outer) feed into an Engineer decides gate when a failure repeats twice or carries high cost. Lessons go as high as possible on a four-rung escalation ladder: 1. Types, schema, and DB roles (best); 2. Linters and protected tests (blocked in CI); 3. Local harness and fixtures (before PR); 4. Module docs and AGENTS.md (prune monthly).">
</picture>

</details>

### Five stages and three feedback loops

The [interactive lifecycle map](https://alpercandemir.github.io/reflexive-engineering/#lifecycle-map) connects five stages. Three feedback loops keep the checks useful as the code changes.

<details>
<summary>Preview the lifecycle map</summary>

<a href="https://alpercandemir.github.io/reflexive-engineering/#lifecycle-map">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/lifecycle-dark.png">
    <img src="docs/images/lifecycle-light.png" alt="Playbook screenshot showing Foundation and Harness supporting Intent and Specification, Bounded Execution, Verification and Risk, and Production and Evolution. Arrows trace the inner, verification and outer loops.">
  </picture>
</a>

</details>

- **Inner loop** · Run [local checks](https://alpercandemir.github.io/reflexive-engineering/stages/execute/) after each small edit. Reset when retries stop helping.
- **Verification loop** · Check each commit against the [original intent](https://alpercandemir.github.io/reflexive-engineering/stages/intent/). Recheck after a new push.
- **Outer loop** · Watch [production outcomes](https://alpercandemir.github.io/reflexive-engineering/stages/evolve/) such as overdue refunds. Bring failures back into tests and rollout rules.

The [walkthrough](https://alpercandemir.github.io/reflexive-engineering/walkthrough/) compares a docs fix, a SaaS feature and the cancellation race. The [adoption guide](https://alpercandemir.github.io/reflexive-engineering/adoption/) covers new and legacy repositories.

<details>
<summary>How review changes with risk</summary>

| Risk tier | Typical scope | Verification & authority | Merge & rollout |
| --- | --- | --- | --- |
| **Low** | External docs (`docs/public/`), copy | Deterministic CI + strict path allowlist (never a PR checkbox) | Eligible for auto-merge |
| **Standard** | Everyday feature or bug fix (default outside allowlist) | Protected `main` baseline + fresh-context check against intent | Accountable engineer approves and owns behavior |
| **High** | Auth, billing, migrations, tenant isolation | Protected invariants + failure/concurrency checks + independent domain owner | Merge inactive behind flag; separate rollout and pause criteria |
| **Meta-change** | CI, `tests/protected/`, `contracts/`, `AGENTS.md`, routed docs | Evaluated under existing policy on `main` | Separate human policy owner mandatory (never AI-only or self-approved) |

See [review and rollout rules](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#risk-tiered-authority) for the full criteria. A fresh AI review can expose assumptions but cannot provide independent human approval.

</details>

## Measured in a reference service

We tested the **playbook** on [reflexive-showcase](https://github.com/alpercandemir/reflexive-showcase), a Go and PostgreSQL order and payment service. These results cover six iterations on one service. The [skill evaluations](docs/skills/evals/adoption-evals.md) cover repository setup and maintenance separately.

- **13 fresh reviews** found 30 unintentional blocking defects and one deliberately introduced race on commits that passed `make verify`. One defect let two tenants share a payment idempotency key.
- **All four [test PRs](https://alpercandemir.github.io/reflexive-engineering/case-study/#live-redteam) were blocked** on GitHub. In two, the PR’s own checks passed while the protected baseline failed.
- **Two orders in a 20-order simulation missed the refund deadline** despite zero HTTP 5xx responses. After adding a pre-deadline lookup and late-webhook checks, all 20 orders met the target in the second pilot.
- **Three planted regressions** failed inherited checks in under a second. A fresh reviewer still found three new state-machine bugs in the partial-refund change.

Complex changes took three to four review passes of about five to eight minutes each. The study used a solo owner, one model family and simulated payment traffic. [Read the evidence and limitations](https://alpercandemir.github.io/reflexive-engineering/case-study/).

## Resources

[Playbook](https://alpercandemir.github.io/reflexive-engineering/) · [Starter Kit](templates/README.md) · [Skill source](.agents/skills/) · [Toolkit guide](docs/skills/guide.md) · [Worked plans](docs/skills/examples/README.md) · [Skill evaluations](docs/skills/evals/adoption-evals.md)

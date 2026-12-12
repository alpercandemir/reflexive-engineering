# Reflexive Engineering

A free, practical playbook for building software with AI coding agents.

An agent can change code and tests in the same pull request so both share the same mistake. Verify changes against checks the pull request cannot weaken. When a mistake repeats or the cost is high, turn it into a check the next session inherits.

In a [controlled test PR](https://github.com/alpercandemir/reflexive-showcase/pull/1), we removed a customer ownership check and weakened its test on the same branch. [The PR checks passed](https://github.com/alpercandemir/reflexive-showcase/actions/runs/47352263855/job/145107492657). [The protected test from `main` failed](https://github.com/alpercandemir/reflexive-showcase/actions/runs/47352263855/job/145107491839): a request for another customer’s order returned **200 instead of 403**.

[Playbook](https://alpercandemir.github.io/reflexive-engineering/) · [Adoption skills](#try-the-adoption-skills) · [Templates](templates/README.md) · [Case study](#measured-in-a-reference-service)

<picture>
  <source media="(max-width: 640px)" srcset="docs/images/reflexive-model-compact.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/reflexive-model-dark.svg">
  <img src="docs/images/reflexive-model-light.svg" alt="Without repository memory, Session 1 and Session 2 both omit a tenant filter in invoices(range) and reviewers catch the same bug twice. With Reflexive Engineering, an engineer encodes a required tenantId argument and protected test on main behind CODEOWNERS and branch rulesets, so make verify stops Session 2 before review.">
</picture>

**What it is — and is not.** Reflexive Engineering is a set of repository habits, Git/CI templates, and three optional adoption skills. It is not an agent orchestration framework, a daily feature-coding prompt pack, or a new CI product. It adapts to your existing language, task runner, CI host, and coding agent — start on one module where mistakes are expensive.

## Start in an existing repository

Pick one module where regressions are hard to undo. [Apply the playbook by hand](#use-the-playbook-by-hand) with the drop-in templates, or use three optional Agent Skills to audit your repository, draft an adoption plan, and apply only the steps you approve.

### Try the adoption skills

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/adoption-workflow-dark.svg">
  <img src="docs/images/adoption-workflow-light.svg" alt="reflexive-doctor runs read-only checks without editing files. reflexive-init scans the repository and writes only .reflexive/adoption-plan.md with approval pending. Behind the human approval boundary, reflexive-setup verifies git drift and applies only approved steps — completing safe work like STEP-01 while leaving blocked steps paused — then loops back to reflexive-doctor.">
</picture>

Install all three skills for Claude Code, OpenAI Codex, or Google Antigravity. Omit `-g` for a project-only install.

```bash
npx skills add alpercandemir/reflexive-engineering -g
```

Start with a **read-only audit** in your repository. Use `/reflexive-doctor` in Claude Code or Google Antigravity, or `$reflexive-doctor` in Codex:

```text
/reflexive-doctor Audit this repository without editing files.
Which checks can you confirm? Which could a PR weaken? What needs human review?
```

| Skill | Role in the workflow | What it writes |
| --- | --- | --- |
| [`reflexive-doctor`](.agents/skills/reflexive-doctor/SKILL.md) | Audits instructions, `verify` commands, CI guardrails, and git drift; separates mechanical checks from human judgment | Nothing (read-only) |
| [`reflexive-init`](.agents/skills/reflexive-init/SKILL.md) | Scans the stack progressively, asks only consequential missing questions, and classifies gaps | `.reflexive/adoption-plan.md` only (`approval_status: pending`) |
| [`reflexive-setup`](.agents/skills/reflexive-setup/SKILL.md) | Checks explicit human approval and git drift, applies eligible steps idempotently, and verifies the result | Approved targets and plan checkpoints (pauses blocked steps) |

You can approve the whole plan, a single independent step, or nothing. In this [worked example](docs/skills/examples/04-conflicting-instructions-blocked/adoption-plan.md), three root instruction files contradict each other on package manager choice. The team approves only `STEP-01` (adding a unified `verify` script); `STEP-02` and `STEP-03` stay blocked until the team resolves the conflict and confirms code owners.

<details>
<summary>See a real read-only audit on the reference service (reflexive-showcase)</summary>

```text
$ node .agents/skills/reflexive-doctor/scripts/doctor-check.mjs ./reflexive-showcase

# Reflexive Doctor Report (2026-12-12)
Summary: 7 PASS · 0 WARN · 0 FAIL · 1 N/A

Mechanically Verified Facts:
- [PASS] context-entry-point        AGENTS.md (33 lines)
- [PASS] context-size-discipline    <= 150 lines
- [PASS] context-broken-references  8 routed docs resolved on disk
- [PASS] verify-command             Makefile: verify, scripts/verify.sh, scripts/verify_baseline.sh
- [PASS] governance-codeowners      .github/CODEOWNERS covers CI, AGENTS.md & routed docs
- [PASS] ci-tamper-resistance       .github/workflows/protected-verify.yml (0 regressions)
- [PASS] pr-template-integrity      Non-authoritative risk-tier disclaimer present
- [N/A]  adoption-plan-state        No .reflexive/adoption-plan.md present

Semantic Assessment Prompts (Requires Agent / Human Judgment):
- Verify AGENTS.md and routed docs still match module boundaries and build commands.
- Check whether prose rules can be promoted to mechanical checks or pruned.
- Confirm remote branch rulesets, bypass rights, and protected test coverage manually.
```

See the [full scan and audit walkthrough](docs/skills/guide.md#a-local-run-on-the-reference-service). Both bundled helpers use standard Node.js 22+ with zero external packages, and manual shell fallbacks work without Node.

</details>

## Use the playbook by hand

Start with a rule a reviewer can test. For example, *an order can be cancelled until dispatch commits*. If dispatch wins the race, cancellation must return `409` and create no refund. Write that case in the issue before implementation.

1. **Describe the behavior.** Use a [short intent note](templates/intent-templates.md) to record the outcome, a case that would disprove it, and what is out of scope.
2. **Check it independently.** Run the PR tests alongside a protected copy of the critical checks from `main`. Give a [fresh reviewer](templates/independent-verifier-prompt.md) the intent, diff, and raw test output without the builder’s summary.
3. **Record the evidence.** Tie [PR results](templates/github/pull_request_template.md) to the tested commit. Mark each check as passed, failed, untested, or pending. A named engineer owns the decision to ship.
4. **Keep the lesson.** When a mistake happens twice or a single failure is costly, turn it into a type constraint, protected test, or local fixture. [Prune redundant instructions](templates/reflexive-loop-cadence.md) once the check enforces the rule.

> **On GitHub**, a PR can edit its own workflow. Pair [protected verification](templates/github/workflows/protected-verify.yml) with [CODEOWNERS](templates/github/CODEOWNERS), a branch ruleset, and agent tokens without `workflows: write`. Run the [four-PR self-test](templates/github/ruleset-and-selftest.md) before trusting the gate. The skills alone cannot enforce repository permissions.

## How a repository remembers

The [interactive playbook](https://alpercandemir.github.io/reflexive-engineering/#lifecycle-map) connects five stages through three feedback loops.

- **Inner loop** · Run [local checks](https://alpercandemir.github.io/reflexive-engineering/stages/execute/) after each small edit. Reset when retries stop helping.
- **Verification loop** · Check each commit against the [original intent](https://alpercandemir.github.io/reflexive-engineering/stages/intent/). Recheck after every push.
- **Outer loop** · Watch [production outcomes](https://alpercandemir.github.io/reflexive-engineering/stages/evolve/) such as overdue refunds. Bring failures back into tests and rollout rules.

The [walkthrough](https://alpercandemir.github.io/reflexive-engineering/walkthrough/) compares a docs fix, a SaaS feature, and the cancellation race. The [adoption guide](https://alpercandemir.github.io/reflexive-engineering/adoption/) covers greenfield and legacy repositories.

Review depth depends on risk. A fresh AI review can expose blind spots, but a named engineer owns the decision to ship. See [review and rollout rules](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#risk-tiered-authority).

## Measured in a reference service

We tested the **playbook** on [reflexive-showcase](https://github.com/alpercandemir/reflexive-showcase), a Go and PostgreSQL order and payment service across six iterations. The [skill evaluations](docs/skills/evals/adoption-evals.md) test repository adoption and drift maintenance separately.

- **13 fresh reviews** found 30 unintentional blocking defects and one deliberately introduced race on commits that passed `make verify`. One defect let two tenants share a payment idempotency key.
- **All four [red-team test PRs](https://alpercandemir.github.io/reflexive-engineering/case-study/#live-redteam) were blocked** on GitHub, including the ownership-bypass PR above and a second PR where the branch’s own checks passed while the protected `main` baseline failed.
- **Two orders in a 20-order simulation missed the refund deadline** despite zero HTTP 5xx responses. After adding a pre-deadline lookup and late-webhook checks, all 20 orders met the target in the second pilot.
- **Three planted regressions** failed inherited checks in under a second. A fresh reviewer still found three new state-machine bugs in the partial-refund change.

Complex changes took three to four review passes of about five to eight minutes each. The study used a solo owner, one model family, and simulated payment traffic. [Read the full evidence and limitations](https://alpercandemir.github.io/reflexive-engineering/case-study/).

## Resources

[Playbook](https://alpercandemir.github.io/reflexive-engineering/) · [Starter Kit](templates/README.md) · [Adoption skills](https://alpercandemir.github.io/reflexive-engineering/skills/) · [Toolkit guide](docs/skills/guide.md) · [Skill source](.agents/skills/) · [Worked plans](docs/skills/examples/README.md) · [Skill evaluations](docs/skills/evals/adoption-evals.md)

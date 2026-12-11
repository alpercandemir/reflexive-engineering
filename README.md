# Reflexive Engineering

**What’s the last code review comment you had to write twice?**

An AI coding agent adds an invoice export. You spot a missing tenant filter, the agent fixes it, and you merge. A week later, a fresh session adds a totals report. You’re typing “Which tenant?” again.

Reflexive Engineering is a [practical playbook](https://alpercandemir.github.io/reflexive-engineering/) for building software with AI coding agents. It shows how to turn recurring or costly mistakes into checks that future sessions inherit. Consider a different ending to that first review.

<p>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/repository-memory-dark.svg">
  <img src="docs/images/repository-memory-light.svg" alt="The first invoices(range) call compiles, and the reviewer asks which tenant. The team changes the signature to invoices(tenantId, range). In the next session, the compiler rejects the same one-argument call before review.">
</picture>
</p>

Changing the helper’s signature is the *reflexive* step. The team turns a reviewer’s question into a compiler check. It works even if the next author never reads the thread.

[Handbook](https://alpercandemir.github.io/reflexive-engineering/) · [Case study](#what-was-measured) · [Templates and skills](#adopt-it-in-a-repository)

## Try it on one change

**What if the caller passes a tenant ID and the query ignores it?** That still compiles.

Take a similar concern from your own reviews. Before coding, put the expected behavior and one case that could disprove it in the issue.

> Export invoices for the signed-in tenant within the selected dates. Leave billing and permissions unchanged.
>
> Give tenants A and B one invoice each on the same day. When A exports that day, the CSV must contain exactly A’s invoice.

The [handbook’s five stages](https://alpercandemir.github.io/reflexive-engineering/#lifecycle-map) connect three feedback loops. Here’s how they work on the export.

1. **Inner loop — build within bounds.** Limit the agent’s write access to the export module. Give it one local command to build and test. Cap retries so a persistent failure comes back to you.
2. **Verification loop — challenge the change.** Run protected tests from `main` against the proposed commit. Give a peer or a [fresh session](templates/independent-verifier-prompt.md) the issue, diff, and test output without the author’s summary. Did the test actually create both tenants? With only A in the database, a broken query could pass.
3. **Outer loop — check the outcome.** After release, have the owner compare a sample export with the source records. If invoices go missing at midnight, for example, [add a regression case](https://alpercandemir.github.io/reflexive-engineering/stages/evolve/#organizational-learning) for the date boundary.

## Who can change the checks?

Types, tests, and code review are familiar tools. A coding agent can generate code and tests from one mistaken assumption, then edit both until CI passes.

- **Who challenges the assumption?** A [fresh AI review](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#operational-independence) can uncover a missing case, though both sessions may share blind spots. Once someone writes a deterministic test for that case, CI can repeat it on every commit.
- **Who can weaken the test?** The author can propose a change to a protected check. A separate human policy owner must approve it. That rule also covers CI, contracts, and instructions agents follow, including `AGENTS.md`.

[Review depth follows risk](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#risk-tiered-authority). Only changes confined to a strict allowlist of non-executable files, such as public docs, can auto-merge after checks. Routine code changes need a human reviewer. For high-risk work such as changing authorization or moving money, bring in an independent domain owner, test failure cases, and decide on rollout separately from merge. A named engineer remains accountable for the intent, risk, and production outcome.

## What was measured

The invoice example is illustrative. The [case study](https://alpercandemir.github.io/reflexive-engineering/case-study/) followed a [Go and PostgreSQL order service](https://github.com/alpercandemir/reflexive-showcase).

- **What the checks missed.** In 13 passes, AI reviewers working without the author’s summary found 30 unintended defects and one planted race. Every affected commit had passed `make verify`.
- **What protection changed.** GitHub blocked all four deliberately tampered pull requests. [Two passed their own branch checks](https://alpercandemir.github.io/reflexive-engineering/case-study/#live-redteam) and failed against the protected tests from `main`.
- **What carried over.** [Checks from earlier changes](https://github.com/alpercandemir/reflexive-showcase/blob/main/docs/showcase/experiments/iter-f-inherited-memory.md) caught three planted regressions in partial refunds. On the original implementation, a fresh reviewer still found three new bugs, including a race between cancellation and a partial refund.

Complex changes took three or four review passes of roughly five to eight minutes each. The builder and verifier used the same model family. With one repository owner and a simulated payment provider, the study couldn’t test approval by a second engineer or outcomes under live traffic.

## Adopt it in a repository

Start with one module, a short `AGENTS.md` pointing to its rules, and a repeatable verification command. [Three worked changes](https://alpercandemir.github.io/reflexive-engineering/walkthrough/) show how much to add for a docs fix, a feature, and a payment flow.

**By hand.** Copy an [intent note](templates/intent-templates.md) or [PR template](templates/github/pull_request_template.md) from the [Starter Kit](templates/README.md). On GitHub, a [verification workflow](templates/github/workflows/protected-verify.yml) can’t protect itself. Pair it with [CODEOWNERS](templates/github/CODEOWNERS), a branch ruleset, and agent tokens that can’t edit workflows. [Try the four test PRs](templates/github/ruleset-and-selftest.md) before relying on it.

**With an agent.** Install the optional adoption skills globally for Claude Code, OpenAI Codex, or Google Antigravity.

```bash
npx skills add alpercandemir/reflexive-engineering -g
```

1. Run `reflexive-init` in your repository to draft `.reflexive/adoption-plan.md`.
2. Review the plan. Use `reflexive-setup` to apply only the steps you approve.
3. Run `reflexive-doctor` for a read-only drift check.

Skills guide the agent. Permissions and CI enforce the rules.

[Installation options](docs/skills/guide.md) · [Example plans](docs/skills/examples/README.md) · [Skill evaluations](docs/skills/evals/adoption-evals.md) · [Full handbook](https://alpercandemir.github.io/reflexive-engineering/)

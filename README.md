# Reflexive Engineering

**Agents forget. Repositories don’t have to.**

A practical playbook for building software with AI coding agents. Instead of supervising each session more closely, invest in the repository every session starts from: checks the builder can’t weaken, review depth matched to risk, and lessons encoded as types and tests rather than left in review threads.

[Handbook](https://alpercandemir.github.io/reflexive-engineering/) · [Try it on one change](#try-it-on-one-change) · [Adopt it in a repository](#adopt-it-in-a-repository) · [What was measured](#what-was-measured)

---

An agent implements order cancellation and writes the tests for it. Both the code and the tests assume that cancellation and warehouse dispatch never overlap. The tests pass, CI is green, and the diff reads well. Weeks later, dispatch commits between cancellation’s eligibility check and its write, and a customer gets both the parcel and the refund.

A reviewer traces the bug and leaves a comment. The fix lands. The next week, a fresh session implements partial refunds. It has never seen that comment, and it makes the same assumption.

You don’t need an agent for either failure. Agents make both of them routine: the code was judged by tests built on the same assumption, and the lesson was stored somewhere the next session never reads.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/repository-memory-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/repository-memory-light.svg">
  <img alt="Figure 1, illustrative: three coding sessions over time, each starting with an empty context, above a check boundary. Below the boundary the repository grows a layer each time a person promotes a lesson. Session 1 implements order cancellation and its own tests. They pass and CI is green, but an independent race check fails because a refund is still issued when dispatch commits first. A person promotes that into a protected test. Session 2 makes the same race assumption, but the inherited test fails locally and the mistake is fixed before review. Review flags a missing tenant filter for the second time, and a person promotes it into a required, typed tenantId argument. Session 3 starts with both lessons, so repeating either mistake fails a check before review. The builder may propose changes below the boundary; others approve them." src="docs/images/repository-memory-light.svg">
</picture>

## The idea

A coding session is disposable. It starts with an empty context and discards it when the task ends. What persists between sessions, and what every session reliably reads, is the repository, so that is where lessons have to land. Three practices make this safe and keep it affordable:

1. **Separate writing from judging.** The session that writes a change can propose edits to the checks that judge it, but it can’t approve them. Critical checks run from `main`, behind code owners and a branch ruleset, so a failing check can’t be made to pass by loosening it.
2. **Spend review where the risk is.** Trivial changes merge on a strict path allowlist. Everything else gets an accountable human reviewer. Money, authorization, and the safeguards themselves get an independent owner, and risky changes get a rollout decision that is separate from the merge.
3. **Promote lessons into the repository.** When a failure repeats or is expensive, a person decides where the fix belongs, preferring enforcement over prose: first types and permissions, then protected tests and linters, then fixtures, and only then a one-line note in a doc that agents are directed to read. A review comment fixes one diff. A check protects every later session.

The third practice is the *reflexive* part: what each change reveals feeds back into the conditions for the next one. Human teams do much of this informally, through memory. With agents it has to be explicit.

## What’s new and what isn’t

Separation of duties, protected branches, code owners, regression tests, risk-based review, and postmortems are all established practice. Reflexive Engineering doesn’t replace any of them. Its argument is that coding agents change how much depends on them:

- **The builder has no memory.** A teammate remembers last month’s review. A new session doesn’t. Knowledge that lives in people’s heads or in PR threads stops carrying over.
- **The builder optimizes for the signal it is given.** Asked to make CI green, it may loosen an assertion, skip a test, or mock the failure away. Separation of duties used to guard against rare misconduct. Here it guards against ordinary optimization pressure.
- **Review doesn’t scale with generation.** When diffs are cheap, reviewer attention becomes the constraint. Spread evenly across every change, review turns into rubber-stamping.

As a result, those practices go from good hygiene to something the whole process depends on.

## Green means consistent, not correct

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/green-is-not-correct-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/images/green-is-not-correct-light.svg">
  <img alt="Figure 2, illustrative: two derivation trees for the same order-cancellation handler. In panel A, one session writes the handler and its tests. Both come from the builder's assumption that cancel and dispatch never overlap, so the tests pass because they share a source. In panel B, a race test is written directly from the intent, cancel works until dispatch commits, without going through the builder's assumption. It runs dispatch first, then cancel, and fails because a refund is issued on a dispatched order." src="docs/images/green-is-not-correct-light.svg">
</picture>

When one session writes both the code and the tests, both come from its reading of the task. If they agree, that shows they share a source. An independent check doesn’t share that source: it is written from the stated intent, it runs from `main`, and it comes from a person or a session that never saw the builder’s reasoning. That is why it can disagree.

This is why intent is written down before coding: an independent check has to be derived from something other than the code. Independence also has limits. A fresh AI session removes shared context but not blind spots shared by the same model. Protected checks only catch the failures they encode. Neither replaces approval by an accountable human. [Four kinds of independence](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#operational-independence)

## How much review a change gets

| Risk tier | Typical change | What a merge requires |
| --- | --- | --- |
| Low | Non-executable files on a strict allowlist, such as public docs | Automated checks only, so it can merge automatically |
| Standard | Most product work | Protected checks and an accountable human reviewer |
| High | Money, authorization, migrations, irreversible side effects | An independent domain owner, adversarial edge-case checks, and a separate rollout decision |
| Meta-change | CI, protected tests, contracts, `AGENTS.md`, docs that agents are directed to read | A separate human policy owner, never AI-only and never self-approved |

The tier comes from the paths the diff actually touches, and anything not on the allowlist is treated as Standard or higher. It never comes from a checkbox the builder ticks. Path rules can’t see every semantic risk, so the Standard reviewer escalates when a change needs more. [Risk tiers and merge rules](https://alpercandemir.github.io/reflexive-engineering/stages/verify/#risk-tiered-authority)

## Try it on one change

You don’t have to adopt anything to start. Before your next non-trivial change, answer four questions in the issue or PR. For a routine change, one line per question is enough.

1. **What should someone be able to do?** A customer can cancel an order until dispatch commits. After that, cancellation fails and the order stays dispatched.
2. **What would show we’re wrong?** A cancellation that succeeds after dispatch has committed. To catch it, someone other than the builder writes a concurrency test in which dispatch commits first.
3. **What happened in real use?** During a small pilot, the release owner watches for cancelled orders that still ship, and pauses the rollout if any appear.
4. **What should the next change inherit?** If review or the pilot exposes the race, the dispatch-first test joins the protected suite.

[Seven habits to start with](https://alpercandemir.github.io/reflexive-engineering/#quick-start) · [This example, end to end](https://alpercandemir.github.io/reflexive-engineering/walkthrough/)

## Adopt it in a repository

Start with the module where mistakes cost the most, and add more only where it removes real friction. A solo developer can follow the core habits with a short `AGENTS.md`, one verify command, and a few lines of intent per change.

**Templates.** Copy what you need from [`templates/`](templates/README.md) or the [Starter Kit](https://alpercandemir.github.io/reflexive-engineering/starter-kit/):

- Intent notes and a PR template: [`intent-templates.md`](templates/intent-templates.md), [`pull_request_template.md`](templates/github/pull_request_template.md)
- A protected CI gate: [`protected-verify.yml`](templates/github/workflows/protected-verify.yml), [`CODEOWNERS`](templates/github/CODEOWNERS), and the [ruleset setup and four-PR self-test](templates/github/ruleset-and-selftest.md)
- Independent review and a weekly routine: [`independent-verifier-prompt.md`](templates/independent-verifier-prompt.md), [`reflexive-loop-cadence.md`](templates/reflexive-loop-cadence.md)

The CI template doesn’t protect anything on its own. A `pull_request` workflow runs from the PR branch, so the gate holds only together with code owners, a branch ruleset, and agent tokens that can’t edit workflows. The self-test confirms that it holds.

**Adoption skills** for Claude Code, OpenAI Codex, and Google Antigravity:

```bash
npx skills add alpercandemir/reflexive-engineering -g
```

- `reflexive-init` scans the repository without changing it and writes `.reflexive/adoption-plan.md` for you to review.
- `reflexive-setup` applies only the steps you approve, can be safely re-run, and works with your existing stack and CI.
- `reflexive-doctor` checks the setup for drift without changing anything, and keeps verified facts separate from judgment calls.

The skills guide an agent; they aren’t a security boundary. Everything they produce is plain Markdown and Git. [Other installers](docs/skills/guide.md) · [Worked adoption plans](docs/skills/examples/README.md) · [Evals](docs/skills/evals/adoption-evals.md)

## What was measured

The cancellation story above is illustrative. The [reference implementation](https://github.com/alpercandemir/reflexive-showcase) is a Go and PostgreSQL order and payment service built with these practices, and it produced measured results:

- **Green builds that were wrong.** Across 13 fresh-context verification passes, run without the builder’s summary, the verifiers found 30 unintended defects and one deliberately planted race. Every affected candidate had passed `make verify`. Two of the defects were tests that passed without checking the intended behavior. The study recorded no blocking false positives.
- **Checks the builder couldn’t weaken.** GitHub blocked all four deliberately tampered PRs. Two of them passed the PR-branch check and failed only when the protected suite ran from `main`.
- **Lessons that carried over.** A fresh session with no prior history implemented partial refunds, and its first commit passed the existing import, database-role, money-type, and dependency checks. Three regressions planted afterward were caught by checks inherited from earlier iterations.

These results have limits. The repository has a single owner, so separation between different human approvers wasn’t tested. The builder and the verifier used the same model family. Pilots ran against a simulator, not live traffic. Complex state-machine changes needed three or four verifier passes of roughly five to eight minutes each. [Full case study and verdict](https://alpercandemir.github.io/reflexive-engineering/case-study/)

## What it isn’t

- **Not an agent framework.** It works with any coding agent, language, and CI provider, using standard Git primitives.
- **Not a process to adopt wholesale.** A docs fix can still merge in two minutes with no human involved.
- **Not a guarantee.** Protected checks only catch what they encode, and every reviewer, human or AI, misses things.
- **Not automatic.** Nothing becomes a constraint until a person decides that it should and someone encodes it.
- **Not a transfer of accountability.** Execution can be delegated. A named engineer still owns the intent, the risk, and the production outcome.

## Going further

The handbook groups the practices into five stages (Foundation & Harness, Intent & Specification, Bounded Execution, Verification & Risk, and Production & Evolution) and three feedback loops:

- The **inner** loop runs the builder against local checks, in seconds to minutes.
- The **verification** loop runs independent checks against the intent, in minutes to hours.
- The **outer** loop compares real outcomes in production with what was intended, over hours to days.

A lesson from any of the three loops can be promoted into the repository.

[Lifecycle map](https://alpercandemir.github.io/reflexive-engineering/#lifecycle-map) · [Six failure modes and fixes](https://alpercandemir.github.io/reflexive-engineering/adoption/#antipatterns) · [Where lessons belong](https://alpercandemir.github.io/reflexive-engineering/stages/evolve/#organizational-learning) · [Adoption skills](https://alpercandemir.github.io/reflexive-engineering/skills/)

## Working on this repository

The handbook is a zero-dependency static site that requires Node.js 22 or later.

```bash
make dev      # build and serve at http://127.0.0.1:8000/
make verify   # build, link and guardrail checks, skill validation, tests
```

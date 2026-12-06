# Reflexive Engineering — Drop-In Starter Kit

Copy only the files that solve real friction in your repository. None of these templates require a specific AI coding tool, language, or orchestration platform.

| File | Drop into your repo | Stage | What it gives you |
| --- | --- | --- | --- |
| [`intent-templates.md`](intent-templates.md) | Issue templates or team snippet | 02 · Intent | Three right-sized intent notes (`Low`, `Standard`, `High`) so small work stays light |
| [`adoption-plan-template.md`](adoption-plan-template.md) | `.reflexive/adoption-plan.md` | 01 · Adoption | Minimal, versionable repository adoption plan separating verified facts, classified gaps (`Blocking` / `Resolvable` / `Non-blocking` / `Deferred` / `Not applicable`), human approval, and resumable setup steps |
| [`github/pull_request_template.md`](github/pull_request_template.md) | `.github/pull_request_template.md` | 04 · Verify | Lean PR summary for intent, before/after observable behavior, trade-offs, and explicit untested gaps (risk checkboxes marked non-authoritative) |
| [`github/workflows/protected-verify.yml`](github/workflows/protected-verify.yml) | `.github/workflows/protected-verify.yml` | 04 · Verify | Unconditionally overlays and runs `main`’s clean protected baseline against the PR, reporting exact PR Head, Base, and Tested Merge SHAs |
| [`github/CODEOWNERS`](github/CODEOWNERS) | `.github/CODEOWNERS` | 04 · Verify | Locks `.github/`, `tests/protected/`, `contracts/`, verify scripts, `AGENTS.md`, and agent-routed docs to human owners |
| [`github/ruleset-and-selftest.md`](github/ruleset-and-selftest.md) | Repo setup checklist | 04 · Verify | GitHub Branch Ruleset, scoped token & sandbox controls, deny-by-default auto-merge rule, and 4-PR red-team selftest |
| [`independent-verifier-prompt.md`](independent-verifier-prompt.md) | Local verifier script / prompt | 04 · Verify | Context-isolation protocol for a fresh reviewer session without builder-summary bias (explicitly paired with deterministic baselines & human ownership) |
| [`reflexive-loop-cadence.md`](reflexive-loop-cadence.md) | Team docs / retro checklist | 05 · Evolve | Weekly 15-minute triage, 4-rung escalation ladder, and monthly `AGENTS.md` pruning |

## Important note on CI tamper resistance

A `pull_request` workflow runs from the PR branch and **cannot protect itself** from edits or deletion. Always deploy [`github/workflows/protected-verify.yml`](github/workflows/protected-verify.yml) together with [`github/CODEOWNERS`](github/CODEOWNERS), the [`main` branch ruleset](github/ruleset-and-selftest.md), and agent tokens lacking `workflows: write`—then run the 4-PR red-team selftest before trusting the gate.

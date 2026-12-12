# Reflexive Engineering — Repository Adoption

## Summary

Audit how your repository handles AI-assisted changes, review a plan that fits your existing tools and apply only the steps you approve.

## What it does

- Find conflicting agent instructions, broken references and gaps in verification.
- Identify which checks and ownership rules exist in the repository.
- Draft a plan that names the files each step would change and how to verify it.
- Apply approved steps and pause work affected by unresolved decisions or drift.
- Record progress so another session can resume without repeating completed work.

## Who it’s for

### Maintainers adopting coding agents

Start with the module where a mistake would be hardest to undo.

> Use reflexive-init to plan adoption for billing. Keep the current build and CI intact. Write only the plan.

### Engineers reviewing repository safeguards

See which protections you can establish locally and what a maintainer needs to confirm.

> Use reflexive-doctor to audit the repository without editing files. Show the evidence behind each finding.

### Teams working across sessions

Resume an approved plan with a fresh check for changes since the last session.

> Use reflexive-setup to resume our partially approved plan. Skip completed work and flag any approved step that is no longer safe to apply.

## About this skill

A coding agent can change a feature and its tests together. Both can agree on the same wrong behavior. A reviewer might catch the mistake today, then have to catch it again next week.

Reflexive Engineering helps you decide which rules should become lasting checks, which checks need protection from edits in a pull request and which decisions belong to a human.

### How it works

Start with a read-only audit or ask for a plan. Review the proposed changes and their verification criteria. Approve everything that is ready, one independent step or nothing at all.

For example, three instruction files might disagree about which package manager to use. If the lockfile and existing commands agree, you can approve a single command that runs lint and tests together. Leave the conflicting instructions and reviewer assignments untouched until the team decides what to change.

### Frameworks and tools

Three Agent Skills use your existing project layout, task runner and CI system. The pack includes selected practices and a worked example across five playbook stages, a sample adoption plan and eight starter templates. The scanner and checker use Node.js 22 or later with no external packages. Both have manual alternatives.

### Why use a saved plan?

A new session can read the decisions, dependencies, blockers and verification results from the repository. It can check what changed since approval before touching a file.

### Use cases

- Introduce a verification command in one legacy module.
- Find instructions that point to outdated files.
- Check whether protected tests have named owners.
- Resume an interrupted setup after a teammate changes the build.

### Known limitations

The pack covers repository setup and maintenance. It does not implement features, certify correctness or grant merge authority. A human must confirm remote branch settings and decide which business rules need stronger checks.

## Technical details

- **reflexive-doctor** inspects repository files and reports structural findings separately from engineering judgment. It may run safe local verification. It does not edit repository files.
- **reflexive-init** scans the repository, asks about consequential gaps and writes or updates only `.reflexive/adoption-plan.md`. A new plan starts with approval pending.
- **reflexive-setup** checks human approval and Git drift, applies eligible steps, verifies the result where possible and records progress in the plan.

## See it in action

### Request

Audit reflexive-showcase without changing any files. Use the local scanner and checker only. Which checks can you confirm, and what do I still need to review?

### Result from a local run of the bundled helpers

At revision `31a32ada7bef`, the scanner inspected 82 files. It found a Go service with 13 test files, separate protected and architecture test directories, and one GitHub Actions workflow.

The checker returned seven passes, zero warnings, zero failures and one inapplicable check.

- **Instructions** — The root AGENTS.md file was present and concise at 33 lines. All eight referenced documents resolved.
- **Verification** — The Makefile exposed a verify target. The scanner also found two verification scripts.
- **Ownership** — CODEOWNERS covered the instruction, CI and protected paths that the checker detected.
- **Workflow** — The checker found none of the known workflow problems it tests for in protected-verify.yml.
- **Pull requests** — The template made clear that a contributor’s risk label does not set the approval rules.
- **Plan drift** — No saved adoption plan existed, so there was no prior revision to compare.

Both helpers exited successfully. The working tree was clean before and after the run. The application tests were outside the scope of this request. A maintainer still needs to confirm which reviews are required, who can bypass them and whether the protected tests cover the right business behavior.

## Compatibility and permissions

Use a coding agent with access to the target working tree. Planning needs permission to write the plan. Setup needs permission to edit approved files and run local verification. Git supports revision checks. The automated helpers need shell access and Node.js 22+. No external service or paid tool is required by the helpers. Project verification may need additional services or dependencies.

## FAQ

### Can I start without changing files?

Yes. Ask for a read-only audit with reflexive-doctor. Ask it to skip project commands if you only want structural inspection.

### Must I adopt the whole playbook?

No. Pick one module or one recurring failure. Approve only the independent steps you want to take.

### What happens if a file changes after approval?

Setup checks the current tree against the saved revision. It pauses affected steps when their assumptions no longer hold and records the conflict for review.

### Does a passing audit mean my application is correct?

No. It confirms specific structural checks. Review the actual behavior against the original intent and test the cases that could disprove it.

### Can I use the pack without Node.js?

Yes. The skills include manual inspection steps. Ask the agent which checks it could perform and which remain untested.

### Has this example run through Agensi?

The example was measured locally with the bundled scripts. It does not establish compatibility with a particular connected agent or hosted session.

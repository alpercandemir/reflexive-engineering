---
name: reflexive-doctor
description: >-
  Run a read-only health check and drift audit on a repository's Reflexive
  Engineering playground, separating mechanically verified facts from semantic
  assessments without arbitrary maturity scores. Invoke explicitly ONLY to verify
  or maintain a repository's Reflexive Engineering setup; NEVER trigger for
  debugging application bugs or writing feature tests.
license: MIT
compatibility: Portable across Agent Skills hosts (Claude Code, OpenAI Codex, Google Antigravity). Optional Node.js 22+ runs deterministic checks automatically; manual shell fallback works without Node.
metadata:
  author: reflexive-engineering
  version: "2.0.0"
  playbook: https://alpercandemir.github.io/reflexive-engineering/
---

# reflexive-doctor — Read-Only Playground Verification, Drift Audit & Maintenance

Verify whether a repository's Reflexive Engineering playground is accurately configured, free of structural regressions, and still aligned with the living codebase over time.

> **Read-only by default:** Never modify repository files, git history, or CI configurations during `reflexive-doctor`. Produce evidence-backed findings and actionable recommendations; if fixes are needed, let the user decide whether to update via `reflexive-init` / `reflexive-setup` or a targeted manual PR.

## Workflow

1. **Run deterministic mechanical checks first.**
   - Execute the bundled zero-dependency checker:
     ```bash
     node <skill-dir>/scripts/doctor-check.mjs .
     ```
     (Add `--json` if you need structured output. If Node.js is unavailable, run the read-only shell checks in [references/doctor-checks.md](./references/doctor-checks.md).)
   - Capture every mechanical finding (`PASS`, `WARN`, `FAIL`, `NOT_APPLICABLE`) verbatim with its file/path evidence:
     - Root agent instruction presence, line-count discipline (<= 150L concise, > 300L bloated), broken local references, and unlinked multi-file conflict risk.
     - Repeatable local `verify` command availability and manifest validity.
     - `CODEOWNERS` coverage of `.github/`, `AGENTS.md`, agent-routed docs, and declared protected paths (when applicable).
     - CI tamper-resistance guardrails (no `pull_request_target` pwn-request hazard, no spoofable label bypass, clean `rm -rf` before main-baseline overlay, tested merge tree SHA reporting).
     - PR template risk-tier disclaimer integrity.
     - `.reflexive/adoption-plan.md` schema, gap/readiness consistency, approval field integrity, incomplete steps, and git drift since `base_revision`/`applied_revision`.

2. **Optionally test the local `verify` command (read-only / safe check).**
   - If a local `verify` command is documented in `AGENTS.md` or detected by `doctor-check.mjs`, check whether it is safe and non-destructive to run (never run deploy, migration, or production commands).
   - If safe (or explicitly confirmed by the user), run the local `verify` command and record its exact command and exit code as a **Mechanically Verified Fact** (`PASS` or `FAIL`). If skipped (e.g., requires Docker/credentials not running locally), record it explicitly as `UNTESTED` with reason.

3. **Perform semantic assessment (explicitly labeled as Agent Judgment).**
   - Follow [references/doctor-checks.md](./references/doctor-checks.md) to evaluate what scripts cannot reliably decide:
     - **Instruction accuracy:** Do commands, paths, and module boundaries in `AGENTS.md` and routed docs still match the real codebase?
     - **Cross-file contradictions:** Do `AGENTS.md`, `CLAUDE.md`, `.cursorrules`, `CONTRIBUTING.md`, or CI configs contradict each other?
     - **Invalidated assumptions:** Did recent commits (especially flagged git drift) invalidate decisions or assumptions recorded in `.reflexive/adoption-plan.md` or ADRs?
     - **Pruning & Escalation Ladder opportunities:** Are any prose rules in `AGENTS.md` stale, obsolete, or repeated enough to promote into a type, linter, architecture test, or local fixture (monthly pruning check)?
     - **Critical boundary coverage:** Do sensitive areas (auth, payments, migrations, public contracts) have durable behavioral verification and human ownership?

4. **Present an honest, evidence-backed report (zero maturity scores).**
   - Structure output into four clear sections:
     1. **Mechanically Verified Facts** — Exact `PASS` / `WARN` / `FAIL` / `NOT_APPLICABLE` / `UNTESTED` items with file paths and command exit codes.
     2. **Semantic Assessment (Agent Judgment)** — Clearly labeled judgment findings with supporting file/line evidence.
     3. **Drift & Incomplete Adoption Items** — Any open `Blocking` / `Deferred` gaps, incomplete plan steps, or git drift since adoption.
     4. **Actionable Next Steps** — Concrete, minimal follow-ups (e.g., fix broken link, prune 2 obsolete lines, re-run `/reflexive-init` to re-plan drifted CI, or enable GitHub Branch Ruleset manually).
   - **Never emit an arbitrary maturity score** (e.g., "82/100" or "Level 3") and **never claim passing structural checks guarantees engineering or verification quality**.

## Supporting References

- [references/doctor-checks.md](./references/doctor-checks.md) — Mechanical check catalog, non-Node fallback checks, semantic review checklist, and monthly maintenance/pruning criteria.
- [scripts/doctor-check.mjs](./scripts/doctor-check.mjs) — Zero-dependency deterministic verifier and drift detector.

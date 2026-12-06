# Portable Reflexive Engineering Skill System — Usage Guide

This repository ships two portable, open-standard Agent Skills—`reflexive-init` and `reflexive-execute`—so developers can move from uncertain engineering requests to bounded, verified implementation across **Claude Code**, **OpenAI Codex**, and **Google Antigravity** from one canonical workflow definition.

> **Usable without installing skills:** Every concept here is plain Markdown and standard Git. A developer or any coding agent can follow [`templates/change-spec-template.md`](../../templates/change-spec-template.md) and [`templates/intent-templates.md`](../../templates/intent-templates.md) manually without installing or invoking any skill.

---

## 1. What the Skills Do & When to Use Each

| Skill | Purpose | Modifies App Code? | When to Use |
| --- | --- | --- | --- |
| **`reflexive-init`** | Repo-grounded discovery, targeted questions, gap classification, risk/approval tagging, and persistent `spec.md` + `execution.md` creation | **No** (explicitly authorized disposable spikes only) | Starting ambiguous, multi-module, `Standard` (unclear), `High`, or `Meta-change` work—or whenever `reflexive-execute` stops on a blocker |
| **`reflexive-execute`** | Validates spec readiness/approval/freshness, implements inside authorized boundaries, runs local verification within retry budget, and records verification evidence | **Yes** (within authorized scope) | Executing a `READY` or `READY_WITH_WARNINGS` change spec, or running the lightweight fast path on a clear `Low`-risk edit |

---

## 2. Installation Guidelines (By Harness)

For an overview of what each skill does and how they work together, see the [Agent Skills page in the playbook](https://alpercandemir.github.io/forge-relay/skills/).

### Option A · Project-Scoped Install (Recommended — All Three Harnesses)

Install once at your repository root so teammates and stateless agents share the exact same versioned workflow:

```bash
TMP_DIR="$(mktemp -d)"
git clone --depth 1 https://github.com/alpercandemir/forge-relay.git "$TMP_DIR"

mkdir -p .agents/skills .claude/skills scripts templates
cp -R "$TMP_DIR/.agents/skills/reflexive-init" .agents/skills/
cp -R "$TMP_DIR/.agents/skills/reflexive-execute" .agents/skills/
cp -R "$TMP_DIR/.claude/skills/reflexive-init" .claude/skills/
cp -R "$TMP_DIR/.claude/skills/reflexive-execute" .claude/skills/
cp "$TMP_DIR/templates/change-spec-template.md" templates/
cp "$TMP_DIR/scripts/sync-skill-adapters.mjs" "$TMP_DIR/scripts/validate-skills.mjs" scripts/

test -f CLAUDE.md || printf '@AGENTS.md\n' > CLAUDE.md
grep -qxF '/.reflexive/scratch/' .gitignore 2>/dev/null || printf '\n/.reflexive/scratch/\n' >> .gitignore
rm -rf "$TMP_DIR"

node scripts/validate-skills.mjs
```

> Protect `.agents/skills/`, `.claude/skills/`, `CLAUDE.md`, `scripts/sync-skill-adapters.mjs`, and `scripts/validate-skills.mjs` in `.github/CODEOWNERS` as Meta-changes.

### Option B · Personal / Global Install (Per Harness)

- **Claude Code:** Copy `.agents/skills/reflexive-{init,execute}` into `~/.claude/skills/`. Note that canonical `SKILL.md` omits `disable-model-invocation: true`, so add that key to the copied frontmatter if you want manual-only invocation globally (project-scoped `.claude/skills/` adapters include it automatically). Invoke via `/reflexive-init` and `/reflexive-execute`.
- **OpenAI Codex:** Copy `.agents/skills/reflexive-{init,execute}` into `~/.agents/skills/` (retains `agents/openai.yaml` with `allow_implicit_invocation: false`). Invoke via `$reflexive-init` and `$reflexive-execute`.
- **Google Antigravity:** Copy `.agents/skills/reflexive-{init,execute}` into `~/.gemini/config/skills/`. Invoke via `/reflexive-init` and `/reflexive-execute`.

---

## 3. Invoking Skills Across Supported Agents

One canonical implementation lives under `.agents/skills/<name>/SKILL.md` (strict `agentskills.io` frontmatter). Vendor files add only discovery and invocation control—zero duplicated engineering logic.

| Agent Host | Discovery Path | Invocation | Explicit-Invocation Control | Interactive Questions |
| --- | --- | --- | --- | --- |
| **Claude Code** | `.claude/skills/<name>/SKILL.md` (thin generated adapter) + `CLAUDE.md` (`@AGENTS.md`) | `/reflexive-init`, `/reflexive-execute` | `disable-model-invocation: true` in `.claude/skills/` | Native `AskUserQuestion` (fallback: numbered Markdown) |
| **OpenAI Codex** | `.agents/skills/<name>/SKILL.md` + `agents/openai.yaml` | `$reflexive-init`, `$reflexive-execute` | `policy.allow_implicit_invocation: false` in `agents/openai.yaml` | Native `request_user_input` when supported (fallback: numbered Markdown) |
| **Google Antigravity** | `.agents/skills/<name>/SKILL.md` | `/reflexive-init`, `/reflexive-execute` | Workflow explicit-authorization guard + host permissions *(see limitations below)* | Native `ask_question` (fallback: numbered Markdown) |

### Honest Platform Limitations

- **Google Antigravity explicit-invocation flag:** Antigravity's workspace skill spec does not currently define a frontmatter flag equivalent to Claude Code's `disable-model-invocation: true` or Codex's `allow_implicit_invocation: false`. `reflexive-execute` compensates by requiring explicit user intent before editing files, backed by host permission prompts and OS/Git boundaries.
- **Skills are never a security boundary:** Prompt instructions guide behavior; real enforcement lives in OS/container sandboxes, scoped VCS tokens (without `workflows: write`), `CODEOWNERS`, branch rulesets, and protected CI (`templates/github/workflows/protected-verify.yml`).
- **Runtime testing status:** Static schemas, Codex sidecars, Claude adapters, and deterministic spec invariants are verified automatically by `make verify`. Live behavioral scenarios E1–E8 (`docs/skills/evals/behavioral-scenarios.md`) passed **8/8** in fresh isolated **non-interactive Google Antigravity** subagent sessions against disposable copies of `reflexive-showcase` (2026-12-06; native interactive `ask_question` UI flow not exercised in non-interactive runs); live **OpenAI Codex** (`codex-cli 0.169.0` ChatGPT usage limit) and **Claude Code** (Node 26 `SlowBuffer` startup crash on this host) runs remain pending on an unblocked host/quota.

---

## 4. Lightweight Fast Path (Zero Unnecessary Ceremony)

Routine `Low`-risk edits do **not** require running `reflexive-init` first.

Invoke `reflexive-execute` directly with a well-defined, unambiguous `Low`-risk request (for example, fixing a broken parameter name under `docs/public/`):

1. `reflexive-execute` inspects `AGENTS.md` and target files first.
2. It verifies the request is genuinely `Low` risk with zero `BLOCKER` gaps.
3. It writes a compact proportionate `.reflexive/changes/<change-id>/spec.md` and `execution.md`, executes the edit, and runs the local verify command.

If discovery uncovers ambiguity, business-rule decisions, cross-module coupling, or `High`/`Meta-change` risk, `reflexive-execute` stops without editing application code and redirects to `reflexive-init`. The fast path never bypasses approval, protected checks, or security boundaries.

---

## 5. Gaps, Readiness, Risk, and Approval (Kept Orthogonal)

Every change specification tracks three independent dimensions:

1. **Gap Classification -> Readiness**
   - `BLOCKER` (`OPEN`): Missing consequential decision preventing safe coding -> `readiness: BLOCKED`.
   - `WARNING` (`OPEN`, with zero open blockers): Reversible, documented minor assumption -> `readiness: READY_WITH_WARNINGS`.
   - `INFO` (or zero open blockers/warnings): Observation only -> `readiness: READY`.
2. **Risk Tier** (reuses the playbook's existing tiers)
   - `Low`, `Standard`, `High`, or `Meta-change` (mechanical path floor + semantic escalation).
3. **Approval Status** (never fabricated by an agent)
   - `not_required` (allowed only for `Low` / `Standard` when repo policy permits), `pending`, `approved`, `rejected`, or `stale`.
   - `High` and `Meta-change` specs require explicit human approval (`approved_by` and `approved_at`) before `reflexive-execute` will edit code.

---

## 6. Resuming Work Across Sessions, Developers, or Agents

All resumable state lives in two files under `.reflexive/changes/<change-id>/`:

- **`spec.md`** — Approved engineering intent (kept stable during execution; mutated only through explicit re-discovery).
- **`execution.md`** — Mutable lifecycle state (`discovery`, `blocked`, `ready`, `implementing`, `awaiting_independent_verification`, `verified`, `failed_or_stopped`), retry count (`retries_used` / `retry_budget`), minor execution assumptions, raw local verification output, and verification handoff.

To resume in a brand-new session or a different agent (e.g., started with `/reflexive-init` in Claude Code, executed with `$reflexive-execute` in Codex):

1. Open the repo in the new agent and invoke `reflexive-execute` naming `<change-id>`.
2. The agent reads `spec.md`, `execution.md`, and `AGENTS.md` fresh from disk—zero chat memory required.
3. It revalidates structure (`node scripts/validate-skills.mjs --spec .reflexive/changes/<change-id>`) and checks `base_revision` against current `HEAD` for contract or module drift before writing code.

When a change merges and its durable lessons live in contracts, tests, or ADRs, either archive the folder under `.reflexive/changes/archive/<YYYY-MM-DD>-<change-id>/` or remove the ephemeral folder. Temporary spikes stay in `.reflexive/scratch/` (gitignored).

---

## 7. Reviewing & Approving Specifications

Before approving a `High` or `Meta-change` specification:

1. Verify `Observable Outcomes`, `Acceptance Criteria` (including failure/race/auth edges), and `Domain Invariants` match product intent.
2. Inspect every `WARNING` assumption—if an assumption changes observable behavior or risk, escalate it to a `BLOCKER`.
3. Check `Execution Boundaries` and `Rollout & Recovery Considerations` (flag name, pilot cohort, pause criteria, reconciliation).
4. Record explicit human approval in `spec.md` frontmatter (`approval_status: approved`, `approved_by: @your-handle`, `approved_at: YYYY-MM-DD`) and update `execution.md` `lifecycle_state` from `discovery` to `ready`.

---

## 8. Performing Independent Verification (& Evaluating `reflexive-verify`)

`reflexive-execute` never represents local checks as independent verification. Distinguish all five layers explicitly:

1. **Local implementation checks** — Builder runs `make verify` (recorded in `execution.md`).
2. **Protected verification** — CI runs `Verify against main baseline` (`templates/github/workflows/protected-verify.yml`) + `CODEOWNERS` + branch ruleset.
3. **Independent evaluation** — A cold peer engineer or fresh context-isolated verifier session runs [`templates/independent-verifier-prompt.md`](../../templates/independent-verifier-prompt.md) using only `spec.md`, raw `git diff <base>...HEAD`, and raw verification output (withholding builder chat history and summaries).
4. **Human approval** — Accountable reviewer / Code Owner approves the exact commit SHA.
5. **Production validation** — Release owner observes real customer outcomes against `spec.md` pause/expand criteria.

### Evaluation: Should a Separate `reflexive-verify` Skill Exist?

**Decision for v1: Defer `reflexive-verify` (not added in the first release).**

- **Why:** Deterministic protected verification already runs in CI (`protected-verify.yml`), and context-isolated independent AI verification already has a crisp checklist in `templates/independent-verifier-prompt.md`. Invoking a verification skill inside the *same* builder session violates context isolation and risks creating false independence.
- **When a future `reflexive-verify` skill would add value:** Only when invoked inside a **separate, read-only, fresh session** (or CI job) with zero builder conversation history to automate assembling read-only inputs and emitting the structured Pass/Fail/Untested matrix.
- **Proposed v2 interface (if justified later):**
  - *Inputs:* `<change-id>` (reads `spec.md`), `<base-sha>..<candidate-sha>` (`git diff`), and raw CI/local verification log path.
  - *Explicitly withheld:* Builder chat transcript, PR narrative rationale, and `execution.md` commentary beyond raw command logs.
  - *Permissions:* Read-only workspace (no file writes, no branch pushes).
  - *Output:* Structured status matrix (`Intent & invariants`, `Failure & edge paths`, `Check integrity`, `Scope & maintainability`), blocking findings (`file:line`), explicit untested gaps, and recommendation (`RETURN TO EXECUTION` | `READY FOR HUMAN OWNER REVIEW` | `ESCALATE INTENT AMBIGUITY`).

---

## 9. Short End-to-End Walkthrough

1. **Start discovery:** Run `/reflexive-init` (Claude Code / Antigravity) or `$reflexive-init` (Codex): *"Add date-range filtering to `GET /v1/orders`"*.
2. **Repo-grounded questions:** The skill reads `AGENTS.md`, `internal/orders/store.go`, and `internal/httpapi/orders_handler.go`, confirms `tenantID` is required, and records `GAP-001` (`WARNING`: tie-breaker order `created_at DESC, id DESC`).
3. **Persisted spec:** Writes `.reflexive/changes/invoice-date-range-filter/spec.md` (`readiness: READY_WITH_WARNINGS`, `risk_tier: Standard`, `approval_status: not_required`) and `execution.md` (`lifecycle_state: ready`), validated by `node scripts/validate-skills.mjs --spec ...`.
4. **Execute (same or different agent):** Run `/reflexive-execute invoice-date-range-filter` (or `$reflexive-execute ...`). The skill validates readiness and freshness, implements inside `internal/orders/` and `internal/httpapi/`, passes `make verify`, records raw evidence in `execution.md`, and sets `lifecycle_state: awaiting_independent_verification`.
5. **Independent check & merge:** A peer or fresh verifier reviews `spec.md`, raw diff, and CI checks; human owner merges.

See all eight realistic scenarios under [`docs/skills/examples/README.md`](examples/README.md).

---

## 10. Maintaining & Extending the Skills

- **Edit only the canonical source:** Make all workflow edits under `.agents/skills/<name>/SKILL.md` and `.agents/skills/<name>/references/`.
- **Resynchronize Claude Code adapters:** Run `make sync-skills` (or `node scripts/sync-skill-adapters.mjs`). Never hand-edit `.claude/skills/*/SKILL.md`.
- **Validate deterministically:** Run `make verify-skills`, `make test`, or the full `make verify`.
- **Syntactic vs. semantic validation:** `scripts/validate-skills.mjs` proves structural consistency (required metadata, unique gap IDs, readiness/blocker alignment, approval fields, retry bounds, adapter sync). It **cannot** prove that a specification captured every business rule or architectural edge case—semantic correctness still depends on repo-grounded discovery, protected tests, independent evaluation, and human review.

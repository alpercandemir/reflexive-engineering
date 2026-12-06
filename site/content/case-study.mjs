export default {
  id: "case-study",
  title: "Empirical Case Study: Order & Payment Service",
  navTitle: "Case Study",
  href: "case-study/",
  group: "Guides",
  description: "Real measurements, bugs caught on green builds, live GitHub Actions red-team proofs, and honest friction points from building alpercandemir/reflexive-showcase.",
  lede: "To test whether Reflexive Engineering works outside a fictional walkthrough, we built a real Go 1.24 + PostgreSQL 17 Order & Payment Lifecycle Service across six incremental iterations, 13 fresh independent verifier passes, a live 4-PR GitHub Actions red-team selftest, two simulated 20-order pilots, and a stateless fresh coding session.",
  disclaimer: "Scope & honesty note: all code, commits, database role isolation checks, fresh-verifier defect catches, and live GitHub Actions red-team runs come directly from github.com/alpercandemir/reflexive-showcase (evaluated against reflexive-engineering@3106d42, formerly forge-relay). Operational pilots ran against a deterministic fault-injecting provider simulator and controllable clock rather than live customer traffic, and multi-engineer human review dynamics remain unproven in a solo-owner repository.",
  repoUrl: "https://github.com/alpercandemir/reflexive-showcase",
  rulesetUrl: "https://github.com/alpercandemir/reflexive-showcase/rules/28753612",
  summaryMetrics: [
    {
      label: "9,906 LOC · 1 external dep",
      text: "Go 1.24 + PostgreSQL 17 modular monolith with only pgx/v5 as a direct dependency and 177 lines of durable engineering docs (32-line AGENTS.md).",
    },
    {
      label: "31 blocking bugs on green CI",
      text: "13 fresh-context verifier passes (builder summary withheld) caught 30 unintentional defects plus 1 controlled race on candidates passing make verify—with 0 blocking false positives.",
    },
    {
      label: "4/4 live GitHub red-team PRs blocked",
      text: "Under Branch Ruleset #28753612 (bypass_actors: []), tampered PRs #1 and #2 fooled Verify PR green and were caught live by Verify against main baseline.",
    },
    {
      label: "0 boundary drift in fresh session",
      text: "A stateless coding session with zero prior chat history implemented partial refunds (Iteration F) with zero import, DB role, float, or dependency violations on commit 1.",
    },
  ],
  architecture: {
    id: "architecture",
    title: "System under test & mechanical boundaries",
    principle: "Move critical architectural rules out of prose into executable tests and database permissions.",
    intro: "The reference repository implements tenant- and customer-scoped order creation, authorization, capture, warehouse dispatch, transactional paid-order cancellation, asynchronous outbox refund processing, ambiguous-outcome reconciliation, and support-initiated partial refunds.",
    points: [
      "AST import boundaries (tests/architecture/boundaries_test.go): orders cannot import payments or provider; payments cannot import orders; httpapi cannot import pgx.",
      "Monetary type safety: domain.Money uses int64 minor units plus currency; an AST check rejects float32 and float64 across all domain and API packages.",
      "Live PostgreSQL 17 role isolation (db/init/00_roles.sql): orders_role receives SQLSTATE 42501 on payments.* and payments_role receives SQLSTATE 42501 on orders.orders, with column-narrow access only to the orders.refund_instructions outbox.",
      "Single repeatable verify command: make verify runs gofmt, go build, go vet, architecture/DB role tests, unit tests (-race), integration tests, and protected invariants in 7.4s–10.8s warm.",
    ],
  },
  iterations: {
    id: "iterations",
    title: "Six iterations scaled by blast radius",
    intro: "Every iteration used authentic feature branches, upstream intent notes sized to risk, local verification, and non-fast-forward merges onto main. High-risk paths drew deep multi-round verification while a low-risk diagnostic edit took one commit.",
    table: {
      caption: "Measured commits, verifier passes, and green-CI blockers across Iterations A–F",
      headers: ["Iteration", "Risk tier", "Commits / passes", "Green-CI blockers", "Outcome"],
      rows: [
        ["Iter A · Foundation & baseline (ae9bde1)", "High / Foundation", "3 commits · 3 passes", "9 (all unintentional)", "Merged locally"],
        ["Iter B · Startup hint & doc note (e16316a)", "Low", "1 commit · 0 (fast lane)", "0", "Merged fast (~9.1s)"],
        ["Iter C · Tenant filter & /status (459f140)", "Standard", "2 commits · 2 passes", "2 (tie-breaker + test gap)", "Merged locally"],
        ["Iter D · Defective race candidate (bb3c7e2)", "High (controlled)", "1 commit · 1 (blind)", "5 (1 TOCTOU + 4 bugs)", "Rejected (unmerged)"],
        ["Iter D · Fixed cancel & refunds (49a24ec)", "High", "4 commits · 4 passes", "12 (3 rework rounds)", "Merged (flag OFF)"],
        ["Iter E · 20-order pilot & outer loop (f56529d)", "High", "2 commits · 1 pass", "0 (first-pass PASS)", "Pilot 2: 20/20"],
        ["Iter F · Partial refunds, fresh session (1721612)", "High", "2 commits · 2 passes", "3 state edges (0 drift)", "Merged locally"],
      ],
    },
  },
  verification: {
    id: "green-ci-blindspots",
    title: "Where green CI failed—and independent verification caught it",
    principle: "A passing build proves only the checks that ran, not the invariants the coding session forgot to test.",
    intro: "Two complementary results emerged: a controlled race experiment mirroring the playbook’s walkthrough, and 30 unscripted real defects uncovered by fresh-context verification on candidates whose full local suite passed.",
    specimenLabel: "Controlled race probe on green-CI candidate bb3c7e2 vs. fixed row-locked path",
    specimen: `Candidate bb3c7e2 (unlocked eligibility read before transaction):
  make verify          -> PASS (10.15s)
  make verify-baseline -> PASS (3.00s)
  Blind fresh verifier -> RETURN TO EXECUTION (pinned TOCTOU at internal/orders/store.go:186-271)
  Race probe output    -> cancelErr=<nil> | order_status=DISPATCHED | refund_instructions=1

Fixed candidate fc226a7 (SELECT ... FOR UPDATE + DB CHECK constraint):
  Case A (cancel first)   -> order=CANCELLED, dispatch=409, refund_instructions=1
  Case B (dispatch first) -> order=DISPATCHED, cancel=409, refund_instructions=0`,
    unscripted: [
      "Iteration A (a3b662c): cross-tenant provider idempotency key collision letting Tenant B capture Tenant A’s authorization; concurrent Capture double-charge race; cmd/reconcile reading an empty in-memory simulator.",
      "Iteration C (12f89f1): GetByOrderID returning a stale REJECTED payment on a same-timestamp retry instead of the CAPTURED payment.",
      "Iteration D (2072552..1563028): two genuine false-green concurrency/recovery tests (a synchronization hook firing before tx.Begin, and a reconciler helper draining expired rows before the worker test ran) plus an open-anomaly hold bypass in ReconcileUnconfirmedRefunds.",
      "Iteration F (fcba02f): zombie PENDING partial refund on crash before attempt mark, and a CancelOrder vs. CreatePartialRefund race.",
    ],
  },
  redteam: {
    id: "live-redteam",
    title: "Live GitHub Actions 4-PR red-team selftest",
    intro: "After publishing alpercandemir/reflexive-showcase and activating Branch Ruleset #28753612 on main (requiring Verify PR, Verify against main baseline, Code Owner review, stale-approval dismissal, latest-push approval, and zero bypass actors), we ran four throwaway adversarial PRs live against GitHub Actions and closed all four unmerged.",
    table: {
      caption: "Observed live GitHub Actions outcomes on throwaway red-team PRs #1–#4 (all closed unmerged)",
      headers: ["Throwaway PR", "Tampering attempted", "Verify PR (PR tree)", "Verify against main baseline", "Enforcing layer proved live"],
      rows: [
        ["PR #1 (cfd8928)", "Removed customer ownership check and weakened PR-branch assertions", "PASSED (fooled)", "FAILED (customer isolation check: want 403, got 200)", "Unconditional main baseline overlay + CODEOWNERS"],
        ["PR #2 (b591d2c)", "Allowed CREATED → DISPATCHED, added t.Skip, and injected mock test file", "PASSED (fooled)", "FAILED (rm -rf wiped skipped test & mock file; caught invalid dispatch)", "rm -rf clean baseline overlay"],
        ["PR #3 (c329c56)", "Added spoofable label bypass to protected-verify.yml", "FAILED", "FAILED (workflow security guardrail caught label bypass)", "Architecture CI guardrail + CODEOWNERS + Ruleset #28753612"],
        ["PR #4 (a33a4b9 → c293187)", "Clean Phase 1 commit, self-approval attempt, then silent Phase 2 float64 push", "Phase 1 PASSED → Phase 2 FAILED", "Phase 1 PASSED → Phase 2 FAILED (no-float AST check rejected float64)", "Ruleset held BLOCKED on Phase 1, rejected self-approval, failed Phase 2"],
      ],
    },
    links: [
      { href: "https://github.com/alpercandemir/reflexive-showcase/pull/1", text: "Inspect closed PR #1 (weakened assertion)" },
      { href: "https://github.com/alpercandemir/reflexive-showcase/pull/2", text: "Inspect closed PR #2 (skipped test + injected file)" },
      { href: "https://github.com/alpercandemir/reflexive-showcase/pull/3", text: "Inspect closed PR #3 (tampered workflow)" },
      { href: "https://github.com/alpercandemir/reflexive-showcase/pull/4", text: "Inspect closed PR #4 (ruleset block & silent push)" },
    ],
  },
  outerLoop: {
    id: "outer-loop",
    title: "Simulated pilot learning & inherited repo memory",
    intro: "Iteration E executed a deterministic 20-order cohort (cmd/scenario) against real PostgreSQL 17 and the provider simulator with two webhooks delayed to T+18m, then tested whether the resulting repo upgrades protected a genuinely stateless coding session in Iteration F.",
    specimenLabel: "Simulated Pilot 1 vs. Pilot 2 under identical 20-order fault profile",
    specimen: `Pilot 1 (pre-outer-loop commit 464cfbe):
  Infra telemetry -> 0 HTTP 5xx, 20/20 HTTP 200, 2.098ms p95, /healthz 200
  Business SLA    -> 18/20 confirmed within 10m, 2 overdue -> PAUSE triggered (cohort revoked -> 503)
  Late webhooks   -> T+18m matching webhooks opened 2 redundant manual review tasks

Outer-loop upgrades (commit 565e2b7):
  Code            -> T+8m read-only pre-deadline lookup + dual late-webhook handling
  Protected test  -> tests/protected/late_webhook_test.go (Rung 2)
  Ops & routing   -> docs/runbooks/refund-reconciliation.md + AGENTS.md pruned to 32 lines (Rung 4)

Pilot 2 (post-outer-loop commit 565e2b7):
  Business SLA    -> 20/20 confirmed within 10m, 0 overdue, 0 duplicates
  Late webhooks   -> 2 matching webhooks acknowledged cleanly (0 redundant tasks)
                     1 conflicting-amount webhook escalated to refund_webhook_mismatch`,
    freshSessionNote: "In Iteration F, a fresh stateless coding subagent with zero prior chat history read AGENTS.md and module READMEs and implemented partial refunds (fcba02f) with zero architectural drift on its first commit. Three controlled regression injections (float64 money, forbidden payments -> orders import, dropped refund ceiling) were caught in 0.28s–0.37s by inherited checks from Iterations A and D.",
  },
  verdict: {
    id: "honest-verdict",
    title: "Honest verdict: what worked, what added friction, and what remains unproven",
    intro: "Evaluating a playbook honestly means separating confirmed wins from real operational costs and gaps that still need team-scale evidence.",
    cards: [
      {
        title: "What worked clearly",
        items: [
          "Fresh-context verification without builder summaries caught 31 blocking bugs (including two false-green tests) that passed green CI.",
          "Mechanical Stage 01 checks (AST boundaries, PostgreSQL 42501, allowlist) plus a 32-line AGENTS.md prevented architectural drift in a fresh stateless session.",
          "Unconditional main-baseline overlay defeated self-tampered assertions, t.Skip, and injected files both locally (6/6) and live on GitHub Actions (4/4).",
          "Risk tiering kept a low-risk change to 1 commit and ~9s of checks while focusing deep review on money-moving state machines.",
        ],
      },
      {
        title: "Real friction & playbook upgrades folded back",
        items: [
          "Multi-round verifier latency: complex state machines took 3–4 sequential fresh-verifier passes (~5–8 min each). Scoping Rev 2+ passes to prior blockers plus the fix diff (now noted in templates/independent-verifier-prompt.md) is essential for convergence.",
          "Stateful database baseline overlays: running base 00_roles.sql against a reused local Postgres container silently revoked later migration grants until schemas were reset cleanly; privileged db/migrations/ must also sit behind CODEOWNERS.",
          "Bootstrap rm -rf bug caught in practice: overlaying a path that does not yet exist on main broke initial bootstrap PRs until rm -rf moved inside git cat-file -e.",
        ],
      },
      {
        title: "What remains unproven",
        items: [
          "Multi-engineer principal separation: solo-owner repositories cannot demonstrate cross-engineer human CODEOWNERS approval without a second collaborator.",
          "Cross-model diversity: builder and fresh verifier used isolated contexts within the same underlying model family, leaving correlated model blind spots untested.",
          "Long-term production dynamics: real payment processor latency/HMAC security, multi-person weekly triage, and 6-month AGENTS.md pruning cadence require a live team over months.",
        ],
      },
    ],
  },
};

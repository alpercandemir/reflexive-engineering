export default {
  id: "evolve",
  num: "05",
  title: "Production & Evolution",
  loopTag: "Outer loop · Hours to days",
  description: "Check real customer outcomes on user-facing or risky rollouts, reconcile side effects safely, and build repo memory so stateless agents stop repeating mistakes.",
  lede: "An endpoint handles twenty pilot cancellations with zero HTTP errors and flat latency, yet ten minutes later two customers still see “Refund pending.” The release owner must decide whether to continue the rollout. The team also needs to decide how to catch this failure earlier next time.",
  shift: {
    oldWay: "Human teams carried lessons in their heads after incidents or PR reviews, while postmortems often stopped at hotfixes or bloated checklist docs.",
    newFundamental: "Stateless agents forget every chat and PR comment between sessions. Verify customer outcomes in recoverable cohorts, encode recurring lessons at the lowest-maintenance durable layer, and prune stale prose rules every month.",
  },
  figure: "evolve",
  mechanics: [
    {
      id: "progressive-exposure",
      title: "Roll out in recoverable cohorts and plan state reconciliation",
      text: "Use feature flags, small cohorts, canaries, or safe probes to keep blast radius within what your team can inspect and repair. Reverting application code never undoes external side effects like charges or emails—pair risky changes with clear pause criteria and reconciliation steps.",
    },
    {
      id: "signals",
      title: "Watch customer outcomes, not just infrastructure graphs",
      text: "A release can show zero HTTP 500s and normal CPU while silently breaking the user promise. Measure system health alongside the customer signal agreed in Stage 02 over the same window.",
    },
    {
      id: "close-the-loop",
      title: "Ask two questions after every surprise—and fix upstream",
      text: "Every production surprise needs two answers: (1) how do we reconcile the immediate impact? and (2) which stage should have caught this? Route the permanent fix as early as possible: missing boundaries update Stage 01; missing state transitions update Stage 02; untested invariants update Stage 04; visibility gaps update Stage 05.",
    },
    {
      id: "prune-and-measure",
      title: "Prune stale rules and measure verified outcomes, not code volume",
      text: "Never react to every bug by piling permanent rules onto AGENTS.md. Accumulated prose slows agents down and creates contradictions. Audit rules monthly, retire obsolete checks, and judge delivery health by lead time, review wait time, rework, change failure rate, and recovery time—never lines of code or PR count.",
      link: { href: "adoption/#effectiveness", text: "See optional agent-assisted diagnostic metrics" },
    },
  ],
  table: {
    caption: "Pair infrastructure telemetry with customer-promise signals",
    headers: ["Technical signals (system health)", "Behavioral signals (customer promise)"],
    rows: [
      ["HTTP error rate & exception count", "End-to-end workflow completion rate"],
      ["API & worker latency percentiles", "Items stuck pending past expected window"],
      ["CPU, memory & queue depth", "Duplicate or inconsistent external actions"],
      ["Retry & timeout volume", "Manual support or operator intervention rate"],
      ["Service uptime & availability", "Cost per completed customer operation"],
    ],
  },
  orgLearning: {
    id: "organizational-learning",
    title: "Repo memory for stateless agents: the reflexive loop",
    principle: "When a mistake repeats or would be costly, decide what the next change should inherit.",
    intro: "A fresh session may never see the review thread. An agent can propose a fix, but an engineer decides which lesson to keep and how to encode it. Once the team makes a tenant ID mandatory, for example, the compiler can flag missing arguments on every build.",
    figure: "orgLearning",
    table: {
      caption: "Examples of turning recurring review feedback into durable repo memory",
      headers: ["Recurring problem", "Durable repo upgrade"],
      rows: [
        ["Unnecessary new dependency", "Document the approved stack; add a dependency allowlist check if repeated"],
        ["New retry wrapper despite existing helper", "Route context to the existing helper and add a lint rule or focused test"],
        ["Domain logic leaks into transport layer", "Add an executable architecture boundary test"],
        ["Tenant isolation filter is omitted", "Strengthen the query helper contract and add a cross-tenant acceptance test"],
      ],
    },
    discipline: "Use a simple escalation ladder when a mistake repeats twice: (1) types, compiler rules, or DB permissions first; (2) linters, architecture tests, or unit/contract tests second; (3) local fixtures or harnesses third; (4) short module-local docs or AGENTS.md routing last. Review AGENTS.md monthly—delete any prose rule that moved into a check or stopped catching real issues.",
    links: [
      { href: "stages/foundation/#context-architecture", text: "Keep context routed and lean in Stage 01" },
      { href: "stages/verify/#pr-evidence", text: "Connect review findings from Stage 04" },
    ],
  },
  example: {
    title: "Order cancellation: green infra, overdue refunds, and closing the loop",
    context: "Illustrative scenario (fictional walkthrough): during a 20-order pilot, HTTP errors stay at 0%, yet two refunds miss the 10-minute confirmation target set in Stage 02.",
    artifact: `Pilot observation (20 orders at T+10m)
  Technical health    0% 5xx · p95 latency 118ms (normal)
  Customer outcome    18 confirmed · 2 still pending past 10m window
  Release owner       HOLD expansion and pause intake. Payments reconciles the 2 refunds.

Post-reconciliation surprise (Refund R84)
  T+12m   Payments matches R84 to issued provider transfer -> marks Confirmed.
  T+18m   Delayed provider webhook arrives for R84 -> handler opens a manual review task.

Rework and verification (Stages 02–04)
  Stage 02    Specify reconciliation when a confirmation is delayed and how to handle late events.
  Stage 03    Look up pending refunds before the 10-minute deadline if confirmation is missing.
  Stage 04    Verify the lookup and both late-event cases on the new commit.
              Matching transfer -> acknowledge without opening a review task.
              Conflicting amount -> preserve the recorded refund and alert Payments.

Second 20-order pilot
  Refunds     20/20 confirmed within 10 minutes, 0 duplicate transfers.
  Late events 2 matching confirmations acknowledged, 0 redundant review tasks.
  Customers   19/20 who started an eligible cancellation finished without support (95%).
  Decision    Release owner approves the next larger cohort. Future runs inherit both checks.`,
    reading: "Payments reconciles the overdue refunds. The team then adds a lookup before the deadline and regression tests for matching and conflicting late webhooks. CI can repeat those tests on future changes.",
  },
  failures: [
    {
      when: "Teams treat deployment rollback as complete incident recovery",
      response: "Code reverts do not heal external state. Pair side-effecting features with lookup, idempotent replay, or explicit reconciliation steps.",
    },
    {
      when: "Every failure permanently appends another line to AGENTS.md",
      response: "Unpruned prose creates noise and contradictions. Follow the escalation ladder—prefer types, linters, tests, or local fixtures—and prune obsolete rules monthly.",
    },
    {
      when: "Leadership measures agent adoption by commits, lines generated, or PR count",
      response: "Volume metrics reward bloated diffs and review overload. Measure lead time, defect escape rate, rework, human review effort, and customer outcomes instead.",
    },
  ],
  exit: "The release owner bases the rollout decision on observed customer behavior. The team has encoded lessons from recurring or costly failures in the earliest practical check or in guidance future sessions will read.",
  exitLink: { href: "starter-kit/#reflexive-cadence", text: "Copy the weekly 15-minute triage & monthly pruning routine" },
};

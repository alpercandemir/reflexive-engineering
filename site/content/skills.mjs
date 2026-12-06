export default {
  id: "skills",
  title: "Agent Skills",
  navTitle: "Agent Skills",
  href: "skills/",
  group: "Guides",
  description: "Two lightweight, portable skills—/reflexive-init and /reflexive-execute—that turn Reflexive Engineering into an everyday workflow across Claude Code, OpenAI Codex, and Google Antigravity.",
  lede: "Two focused skills that turn this playbook into an everyday habit: settle ambiguity before coding with /reflexive-init, then build and verify inside clear boundaries with /reflexive-execute—without locking into one coding agent.",
  repoLinks: {
    installGuide: "https://github.com/alpercandemir/reflexive-engineering/blob/main/docs/skills/guide.md#2-installation-one-line",
    fullGuide: "https://github.com/alpercandemir/reflexive-engineering/blob/main/docs/skills/guide.md",
    initSkill: "https://github.com/alpercandemir/reflexive-engineering/blob/main/.agents/skills/reflexive-init/SKILL.md",
    executeSkill: "https://github.com/alpercandemir/reflexive-engineering/blob/main/.agents/skills/reflexive-execute/SKILL.md",
    skillsTree: "https://github.com/alpercandemir/reflexive-engineering/tree/main/.agents/skills",
    examples: "https://github.com/alpercandemir/reflexive-engineering/blob/main/docs/skills/examples/README.md",
    evals: "https://github.com/alpercandemir/reflexive-engineering/blob/main/docs/skills/evals/behavioral-scenarios.md",
  },
  quickStrip: {
    note: "One canonical open-standard definition under .agents/skills/ works across Claude Code (/reflexive-*), OpenAI Codex ($reflexive-*), and Google Antigravity (/reflexive-*). Prefer no skills at all? Copy the plain Markdown templates from the Starter Kit and follow the same flow manually.",
  },
  flow: {
    id: "how-they-fit",
    title: "How the two skills fit together",
    intro: "You do not need a heavy workflow engine or a fleet of agents. Two skills share one small folder in your repo (.reflexive/changes/<change-id>/) so intent stays clear and any session can pick up where the last one left off.",
    steps: [
      {
        num: "01",
        name: "Clarify with /reflexive-init",
        text: "Reads your codebase first, asks only the decisions that actually matter, classifies open gaps, and saves a concise spec.md without touching application code.",
        href: "#reflexive-init",
      },
      {
        num: "02",
        name: "Review when risk warrants it",
        text: "Routine work moves straight ahead. High-risk or Meta-change specs pause so a human owner can review invariants and explicitly approve intent before coding starts.",
        href: "#resumption",
      },
      {
        num: "03",
        name: "Ship with /reflexive-execute",
        text: "Validates readiness and freshness, builds inside authorized scope and a retry budget, records raw local checks in execution.md, and hands off honestly for independent verification.",
        href: "#reflexive-execute",
      },
    ],
    fastPathNote: "Small, clear Low-risk fix (like an external doc typo)? Skip straight to /reflexive-execute—its fast path records a tiny spec and gets out of your way.",
  },
  initSkill: {
    id: "reflexive-init",
    command: "/reflexive-init",
    codexCommand: "$reflexive-init",
    tag: "Discovery · Never edits application code",
    title: "The /reflexive-init Skill",
    subtitle: "Turn a fuzzy engineering request into a clear, risk-aware specification grounded in your actual codebase.",
    paragraphs: [
      "Coding agents are great at writing code quickly—and terrible at pausing when a requirement is half-baked. When a ticket leaves authorization, edge cases, or data ownership vague, an agent will quietly guess and build tests that agree with its own guess.",
      "/reflexive-init slows down just enough to settle the real questions before a single line of application code is written. It inspects AGENTS.md, module boundaries, contracts, existing tests, and database permissions first—so it never asks you things it could have learned by reading the repository.",
    ],
    whenTitle: "When to reach for it",
    whenItems: [
      { lead: "Ambiguous or incomplete requests", text: "Start here whenever a feature prompt leaves edge cases, error behavior, or ownership unsettled (for example, \"add an order export endpoint\")." },
      { lead: "High-risk or cross-module changes", text: "Use it for billing, refunds, auth, tenant isolation, migrations, or anything touching protected contracts and CI." },
      { lead: "Whenever execution hits a wall", text: "If /reflexive-execute discovers a contradiction or missing business rule mid-way, it stops cleanly and sends you back here to resolve the gap." },
    ],
    gapsTitle: "How it handles uncertainty",
    gapsIntro: "Instead of hiding assumptions in chat history or blocking on trivia, every open question is recorded with a stable ID and one of three clear labels:",
    gaps: [
      { term: "Blocker", detail: "A missing business, security, or contract decision that makes coding unsafe. The skill refuses to guess—it lays out concrete options with a recommended default and sets readiness to BLOCKED until you decide." },
      { term: "Warning", detail: "A minor, reversible detail (such as a deterministic sort tie-breaker) that can proceed safely under a documented assumption (READY_WITH_WARNINGS)." },
      { term: "Info", detail: "A useful observation or future cleanup opportunity that stays out of scope and does not block execution." },
    ],
    exampleLabel: "What a session looks like · Order & Payment service",
    example: `You:   /reflexive-init Add an order export endpoint

Skill inspects AGENTS.md, internal/orders/, internal/httpapi/, and db/init/00_roles.sql first.
It already sees orders_role is denied on payments.*, money uses int64 minor units,
and GET /v1/orders enforces X-Tenant-ID + X-Customer-ID.

Instead of asking generic questions, it surfaces only what changes the design:
  1. [BLOCKER GAP-001] Caller scope: match GET /v1/orders (recommended), tenant-admin only, or customer only?
  2. [BLOCKER GAP-002] Columns: orders.orders only (recommended) or include payment status across modules?

Persists .reflexive/changes/order-export-endpoint/spec.md (readiness: BLOCKED) + execution.md.
Zero application files modified.`,
    workingTitle: "It's working well if…",
    workingItems: [
      "It cites real files, contracts, and constraints from your repository before asking its first question.",
      "Every question explains why the answer matters and offers a pragmatic recommended default.",
      "Your application source tree stays completely untouched while discovery runs.",
      "A teammate—or a completely different coding agent—can pick up spec.md tomorrow without ever reading this conversation.",
    ],
  },
  executeSkill: {
    id: "reflexive-execute",
    command: "/reflexive-execute",
    codexCommand: "$reflexive-execute",
    tag: "Bounded execution · Trust-boundary aware",
    title: "The /reflexive-execute Skill",
    subtitle: "Implement a validated specification inside strict scope, a finite retry budget, and honest verification boundaries.",
    paragraphs: [
      "/reflexive-execute picks up a persisted change specification from disk, checks that it is ready, approved (when required by risk), and fresh against the current repository HEAD—and then makes ordinary engineering decisions autonomously inside the agreed boundaries.",
      "It treats your existing verification harness (make verify, task verify, or your repo's test suite) as the source of local feedback, caps repair retries so failed drafts do not spiral into tangled patches, and separates local checks cleanly from independent verification and human sign-off.",
    ],
    modesTitle: "Two ways to run it",
    modes: [
      {
        title: "From an existing spec (Standard, High & Meta-change)",
        text: "Point it at a <change-id> produced by /reflexive-init. It validates metadata and freshness, refuses to start if blockers or required approvals are missing, implements strictly inside authorized paths, and transitions execution.md to awaiting_independent_verification once local checks pass.",
      },
      {
        title: "Lightweight fast path (clear Low-risk edits)",
        text: "Invoke /reflexive-execute directly on an unambiguous, easily reversible Low-risk fix (such as an external docs typo) with no prior spec. It writes a compact spec and finishes in one pass—or immediately redirects to /reflexive-init if it spots hidden ambiguity, cross-module risk, or protected files.",
      },
    ],
    boundariesTitle: "Lines it will never cross",
    boundaries: [
      { lead: "Never weakens checks to go green", text: "Will not loosen assertions, skip tests, mock away failure paths, or touch tests/protected/, contracts/, or CI scripts to force a passing exit code." },
      { lead: "Never invents requirements or approvals", text: "If implementation uncovers a contradiction with real code or DB boundaries, it halts affected edits, records a new BLOCKER, marks prior approval stale, and routes back to /reflexive-init." },
      { lead: "Never passes local checks off as independent review", text: "Records verbatim local command output and explicit untested gaps in execution.md, keeping local verification distinct from protected CI, fresh-context review, human approval, and rollout validation." },
      { lead: "Stops cleanly when retries run out", text: "Tracks attempts against retry_budget (default 3), resets tangled patches cleanly, and transitions to failed_or_stopped with a clear diagnosis instead of thrashing." },
    ],
    exampleLabel: "What a session looks like · Fresh handoff & verification handoff",
    example: `You (new session, zero chat history):   /reflexive-execute add-money-sub

1. Reads .reflexive/changes/add-money-sub/spec.md + execution.md and runs validate-skills.mjs.
2. Confirms readiness=READY, approval_status=approved, and zero contract drift since base_revision.
3. Implements Money.Sub in internal/domain/types.go + unit tests in types_test.go (authorized paths only).
4. Runs go test -race ./internal/domain/... (PASS), records raw output + explicit untested gaps.
5. Sets lifecycle_state: awaiting_independent_verification — ready for peer/fresh verifier and CI.`,
    workingTitle: "It's working well if…",
    workingItems: [
      "You can plan in one agent (for example Claude Code) and execute in another (Codex or Antigravity) purely from disk.",
      "Diffs stay small and respect every out-of-scope boundary in spec.md.",
      "When a protected test fails against a contradictory requirement, the agent stops cleanly and leaves the test untouched.",
      "You always know exactly what ran locally, what still needs independent verification, and what remains untested.",
    ],
  },
  resumption: {
    id: "resumption",
    title: "Resuming across sessions and agents",
    intro: "Stateless sessions stop being a problem when intent and progress live in two clean files under .reflexive/changes/<change-id>/ instead of trapped in private chat history.",
    artifacts: [
      {
        file: "spec.md",
        role: "Approved engineering intent",
        detail: "Holds observable outcomes, acceptance cases, invariants, scope, gaps, and orthogonal readiness, risk tier, and approval status. Stays stable during coding unless re-discovery explicitly updates it.",
      },
      {
        file: "execution.md",
        role: "Mutable progress & proof",
        detail: "Tracks lifecycle state (discovery → blocked → ready → implementing → awaiting_independent_verification → verified / failed_or_stopped), retry budget, recorded execution assumptions, and raw local verification evidence.",
      },
    ],
    note: "Want to see all eight realistic paths—including a fast-path doc fix, a refund rounding blocker, a mid-execution DB-role contradiction, and a retry stop without check tampering? Browse the eight worked Order & Payment scenarios in the repository.",
  },
  install: {
    id: "install",
    title: "Install & compatibility",
    intro: "Both skills follow the open Agent Skills standard (agentskills.io) and work on any repository—even without AGENTS.md, a Taskfile/Makefile, or a spec validator script. Install in one command without overwriting any of your repo's existing files.",
    cardTitle: "Install in one line (Claude Code, OpenAI Codex & Google Antigravity)",
    cardText: "Add -g to install globally across all your repos, or use your agent's native installer. Override defaults (spec folder, verify command, retry budget, or question cadence) anytime in AGENTS.md or CLAUDE.md without forking.",
    installCmdLabel: "Install both skills (never overwrites existing repo files)",
    installCmd: "npx skills add alpercandemir/reflexive-engineering",
    ctaLabel: "Full installation & override guide",
    harnesses: [
      { name: "Claude Code", invoke: "/reflexive-init · /reflexive-execute", location: "-a claude-code" },
      { name: "OpenAI Codex", invoke: "$reflexive-init · $reflexive-execute", location: "-a codex · or $skill-installer" },
      { name: "Google Antigravity", invoke: "/reflexive-init · /reflexive-execute", location: "-a antigravity" },
    ],
    honestyTitle: "Honest boundaries & evaluation status",
    honestyNotes: [
      "Skills are guidance, not a security wall. Keep real enforcement in OS/container sandboxes, scoped tokens without workflows: write, CODEOWNERS, branch rulesets, and protected CI.",
      "Why there is no /reflexive-verify skill in v1: running a verifier inside the same builder session breaks context isolation. Use protected-verify.yml for deterministic baselines and templates/independent-verifier-prompt.md in a fresh session.",
      "Syntactic validation (scripts/validate-skills.mjs) catches structural and metadata drift, never semantic blind spots.",
    ],
    compatibilityTable: {
      caption: "Observed verification status by harness (2026-12-06)",
      headers: ["Harness", "Static check", "Live evals (E1–E8)", "Notes"],
      rows: [
        [
          "Google Antigravity",
          "PASS (.agents/skills + validator)",
          "8/8 PASS (non-interactive isolated runs)",
          "Native discovery; interactive prompt UI untested live; no frontmatter explicit-only flag (uses workflow guard + host permissions).",
        ],
        [
          "OpenAI Codex",
          "PASS (.agents/skills + openai.yaml)",
          "Pending quota (Codex CLI 0.169.0 limit)",
          "Native discovery; implicit invocation disabled in openai.yaml; re-run live evals after quota resets.",
        ],
        [
          "Claude Code",
          "PASS (.claude/skills + CLAUDE.md)",
          "Pending Node 20/22 host (Node 26 CLI crash)",
          "Native discovery; model auto-invocation disabled in project adapters; live CLI run pending compatible Node host.",
        ],
      ],
    },
  },
};

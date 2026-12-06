export default {
  id: "skills",
  title: "Repository Adoption Skills",
  navTitle: "Adoption Skills",
  href: "skills/",
  group: "Guides",
  description: "Three portable Agent Skills—/reflexive-init, /reflexive-setup, and /reflexive-doctor—plus zero-dependency deterministic scripts to adopt and maintain Reflexive Engineering in any repository across Claude Code, OpenAI Codex, and Google Antigravity.",
  lede: "Establish the Reflexive Engineering playground in any repository—greenfield app, microservice, polyglot monorepo, or legacy monolith—without forcing a rigid folder layout or overwriting your existing setup.",
  repoLinks: {
    installGuide: "https://github.com/alpercandemir/reflexive-engineering/blob/main/docs/skills/guide.md#2-installation-one-line--no-need-to-clone-this-repo",
    fullGuide: "https://github.com/alpercandemir/reflexive-engineering/blob/main/docs/skills/guide.md",
    initSkill: "https://github.com/alpercandemir/reflexive-engineering/blob/main/.agents/skills/reflexive-init/SKILL.md",
    setupSkill: "https://github.com/alpercandemir/reflexive-engineering/blob/main/.agents/skills/reflexive-setup/SKILL.md",
    doctorSkill: "https://github.com/alpercandemir/reflexive-engineering/blob/main/.agents/skills/reflexive-doctor/SKILL.md",
    skillsTree: "https://github.com/alpercandemir/reflexive-engineering/tree/main/.agents/skills",
    examples: "https://github.com/alpercandemir/reflexive-engineering/blob/main/docs/skills/examples/README.md",
    evals: "https://github.com/alpercandemir/reflexive-engineering/blob/main/docs/skills/evals/adoption-evals.md",
  },
  quickStrip: {
    note: "Built strictly for repository-level adoption and maintenance—never for implementing individual features or bug fixes. One canonical open-standard definition under .agents/skills/ works across Claude Code (/reflexive-*), OpenAI Codex ($reflexive-*), and Google Antigravity (/reflexive-*), backed by zero-dependency deterministic Node.js scripts (with shell fallbacks).",
  },
  flow: {
    id: "how-they-fit",
    title: "How the three adoption skills fit together",
    intro: "The playground adapts to your repository instead of forcing your repository into a template tree. Three focused skills share one minimal, versionable plan (.reflexive/adoption-plan.md) so you can run a guided single-session setup or hand off cleanly across sessions and agents.",
    steps: [
      {
        num: "01",
        name: "Discover & plan with /reflexive-init",
        text: "Scans your repository progressively first, maps existing practices by function (regardless of naming), asks only high-impact missing questions, classifies gaps, and persists .reflexive/adoption-plan.md without touching code or CI.",
        href: "#reflexive-init",
      },
      {
        num: "02",
        name: "Apply safely with /reflexive-setup",
        text: "Requires explicit human approval, checks for git drift, extends existing files non-destructively and idempotently (supporting partial progress when one area is blocked), and verifies the resulting playground.",
        href: "#reflexive-setup",
      },
      {
        num: "03",
        name: "Audit & maintain with /reflexive-doctor",
        text: "Runs read-only deterministic checks first (broken links, instruction bloat, CODEOWNERS coverage, CI tamper-resistance, git drift) followed by an explicitly separated semantic review—with zero arbitrary maturity scores.",
        href: "#reflexive-doctor",
      },
    ],
    guidedNote: "Want a guided single-session setup? Start with /reflexive-init, review the generated plan, and approve it in the same conversation—the agent records your approval and chains straight into /reflexive-setup and post-setup verification.",
  },
  initSkill: {
    id: "reflexive-init",
    command: "/reflexive-init",
    codexCommand: "$reflexive-init",
    tag: "Discovery & planning · Never edits app code or CI",
    title: "The /reflexive-init Skill",
    subtitle: "Inspect any repository, assess Reflexive Engineering readiness, ask only consequential missing questions, and produce an actionable adoption plan.",
    paragraphs: [
      "Adopting new engineering practices fails when tooling dumps a generic folder template on top of an existing codebase or asks twenty boilerplate questions the repo already answers. /reflexive-init runs its bundled zero-dependency scanner (scan-repo.mjs) first—using bounded progressive traversal on large monorepos and legacy monoliths—to separate verified facts, inferences, unknowns, and conflicting evidence.",
      "It recognizes equivalent practices under your repo's own names (CLAUDE.md, justfile, GitLab CODEOWNERS, ArchUnit), adapts depth to your repository archetype (greenfield, early-stage, microservice, polyglot monorepo, or legacy monolith), and writes a single human-readable .reflexive/adoption-plan.md with approval_status: pending.",
    ],
    whenTitle: "When to reach for it",
    whenItems: [
      { lead: "Starting a new greenfield repository", text: "Establishes lean day-1 foundations (short AGENTS.md, git hygiene, and optional verify command) without generating 15 empty folders." },
      { lead: "Onboarding an existing app, monorepo, or legacy monolith", text: "Maps existing conventions and critical boundaries incrementally—never turning adoption into an uncontrolled modernization project." },
      { lead: "Refreshing after major drift or resolving blockers", text: "Re-runs against an existing .reflexive/adoption-plan.md to resolve open blocking questions or adapt to new modules and CI changes." },
    ],
    gapsTitle: "Five-category gap classification (no hidden blockers)",
    gapsIntro: "A missing capability—such as lacking an automated test suite—is not automatically blocking. Every gap is classified with supporting evidence and dependent steps:",
    gaps: [
      { term: "Blocking", detail: "A missing consequential decision or conflicting instruction (e.g., contradictory AGENTS.md vs CLAUDE.md) that prevents safe implementation of dependent steps. Sets readiness: BLOCKED while allowing independent safe steps under partial approval." },
      { term: "Resolvable", detail: "A missing capability the agent can safely build inside approved scope during /reflexive-setup (such as a concise AGENTS.md router or unified verify wrapper)." },
      { term: "Non-blocking", detail: "A minor deficiency or accepted reversible assumption that yields READY_WITH_WARNINGS without stalling safe adoption." },
      { term: "Deferred", detail: "A valuable improvement requiring longer-term engineering or org effort (such as legacy characterization tests or DevOps CI migration), tracked explicitly." },
      { term: "Not applicable", detail: "A practice that does not fit the repository (such as GitHub Actions in a GitLab repo, or multi-engineer principal separation in a solo repo—paired with honest solo compensations)." },
    ],
    exampleLabel: "What a session looks like · Adopting into an existing legacy monolith",
    example: `You:   /reflexive-init

1. Runs scan-repo.mjs (bounded at 2,500 files) — verifies Java 17 Maven (pom.xml),
   Jenkinsfile (14m full mvn test), Micrometer telemetry, and 0 root agent docs.
2. Flags legacy-monolith archetype and candidate critical module (com.acme.billing).
3. Asks only 2 consequential questions (via native question tool or numbered list):
   - Which module(s) should we pilot first? (Recommended: com.acme.billing only, zero prod refactors)
   - Who owns billing & AGENTS.md for .github/CODEOWNERS? (or reply "defer")
4. Classifies GAP-001..GAP-003 (Resolvable), GAP-004 (Non-blocking), GAP-005..006 (Deferred).
5. Writes .reflexive/adoption-plan.md (readiness: READY_WITH_WARNINGS, approval_status: pending).
   Zero production files, pom.xml, or Jenkinsfile modified.`,
    workingTitle: "It's working well if…",
    workingItems: [
      "It cites real manifests, commands, and existing docs from your repo before asking its first question.",
      "It never asks what your repository already answers, and lets you answer \"unknown\" or \"defer\" safely.",
      "Application code, build files, and CI workflows stay completely untouched during discovery.",
      "Both an engineering manager and a fresh coding agent can review .reflexive/adoption-plan.md without reading the chat.",
    ],
  },
  setupSkill: {
    id: "reflexive-setup",
    command: "/reflexive-setup",
    codexCommand: "$reflexive-setup",
    tag: "Idempotent & resumable · Approval-gated",
    title: "The /reflexive-setup Skill",
    subtitle: "Apply an approved adoption plan non-destructively, adapt to your native stack and CI, and verify the resulting playground.",
    paragraphs: [
      "/reflexive-setup consumes .reflexive/adoption-plan.md, verifies explicit human approval (approved or partially_approved with real approved_by and approved_at), and checks git history for drift since base_revision before touching a single file.",
      "It reuses your existing task runners (Makefile, Taskfile, justfile, package.json, Maven/Gradle/Cargo), extends existing instruction and governance files without clobbering human-authored content, checkpoints every step on disk for clean resumption, and finishes by running your local verify command plus the deterministic doctor check.",
    ],
    modesTitle: "Built for real-world adoption realities",
    modes: [
      {
        title: "Partial execution when one area is blocked",
        text: "When a repo has an open Blocking gap (such as reconciling conflicting AGENTS.md vs CLAUDE.md), /reflexive-setup can still apply independent approved steps (like wiring a verify command) while keeping blocked steps paused cleanly.",
      },
      {
        title: "Idempotent re-runs & cross-agent resumption",
        text: "Interrupted mid-setup? Open a fresh session in Claude Code, Codex, or Antigravity and invoke /reflexive-setup. Completed steps are skipped with zero duplicate lines, and only remaining approved steps run.",
      },
    ],
    boundariesTitle: "Lines it will never cross",
    boundaries: [
      { lead: "Never applies changes without explicit human approval", text: "Refuses to edit files while approval_status is pending, rejected, or stale—and never fabricates approved_by or approved_at." },
      { lead: "Never overwrites unrelated content or alters app behavior", text: "Merges additively into existing AGENTS.md, Makefile, package.json, or CODEOWNERS; leaves legacy production code and existing test assertions untouched." },
      { lead: "Never forces a predefined directory tree or stack", text: "Adapts to GitHub, GitLab, Jenkins, monorepos, or empty greenfield repos—never drops unused .github/ workflows into a GitLab repository." },
      { lead: "Never hides unresolved blockers behind a completed status", text: "Marks lifecycle_state: partially_completed or blocked whenever open Blocking gaps or unfinished steps remain." },
    ],
    exampleLabel: "What a session looks like · Applying approved steps & verifying",
    example: `You (same or new session after approving .reflexive/adoption-plan.md):   /reflexive-setup

1. Reads .reflexive/adoption-plan.md — confirms approval_status=approved (@billing-tech-lead)
   and zero high-signal drift since base_revision 8f91c2a01b22.
2. STEP-01: Creates concise AGENTS.md (48 lines) + src/main/java/com/acme/billing/README.md.
3. STEP-02: Adds scripts/verify-billing.sh wrapping ./mvnw test -Dtest=*Billing* (pom.xml untouched).
4. STEP-03: Adds .github/CODEOWNERS + lean .github/pull_request_template.md.
5. Runs scripts/verify-billing.sh (exit 0) and doctor-check.mjs (0 FAIL), updates plan log.`,
    workingTitle: "It's working well if…",
    workingItems: [
      "Re-running /reflexive-setup a second time produces zero redundant edits or duplicated sections.",
      "Existing application tests still pass untouched and the new verify command runs cleanly.",
      "Mid-setup blockers pause only affected steps and record an explicit Blocking gap instead of guessing.",
      "Rollback is always a clean, isolated git revert with zero production runtime risk.",
    ],
  },
  doctorSkill: {
    id: "reflexive-doctor",
    command: "/reflexive-doctor",
    codexCommand: "$reflexive-doctor",
    tag: "Read-only by default · Zero maturity scores",
    title: "The /reflexive-doctor Skill",
    subtitle: "Verify playground health, catch structural regressions and git drift deterministically, and surface semantic issues honestly.",
    paragraphs: [
      "Playgrounds decay over time: AGENTS.md accumulates stale prose rules, referenced docs move, CODEOWNERS misses a new routed file, or a CI edit weakens a baseline overlay. /reflexive-doctor keeps your setup trustworthy without modifying repository files.",
      "It runs its bundled zero-dependency doctor-check.mjs first to establish Mechanically Verified Facts (PASS, WARN, FAIL, NOT_APPLICABLE), and then runs an explicitly separated Semantic Assessment for questions requiring engineering judgment—never emitting arbitrary 0–100 maturity scores.",
    ],
    checksTitle: "Mechanically verified facts vs. semantic judgment",
    checks: [
      {
        title: "Mechanically verified (doctor-check.mjs)",
        text: "Root instruction presence, line-count bloat (>150L warn / >300L fail), broken local links, unlinked multi-file conflict risk, unified verify command, CODEOWNERS coverage of routed docs & protected paths, CI tamper-resistance guardrails (pull_request_target, label bypass, clean rm -rf overlay, SHA reporting), PR template wording, adoption-plan invariants, and git drift since adoption.",
      },
      {
        title: "Semantic assessment (explicitly labeled agent judgment)",
        text: "Whether documented commands and boundaries still match live code, concrete contradictions across AGENTS.md / CLAUDE.md / .cursorrules, assumptions invalidated by recent commits, and prose rules ready for monthly pruning or promotion up the 4-rung Escalation Ladder.",
      },
    ],
    exampleLabel: "What a session looks like · Read-only audit on reflexive-showcase",
    example: `You:   /reflexive-doctor

[Mechanically Verified Facts — doctor-check.mjs (exit 0)]
  PASS  context-entry-point        AGENTS.md (33 lines)
  PASS  context-size-discipline    <= 150 lines
  PASS  context-broken-references  All 8 routed docs resolve on disk
  PASS  verify-command             Makefile: verify, scripts/verify.sh
  PASS  governance-codeowners      .github/CODEOWNERS covers CI, AGENTS.md & routed docs
  PASS  ci-tamper-resistance       protected-verify.yml free of known regressions
  PASS  pr-template-integrity      Non-authoritative risk-tier disclaimer present
  UNTESTED  Full make verify       Local Postgres not running (go test ./internal/... PASS)

[Semantic Assessment — Agent Judgment (zero maturity scores)]
  - Commands and module maps align with internal/* packages; no pruning needed today.
  - Reminder: server-side GitHub Branch Ruleset & token scopes must be verified in GitHub Settings.`,
    workingTitle: "It's working well if…",
    workingItems: [
      "git status is 100% identical before and after running /reflexive-doctor.",
      "Every finding cites concrete file paths or command exit codes instead of vague advice.",
      "Mechanical facts, untested checks, and semantic judgments stay visually separated—never collapsed into a percentage score.",
      "You can also wire doctor-check.mjs directly into CI for deterministic playground hygiene.",
    ],
  },
  resumption: {
    id: "resumption",
    title: "One minimal state file across sessions and agents",
    intro: "Adoption state lives in a single minimal, versionable Markdown file (.reflexive/adoption-plan.md) with compact YAML frontmatter—readable by an engineering manager in a PR and parseable by any coding agent without duplicating repository docs.",
    artifacts: [
      {
        file: ".reflexive/adoption-plan.md",
        role: "Shared plan, decisions, gaps & step checkpoints",
        detail: "Records verified facts, human decisions, five-category gaps, readiness, explicit human approval, ordered implementation steps with dependencies, and git revision anchors for drift detection.",
      },
      {
        file: "scripts/scan-repo.mjs & scripts/doctor-check.mjs",
        role: "Bundled zero-dependency deterministic helpers",
        detail: "Shipped directly inside the portable skill folders (standard Node.js 22+, zero npm packages, with documented read-only shell fallbacks when Node.js is absent).",
      },
    ],
    note: "Want to inspect how the toolkit handles all five core archetypes—empty greenfield, legacy Java monolith, polyglot GitLab monorepo, conflicting instructions with partial approval, and interrupted resumption? Browse the validated example plans in the repository.",
  },
  install: {
    id: "install",
    title: "Install & cross-agent compatibility",
    intro: "Install globally once to adopt Reflexive Engineering across all your repositories, or install locally into a single repository—never cloning the playbook website and never overwriting existing repo files.",
    cardTitle: "Install in one line (Claude Code, OpenAI Codex & Google Antigravity)",
    cardText: "Use npx skills add with -g for global installation across repos, or use Claude Code's native plugin installer or OpenAI Codex's $skill-installer. Prefer no skills at all? Copy templates/adoption-plan-template.md from the Starter Kit and run the same workflow manually.",
    installCmdLabel: "Install all 3 adoption skills globally (never overwrites existing repo files)",
    installCmd: "npx skills add alpercandemir/reflexive-engineering -g",
    ctaLabel: "Full installation & compatibility guide",
    harnesses: [
      { name: "Claude Code", invoke: "/reflexive-init · /reflexive-setup · /reflexive-doctor", location: "-a claude-code · or claude plugin install reflexive --marketplace alpercandemir/reflexive-engineering" },
      { name: "OpenAI Codex", invoke: "$reflexive-init · $reflexive-setup · $reflexive-doctor", location: "-a codex · or $skill-installer" },
      { name: "Google Antigravity", invoke: "/reflexive-init · /reflexive-setup · /reflexive-doctor", location: "-a antigravity" },
    ],
    honestyTitle: "Honest boundaries & explicit limitations",
    honestyNotes: [
      "Adoption skills are explicitly guarded against accidental activation during normal feature coding or bug fixes (disable-model-invocation: true in Claude adapters, allow_implicit_invocation: false in Codex openai.yaml, plus strict scope guards in SKILL.md).",
      "Skills are guidance, not a security wall. Keep real enforcement in OS/container sandboxes, scoped tokens without workflows: write, CODEOWNERS, server-side Branch Rulesets, and protected CI.",
      "Passing doctor-check.mjs proves structural integrity and catches drift signals; it never assigns a maturity score or guarantees semantic engineering quality.",
    ],
    compatibilityTable: {
      caption: "Observed verification status by harness (2026-12-06)",
      headers: ["Harness", "Static check", "Live execution", "Honest notes"],
      rows: [
        [
          "Google Antigravity",
          "PASS (.agents/skills + scripts + validator)",
          "PASS (5/5 E2E lifecycle + 8/8 trigger matrix + live showcase doctor)",
          "Verified in isolated non-interactive runs; interactive ask_question UI and frontmatter explicit-only flag untested/unsupported on host.",
        ],
        [
          "OpenAI Codex",
          "PASS (.agents/skills + openai.yaml)",
          "Blocked on host (codex-cli 0.169.0 usage limit)",
          "Native discovery; implicit invocation disabled in openai.yaml; re-run live evals after quota resets.",
        ],
        [
          "Claude Code",
          "PASS (.claude/skills + .claude-plugin + CLAUDE.md)",
          "Blocked on host (Node.js v26 SlowBuffer CLI crash)",
          "Native discovery & plugin manifest validated; disable-model-invocation: true set in adapters; re-run live CLI on Node 20/22.",
        ],
      ],
    },
  },
};

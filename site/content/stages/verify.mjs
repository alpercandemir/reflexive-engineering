export default {
  id: "verify",
  num: "04",
  title: "Verification & Risk",
  loopTag: "Verification loop · Minutes to hours",
  description: "Run checks the builder cannot weaken, tie proof to the commit SHA, and match review authority to risk.",
  lede: "A one-line diff can fix a doc typo, break an auth check, or quietly turn a required CI gate optional. Meanwhile, a coding session can ship broken logic alongside passing tests that encode the same mistake. Separate generation from protected checks and match approval rules to blast radius.",
  shift: {
    oldWay: "Uniform PR queues gave doc typos and billing edits the same manual review ritual while trusting tests authored inside the same coding session.",
    newFundamental: "Treat generated code as untrusted until checked against tests and policies the builder cannot silently edit. Tie explicit pass, fail, untested, and pending status to the exact commit SHA, and spend human review on risk, architecture, and rollout.",
  },
  figure: "verify",
  secondaryFigure: "risk",
  mechanics: [
    {
      id: "three-verification-layers",
      title: "Combine deterministic suites with independent evaluation",
      text: "Deterministic checks—unit, integration, contract, concurrency, architecture, and security suites—form the repeatable baseline. Protect checks according to the behavior they defend, not the testing technique they use: a unit test may guard a critical financial invariant, while an end-to-end test may validate a replaceable implementation detail. Protecting every test indiscriminately creates friction during legitimate refactoring, so focus protection on durable behavioral checks (for example under tests/protected/ and contracts/) while letting implementation checks evolve. Protected checks are not immutable—they legitimately change with independent review and authorization when business intent or contracts change—but the implementation agent must not silently weaken, remove, or bypass them to pass verification.",
      table: {
        caption: "Distinguish checks that evolve with implementation from checks that protect durable behavior",
        headers: ["Category", "Purpose", "Expected lifecycle"],
        rows: [
          ["Implementation checks", "Validate technical correctness and internal implementation details", "May evolve during refactoring"],
          ["Durable behavioral checks", "Protect contracts, business rules, and critical invariants", "Survive behavior-preserving changes; update only with independent review when intent or contracts change"],
          ["Runtime checks", "Validate actual production behavior and operational outcomes", "Evolve with production knowledge and operational requirements"],
        ],
      },
    },
    {
      id: "operational-independence",
      title: "Define “independent” operationally across four axes",
      text: "Calling a check “independent” without specifying what it isolates creates false assurance. A fresh AI session using the same model breaks conversation tunnel vision, but it does not stop shared-model blind spots or enforce merge authority. Treat independence as four concrete axes and match the minimum combination to risk.",
      table: {
        caption: "Operational definition of independence: what each layer actually isolates and where it is required",
        headers: ["Axis of independence", "What it isolates", "What it does NOT guarantee", "Minimum role by risk tier"],
        rows: [
          [
            "Baseline / authority isolation (protected CI on main + CODEOWNERS)",
            "Separates verification code and policy from the builder’s branch so assertions cannot be silently weakened",
            "Only catches failure modes already encoded in protected tests or contracts",
            "Required baseline on Standard, High, and Meta-change PRs",
          ],
          [
            "Context isolation (a peer or a fresh AI session)",
            "Withholds builder chat history and self-summary; checks raw diff and CI logs directly against Stage 02 intent",
            "Does not eliminate correlated model blind spots or replace human merge authority",
            "Required on Standard. Recommended on High, where an independent adversarial check is required.",
          ],
          [
            "Model or tool diversity (different model family, linter, fuzzer, or property check)",
            "Reduces single-model failure correlation by challenging the diff with a different engine or deterministic tool",
            "LLM reviewers remain probabilistic and cannot authorize merges alone",
            "Optional accelerator on Standard; valuable secondary check on High",
          ],
          [
            "Human principal separation (different engineer / Code Owner)",
            "Enforces accountable judgment and blocks self-approval via branch rulesets",
            "Human reviewers can still miss subtle bugs if diffs are bloated or CI proof is weak",
            "Mandatory on High (domain owner) and Meta-change (policy owner; never AI-only or self-approved)",
          ],
        ],
      },
      callout: {
        id: "solo-independence-note",
        title: "Minimum bar by tier—and what changes for solo developers",
        paragraphs: [
          "Low risk relies on deterministic path allowlists and automated checks. Standard requires protected baselines, a fresh-context check, and approval by an accountable engineer. The reviewer can perform that check by comparing the diff and test output with the original intent before reading the author’s summary. A separate AI session is optional.",
          "High requires protected baselines, an independent human domain owner (cannot self-approve), an independent adversarial edge-case check, and separate rollout sign-off where side effects are hard to undo. Meta-change always requires separate human policy-owner approval.",
          "If you are a solo developer without a second engineer for principal separation, do not pretend a fresh AI session equals human sign-off. Compensate by writing acceptance cases before coding (Stage 02), running unconditional main-baseline CI, using a fresh-context or cross-model review pass, and shipping risky work behind flags or small cohorts.",
        ],
      },
    },
    {
      id: "evidence-over-scores",
      title: "Make every PR a commit-checked proof, not a confidence score",
      text: "A PR should pair original intent with a concise before-and-after summary of observable behavior (or state what stays unchanged for refactors, dependency upgrades, docs, or internal tooling) so reviewers grasp impact before reading the diff. This complements—never replaces—verification evidence, protected invariants, risk classification, implementation review where appropriate, and explicit untested gaps. Reject opaque “92% confidence” scores; show concrete statuses (Passed, Failed, Untested, Pending) bound to the exact commit SHA. Pushing a new commit invalidates prior verdicts, and passing trivia never cancels out a failed invariant.",
    },
    {
      id: "risk-tiered-authority",
      title: "Enforce risk tiers deny-by-default against the actual diff",
      text: "Treat the builder’s PR risk-tier checkbox as communication metadata for reviewers, never as an authorization input. Only deterministic path allowlists covering external, non-executable files (such as docs/public/) may unlock Low-risk auto-merge. Anything outside that allowlist defaults to human review, while CODEOWNERS and branch rulesets mechanically force Meta-change and known High-risk paths—including AGENTS.md and every engineering doc routed to agents.",
      callout: {
        id: "who-sets-risk-tier",
        title: "Who determines the risk tier? (Mechanical floor + human escalation)",
        paragraphs: [
          "A builder cannot lower a change into auto-merge by checking “Low” on a PR template. Auto-merge uses a strict deny-by-default path allowlist in CI (never generic docs/ if agents read docs/architecture.md, domain.md, or conventions.md as instructions—those are Meta-changes).",
          "Deterministic path rules enforce the floor: every edit outside the safe allowlist defaults to Standard (requiring an accountable human reviewer), and edits touching .github/, tests/protected/, contracts/, AGENTS.md, agent-routed docs, or known high-risk directories (auth, payments, migrations) mechanically trigger CODEOWNERS and ruleset gates.",
          "Path rules cannot see every semantic risk—a subtle concurrency or authorization flaw can live in an ordinary src/ file. Because no src/ edit can auto-merge, the required Standard reviewer inspects the actual diff and escalates the change to High when blast radius or irreversibility requires domain review and staged rollout.",
        ],
      },
    },
    {
      id: "split-merge-and-release",
      title: "Split merge from rollout on high-risk changes",
      text: "Landing code on main and exposing real users are different decisions. High-risk code often merges inactive behind a feature flag while rollout happens in a separate controlled step. Never mistake skimming an AI summary for ownership: the engineer approving the PR must be able to explain it, challenge its trade-offs, and debug it at 2 a.m.",
    },
  ],
  table: {
    caption: "Keep upstream task intent separate from pull request verification proof",
    headers: ["Task intent (Stage 02)", "Commit-checked PR summary (Stage 04)"],
    rows: [
      ["Why are we making this change?", "How was it built and what trade-offs were made?"],
      ["What problem should be solved?", "What observable behavior changed (before vs. after), or what remained unchanged?"],
      ["What outcomes and invariants are expected?", "Which checks ran on this exact SHA—and what passed, failed, or stayed pending?"],
      ["Who owns the change, what is the risk tier, and what gates rollout?", "Does the diff change the risk tier, and what proof backs merge vs. exposure?"],
      ["What is explicitly out of scope?", "What remains untested, uncertain, or gated behind a flag?"],
    ],
  },
  prEvidence: {
    id: "pr-evidence",
    title: "Pull request as commit-checked proof",
    principle: "Passing tests is not enough. Verification checks both intended behavior and whether the change keeps the codebase maintainable.",
    intro: "A clear PR summary puts original intent, SHA-bound checks, untested gaps, and separate merge vs. rollout decisions in one view—without hiding an unrun pilot behind a generic green “Verified” badge.",
    sampleNote: "Worked scenario mockup — not a live pull request or real CI capture",
    pr: {
      number: "#142",
      title: "Implement self-service order cancellation",
      branch: "feature/order-cancellation -> main",
      sha: "b84c317",
      riskLevel: "High risk",
      riskDetail: "Money movement and irreversible external side effects",
      intent: "Allow eligible customers to cancel paid orders before dispatch.",
      observableBehavior: {
        before: "Customers cannot self-cancel paid orders awaiting dispatch; retrying a refund request after a dropped reply can initiate a second provider transfer.",
        after: "Eligible customers can cancel paid orders before dispatch; retrying the same refund request returns the existing refund without initiating another transfer.",
      },
      keyDecisions: [
        "Persist deterministic refund identity before calling the payment provider.",
        "Preserve existing Orders and Payments module boundaries.",
      ],
      checks: [
        { name: "Build and static analysis", status: "passed", detail: "Compiled cleanly; lint and architecture rules passed on b84c317" },
        { name: "Unit and integration tests", status: "passed", detail: "Orders and Payments suites passed against disposable fixtures" },
        { name: "Domain invariants", status: "passed", detail: "At most one monetary refund per order; customer ownership enforced" },
        { name: "Concurrency checks", status: "passed", detail: "Both cancel/dispatch race orderings passed" },
        { name: "Independent evaluation", status: "passed", detail: "Checked against original Stage 02 intent, scope, and maintainability" },
        { name: "Production pilot", status: "pending", detail: "20-order staffed cohort not yet run; required before wider rollout" },
      ],
      owners: "Orders and Payments (worked scenario)",
      releaseStrategy: "Feature flag OFF by default; controlled 20-order pilot cohort.",
      decisions: [
        {
          stage: "Candidate checks",
          state: "Pre-merge passed · Pilot pending",
          tone: "info",
          detail: "All protected pre-merge checks passed on SHA b84c317; production behavior has not been observed yet.",
        },
        {
          stage: "Merge decision",
          state: "Approved for inactive merge",
          tone: "pass",
          detail: "Orders and Payments approve merging to main with the feature flag OFF.",
        },
        {
          stage: "Exposure decision",
          state: "Separate approval pending",
          tone: "pending",
          detail: "Release owner separately authorizes the 20-order pilot under Stage 02 pause and expand criteria.",
        },
      ],
    },
    qualitiesTitle: "What makes PR proof genuinely useful",
    qualities: [
      "Original intent and a concise before/after summary of observable behavior sit right beside the candidate (or what stays unchanged for behavior-preserving edits).",
      "Every check status is tied to the exact commit SHA; new commits invalidate affected results.",
      "Risk describes real failure modes and reversibility, never an opaque confidence percentage.",
      "Review checks maintainability, unnecessary complexity, and new dependencies—not just green tests.",
      "Untested gaps, pending rollouts, owners, and release conditions are impossible to miss.",
      "Protected baselines live outside the builder’s unilateral edit path; test or contract edits get independent review.",
    ],
    walkthroughLink: { href: "walkthrough/#step-verify", text: "See how this PR fits into the end-to-end walkthrough" },
  },
  example: {
    title: "Order cancellation: blocked candidate a61e0d2 vs. revision b84c317",
    context: "Illustrative scenario (fictional walkthrough): before b84c317 earned inactive merge approval, earlier commit a61e0d2 passed sequential CI yet failed an independent concurrency check.",
    artifact: `Candidate a61e0d2 (BLOCKED — returned to Stage 03)
  [PASSED]   Build, types & sequential contract suite
  [FAILED]   Independent race check: paused cancel -> committed dispatch -> resumed cancel
             Observed: order = Dispatched, refund_instructions = 1 (expected 0)
  [UNTESTED] Provider sandbox checks for lost replies and expired replay windows

Candidate b84c317 (PRE-MERGE PASSED · MERGE APPROVED INACTIVE · EXPOSURE PENDING)
  [PASSED]   All protected checks + both dispatch/cancel race orderings
  [PASSED]   Payments sandbox: replay after a lost reply returns the original transfer.
  [PASSED]   Payments sandbox after 24h: look up the original transfer.
             If the outcome is unclear, hold for Payments to reconcile without resending.
  [PENDING]  Staffed 20-order production pilot (separate release-owner approval).`,
    reading: "Sequential green CI never masked the failing race invariant on a61e0d2. Pushing b84c317 cleared stale verdicts, re-ran protected checks, and kept merge separate from production rollout.",
  },
  failures: [
    {
      when: "A verifier evaluates a PR using only the coding session’s own summary",
      response: "Shared blind spots create false assurance. Pass the original issue intent, architectural constraints, raw diff, and CI output directly.",
    },
    {
      when: "Teams gate merges on a single “AI quality score” percentage",
      response: "Aggregate scores hide unverified critical paths behind passing trivia. Replace scores with an explicit check matrix where critical failures always block.",
    },
    {
      when: "A candidate PR modifies the tests, contracts, or CI checks judging it",
      response: "Run the protected baseline from main alongside the PR. Legitimate features need test updates—allow them as explicit proposals reviewed independently.",
    },
  ],
  exit: "A specific commit SHA with fresh, tamper-resistant check results, explicit untested gaps, clear ownership, and separated merge vs. rollout decisions for high-risk work.",
  exitLink: { href: "starter-kit/#protected-verify-workflow", text: "Copy the PR template, protected CI gate, and verifier checklist" },
};

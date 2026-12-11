// Precision vector SVG architectural diagrams for stages 01–05, walkthrough, and interactive risk matrix.

const foundationFigure = {
  title: "Repo foundation vs. replaceable implementation",
  caption: "Put lasting engineering investment below the enforcement line. Production-proven code keeps its value, while solid boundaries and checks let teams evolve or regenerate tangled drafts safely.",
  scrollable: true,
  html: `<svg class="dg-svg" viewBox="0 0 860 300" role="img" aria-labelledby="dg-f1-t dg-f1-d">
    <title id="dg-f1-t">Repo foundation vs replaceable implementation layers</title>
    <desc id="dg-f1-d">Replaceable implementation code sits above deterministic checks; ownership boundaries, contracts, invariants, and the local harness form the human-owned foundation underneath.</desc>
    <defs>
      <marker id="dg-f1-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L7.5 5L1.5 8" fill="none" stroke="var(--muted)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
    </defs>

    <!-- Replaceable top band -->
    <rect class="dg-zone-dashed" x="16" y="14" width="828" height="92" rx="7"/>
    <text class="dg-kicker dg-k-muted" x="32" y="35">Replaceable layer · Implementation code</text>
    <text class="dg-note" x="828" y="35" text-anchor="end">Replaceable when boundaries hold</text>

    <g class="dg-box-soft">
      <rect x="32" y="48" width="218" height="44" rx="5"/>
      <text class="dg-b-title" x="46" y="67">Handlers &amp; UI logic</text>
      <text class="dg-b-sub" x="46" y="83">Feature code, views, workflows</text>

      <rect x="268" y="48" width="218" height="44" rx="5"/>
      <text class="dg-b-title" x="282" y="67">Adapters &amp; glue</text>
      <text class="dg-b-sub" x="282" y="83">Serialization, retries, wrappers</text>

      <rect x="504" y="48" width="218" height="44" rx="5"/>
      <text class="dg-b-title" x="518" y="67">Draft attempts</text>
      <text class="dg-b-sub" x="518" y="83">Reset cleanly when complexity grows</text>
    </g>

    <!-- Clean regenerate circular arrow -->
    <path class="dg-arc-muted" d="M 796 58 A 19 19 0 1 1 764 58" marker-end="url(#dg-f1-arr)"/>
    <text class="dg-mono-sm" x="780" y="96" text-anchor="middle">Clean reset</text>

    <!-- Enforcement wall -->
    <rect class="dg-wall-bar" x="16" y="128" width="828" height="36" rx="5"/>
    <text class="dg-wall-text" x="430" y="150" text-anchor="middle">Enforced boundary · Types · Permissions · Architecture &amp; contract tests · Protected CI</text>

    <!-- Durable bottom foundation -->
    <rect class="dg-zone-solid" x="16" y="186" width="828" height="100" rx="7"/>
    <text class="dg-kicker dg-k-accent" x="32" y="208">Repo foundation · Human-owned in version control</text>
    <text class="dg-note" x="828" y="208" text-anchor="end">Evolves incrementally through delivery</text>

    <g class="dg-box-firm">
      <rect x="32" y="222" width="186" height="50" rx="5"/>
      <text class="dg-b-title" x="45" y="243">Ownership</text>
      <text class="dg-b-sub" x="45" y="260">Who writes each record</text>

      <rect x="234" y="222" width="186" height="50" rx="5"/>
      <text class="dg-b-title" x="247" y="243">Contracts</text>
      <text class="dg-b-sub" x="247" y="260">Schemas &amp; interfaces</text>

      <rect x="436" y="222" width="186" height="50" rx="5"/>
      <text class="dg-b-title" x="449" y="243">Invariants</text>
      <text class="dg-b-sub" x="449" y="260">Rules that must hold</text>

      <rect x="638" y="222" width="190" height="50" rx="5"/>
      <text class="dg-b-title" x="651" y="243">Local Harness</text>
      <text class="dg-b-sub" x="651" y="260">Commands &amp; fixtures</text>
    </g>
  </svg>`,
};

const contextRoutingFigure = {
  title: "Progressive context discovery from entry point to task execution",
  caption: "A concise entry point routes each task on demand to relevant architecture, domain invariants, conventions, contracts, and local tests instead of preloading every rule up front.",
  scrollable: true,
  html: `<svg class="dg-svg" viewBox="0 0 860 278" role="img" aria-labelledby="dg-cr-t dg-cr-d">
    <title id="dg-cr-t">Context architecture and progressive disclosure routing</title>
    <desc id="dg-cr-d">A task or user intent enters through a short agent entry point, which routes on demand to architecture and boundaries, domain invariants, and engineering conventions, converging on the relevant module, contracts, and tests to form task-specific execution context.</desc>
    <defs>
      <marker id="dg-cr-fwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--diag-arrow)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-cr-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-cr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--d-teal)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
    </defs>

    <!-- Col 1: Task / user intent -->
    <g class="dg-box-firm">
      <rect x="16" y="92" width="138" height="66" rx="6"/>
      <text class="dg-b-title" x="85" y="121" text-anchor="middle">Task / intent</text>
      <text class="dg-b-sub" x="85" y="139" text-anchor="middle">Scoped goal</text>
    </g>
    <line class="dg-wire" x1="154" y1="125" x2="182" y2="125" marker-end="url(#dg-cr-fwd)"/>

    <!-- Col 2: Agent entry point / context router -->
    <rect class="dg-box-accent" x="186" y="76" width="168" height="98" rx="6"/>
    <text class="dg-kicker dg-k-accent" x="270" y="99" text-anchor="middle">Context router</text>
    <text class="dg-b-title" x="270" y="121" text-anchor="middle">Agent entry point</text>
    <text class="dg-b-sub" x="270" y="140" text-anchor="middle">AGENTS.md or equivalent</text>
    <text class="dg-b-sub" x="270" y="156" text-anchor="middle">Map, not encyclopedia</text>

    <!-- Branching spine (dashed = loaded on demand) -->
    <path class="dg-wire-accent dg-dash" d="M 354 125 H 376 M 376 54 V 196"/>
    <line class="dg-wire-accent dg-dash" x1="376" y1="54" x2="396" y2="54" marker-end="url(#dg-cr-acc)"/>
    <line class="dg-wire-accent dg-dash" x1="376" y1="125" x2="396" y2="125" marker-end="url(#dg-cr-acc)"/>
    <line class="dg-wire-accent dg-dash" x1="376" y1="196" x2="396" y2="196" marker-end="url(#dg-cr-acc)"/>

    <!-- Col 3: Scoped reference layers -->
    <g class="dg-box-firm">
      <rect x="400" y="28" width="206" height="52" rx="6"/>
      <text class="dg-b-title" x="415" y="50">Architecture &amp; boundaries</text>
      <text class="dg-b-sub" x="415" y="67">System map &amp; dependencies</text>

      <rect x="400" y="99" width="206" height="52" rx="6"/>
      <text class="dg-b-title" x="415" y="121">Domain &amp; invariants</text>
      <text class="dg-b-sub" x="415" y="138">Business rules &amp; language</text>

      <rect x="400" y="170" width="206" height="52" rx="6"/>
      <text class="dg-b-title" x="415" y="192">Engineering conventions</text>
      <text class="dg-b-sub" x="415" y="209">Patterns &amp; verify commands</text>
    </g>

    <!-- Converging spine -->
    <path class="dg-wire" d="M 606 54 H 628 V 196 H 606 M 606 125 H 628"/>
    <line class="dg-wire" x1="628" y1="84" x2="652" y2="84" marker-end="url(#dg-cr-fwd)"/>

    <!-- Col 4: Relevant module -> Task execution context -->
    <g class="dg-box-firm">
      <rect x="656" y="42" width="188" height="82" rx="6"/>
      <text class="dg-kicker dg-k-muted" x="671" y="63">Target scope</text>
      <text class="dg-b-title" x="671" y="83">Relevant module,</text>
      <text class="dg-b-title" x="671" y="100">contracts &amp; tests</text>
      <text class="dg-b-sub" x="671" y="115">Plus local module notes</text>
    </g>

    <line class="dg-wire-teal" x1="750" y1="124" x2="750" y2="154" marker-end="url(#dg-cr-teal)"/>

    <rect class="dg-box-teal" x="656" y="158" width="188" height="66" rx="6"/>
    <text class="dg-kicker dg-k-teal" x="671" y="179">Execution context</text>
    <text class="dg-b-title" x="671" y="199">Task-specific view</text>
    <text class="dg-b-sub" x="671" y="215">Scoped, versioned, minimal</text>

    <!-- Bottom guide rail -->
    <line class="dg-hair" x1="16" y1="244" x2="844" y2="244"/>
    <text class="dg-mono-xs" x="16" y="263">Dashed lines = loaded on demand via explicit references</text>
    <text class="dg-mono-xs" x="844" y="263" text-anchor="end">Auto-discovery &amp; precedence depend on tool</text>
  </svg>`,
};

const localReasoningFigure = {
  title: "High context cost vs. low context cost architecture",
  caption: "Modularity supports local reasoning for both humans and agents, though it does not eliminate cross-cutting effects, integration checks, or independent verification. A well-structured monolith can support local reasoning just as effectively as distributed services.",
  scrollable: true,
  html: `<svg class="dg-svg" viewBox="0 0 860 326" role="img" aria-labelledby="dg-lr-t dg-lr-d">
    <title id="dg-lr-t">Comparison of high context-cost coupled modules versus low context-cost cohesive modules</title>
    <desc id="dg-lr-d">Left side shows a dense coupled graph of seven modules with hidden cross-boundary dependencies where one refund-rule change affects six modules. Right side shows three cohesive module clusters with explicit contracts where the same refund-rule change stays mostly contained inside Payments.</desc>

    <!-- LEFT PANEL: HIGH CONTEXT COST -->
    <rect class="dg-zone-dashed" x="16" y="14" width="404" height="296" rx="7"/>
    <text class="dg-kicker dg-k-amber" x="32" y="37">High context cost · Tight coupling</text>
    <text class="dg-mono-xs" x="404" y="37" text-anchor="end">Hidden dependencies</text>

    <!-- Tangled cross-module links -->
    <g class="dg-tangle-dim">
      <line x1="94" y1="92" x2="328" y2="102"/>
      <line x1="94" y1="92" x2="106" y2="212"/>
      <line x1="214" y1="78" x2="328" y2="212"/>
      <line x1="106" y1="212" x2="328" y2="102"/>
      <line x1="106" y1="212" x2="328" y2="212"/>
      <line x1="214" y1="232" x2="328" y2="102"/>
    </g>
    <!-- Impact ripple lines from Refund rule -->
    <g class="dg-tangle-hot">
      <line x1="214" y1="154" x2="94" y2="92"/>
      <line x1="214" y1="154" x2="214" y2="78"/>
      <line x1="214" y1="154" x2="328" y2="102"/>
      <line x1="214" y1="154" x2="106" y2="212"/>
      <line x1="214" y1="154" x2="214" y2="232"/>
      <line x1="214" y1="154" x2="328" y2="212"/>
    </g>

    <!-- Ripple-affected neighbor nodes -->
    <g class="dg-node-warn">
      <rect x="44" y="72" width="100" height="36" rx="5"/>
      <text class="dg-b-sub" x="94" y="94" text-anchor="middle">Orders</text>

      <rect x="164" y="58" width="100" height="36" rx="5"/>
      <text class="dg-b-sub" x="214" y="80" text-anchor="middle">Shared DB</text>

      <rect x="278" y="82" width="100" height="36" rx="5"/>
      <text class="dg-b-sub" x="328" y="104" text-anchor="middle">Billing</text>

      <rect x="56" y="194" width="100" height="36" rx="5"/>
      <text class="dg-b-sub" x="106" y="216" text-anchor="middle">Ledger</text>

      <rect x="164" y="214" width="100" height="36" rx="5"/>
      <text class="dg-b-sub" x="214" y="236" text-anchor="middle">UI state</text>

      <rect x="278" y="194" width="100" height="36" rx="5"/>
      <text class="dg-b-sub" x="328" y="216" text-anchor="middle">Notify</text>
    </g>

    <!-- Primary changed module in dense web -->
    <g class="dg-box-red">
      <rect x="140" y="132" width="148" height="44" rx="6"/>
      <text class="dg-b-title" x="214" y="152" text-anchor="middle">Refund rule</text>
      <text class="dg-mono-xs dg-k-red" x="214" y="168" text-anchor="middle">1 change · 6 ripples</text>
    </g>

    <text class="dg-b-sub" x="32" y="278">Hidden coupling drags unrelated files into scope;</text>
    <text class="dg-b-sub" x="32" y="294">safe edits require broad system archaeology.</text>

    <!-- RIGHT PANEL: LOW CONTEXT COST -->
    <rect class="dg-zone-solid" x="440" y="14" width="404" height="296" rx="7"/>
    <text class="dg-kicker dg-k-teal" x="456" y="37">Low context cost · Local reasoning</text>
    <text class="dg-mono-xs" x="828" y="37" text-anchor="end">Explicit contracts</text>

    <!-- Cluster 1: Orders (untouched) -->
    <g class="dg-cluster-idle">
      <rect x="456" y="60" width="96" height="170" rx="6"/>
      <text class="dg-kicker dg-k-muted" x="466" y="80">Orders</text>
      <rect class="dg-sub-chip" x="464" y="94" width="80" height="34" rx="4"/>
      <text class="dg-b-sub" x="504" y="115" text-anchor="middle">Lifecycle</text>
      <rect class="dg-sub-chip" x="464" y="138" width="80" height="34" rx="4"/>
      <text class="dg-b-sub" x="504" y="159" text-anchor="middle">Dispatch</text>
      <text class="dg-mono-xs" x="504" y="216" text-anchor="middle">Untouched</text>
    </g>

    <!-- Cluster 2: Payments (active bounded change) -->
    <rect class="dg-cluster-active" x="592" y="60" width="120" height="170" rx="6"/>
    <text class="dg-kicker dg-k-accent" x="602" y="80">Payments</text>
    <rect class="dg-box-accent" x="600" y="92" width="104" height="44" rx="5"/>
    <text class="dg-b-title" x="652" y="112" text-anchor="middle">Refund rule</text>
    <text class="dg-mono-xs dg-k-accent" x="652" y="128" text-anchor="middle">1 bounded edit</text>
    <g class="dg-box-firm">
      <rect x="600" y="146" width="104" height="32" rx="4"/>
      <text class="dg-b-sub" x="652" y="166" text-anchor="middle">Local tests</text>
    </g>
    <text class="dg-mono-xs dg-k-teal" x="652" y="216" text-anchor="middle">Contained change</text>

    <!-- Cluster 3: Notifications (untouched) -->
    <g class="dg-cluster-idle">
      <rect x="760" y="60" width="68" height="170" rx="6"/>
      <text class="dg-kicker dg-k-muted" x="768" y="80">Notify</text>
      <rect class="dg-sub-chip" x="766" y="94" width="56" height="34" rx="4"/>
      <text class="dg-b-sub" x="794" y="115" text-anchor="middle">Email</text>
      <rect class="dg-sub-chip" x="766" y="138" width="56" height="34" rx="4"/>
      <text class="dg-b-sub" x="794" y="159" text-anchor="middle">Hooks</text>
      <text class="dg-mono-xs" x="794" y="216" text-anchor="middle">Untouched</text>
    </g>

    <!-- Contract bridges (drawn above clusters with clear margins) -->
    <line class="dg-wire-teal" x1="552" y1="145" x2="592" y2="145"/>
    <rect class="dg-contract-pill" x="555" y="126" width="34" height="18" rx="4"/>
    <text class="dg-mono-xs dg-k-teal" x="572" y="139" text-anchor="middle">API</text>

    <line class="dg-wire-teal" x1="712" y1="145" x2="760" y2="145"/>
    <rect class="dg-contract-pill" x="714" y="126" width="44" height="18" rx="4"/>
    <text class="dg-mono-xs dg-k-teal" x="736" y="139" text-anchor="middle">Event</text>

    <text class="dg-b-sub" x="456" y="278">Cohesive modules and explicit contracts contain edits;</text>
    <text class="dg-b-sub" x="456" y="294">cross-module behavior is checked at contract seams.</text>
  </svg>`,
};

const intentFigure = {
  title: "One intent, separate build and verification paths",
  caption: "Builders and verifiers start from the same observable outcomes, initial risk tier, and owners. A frozen interface contract allows parallel slices when decomposition is warranted.",
  scrollable: true,
  html: `<svg class="dg-svg" viewBox="0 0 860 286" role="img" aria-labelledby="dg-f2-t dg-f2-d">
    <title id="dg-f2-t">Upstream intent feeding parallel builders and independent verifier</title>
    <desc id="dg-f2-d">An upstream intent contract splits into two isolated paths: an upper parallel builder lane coordinated by a frozen interface contract, and a lower independent verifier lane that evaluates the candidate diff directly against the original intent.</desc>
    <defs>
      <marker id="dg-f2-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--diag-arrow)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-f2-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
    </defs>

    <!-- Left Upstream Intent Contract -->
    <rect class="dg-box-accent" x="16" y="42" width="206" height="202" rx="6"/>
    <text class="dg-kicker dg-k-accent" x="30" y="66">Upstream intent</text>
    <text class="dg-b-sub" x="30" y="83">Settled before coding</text>
    <line class="dg-hair" x1="30" y1="96" x2="208" y2="96"/>
    <text class="dg-b-title" x="30" y="118">Observable states</text>
    <line class="dg-hair" x1="30" y1="130" x2="208" y2="130"/>
    <text class="dg-b-title" x="30" y="152">Ordering &amp; edge cases</text>
    <line class="dg-hair" x1="30" y1="164" x2="208" y2="164"/>
    <text class="dg-b-title" x="30" y="186">System invariants</text>
    <line class="dg-hair" x1="30" y1="198" x2="208" y2="198"/>
    <text class="dg-b-title" x="30" y="218">Non-goals, risk &amp; owners</text>

    <!-- Isolation divider between upper and lower lanes -->
    <line class="dg-sep-dashed" x1="276" y1="152" x2="844" y2="152"/>
    <rect class="dg-pill-bg" x="484" y="141" width="156" height="22" rx="4"/>
    <text class="dg-mono-sm" x="562" y="155" text-anchor="middle">Separate evaluation</text>

    <!-- Fork wires from Upstream Intent -->
    <path class="dg-wire" d="M 222 142 H 248 Q 258 142 258 132 V 86 Q 258 76 268 76 H 286" marker-end="url(#dg-f2-arr)"/>
    <path class="dg-wire-accent" d="M 222 142 H 248 Q 258 142 258 152 V 208 Q 258 218 268 218 H 474" marker-end="url(#dg-f2-acc)"/>

    <!-- Upper lane: Parallel Builders -->
    <text class="dg-kicker dg-k-muted" x="290" y="24">Execution path (single or split by contract)</text>
    <g class="dg-box-firm">
      <rect x="290" y="50" width="136" height="52" rx="5"/>
      <text class="dg-b-title" x="358" y="73" text-anchor="middle">Shared Contract</text>
      <text class="dg-b-sub" x="358" y="90" text-anchor="middle">Frozen sample payload</text>
    </g>

    <path class="dg-wire" d="M 426 76 H 448 Q 454 76 454 70 V 58 Q 454 52 460 52 H 474" marker-end="url(#dg-f2-arr)"/>
    <path class="dg-wire" d="M 426 76 H 448 Q 454 76 454 82 V 96 Q 454 102 460 102 H 474" marker-end="url(#dg-f2-arr)"/>

    <g class="dg-box-soft">
      <rect x="478" y="34" width="168" height="36" rx="5"/>
      <text class="dg-b-title" x="562" y="56" text-anchor="middle">Builder A · Producer</text>

      <rect x="478" y="84" width="168" height="36" rx="5"/>
      <text class="dg-b-title" x="562" y="106" text-anchor="middle">Builder B · Consumer</text>
    </g>

    <path class="dg-wire" d="M 646 52 H 666 Q 672 52 672 58 V 70 Q 672 76 678 76 H 696" marker-end="url(#dg-f2-arr)"/>
    <path class="dg-wire" d="M 646 102 H 666 Q 672 102 672 96 V 82 Q 672 76 678 76 H 696"/>

    <g class="dg-box-firm">
      <rect x="700" y="50" width="142" height="52" rx="5"/>
      <text class="dg-b-title" x="771" y="73" text-anchor="middle">Candidate Diff</text>
      <text class="dg-b-sub" x="771" y="90" text-anchor="middle">Unverified output</text>
    </g>

    <!-- The verifier receives the candidate diff alongside the original intent -->
    <path class="dg-wire" d="M 771 102 V 166 Q 771 174 763 174 H 570 Q 562 174 562 182 V 188" marker-end="url(#dg-f2-arr)"/>

    <!-- Lower lane: Independent Verifier -->
    <text class="dg-kicker dg-k-accent" x="290" y="206">Independent evaluation</text>
    <rect class="dg-box-accent" x="478" y="192" width="168" height="52" rx="5"/>
    <text class="dg-b-title" x="562" y="215" text-anchor="middle">Protected Verifier</text>
    <text class="dg-b-sub" x="562" y="232" text-anchor="middle">Checks diff against intent</text>

    <line class="dg-wire-accent" x1="646" y1="218" x2="696" y2="218" marker-end="url(#dg-f2-acc)"/>

    <g class="dg-box-firm">
      <rect x="700" y="192" width="142" height="52" rx="5"/>
      <text class="dg-b-title" x="771" y="215" text-anchor="middle">Intent Evidence</text>
      <text class="dg-b-sub" x="771" y="232" text-anchor="middle">Pass, fail, or gap</text>
    </g>
  </svg>`,
};

const executeFigure = {
  title: "The bounded inner execution loop",
  caption: "Execution runs inside enforced capabilities and a finite retry budget against local deterministic checks. When iterative retries add complexity, resetting cleanly and regenerating beats stacking brittle workarounds.",
  scrollable: true,
  html: `<svg class="dg-svg" viewBox="0 0 860 284" role="img" aria-labelledby="dg-f3-t dg-f3-d">
    <title id="dg-f3-t">Bounded inner execution loop with three explicit exits</title>
    <desc id="dg-f3-d">A builder reads context and plans, implements a scoped edit, runs the local harness, and checks pass criteria. Passing hands off to Stage 04; localized failures refine within budget; complex retries discard and regenerate cleanly; exhausted budgets stop and escalate.</desc>
    <defs>
      <marker id="dg-f3-fwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--diag-arrow)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-f3-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-f3-amb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--d-amber)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-f3-grn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--d-green)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-f3-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--d-red)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
    </defs>

    <!-- Upper Regenerate arc -->
    <text class="dg-kicker dg-k-accent" x="332" y="25" text-anchor="middle">Complex retries → discard diff · clarify intent · regenerate cleanly</text>
    <path class="dg-wire-accent dg-dash" d="M 576 92 V 48 Q 576 38 566 38 H 98 Q 88 38 88 48 V 95" marker-end="url(#dg-f3-acc)"/>

    <!-- Main steps -->
    <g class="dg-box-firm">
      <rect x="18" y="99" width="140" height="58" rx="6"/>
      <text class="dg-s-num" x="31" y="120">1</text>
      <text class="dg-b-title" x="45" y="120">Read &amp; Plan</text>
      <text class="dg-b-sub" x="31" y="141">Context, intent, bounds</text>

      <rect x="188" y="99" width="136" height="58" rx="6"/>
      <text class="dg-s-num" x="201" y="120">2</text>
      <text class="dg-b-title" x="215" y="120">Implement</text>
      <text class="dg-b-sub" x="201" y="141">Small scoped patch</text>

      <rect x="354" y="99" width="146" height="58" rx="6"/>
      <text class="dg-s-num" x="367" y="120">3</text>
      <text class="dg-b-title" x="381" y="120">Local Harness</text>
      <text class="dg-b-sub" x="367" y="141">Run checks &amp; state</text>
    </g>

    <line class="dg-wire" x1="158" y1="128" x2="184" y2="128" marker-end="url(#dg-f3-fwd)"/>
    <line class="dg-wire" x1="324" y1="128" x2="350" y2="128" marker-end="url(#dg-f3-fwd)"/>
    <line class="dg-wire" x1="500" y1="128" x2="536" y2="128" marker-end="url(#dg-f3-fwd)"/>

    <!-- Decision diamond -->
    <polygon class="dg-diamond" points="576,92 612,128 576,164 540,128"/>
    <text class="dg-b-title" x="576" y="132" text-anchor="middle">Pass?</text>

    <!-- Pass exit (green) -->
    <line class="dg-wire-green" x1="612" y1="128" x2="674" y2="128" marker-end="url(#dg-f3-grn)"/>
    <text class="dg-mono-sm dg-k-green" x="643" y="119" text-anchor="middle">Yes</text>
    <g class="dg-box-green">
      <rect x="678" y="99" width="164" height="58" rx="6"/>
      <text class="dg-b-title" x="692" y="123">Stage 04 · Verify</text>
      <text class="dg-b-sub" x="692" y="141">Candidate + local trace</text>
    </g>

    <!-- Refine loop (amber) -->
    <path class="dg-wire-amber" d="M 576 164 V 214 Q 576 224 566 224 H 266 Q 256 224 256 214 V 161" marker-end="url(#dg-f3-amb)"/>
    <text class="dg-kicker dg-k-amber" x="416" y="246" text-anchor="middle">Refine · budget left · never weaken baselines</text>

    <!-- Hard stop exit (red) -->
    <path class="dg-wire-red" d="M 576 196 Q 576 224 600 224 H 674" marker-end="url(#dg-f3-red)"/>
    <circle cx="576" cy="200" r="3" fill="var(--d-red)"/>
    <g class="dg-box-red">
      <rect x="678" y="195" width="164" height="58" rx="6"/>
      <text class="dg-b-title" x="692" y="219">Stop &amp; Escalate</text>
      <text class="dg-b-sub" x="692" y="237">Budget out or ambiguity</text>
    </g>
  </svg>`,
};

const parallelExecutionFigure = {
  title: "Optional parallel execution across explicit boundaries",
  caption: "When decomposition is justified, each builder works inside isolated ownership seams against agreed contracts. Integration tests cross-module behavior, and independent verification evaluates the integrated candidate against the original approved intent.",
  scrollable: true,
  html: `<svg class="dg-svg" viewBox="0 0 860 288" role="img" aria-labelledby="dg-pe-t dg-pe-d">
    <title id="dg-pe-t">Optional parallel execution across Orders, Payments, and UI builders</title>
    <desc id="dg-pe-d">Approved intent flows to plan and decomposition, which branches to three isolated builders for Orders, Payments, and UI. Their work merges into an integrated candidate for independent verification, while original intent also routes directly to the verifier.</desc>
    <defs>
      <marker id="dg-pe-fwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--diag-arrow)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-pe-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
    </defs>

    <text class="dg-kicker dg-k-muted" x="16" y="24">Optional pattern · Sequential execution remains the simpler default</text>

    <!-- Approved intent -->
    <rect class="dg-box-accent" x="16" y="94" width="136" height="74" rx="6"/>
    <text class="dg-kicker dg-k-accent" x="30" y="116">Intent</text>
    <text class="dg-b-title" x="30" y="136">Approved</text>
    <text class="dg-b-sub" x="30" y="154">Contracts &amp; bounds</text>

    <line class="dg-wire" x1="152" y1="131" x2="180" y2="131" marker-end="url(#dg-pe-fwd)"/>

    <!-- Plan & decomposition -->
    <g class="dg-box-firm">
      <rect x="184" y="94" width="140" height="74" rx="6"/>
      <text class="dg-b-title" x="198" y="121">Plan &amp;</text>
      <text class="dg-b-title" x="198" y="138">decomposition</text>
      <text class="dg-b-sub" x="198" y="155">Non-overlapping seams</text>
    </g>

    <!-- Fork to 3 builders -->
    <path class="dg-wire" d="M 324 131 H 344 M 344 73 V 189"/>
    <line class="dg-wire" x1="344" y1="73" x2="364" y2="73" marker-end="url(#dg-pe-fwd)"/>
    <line class="dg-wire" x1="344" y1="131" x2="364" y2="131" marker-end="url(#dg-pe-fwd)"/>
    <line class="dg-wire" x1="344" y1="189" x2="364" y2="189" marker-end="url(#dg-pe-fwd)"/>

    <!-- Builders container -->
    <rect class="dg-zone-dashed" x="358" y="38" width="174" height="184" rx="7"/>
    <text class="dg-mono-xs" x="445" y="51" text-anchor="middle">Isolated boundaries</text>
    <g class="dg-box-soft">
      <rect x="368" y="55" width="154" height="36" rx="5"/>
      <text class="dg-b-title" x="445" y="77" text-anchor="middle">Builder A · Orders</text>

      <rect x="368" y="113" width="154" height="36" rx="5"/>
      <text class="dg-b-title" x="445" y="135" text-anchor="middle">Builder B · Payments</text>

      <rect x="368" y="171" width="154" height="36" rx="5"/>
      <text class="dg-b-title" x="445" y="193" text-anchor="middle">Builder C · UI</text>
    </g>

    <!-- Converge to integrated candidate -->
    <path class="dg-wire" d="M 522 73 H 542 V 189 H 522 M 522 131 H 560" marker-end="url(#dg-pe-fwd)"/>

    <g class="dg-box-firm">
      <rect x="564" y="94" width="126" height="74" rx="6"/>
      <text class="dg-b-title" x="577" y="121">Integrated</text>
      <text class="dg-b-title" x="577" y="138">candidate</text>
      <text class="dg-b-sub" x="577" y="155">Cross-module check</text>
    </g>

    <line class="dg-wire" x1="690" y1="131" x2="714" y2="131" marker-end="url(#dg-pe-fwd)"/>

    <!-- Independent verification -->
    <rect class="dg-box-accent" x="718" y="94" width="126" height="74" rx="6"/>
    <text class="dg-kicker dg-k-accent" x="731" y="116">Stage 04</text>
    <text class="dg-b-title" x="731" y="136">Independent</text>
    <text class="dg-b-title" x="731" y="153">verification</text>

    <!-- Direct dashed rail: original intent to verifier, with label cleanly below line -->
    <path class="dg-wire-accent dg-dash" d="M 84 168 V 236 Q 84 246 94 246 H 771 Q 781 246 781 236 V 172" marker-end="url(#dg-pe-acc)"/>
    <text class="dg-kicker dg-k-accent" x="432" y="270" text-anchor="middle">Original intent direct to verifier · not just builder summaries</text>
  </svg>`,
};

const verifyTrustFigure = {
  title: "Untrusted generation vs. protected checks",
  caption: "Verification runs against baseline specs and policies on main that the coding session cannot weaken. Any verifier—human or model—can err, so trust rests on independent, commit-bound proof.",
  scrollable: true,
  html: `<svg class="dg-svg" viewBox="0 0 860 326" role="img" aria-labelledby="dg-f4-t dg-f4-d">
    <title id="dg-f4-t">Untrusted generation separated from protected verification checks</title>
    <desc id="dg-f4-d">The coding session submits commit a61e0d2 across a trust boundary to protected verification. The evidence register for that commit shows a failed race check that blocks merge.</desc>
    <defs>
      <marker id="dg-f4-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
    </defs>

    <!-- Left Untrusted Zone -->
    <rect class="dg-zone-dashed" x="16" y="16" width="212" height="200" rx="7"/>
    <text class="dg-kicker dg-k-amber" x="30" y="39">Untrusted generation</text>
    <text class="dg-b-sub" x="30" y="55">Read-only to protected baselines</text>

    <g class="dg-box-soft">
      <rect x="30" y="72" width="184" height="46" rx="5"/>
      <text class="dg-b-title" x="44" y="92">Coding session</text>
      <text class="dg-b-sub" x="44" y="108">Agent or human branch</text>

      <rect x="30" y="132" width="184" height="46" rx="5"/>
      <text class="dg-b-title" x="44" y="152">Self-authored tests</text>
      <text class="dg-b-sub" x="44" y="168">Useful signal, not proof</text>
    </g>
    <text class="dg-mono-sm" x="30" y="201">Candidate: sha a61e0d2</text>

    <!-- Vertical Trust Wall -->
    <line class="dg-trust-line" x1="274" y1="12" x2="274" y2="220"/>
    <rect class="dg-wall-pill" x="234" y="99" width="80" height="24" rx="4"/>
    <text class="dg-wall-pill-t" x="274" y="115" text-anchor="middle">Trust wall</text>

    <!-- Candidate arrow crossing wall -->
    <path class="dg-wire-accent" d="M 228 111 H 234 M 314 111 H 322" marker-end="url(#dg-f4-acc)"/>

    <!-- Right Protected Zone -->
    <rect class="dg-zone-solid" x="326" y="16" width="518" height="200" rx="7"/>
    <text class="dg-kicker dg-k-accent" x="342" y="39">Protected checks · Baseline on main</text>

    <g class="dg-box-firm">
      <rect x="342" y="54" width="486" height="44" rx="5"/>
      <text class="dg-s-num" x="356" y="75">1</text>
      <text class="dg-b-title" x="372" y="75">Deterministic checks</text>
      <text class="dg-b-sub" x="372" y="90">Build · contract, arch, concurrency &amp; security suites · formal proofs where needed</text>

      <rect x="342" y="107" width="486" height="44" rx="5"/>
      <text class="dg-s-num" x="356" y="128">2</text>
      <text class="dg-b-title" x="372" y="128">Independent evaluation</text>
      <text class="dg-b-sub" x="372" y="143">Deterministic, human, or fresh AI review against intent · evidence over authority</text>

      <rect x="342" y="160" width="486" height="44" rx="5"/>
      <text class="dg-s-num" x="356" y="181">3</text>
      <text class="dg-b-title" x="372" y="181">Accountable owner</text>
      <text class="dg-b-sub" x="372" y="196">Judges architecture, maintainability &amp; residual risk · owns merge or exposure</text>
    </g>

    <!-- Connector down to Evidence Register -->
    <line class="dg-wire-accent" x1="585" y1="216" x2="585" y2="240" marker-end="url(#dg-f4-acc)"/>

    <!-- Bottom SHA-bound Evidence Register -->
    <rect class="dg-box-firm-rect" x="16" y="244" width="828" height="68" rx="6"/>
    <text class="dg-kicker dg-k-ink" x="32" y="266">Evidence register · SHA a61e0d2</text>
    <text class="dg-note" x="828" y="266" text-anchor="end">No aggregate % score · New revision resets affected verdicts</text>

    <rect class="dg-chip-pass" x="32" y="276" width="150" height="24" rx="4"/>
    <text class="dg-chip-t-pass" x="107" y="292" text-anchor="middle">Build &amp; types · Pass</text>

    <rect class="dg-chip-pass" x="192" y="276" width="134" height="24" rx="4"/>
    <text class="dg-chip-t-pass" x="259" y="292" text-anchor="middle">Contracts · Pass</text>

    <rect class="dg-chip-fail" x="336" y="276" width="188" height="24" rx="4"/>
    <text class="dg-chip-t-fail" x="430" y="292" text-anchor="middle">Race check · Fail (blocks)</text>

    <rect class="dg-chip-open" x="534" y="276" width="150" height="24" rx="4"/>
    <text class="dg-chip-t-open" x="609" y="292" text-anchor="middle">Retry path · Untested</text>

    <rect class="dg-chip-open" x="694" y="276" width="134" height="24" rx="4"/>
    <text class="dg-chip-t-open" x="761" y="292" text-anchor="middle">Sign-off · Pending</text>
  </svg>`,
};

const riskTiers = [
  {
    id: "low",
    label: "Low risk",
    example: "External/user-facing docs (e.g., docs/public/), copy, isolated non-critical UI",
    blast: "Narrow, bounded, instantaneously reversible with no persistent side effects and outside agent instruction routing.",
    verification: "Deterministic checks (lint, link/build checks, strict path allowlist confirming no code, contracts, or agent-routed docs changed).",
    merge: "Eligible for automated merge only when deterministic CI path allowlists pass—never via a self-reported PR checkbox.",
    release: "Routine publication under the standard deployment pipeline.",
  },
  {
    id: "medium",
    label: "Medium risk",
    example: "Standard feature or business-logic fix (default for anything outside the Low-risk allowlist)",
    blast: "Localized customer behavior; reversible via rollback or flag without data corruption.",
    verification: "Protected deterministic baseline + fresh-context independent check against original intent + commit-checked PR summary.",
    merge: "Single accountable engineer approves the revision, owns its behavior, and escalates to High if the diff carries hidden blast radius.",
    release: "Normal rollout with standard behavioral monitoring.",
  },
  {
    id: "high",
    label: "High risk",
    example: "Auth, money movement, migrations, tenant isolation",
    blast: "Broad impact or irreversible external side effects (charges, messages, schema locks, data leaks).",
    verification: "Protected contract and invariant tests, concurrency/failure checks, independent adversarial check, explicit residual-risk note.",
    merge: "Independent domain owner sign-off required (enforced via CODEOWNERS/ruleset where paths are known; escalated by reviewer otherwise); typically merged inactive behind a feature gate.",
    release: "Separate release authority: staffed pilot cohort with defined pause and reconciliation procedures.",
  },
  {
    id: "meta",
    label: "Meta-change",
    example: "CI rules, AGENTS.md and agent-routed docs (architecture/domain/conventions/ADRs), protected baselines, approval policy",
    blast: "Small diff with systemic reach—changes verification safeguards or the instruction surface read by every future agent session.",
    verification: "Evaluated under the existing policy in force; inspect delta against protected baselines and prompt-injection/policy risks.",
    merge: "Independent policy or platform owner approval mandatory (CODEOWNERS + ruleset). Self-approval or agent-only approval prohibited.",
    release: "Takes effect immediately upon merge; treat merge approval as live activation.",
  },
  {
    id: "unknown",
    label: "Unknown impact",
    example: "Shared defaults, unmapped dependencies, unclear callers",
    blast: "Unbounded because downstream consumers and recovery paths are not yet established.",
    verification: "Pause routine flow. Trace callers, identify owners, and map observable failure modes first.",
    merge: "Blocked until reclassified into a known tier with an explicit owner.",
    release: "Not eligible until blast radius and rollback or reconciliation paths are known.",
  },
];

const riskExplorerFigure = {
  title: "Risk-tier governance matrix",
  caption: "Match verification and approval authority to blast radius and reversibility. Deterministic path allowlists and CODEOWNERS enforce tier minimums—author checkboxes never unlock auto-merge, and merge eligibility stays distinct from production exposure.",
  scrollable: false,
  html: `<fieldset class="rk-matrix" data-risk-explorer>
    <legend class="rk-legend">Inspect controls by change tier</legend>
    <div class="rk-tabs">
      ${riskTiers.map((t, i) => `<label class="rk-tab">
        <input type="radio" name="risk-tier" value="${t.id}"${i === 0 ? " checked" : ""}>
        <span>${t.label}</span>
      </label>`).join("")}
    </div>
    ${riskTiers.map((t, i) => `<div class="rk-panel" data-risk-panel="${t.id}"${i === 0 ? "" : " hidden"}>
      <div class="rk-summary">
        <strong>${t.example}</strong>
        <span>${t.blast}</span>
      </div>
      <dl class="rk-specs">
        <div><dt>Required verification</dt><dd>${t.verification}</dd></div>
        <div><dt>Merge authority</dt><dd>${t.merge}</dd></div>
        <div><dt>Release authority</dt><dd>${t.release}</dd></div>
      </dl>
    </div>`).join("")}
  </fieldset>`,
};

const evolveFigure = {
  title: "Behavioral drift under green infrastructure & upstream routing",
  caption: "Infrastructure graphs can remain flat while customer promises degrade. Hold expansion, reconcile work in flight, and route the permanent fix to the earliest upstream stage.",
  scrollable: true,
  html(base) {
    return `<svg class="dg-svg" viewBox="0 0 860 352" role="img" aria-labelledby="dg-f5-t dg-f5-d">
      <title id="dg-f5-t">Technical vs behavioral rollout charts and upstream feedback router</title>
      <desc id="dg-f5-d">Top left shows flat green technical signals (0% errors, steady latency). Top right shows behavioral signals where overdue pending refunds cross the 10-minute threshold, triggering a rollout hold. Bottom half routes production surprises to the earliest upstream stage: Foundation, Intent, Verification, or Signals.</desc>
      <defs>
        <marker id="dg-f5-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--d-teal)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        </marker>
      </defs>

      <!-- Chart 1: Technical Signals (flat green) -->
      <rect class="dg-box-firm-rect" x="16" y="12" width="402" height="148" rx="6"/>
      <text class="dg-kicker dg-k-ink" x="32" y="34">Technical signals</text>
      <text class="dg-mono-sm dg-k-green" x="402" y="34" text-anchor="end">Infra green</text>
      <!-- Chart grid -->
      <line class="dg-hair" x1="36" y1="62" x2="398" y2="62"/>
      <line class="dg-hair" x1="36" y1="94" x2="398" y2="94"/>
      <line class="dg-axis" x1="36" y1="126" x2="398" y2="126"/>
      <!-- Steady latency curve & flat 0% error line -->
      <path class="dg-chart-muted" d="M 36 86 L 106 84 L 182 88 L 260 85 L 336 87 L 398 86"/>
      <path class="dg-chart-green" d="M 36 122 L 398 122"/>
      <text class="dg-mono-sm" x="398" y="78" text-anchor="end">p95 latency · 118ms</text>
      <text class="dg-mono-sm dg-k-green" x="398" y="116" text-anchor="end">5xx errors · 0.0%</text>
      <text class="dg-mono-xs" x="36" y="144">T0</text>
      <text class="dg-mono-xs" x="217" y="144" text-anchor="middle">T+5m</text>
      <text class="dg-mono-xs" x="398" y="144" text-anchor="end">T+10m</text>

      <!-- Chart 2: Behavioral Signals (drift above threshold) -->
      <rect class="dg-box-firm-rect" x="442" y="12" width="402" height="148" rx="6"/>
      <text class="dg-kicker dg-k-ink" x="458" y="34">Behavioral signals</text>
      <text class="dg-mono-sm dg-k-amber" x="828" y="34" text-anchor="end">Hold expansion</text>
      <!-- Threshold line -->
      <line class="dg-thresh" x1="462" y1="116" x2="824" y2="116"/>
      <text class="dg-mono-xs dg-k-amber" x="464" y="108">Pause on any overdue refund</text>
      <line class="dg-axis" x1="462" y1="126" x2="824" y2="126"/>
      <!-- Refunds become overdue at the ten-minute checkpoint -->
      <path class="dg-chart-amber" d="M 462 122 H 824 V 62"/>
      <circle cx="824" cy="62" r="4" fill="var(--d-amber)"/>
      <text class="dg-mono-sm dg-k-amber" x="816" y="54" text-anchor="end">2 / 20 overdue</text>
      <text class="dg-mono-xs" x="462" y="144">T0</text>
      <text class="dg-mono-xs" x="643" y="144" text-anchor="middle">T+5m</text>
      <text class="dg-mono-xs" x="824" y="144" text-anchor="end">T+10m</text>

      <!-- Upstream Feedback Router -->
      <text class="dg-kicker dg-k-teal" x="16" y="190">Upstream feedback router · Fix the earliest stage that missed it</text>

      <!-- Source node -->
      <rect class="dg-box-teal" x="16" y="236" width="166" height="62" rx="6"/>
      <text class="dg-b-title" x="30" y="261">Production issue</text>
      <text class="dg-b-sub" x="30" y="279">Why wasn't it caught?</text>

      <!-- Routing spine -->
      <path class="dg-wire-teal" d="M 182 267 H 222 M 222 214 V 322"/>
      <line class="dg-wire-teal" x1="222" y1="214" x2="620" y2="214" marker-end="url(#dg-f5-teal)"/>
      <line class="dg-wire-teal" x1="222" y1="250" x2="620" y2="250" marker-end="url(#dg-f5-teal)"/>
      <line class="dg-wire-teal" x1="222" y1="286" x2="620" y2="286" marker-end="url(#dg-f5-teal)"/>
      <line class="dg-wire-teal" x1="222" y1="322" x2="620" y2="322" marker-end="url(#dg-f5-teal)"/>

      <!-- Cause labels on tracks -->
      <rect class="dg-track-lbl" x="236" y="203" width="276" height="22" rx="3"/>
      <text class="dg-b-sub" x="244" y="218">Undocumented dependency or boundary leak</text>

      <rect class="dg-track-lbl" x="236" y="239" width="276" height="22" rx="3"/>
      <text class="dg-b-sub" x="244" y="254">Missing state transition or edge case</text>

      <rect class="dg-track-lbl" x="236" y="275" width="276" height="22" rx="3"/>
      <text class="dg-b-sub" x="244" y="290">Known invariant never exercised in checks</text>

      <rect class="dg-track-lbl" x="236" y="311" width="276" height="22" rx="3"/>
      <text class="dg-b-sub" x="244" y="326">Customer impact stayed invisible in rollout</text>

      <!-- Clickable target stage boxes -->
      <a class="dg-link-node" href="${base}stages/foundation/">
        <rect x="626" y="200" width="218" height="28" rx="5"/>
        <text class="dg-link-t" x="640" y="218">01 · Foundation &amp; Harness →</text>
      </a>
      <a class="dg-link-node" href="${base}stages/intent/">
        <rect x="626" y="236" width="218" height="28" rx="5"/>
        <text class="dg-link-t" x="640" y="254">02 · Intent &amp; Spec →</text>
      </a>
      <a class="dg-link-node" href="${base}stages/verify/">
        <rect x="626" y="272" width="218" height="28" rx="5"/>
        <text class="dg-link-t" x="640" y="290">04 · Verification &amp; Risk →</text>
      </a>
      <a class="dg-link-node" href="${base}stages/evolve/#signals">
        <rect x="626" y="308" width="218" height="28" rx="5"/>
        <text class="dg-link-t" x="640" y="326">05 · Production Signals →</text>
      </a>
    </svg>`;
  },
};

const orgLearningFigure = {
  title: "Repo memory for stateless agents: turning recurring feedback into repo upgrades",
  caption: "Engineers review recurring or costly failures, identify what was missing, and choose a change that will help future sessions catch the problem earlier.",
  scrollable: true,
  html: `<svg class="dg-svg" viewBox="0 0 860 296" role="img" aria-labelledby="dg-ol-t dg-ol-d">
    <title id="dg-ol-t">Organizational learning from four feedback inputs into durable environment improvements</title>
    <desc id="dg-ol-d">Engineers use agent failures, review feedback, production issues, and developer friction to identify missing knowledge or controls. They decide whether to update instructions, contracts or tests, the harness, or policies and permissions.</desc>
    <defs>
      <marker id="dg-ol-fwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--diag-arrow)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-ol-acc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-ol-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--d-teal)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
    </defs>

    <text class="dg-kicker dg-k-muted" x="16" y="20">Learning signals</text>
    <text class="dg-kicker dg-k-accent" x="452" y="20">Durable improvements</text>

    <!-- Col 1: 4 signal sources -->
    <g class="dg-box-soft">
      <rect x="16" y="34" width="178" height="46" rx="6"/>
      <text class="dg-b-title" x="30" y="54">Agent failures</text>
      <text class="dg-b-sub" x="30" y="70">Retries, drift, tool stalls</text>

      <rect x="16" y="92" width="178" height="46" rx="6"/>
      <text class="dg-b-title" x="30" y="112">PR &amp; review feedback</text>
      <text class="dg-b-sub" x="30" y="128">Repeated review notes</text>

      <rect x="16" y="150" width="178" height="46" rx="6"/>
      <text class="dg-b-title" x="30" y="170">Production issues</text>
      <text class="dg-b-sub" x="30" y="186">Surprises &amp; drift</text>

      <rect x="16" y="208" width="178" height="46" rx="6"/>
      <text class="dg-b-title" x="30" y="228">Developer friction</text>
      <text class="dg-b-sub" x="30" y="244">Slow harness, unclear docs</text>
    </g>

    <!-- Converge into Diagnosis -->
    <path class="dg-wire" d="M 194 57 H 214 V 231 H 194 M 194 115 H 214 M 194 173 H 214 M 214 144 H 236" marker-end="url(#dg-ol-fwd)"/>

    <!-- Col 2: Diagnose -->
    <rect class="dg-box-accent" x="240" y="96" width="166" height="96" rx="6"/>
    <text class="dg-kicker dg-k-accent" x="323" y="118" text-anchor="middle">Diagnose cause</text>
    <text class="dg-b-title" x="323" y="139" text-anchor="middle">Identify missing</text>
    <text class="dg-b-title" x="323" y="156" text-anchor="middle">knowledge or control</text>
    <text class="dg-b-sub" x="323" y="177" text-anchor="middle">Prefer local or executable</text>

    <!-- Fan out into 4 durable targets -->
    <path class="dg-wire-accent" d="M 406 144 H 428 M 428 57 V 231"/>
    <line class="dg-wire-accent" x1="428" y1="57" x2="448" y2="57" marker-end="url(#dg-ol-acc)"/>
    <line class="dg-wire-accent" x1="428" y1="115" x2="448" y2="115" marker-end="url(#dg-ol-acc)"/>
    <line class="dg-wire-accent" x1="428" y1="173" x2="448" y2="173" marker-end="url(#dg-ol-acc)"/>
    <line class="dg-wire-accent" x1="428" y1="231" x2="448" y2="231" marker-end="url(#dg-ol-acc)"/>

    <!-- Col 3: 4 durable improvement targets -->
    <g class="dg-box-firm">
      <rect x="452" y="34" width="194" height="46" rx="6"/>
      <text class="dg-b-title" x="466" y="54">Improve context</text>
      <text class="dg-b-sub" x="466" y="70">Routing, local docs, ADRs</text>

      <rect x="452" y="92" width="194" height="46" rx="6"/>
      <text class="dg-b-title" x="466" y="112">Improve contracts / tests</text>
      <text class="dg-b-sub" x="466" y="128">Invariants &amp; regression checks</text>

      <rect x="452" y="150" width="194" height="46" rx="6"/>
      <text class="dg-b-title" x="466" y="170">Improve harness</text>
      <text class="dg-b-sub" x="466" y="186">Fixtures, simulators, commands</text>

      <rect x="452" y="208" width="194" height="46" rx="6"/>
      <text class="dg-b-title" x="466" y="228">Improve policy / perms</text>
      <text class="dg-b-sub" x="466" y="244">Capabilities &amp; CI checks</text>
    </g>

    <!-- Converge into Future Work -->
    <path class="dg-wire-teal dg-dash" d="M 646 57 H 668 V 231 H 646 M 646 115 H 668 M 646 173 H 668 M 668 144 H 690" marker-end="url(#dg-ol-teal)"/>

    <!-- Col 4: Inherited by future work -->
    <rect class="dg-box-teal" x="694" y="96" width="150" height="96" rx="6"/>
    <text class="dg-kicker dg-k-teal" x="769" y="118" text-anchor="middle">Reflexive payoff</text>
    <text class="dg-b-title" x="769" y="139" text-anchor="middle">Future work inherits</text>
    <text class="dg-b-title" x="769" y="156" text-anchor="middle">the improvement</text>
    <text class="dg-b-sub" x="769" y="177" text-anchor="middle">Verify recurrence drops</text>

    <line class="dg-hair" x1="16" y1="270" x2="844" y2="270"/>
    <text class="dg-mono-xs" x="16" y="287">Inputs into existing feedback loops · Diagnose before adding rules · Prune obsolete guidance</text>
  </svg>`,
};

const taskLifecycleFigure = {
  title: "Unit of work: from intent to verified outcome and learning",
  caption: "A task-level view of the five-stage lifecycle showing candidate rework, separated merge and release decisions, production observation, and durable learning feeding future intent.",
  scrollable: true,
  html: `<svg class="dg-svg" viewBox="0 0 860 318" role="img" aria-labelledby="dg-tl-t dg-tl-d">
    <title id="dg-tl-t">Task lifecycle from work item and intent to merge, exposure, observation, and learning</title>
    <desc id="dg-tl-d">A work item moves to intent, execution plan, candidate implementation and local checks, and independent verification. Failed checks return to candidate implementation. Accepted candidates proceed to a protected merge decision, then a separate protected release or exposure decision, production observation, and durable updates to context, tests, harness, or policy that feed future intent.</desc>
    <defs>
      <marker id="dg-tl-fwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--diag-arrow)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-tl-amb" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--d-amber)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-tl-grn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--d-green)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="dg-tl-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M1.5 2L8 5L1.5 8" fill="none" stroke="var(--d-teal)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
    </defs>

    <!-- Failed checks rework loop above steps 4 & 5 -->
    <text class="dg-kicker dg-k-amber" x="683" y="18" text-anchor="middle">Failed checks → rework candidate</text>
    <path class="dg-wire-amber dg-dash" d="M 771 58 V 34 Q 771 26 763 26 H 603 Q 595 26 595 34 V 54" marker-end="url(#dg-tl-amb)"/>

    <!-- ROW 1: Work item -> Intent -> Plan -> Candidate -> Verify -->
    <g class="dg-box-firm">
      <rect x="16" y="58" width="134" height="62" rx="6"/>
      <text class="dg-s-num" x="28" y="79">1</text>
      <text class="dg-b-title" x="42" y="79">Work item</text>
      <text class="dg-b-sub" x="28" y="99">Problem &amp; outcome</text>
    </g>
    <line class="dg-wire" x1="150" y1="89" x2="172" y2="89" marker-end="url(#dg-tl-fwd)"/>

    <rect class="dg-box-accent" x="176" y="58" width="156" height="62" rx="6"/>
    <text class="dg-s-num" x="188" y="79">2</text>
    <text class="dg-b-title" x="202" y="79">Intent</text>
    <text class="dg-b-sub" x="188" y="99">Bounds, invariants,</text>
    <text class="dg-b-sub" x="188" y="112">acceptance criteria</text>
    <line class="dg-wire" x1="332" y1="89" x2="354" y2="89" marker-end="url(#dg-tl-fwd)"/>

    <g class="dg-box-firm">
      <rect x="358" y="58" width="134" height="62" rx="6"/>
      <text class="dg-s-num" x="370" y="79">3</text>
      <text class="dg-b-title" x="384" y="79">Execution plan</text>
      <text class="dg-b-sub" x="370" y="99">Scope &amp; approach</text>
    </g>
    <line class="dg-wire" x1="492" y1="89" x2="514" y2="89" marker-end="url(#dg-tl-fwd)"/>

    <g class="dg-box-firm">
      <rect x="518" y="58" width="154" height="62" rx="6"/>
      <text class="dg-s-num" x="530" y="79">4</text>
      <text class="dg-b-title" x="544" y="79">Candidate &amp; local</text>
      <text class="dg-b-sub" x="530" y="99">Scoped impl + checks</text>
    </g>
    <line class="dg-wire" x1="672" y1="89" x2="694" y2="89" marker-end="url(#dg-tl-fwd)"/>

    <rect class="dg-box-accent" x="698" y="58" width="146" height="62" rx="6"/>
    <text class="dg-s-num" x="710" y="79">5</text>
    <text class="dg-b-title" x="724" y="79">Independent</text>
    <text class="dg-b-title" x="724" y="95">verification</text>
    <text class="dg-b-sub" x="710" y="111">Evidence &amp; risk</text>

    <!-- Accepted transition down to Merge decision -->
    <line class="dg-wire-green" x1="771" y1="120" x2="771" y2="178" marker-end="url(#dg-tl-grn)"/>
    <rect class="dg-pill-bg" x="728" y="139" width="86" height="20" rx="4"/>
    <text class="dg-mono-sm dg-k-green" x="771" y="153" text-anchor="middle">Accepted</text>

    <!-- ROW 2 (Right to Left closed loop): Merge -> Release -> Observe -> Learning -->
    <!-- 6. Protected Merge Decision -->
    <g class="dg-box-green">
      <rect x="680" y="182" width="164" height="72" rx="6"/>
      <text class="dg-kicker dg-k-green" x="694" y="201">Protected gate</text>
      <text class="dg-b-title" x="694" y="220">6 · Merge decision</text>
      <text class="dg-b-sub" x="694" y="238">Code enters main</text>
    </g>

    <line class="dg-wire" x1="680" y1="218" x2="646" y2="218" marker-end="url(#dg-tl-fwd)"/>

    <!-- 7. Protected Release / Exposure Decision -->
    <rect class="dg-box-protected" x="478" y="182" width="164" height="72" rx="6"/>
    <text class="dg-kicker dg-k-amber" x="492" y="201">Separate gate</text>
    <text class="dg-b-title" x="492" y="220">7 · Release / exposure</text>
    <text class="dg-b-sub" x="492" y="238">Flag, pilot, cohort</text>

    <line class="dg-wire" x1="478" y1="218" x2="444" y2="218" marker-end="url(#dg-tl-fwd)"/>

    <!-- 8. Observe production outcome -->
    <g class="dg-box-firm">
      <rect x="284" y="182" width="156" height="72" rx="6"/>
      <text class="dg-s-num" x="298" y="203">8</text>
      <text class="dg-b-title" x="312" y="203">Observe outcome</text>
      <text class="dg-b-sub" x="298" y="223">Technical &amp; customer</text>
      <text class="dg-b-sub" x="298" y="239">signals in production</text>
    </g>

    <line class="dg-wire-teal dg-dash" x1="284" y1="218" x2="244" y2="218" marker-end="url(#dg-tl-teal)"/>
    <text class="dg-mono-xs dg-k-teal" x="264" y="208" text-anchor="middle">Learn</text>

    <!-- 9. Update context, tests, harness or policy -->
    <rect class="dg-box-teal" x="46" y="182" width="194" height="72" rx="6"/>
    <text class="dg-kicker dg-k-teal" x="60" y="201">Durable evolution</text>
    <text class="dg-b-title" x="60" y="220">9 · Update environment</text>
    <text class="dg-b-sub" x="60" y="238">Context, tests, harness, policy</text>

    <!-- Learning return up into Intent -->
    <path class="dg-wire-teal dg-dash" d="M 210 182 V 124" marker-end="url(#dg-tl-teal)"/>
    <text class="dg-mono-xs dg-k-teal" x="198" y="156" text-anchor="end">Feeds future intent</text>

    <!-- Accessible line-style legend (never color alone) -->
    <line class="dg-hair" x1="16" y1="278" x2="844" y2="278"/>
    <line class="dg-wire" x1="16" y1="297" x2="40" y2="297"/>
    <text class="dg-mono-xs" x="46" y="301">Solid = forward path</text>
    <line class="dg-wire-amber dg-dash" x1="194" y1="297" x2="218" y2="297"/>
    <text class="dg-mono-xs" x="224" y="301">Amber dashed = rework</text>
    <rect class="dg-box-protected" x="394" y="290" width="14" height="14" rx="2"/>
    <text class="dg-mono-xs" x="415" y="301">Labeled gate = protected decision</text>
    <line class="dg-wire-teal dg-dash" x1="646" y1="297" x2="670" y2="297"/>
    <text class="dg-mono-xs" x="676" y="301">Teal dashed = durable learning</text>
  </svg>`,
};

export const stageFigures = {
  foundation: foundationFigure,
  contextRouting: contextRoutingFigure,
  localReasoning: localReasoningFigure,
  intent: intentFigure,
  execute: executeFigure,
  parallelExecution: parallelExecutionFigure,
  verify: verifyTrustFigure,
  risk: riskExplorerFigure,
  evolve: evolveFigure,
  orgLearning: orgLearningFigure,
  taskLifecycle: taskLifecycleFigure,
};

export const stageFigureStyles = `
/* Shared precision SVG diagram primitives */
.dg-svg { display: block; width: 100%; height: auto; }
.figure-body:has(.dg-scroll) { container-type: inline-size; }
.dg-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }
.dg-scroll .dg-svg { min-width: 680px; }
.dg-scroll-hint { display: none; margin-bottom: 8px; color: var(--muted); font-size: .8125rem; }
@container (width < 680px) {
  .dg-scroll-hint { display: block; }
}
.dg-svg text { font-family: Geist, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
.dg-kicker { font-family: var(--mono) !important; font-size: 11px; font-weight: 500; letter-spacing: 0; }
.dg-note { font-size: 11.5px; fill: var(--muted); }
.dg-mono-sm { font-family: var(--mono) !important; font-size: 11px; font-weight: 500; fill: var(--muted); }
.dg-mono-xs { font-family: var(--mono) !important; font-size: 11px; fill: var(--muted); }
.dg-k-muted { fill: var(--muted); }
.dg-k-accent { fill: var(--accent); }
.dg-k-ink { fill: var(--ink); }
.dg-k-amber { fill: var(--d-amber); }
.dg-k-green { fill: var(--d-green); }
.dg-k-red { fill: var(--d-red); }
.dg-k-teal { fill: var(--d-teal); }
.dg-b-title { font-size: 13px; font-weight: 500; fill: var(--ink); }
.dg-b-sub { font-size: 11.2px; fill: var(--muted); }
.dg-s-num { font-family: var(--mono) !important; font-size: 11px; font-weight: 500; fill: var(--accent); }

.dg-zone-dashed { fill: var(--surface); stroke: var(--diag-stroke); stroke-width: 1.25; stroke-dasharray: 5 3.5; }
.dg-zone-solid { fill: color-mix(in srgb, var(--tint) 38%, var(--surface)); stroke: color-mix(in srgb, var(--accent) 42%, var(--diag-stroke)); stroke-width: 1.25; }
.dg-box-soft rect { fill: var(--paper); stroke: var(--line); stroke-width: 1.2; }
.dg-box-firm rect, .dg-box-firm-rect { fill: var(--surface); stroke: var(--diag-stroke); stroke-width: 1.25; }
rect.dg-box-accent { fill: color-mix(in srgb, var(--tint) 48%, var(--surface)); stroke: var(--accent); stroke-width: 1.35; }
.dg-box-green rect { fill: color-mix(in srgb, var(--d-green) 9%, var(--surface)); stroke: var(--d-green); stroke-width: 1.25; }
.dg-box-red rect { fill: color-mix(in srgb, var(--d-red) 8%, var(--surface)); stroke: var(--d-red); stroke-width: 1.25; }
.dg-box-teal { fill: color-mix(in srgb, var(--d-teal) 9%, var(--surface)); stroke: var(--d-teal); stroke-width: 1.35; }
.dg-box-protected { fill: color-mix(in srgb, var(--d-amber) 9%, var(--surface)); stroke: var(--d-amber); stroke-width: 1.35; }
.dg-diamond { fill: var(--surface); stroke: var(--ink); stroke-width: 1.4; }

/* Local reasoning comparison primitives */
.dg-tangle-dim line { stroke: var(--line); stroke-width: 1.2; stroke-dasharray: 3 3; }
.dg-tangle-hot line { stroke: var(--d-amber); stroke-width: 1.4; stroke-dasharray: 4 2.5; }
.dg-node-warn rect { fill: color-mix(in srgb, var(--d-amber) 8%, var(--surface)); stroke: color-mix(in srgb, var(--d-amber) 50%, var(--line)); stroke-width: 1.2; }
.dg-cluster-idle > rect:first-child { fill: var(--surface); stroke: var(--line); stroke-width: 1.25; }
.dg-sub-chip { fill: var(--paper); stroke: var(--soft-line); stroke-width: 1; }
.dg-cluster-active { fill: var(--surface); stroke: var(--accent); stroke-width: 1.4; }
.dg-contract-pill { fill: var(--surface); stroke: var(--d-teal); stroke-width: 1; }

.dg-wall-bar { fill: var(--wall-bg); }
.dg-wall-text { font-family: var(--mono) !important; font-size: 11px; font-weight: 500; fill: var(--wall-ink); letter-spacing: 0; }
.dg-trust-line { stroke: var(--accent); stroke-width: 1.8; stroke-dasharray: 6 4; }
.dg-wall-pill { fill: var(--accent); }
.dg-wall-pill-t { font-family: var(--mono) !important; font-size: 11px; font-weight: 500; fill: #ffffff; letter-spacing: 0; }
:root[data-theme="dark"] .dg-wall-pill-t { fill: #131312; }
.dg-pill-bg { fill: var(--paper); }

.dg-hair { stroke: var(--soft-line); stroke-width: 1; }
.dg-sep-dashed { stroke: var(--line); stroke-width: 1.25; stroke-dasharray: 5 4; }
.dg-arc-muted { fill: none; stroke: var(--muted); stroke-width: 1.5; }
.dg-wire { fill: none; stroke: var(--diag-arrow); stroke-width: 1.5; }
.dg-wire-accent { fill: none; stroke: var(--accent); stroke-width: 1.5; }
.dg-wire-amber { fill: none; stroke: var(--d-amber); stroke-width: 1.5; }
.dg-wire-green { fill: none; stroke: var(--d-green); stroke-width: 1.5; }
.dg-wire-red { fill: none; stroke: var(--d-red); stroke-width: 1.5; }
.dg-wire-teal { fill: none; stroke: var(--d-teal); stroke-width: 1.5; }
.dg-dash { stroke-dasharray: 5 3.5; }

.dg-chip-pass { fill: color-mix(in srgb, var(--d-green) 11%, var(--surface)); stroke: color-mix(in srgb, var(--d-green) 38%, var(--line)); stroke-width: 1; }
.dg-chip-fail { fill: color-mix(in srgb, var(--d-red) 11%, var(--surface)); stroke: color-mix(in srgb, var(--d-red) 42%, var(--line)); stroke-width: 1; }
.dg-chip-open { fill: var(--paper); stroke: var(--line); stroke-width: 1; }
.dg-chip-t-pass { font-family: var(--mono) !important; font-size: 11px; font-weight: 500; fill: var(--d-green); }
.dg-chip-t-fail { font-family: var(--mono) !important; font-size: 11px; font-weight: 500; fill: var(--d-red); }
.dg-chip-t-open { font-family: var(--mono) !important; font-size: 11px; font-weight: 400; fill: var(--muted); }

/* Stage 05 telemetry & router */
.dg-axis { stroke: var(--diag-stroke); stroke-width: 1.2; }
.dg-thresh { stroke: var(--d-amber); stroke-width: 1.2; stroke-dasharray: 4 3; }
.dg-chart-muted { fill: none; stroke: var(--muted); stroke-width: 1.8; }
.dg-chart-green { fill: none; stroke: var(--d-green); stroke-width: 2; }
.dg-chart-amber { fill: none; stroke: var(--d-amber); stroke-width: 2; }
.dg-track-lbl { fill: var(--paper); }
.dg-link-node { cursor: pointer; text-decoration: none; }
.dg-link-node rect { fill: var(--surface); stroke: var(--diag-stroke); stroke-width: 1.25; transition: stroke 140ms var(--ease), fill 140ms var(--ease); }
.dg-link-node:hover rect, .dg-link-node:focus-visible rect { stroke: var(--accent); fill: var(--tint); }
.dg-link-t { font-family: var(--mono) !important; font-size: 11px; font-weight: 500; fill: var(--accent); }

/* Stage 04B: Clean flat interactive risk-tier specification matrix */
.rk-matrix { border: 0; padding: 0; margin: 0; }
.rk-legend { font-size: .875rem; color: var(--muted); margin-bottom: 12px; }
.rk-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0;
  border-bottom: 1px solid var(--line);
  margin-bottom: 16px;
}
.rk-tab { position: relative; cursor: pointer; }
.rk-tab input { position: absolute; opacity: 0; pointer-events: none; }
.rk-tab span {
  display: inline-block;
  padding: 8px 16px;
  font-size: .875rem;
  font-weight: 400;
  color: var(--muted);
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  transition: color 140ms var(--ease), border-color 140ms var(--ease);
}
.rk-tab:hover span { color: var(--ink); }
.rk-tab input:checked + span {
  color: var(--accent);
  border-bottom-color: var(--accent);
  font-weight: 500;
}
.rk-tab input:focus-visible + span { outline: 2px solid var(--accent); outline-offset: -2px; border-radius: 4px; }
.rk-panel {
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  overflow: hidden;
}
.rk-summary {
  padding: 16px;
  border-bottom: 1px solid var(--line);
  background: var(--paper);
}
.rk-summary strong { display: block; font-size: .9375rem; color: var(--ink); font-weight: 500; }
.rk-summary span { display: block; margin-top: 4px; font-size: .875rem; color: var(--text); }
.rk-specs {
  margin: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.rk-specs > div { padding: 16px; }
.rk-specs > div + div { border-left: 1px solid var(--soft-line); }
.rk-specs dt { font-size: .75rem; font-weight: 500; line-height: 1.4; color: var(--muted); margin-bottom: 4px; }
.rk-specs dd { margin: 0; font-size: .875rem; line-height: 1.56; color: var(--text); }

@media (max-width: 720px) {
  .rk-specs { grid-template-columns: 1fr; }
  .rk-specs > div + div { border-left: 0; border-top: 1px solid var(--soft-line); }
}
`;

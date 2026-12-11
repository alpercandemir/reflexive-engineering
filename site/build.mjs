import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import overview from "./content/overview.mjs";
import { stages as rawStages } from "./content/stages/index.mjs";
import walkthrough from "./content/walkthrough.mjs";
import adoption from "./content/adoption.mjs";
import caseStudy from "./content/case-study.mjs";
import skills from "./content/skills.mjs";
import starterKitMeta from "./content/starter-kit.mjs";
import { renderSystemMap, systemMapStyles } from "./diagrams/system-map.mjs";
import { stageFigures, stageFigureStyles } from "./diagrams/stage-figures.mjs";
import { brandMark, icon } from "./icons.mjs";
import { searchMarkup, searchStyles } from "./search.mjs";

const BRAND = overview.title;
const CONTEXT = "Engineering Playbook";
const SITE_URL = "https://alpercandemir.github.io/reflexive-engineering/";
const THEME_KEY = "reflexive-theme";
const LEGACY_THEME_KEY = "closed-loop-theme";

const source = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(source, "..");
const output = path.join(source, "dist");

const starterKit = {
  ...starterKitMeta,
  items: await Promise.all(
    starterKitMeta.items.map(async (item) => ({
      ...item,
      content: (await readFile(path.join(repoRoot, item.repoPath), "utf8")).trimEnd(),
    })),
  ),
};

const escape = (text) =>
  String(text).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const stages = rawStages.map((stage, index) => ({
  ...stage,
  group: "The 5 stages",
  href: `stages/${stage.id}/`,
  index,
}));

const pages = [overview, ...stages, walkthrough, adoption, caseStudy, skills, starterKit];

const stageShortNames = {
  foundation: "Foundation",
  intent: "Intent",
  execute: "Execution",
  verify: "Verification",
  evolve: "Evolution",
};

const stageSearchExtras = (s) => {
  const extras = [];
  if (s.repoDesign) {
    extras.push({
      title: s.repoDesign.title,
      section: `${s.num} · ${s.title}`,
      excerpt: s.repoDesign.principle,
      href: `${s.href}#${s.repoDesign.id}`,
      keywords: "repository layout tree AGENTS.md docs contracts harness Taskfile minimal discoverability",
    });
  }
  if (s.contextArchitecture) {
    extras.push({
      title: s.contextArchitecture.title,
      section: `${s.num} · ${s.title}`,
      excerpt: s.contextArchitecture.principle,
      href: `${s.href}#${s.contextArchitecture.id}`,
      keywords: "context routing progressive disclosure AGENTS.md scoped versioned on demand entry point model-independent vendor session portable",
    });
  }
  if (s.localReasoning) {
    extras.push({
      title: s.localReasoning.title,
      section: `${s.num} · ${s.title}`,
      excerpt: s.localReasoning.principle,
      href: `${s.href}#${s.localReasoning.id}`,
      keywords: "architecture modularity cohesion coupling context cost local reasoning monolith contracts",
    });
  }
  if (s.engineeringInterface) {
    extras.push({
      title: s.engineeringInterface.title,
      section: `${s.num} · ${s.title}`,
      excerpt: s.engineeringInterface.principle,
      href: `${s.href}#${s.engineeringInterface.id}`,
      keywords: "task setup dev build test lint verify reset command interface Taskfile Make npm",
    });
  }
  if (s.autonomySecurity) {
    extras.push({
      title: s.autonomySecurity.title,
      section: `${s.num} · ${s.title}`,
      excerpt: s.autonomySecurity.principle,
      href: `${s.href}#${s.autonomySecurity.id}`,
      keywords: "permissions capabilities security least privilege secrets sandbox container devcontainer hooks PreToolUse scoped token PAT workflows:write untrusted input policy prompt injection agent-routed docs",
    });
  }
  if (s.parallelExecution) {
    extras.push({
      title: s.parallelExecution.title,
      section: `${s.num} · ${s.title} · Optional`,
      excerpt: s.parallelExecution.principle,
      href: `${s.href}#${s.parallelExecution.id}`,
      keywords: "parallel orchestration multi-agent worktrees decomposition integration sequential",
    });
  }
  if (s.prEvidence) {
    extras.push({
      title: s.prEvidence.title,
      section: `${s.num} · ${s.title}`,
      excerpt: s.prEvidence.principle,
      href: `${s.href}#${s.prEvidence.id}`,
      keywords: "pull request PR evidence SHA merge decision exposure decision #142 b84c317 maintainability observable behavior before after",
    });
  }
  if (s.orgLearning) {
    extras.push({
      title: s.orgLearning.title,
      section: `${s.num} · ${s.title}`,
      excerpt: s.orgLearning.principle,
      href: `${s.href}#${s.orgLearning.id}`,
      keywords: "organizational knowledge reflexive loop PR review feedback agent failures developer friction pruning",
    });
  }
  return extras;
};

const searchIndex = [
  {
    title: overview.title,
    section: "Playbook",
    excerpt: overview.description,
    href: "",
    keywords: "overview playbook environment execution evolution closed loop feedback sdlc reflexive engineering stateless repo memory",
  },
  {
    title: overview.agentFailures.title,
    section: "Overview · Why agents break workflows",
    excerpt: overview.agentFailures.intro,
    href: `#${overview.agentFailures.id}`,
    keywords: overview.agentFailures.items.map((i) => `${i.name} ${i.summary}`).join(" "),
  },
  {
    title: `Quick Start · ${overview.quickStart.title}`,
    section: "Overview · Quick Start",
    excerpt: overview.quickStart.intro,
    href: "#quick-start",
    keywords: overview.quickStart.items.map((i) => `${i.title} ${i.detail}`).join(" ") + " minimum viable checklist habits startup",
  },
  {
    title: overview.agreement.title,
    section: "Overview · Working agreement",
    excerpt: overview.agreement.intro,
    href: "#working-agreement",
    keywords: overview.agreement.questions.map(({ question, answer }) => `${question} ${answer}`).join(" "),
  },
  {
    title: overview.responsibilities.title,
    section: "Overview · Accountability",
    excerpt: overview.responsibilities.principle,
    href: "#responsibilities",
    keywords: "human agent responsibilities accountability delegation builder verifier domain owner release owner",
  },
  {
    title: overview.nonGoals.title,
    section: "Overview · Scope",
    excerpt: overview.nonGoals.intro,
    href: `#${overview.nonGoals.id}`,
    keywords: overview.nonGoals.items.join(" ") + " non-goals scope orchestration scrum spec format",
  },
  ...overview.inversions.map((inv) => ({
    title: inv.title,
    section: "Overview · What changes with agents",
    excerpt: inv.to,
    href: "#inversions",
    keywords: `${inv.from} ${inv.to}`,
  })),
  ...stages.flatMap((s) => [
    {
      title: `${s.num} · ${s.title}`,
      section: s.loopTag,
      excerpt: s.description,
      href: s.href,
      keywords: `${s.lede} ${s.shift.oldWay} ${s.shift.newFundamental}`,
    },
    ...stageSearchExtras(s),
    ...s.mechanics.flatMap((m) => [
      {
        title: m.title,
        section: `${s.num} · ${s.title}`,
        excerpt: m.text,
        href: `${s.href}#${m.id}`,
        keywords: `${s.title} ${s.loopTag} ${m.callout ? `${m.callout.title} ${m.callout.paragraphs.join(" ")}` : ""} ${m.table ? m.table.rows.flat().join(" ") : ""}`,
      },
      ...(m.callout && m.callout.id
        ? [{
            title: m.callout.title,
            section: `${s.num} · ${s.title}`,
            excerpt: m.callout.paragraphs[0],
            href: `${s.href}#${m.callout.id}`,
            keywords: `${m.title} ${m.callout.paragraphs.join(" ")}`,
          }]
        : []),
    ]),
    {
      title: s.example.title,
      section: `${s.num} · ${s.title} · Example`,
      excerpt: s.example.context,
      href: `${s.href}#example`,
      keywords: `${s.example.artifact} ${s.example.reading}`,
    },
    {
      title: `Failure modes · ${s.title}`,
      section: `${s.num} · ${s.title}`,
      excerpt: s.failures[0].when,
      href: `${s.href}#failures`,
      keywords: s.failures.map((f) => `${f.when} ${f.response}`).join(" "),
    },
  ]),
  {
    title: walkthrough.title,
    section: "Practical guides",
    excerpt: walkthrough.description,
    href: walkthrough.href,
    keywords: "order cancellation fast lane documentation fix walkthrough example trace unit of work",
  },
  {
    title: walkthrough.unitOfWork.title,
    section: "End-to-End Walkthrough",
    excerpt: walkthrough.unitOfWork.intro,
    href: `${walkthrough.href}#${walkthrough.unitOfWork.id}`,
    keywords: "unit of work task lifecycle intent plan candidate verification merge release observe learning",
  },
  {
    title: walkthrough.artifacts.title,
    section: "End-to-End Walkthrough",
    excerpt: walkthrough.artifacts.intro,
    href: `${walkthrough.href}#${walkthrough.artifacts.id}`,
    keywords: "durable temporary artifacts ADR invariants contracts acceptance criteria reasoning evidence",
  },
  ...walkthrough.feature.timeline.map((step) => ({
    title: `${step.num} · ${step.headline}`,
    section: "End-to-End Walkthrough",
    excerpt: step.whatHappens,
    href: `${walkthrough.href}#step-${step.stageId}`,
    keywords: `${step.stage} ${step.artifact}`,
  })),
  {
    title: adoption.title,
    section: "Practical guides",
    excerpt: adoption.description,
    href: adoption.href,
    keywords: "adoption sizing small team startup org anti-patterns failure modes pilot bootstrapping effectiveness",
  },
  {
    title: adoption.bootstrapping.title,
    section: "Adoption · Starting paths",
    excerpt: adoption.bootstrapping.principle,
    href: `${adoption.href}#${adoption.bootstrapping.id}`,
    keywords: "bootstrapping greenfield existing brownfield vertical slice minimum viable foundation",
  },
  ...(adoption.bootstrapping.guidance || []).map((g) => ({
    title: g.title,
    section: "Adoption · Bootstrapping",
    excerpt: g.principle,
    href: `${adoption.href}#${g.id}`,
    keywords: `${g.principle} ${g.paragraphs.join(" ")}`,
  })),
  {
    title: adoption.effectiveness.title,
    section: "Adoption · Optional diagnostics",
    excerpt: adoption.effectiveness.principle,
    href: `${adoption.href}#${adoption.effectiveness.id}`,
    keywords: "engineering effectiveness agent economics metrics human intervention first-pass rework review effort cost per verified change escaped defects",
  },
  ...adoption.antipatterns.items.map((ap) => ({
    title: ap.name,
    section: "Anti-patterns",
    excerpt: ap.symptom,
    href: `${adoption.href}#ap-${ap.num}`,
    keywords: `${ap.cause} ${ap.fix}`,
  })),
  {
    title: caseStudy.title,
    section: "Practical guides",
    excerpt: caseStudy.description,
    href: caseStudy.href,
    keywords: "case study empirical reflexive-showcase go postgres red-team github actions ruleset fresh verifier pilot partial refunds",
  },
  {
    title: caseStudy.redteam.title,
    section: "Case Study",
    excerpt: caseStudy.redteam.intro,
    href: `${caseStudy.href}#${caseStudy.redteam.id}`,
    keywords: "red-team selftest github actions ruleset weakened assertion skipped test injected file tampered workflow",
  },
  {
    title: caseStudy.verdict.title,
    section: "Case Study",
    excerpt: caseStudy.verdict.intro,
    href: `${caseStudy.href}#${caseStudy.verdict.id}`,
    keywords: "verdict friction limitations false-green concurrency tests stateful database overlays unproven",
  },
  {
    title: skills.title,
    section: "Practical guides",
    excerpt: skills.description,
    href: skills.href,
    keywords: "adoption skills reflexive-init reflexive-setup reflexive-doctor claude code openai codex google antigravity agentskills.io repository onboarding",
  },
  {
    title: skills.initSkill.title,
    section: "Repository Adoption Skills",
    excerpt: skills.initSkill.subtitle,
    href: `${skills.href}#${skills.initSkill.id}`,
    keywords: "reflexive-init discovery scan-repo.mjs adoption-plan.md blocking resolvable non-blocking deferred not applicable readiness",
  },
  {
    title: skills.setupSkill.title,
    section: "Repository Adoption Skills",
    excerpt: skills.setupSkill.subtitle,
    href: `${skills.href}#${skills.setupSkill.id}`,
    keywords: "reflexive-setup idempotent resumable approval gate partial execution non-destructive greenfield legacy monolith monorepo",
  },
  {
    title: skills.doctorSkill.title,
    section: "Repository Adoption Skills",
    excerpt: skills.doctorSkill.subtitle,
    href: `${skills.href}#${skills.doctorSkill.id}`,
    keywords: "reflexive-doctor doctor-check.mjs read-only verification drift audit broken links bloat codeowners ci tamper resistance",
  },
  {
    title: skills.resumption.title,
    section: "Repository Adoption Skills",
    excerpt: skills.resumption.intro,
    href: `${skills.href}#${skills.resumption.id}`,
    keywords: "resumption cross-agent adoption-plan.md scan-repo.mjs doctor-check.mjs handoff",
  },
  {
    title: skills.install.title,
    section: "Repository Adoption Skills",
    excerpt: skills.install.intro,
    href: `${skills.href}#${skills.install.id}`,
    keywords: "install claude code codex antigravity compatibility npx skills add adoption evals",
  },
  {
    title: starterKit.title,
    section: "Practical guides",
    excerpt: starterKit.description,
    href: starterKit.href,
    keywords: "templates starter kit drop-in github actions workflow pr template intent verifier prompt cadence pruning",
  },
  ...starterKit.items.map((item) => ({
    title: item.title,
    section: `Starter Kit · ${item.stage}`,
    excerpt: item.summary,
    href: `${starterKit.href}#${item.id}`,
    keywords: `${item.repoPath} ${item.dropTarget} ${item.stage}`,
  })),
];

const searchJSON = JSON.stringify(searchIndex).replaceAll("<", "\\u003c");

function header(base) {
  return `<header class="topbar"><div class="topbar-inner">
    <div class="brand-group">
      <button class="mobile-toggle icon-button js-only" type="button" data-menu aria-label="Open navigation" aria-controls="sidebar" aria-expanded="false">${icon("menu", 18)}</button>
      <a class="brand" href="${base}" aria-label="${BRAND} home">${brandMark}<span>${BRAND}</span></a>
      <span class="brand-divider"></span>
      <span class="brand-context">${CONTEXT}</span>
    </div>
    <div class="header-actions">
      <button class="search-trigger js-only" data-open-search type="button" aria-label="Search the playbook">${icon("search", 16)}<span>Search</span><kbd data-shortcut>⌘ K</kbd></button>
      <button class="theme-trigger icon-button js-only" type="button" data-theme-toggle aria-label="Use dark theme">${icon("sun", 18)}${icon("moon", 18)}</button>
    </div>
  </div></header>`;
}

function navLink(page, current, base) {
  const isStage = page.index !== undefined;
  const label = page.navTitle || page.title;
  return `<a class="nav-link${isStage ? " stage-link" : ""}" ${page.id === current.id ? 'aria-current="page"' : ""} href="${base}${page.href}">
    ${isStage ? `<span class="nav-number">${page.num}</span>` : icon(page.id, 16)}<span>${escape(label)}</span>
  </a>`;
}

function sidebar(current, base) {
  return `<button class="nav-backdrop" data-dismiss-menu aria-label="Close navigation" tabindex="-1" hidden></button>
  <aside class="sidebar" id="sidebar"><nav aria-label="Playbook navigation">
    <div class="nav-group">
      <h2>Playbook</h2>
      ${navLink(overview, current, base)}
      <a class="nav-link nav-link-compact" href="${base}#why-agents-break"><span>Why agents break workflows</span></a>
      <a class="nav-link nav-link-compact" href="${base}#quick-start"><span>Quick start</span></a>
      <a class="nav-link nav-link-compact" href="${base}#responsibilities"><span>Responsibilities</span></a>
    </div>
    <div class="nav-group">
      <h2>Five stages</h2>
      ${stages.map((p) => navLink(p, current, base)).join("")}
    </div>
    <div class="nav-group">
      <h2>Guides</h2>
      ${navLink(walkthrough, current, base)}
      ${navLink(adoption, current, base)}
      ${navLink(caseStudy, current, base)}
      ${navLink(skills, current, base)}
      ${navLink(starterKit, current, base)}
    </div>
  </nav></aside>`;
}

function stageSwitcher(current, base) {
  return `<nav class="stage-switcher" aria-label="Switch lifecycle stage">
    ${stages.map((s) => `<a href="${base}${s.href}"${s.id === current.id ? ' aria-current="page"' : ""}><span>${s.num}</span>${escape(stageShortNames[s.id] || s.title)}</a>`).join("")}
  </nav>`;
}

function breadcrumbs(page, base) {
  if (page.id === "overview") return "";
  const isStage = page.index !== undefined;
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="${base}">${icon("book", 16)}<span>${BRAND}</span></a>
    <span class="slash">/</span>${isStage ? `<a href="${base}#stages">Stages</a><span class="slash">/</span>` : ""}<span aria-current="page">${escape(page.navTitle || page.title)}</span>
  </nav>`;
}

function pager(previous, next, base) {
  return `<nav class="pager" aria-label="Page navigation">
    ${previous ? `<a class="pager-previous" href="${base}${previous.href}"><small>Previous</small><strong>${escape(previous.num ? `${previous.num} · ${previous.title}` : previous.navTitle || previous.title)}</strong></a>` : "<span></span>"}
    ${next ? `<a class="pager-next" href="${base}${next.href}"><small>Next</small><strong>${escape(next.num ? `${next.num} · ${next.title}` : next.navTitle || next.title)}</strong></a>` : ""}
  </nav>`;
}

function specimen(artifact, label = "Example record") {
  return `<div class="code-wrap" data-copy-block>
    <div class="code-head">
      <span>${escape(label)}</span>
      <button class="copy-btn js-only" type="button" data-copy-target aria-label="Copy example">${icon("copy", 14)}<span data-copy-label>Copy</span></button>
    </div>
    <pre class="specimen" tabindex="0" role="region" aria-label="${escape(label)}"><code>${escape(artifact)}</code></pre>
  </div>`;
}

function principleQuote(text) {
  return `<blockquote class="principle-quote"><p>${escape(text)}</p></blockquote>`;
}

function drawFigure(figure, base, id, headingTag = "h2") {
  const content = typeof figure.html === "function" ? figure.html(base) : figure.html;
  const body = figure.scrollable
    ? `<p class="dg-scroll-hint">Scroll sideways to view the full diagram</p>
      <div class="dg-scroll" role="region" aria-labelledby="${id}-heading" tabindex="0">${content}</div>`
    : content;
  return `<figure class="engineering-figure" id="${id}" aria-labelledby="${id}-heading">
    <${headingTag} id="${id}-heading">${escape(figure.title)}</${headingTag}>
    <div class="figure-body">${body}</div>
    <figcaption>${escape(figure.caption)}</figcaption>
  </figure>`;
}

function renderCell(cell) {
  if (cell && typeof cell === "object" && "label" in cell) {
    const tone = cell.tone || "policy";
    return `<span class="cap-badge cap-${tone}">${escape(cell.label)}</span>`;
  }
  return escape(cell);
}

function renderTable(table) {
  if (!table) return "";
  return `<div class="table-wrap"><table class="manual-table">
    <caption>${escape(table.caption)}</caption>
    <thead><tr>${table.headers.map((h) => `<th scope="col">${escape(h)}</th>`).join("")}</tr></thead>
    <tbody>${table.rows.map((row) => `<tr><th scope="row">${escape(row[0])}</th>${row.slice(1).map((cell) => `<td>${renderCell(cell)}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}

function renderRepoDesign(rd) {
  return `<section class="prose-section" id="${rd.id}">
    <h2>${escape(rd.title)}</h2>
    ${principleQuote(rd.principle)}
    <p class="section-intro">${escape(rd.intro)}</p>
    <div class="repo-explorer">
      <div class="repo-bar">
        <span class="repo-bar-title">${icon("folder", 16)}<span>project/</span></span>
        <span class="repo-bar-note">Illustrative structure · Not a standard</span>
      </div>
      <div class="repo-tree-scroll" role="region" aria-label="Illustrative agent-ready repository structure" tabindex="0">
        <ul class="repo-tree-list">
          ${rd.tree.map((row) => `<li class="repo-tree-row repo-row-${row.kind}"><code class="repo-path">${escape(row.path)}</code><span class="repo-note"># ${escape(row.note)}</span></li>`).join("")}
        </ul>
      </div>
      <p class="repo-disclaimer">${escape(rd.disclaimer)}</p>
    </div>
    <div class="repo-minimal">
      <h3>${escape(rd.minimalTitle)}</h3>
      <p>${escape(rd.minimalIntro)}</p>
      ${specimen(rd.minimalTree, "Compact starter repository example")}
    </div>
    <div class="prop-grid">
      ${rd.properties.map((p) => `<div class="prop-card"><strong>${escape(p.label)}</strong><span>${escape(p.text)}</span></div>`).join("")}
    </div>
  </section>`;
}

function renderContextArchitecture(ca, base) {
  return `<section class="prose-section" id="${ca.id}">
    <h2>${escape(ca.title)}</h2>
    ${principleQuote(ca.principle)}
    <p class="section-intro">${escape(ca.intro)}</p>
    ${drawFigure(stageFigures[ca.figure], base, "context-routing-diagram", "h3")}
    <ul class="compact-list">
      ${ca.principles.map((item) => `<li>${escape(item)}</li>`).join("")}
    </ul>
    <div class="sub-specimen-box">
      <div class="sub-specimen-head">
        <h3>${escape(ca.exampleTitle)}</h3>
        <span class="sub-specimen-tag">${escape(ca.exampleLabel)}</span>
      </div>
      ${specimen(ca.exampleCode, ca.exampleTitle)}
    </div>
  </section>`;
}

function renderLocalReasoning(lr, base) {
  return `<section class="prose-section" id="${lr.id}">
    <h2>${escape(lr.title)}</h2>
    ${principleQuote(lr.principle)}
    <p class="section-intro">${escape(lr.intro)}</p>
    ${drawFigure(stageFigures[lr.figure], base, "local-reasoning-diagram", "h3")}
    ${renderTable(lr.table)}
    <p class="callout-note">${escape(lr.exampleNote)}</p>
  </section>`;
}

function renderEngineeringInterface(ei) {
  return `<section class="prose-section" id="${ei.id}">
    <h2>${escape(ei.title)}</h2>
    ${principleQuote(ei.principle)}
    <p class="section-intro">${escape(ei.intro)}</p>
    <div class="cmd-reference">
      <div class="cmd-bar"><span class="cmd-bar-left">${icon("terminal", 16)}<span>${escape(ei.commandsLabel)}</span></span></div>
      <div class="cmd-scroll" role="region" aria-label="Illustrative standard engineering command interface" tabindex="0">
        <ul class="cmd-list">
          ${ei.commands.map((c) => `<li><code>${escape(c.cmd)}</code><span>${escape(c.desc)}</span></li>`).join("")}
        </ul>
      </div>
    </div>
    <ul class="compact-list">
      ${ei.notes.map((n) => `<li>${escape(n)}</li>`).join("")}
    </ul>
  </section>`;
}

function renderAutonomySecurity(as, base) {
  return `<section class="prose-section" id="${as.id}">
    <h2>${escape(as.title)}</h2>
    ${principleQuote(as.principle)}
    <p class="section-intro">${escape(as.intro)}</p>
    ${renderTable(as.table)}
    <div class="guardrail-grid">
      ${as.guardrails.map((g) => `<div class="guardrail-card"><h3>${escape(g.title)}</h3><p>${escape(g.text)}</p></div>`).join("")}
    </div>
    <div class="inline-link-row">
      <a href="${base}${as.link.href}">${escape(as.link.text)} ${icon("chevron", 16)}</a>
    </div>
  </section>`;
}

function renderParallelExecution(pe, base) {
  return `<section class="prose-section" id="${pe.id}">
    <div class="optional-badge">${escape(pe.badge)}</div>
    <h2>${escape(pe.title)}</h2>
    ${principleQuote(pe.principle)}
    <p class="section-intro">${escape(pe.intro)}</p>
    ${drawFigure(stageFigures[pe.figure], base, "parallel-execution-diagram", "h3")}
    <ul class="compact-list">
      ${pe.notes.map((n) => `<li>${escape(n)}</li>`).join("")}
    </ul>
  </section>`;
}

function renderPrEvidence(pe, base) {
  const { pr } = pe;
  return `<section class="prose-section" id="${pe.id}">
    <h2>${escape(pe.title)}</h2>
    ${principleQuote(pe.principle)}
    <p class="section-intro">${escape(pe.intro)}</p>
    <div class="pr-packet" role="region" aria-label="Worked scenario pull request verification summary">
      <div class="pr-sample-banner">
        <span>${escape(pe.sampleNote)}</span>
        <span>Commit-bound · Decisions separated</span>
      </div>
      <div class="pr-header">
        <div class="pr-title-row">
          ${icon("branch", 16)}
          <h3>${escape(pr.title)}</h3>
          <span class="pr-num">${escape(pr.number)}</span>
        </div>
        <div class="pr-meta-row">
          <span class="pr-meta-code">${escape(pr.branch)}</span>
          <span class="pr-meta-item">SHA ${escape(pr.sha)} (illustrative)</span>
          <span class="pr-meta-item pr-meta-risk">${escape(pr.riskLevel)}: ${escape(pr.riskDetail)}</span>
        </div>
      </div>
      <div class="pr-body">
        <div class="pr-col">
          <h4>Original intent</h4>
          <p class="pr-intent-text">${escape(pr.intent)}</p>
          ${pr.observableBehavior ? `<div class="pr-sub-block">
            <h4>Observable behavior</h4>
            <dl class="pr-behavior">
              <div><dt>Before</dt><dd>${escape(pr.observableBehavior.before)}</dd></div>
              <div><dt>After</dt><dd>${escape(pr.observableBehavior.after)}</dd></div>
            </dl>
          </div>` : ""}
          <div class="pr-sub-block">
            <h4>Key technical decisions</h4>
            <ul class="pr-decisions-list">
              ${pr.keyDecisions.map((d) => `<li>${escape(d)}</li>`).join("")}
            </ul>
          </div>
          <dl class="pr-kv">
            <div><dt>Accountable owners</dt><dd>${escape(pr.owners)}</dd></div>
            <div><dt>Release strategy</dt><dd>${escape(pr.releaseStrategy)}</dd></div>
          </dl>
        </div>
        <div class="pr-col">
          <h4>Verification evidence · SHA ${escape(pr.sha)}</h4>
          <ul class="pr-checks">
            ${pr.checks.map((ch) => `<li class="pr-check-row">
              <div class="pr-check-info">
                <strong>${escape(ch.name)}</strong>
                <span>${escape(ch.detail)}</span>
              </div>
              <span class="pr-status pr-status-${ch.status}">${ch.status === "passed" ? "Passed" : "Pending"}</span>
            </li>`).join("")}
          </ul>
        </div>
      </div>
      <div class="pr-decision-strip">
        ${pr.decisions.map((d) => `<div class="pr-dec-card pr-dec-${d.tone}">
          <span class="pr-dec-kicker">${escape(d.stage)}</span>
          <div class="pr-dec-state">${escape(d.state)}</div>
          <p>${escape(d.detail)}</p>
        </div>`).join("")}
      </div>
    </div>
    <h3 style="margin-top:24px">${escape(pe.qualitiesTitle)}</h3>
    <ul class="compact-list">
      ${pe.qualities.map((q) => `<li>${escape(q)}</li>`).join("")}
    </ul>
    <div class="inline-link-row">
      <a href="${base}${pe.walkthroughLink.href}">${escape(pe.walkthroughLink.text)} ${icon("chevron", 16)}</a>
    </div>
  </section>`;
}

function renderOrgLearning(ol, base) {
  return `<section class="prose-section" id="${ol.id}">
    <h2>${escape(ol.title)}</h2>
    ${principleQuote(ol.principle)}
    <p class="section-intro">${escape(ol.intro)}</p>
    ${drawFigure(stageFigures[ol.figure], base, "org-learning-diagram", "h3")}
    ${renderTable(ol.table)}
    <p class="callout-note">${escape(ol.discipline)}</p>
    <div class="inline-link-row">
      ${ol.links.map((l) => `<a href="${base}${l.href}">${escape(l.text)} ${icon("chevron", 16)}</a>`).join("")}
    </div>
  </section>`;
}

function overviewBody(base) {
  return `<header class="article-heading">
    <h1>${escape(overview.title)}</h1>
    <p class="lede">${escape(overview.lede)}</p>
    <div class="hero-actions">
      <a class="btn-primary" href="${base}starter-kit/">Copy starter templates</a>
      <a class="btn-secondary" href="${base}skills/">Explore agent skills</a>
      <a class="btn-secondary" href="${base}case-study/">Read empirical case study</a>
    </div>
  </header>

  ${renderSystemMap(base, false)}

  <nav class="local-contents" aria-label="On this page">
    <span>On this page</span>
    <a href="#${overview.agentFailures.id}">Why agents break</a>
    <a href="#concerns">Three concerns</a>
    <a href="#quick-start">Quick start</a>
    <a href="#inversions">What changes</a>
    <a href="#stages">Five stages</a>
    <a href="#responsibilities">Responsibilities</a>
    <a href="#${overview.nonGoals.id}">Non-goals</a>
  </nav>

  <section class="prose-section" id="${overview.agentFailures.id}" aria-labelledby="why-agents-break-heading">
    <div class="section-heading">
      <h2 id="why-agents-break-heading">${escape(overview.agentFailures.title)}</h2>
      <a class="related-link" href="${base}${overview.agentFailures.allLink.href}">${escape(overview.agentFailures.allLink.text)} ${icon("chevron", 16)}</a>
    </div>
    <p class="section-intro">${escape(overview.agentFailures.intro)}</p>
    <div class="failure-grid">
      ${overview.agentFailures.items.map((item) => `<article class="failure-card">
        <div class="failure-head"><span class="ap-num">${item.num}</span><h3>${escape(item.name)}</h3></div>
        <p>${escape(item.summary)}</p>
        <a href="${base}${item.href}">${escape(item.linkText)} →</a>
      </article>`).join("")}
    </div>
  </section>

  <section class="triad-section" id="concerns" aria-labelledby="concerns-heading">
    <div class="triad-section-head">
      <h2 id="concerns-heading">Three questions the playbook answers</h2>
    </div>
    <div class="triad-grid">
      ${overview.threeQuestions.map((q) => `<div class="triad-card">
        <div class="triad-head"><span class="triad-num">${q.num}</span><span class="triad-label">${escape(q.label)}</span></div>
        <h3>${escape(q.question)}</h3>
        <p>${escape(q.summary)}</p>
        <a href="${base}${q.href}">${escape(q.linkText)} →</a>
      </div>`).join("")}
    </div>
  </section>

  <section class="quickstart-box" id="quick-start" aria-labelledby="quick-start-heading">
    <div class="quickstart-head">
      <div>
        <div class="example-label">Start small</div>
        <h2 id="quick-start-heading">${escape(overview.quickStart.title)}</h2>
      </div>
      <span class="qs-counter" data-quickstart-count>${overview.quickStart.items.length} habits</span>
    </div>
    <p class="section-intro" style="margin-bottom:0">${escape(overview.quickStart.intro)}</p>
    <ol class="qs-list" data-quickstart-list>
      ${overview.quickStart.items.map((item) => `<li class="qs-item">
        <label class="qs-check">
          <input type="checkbox" aria-label="Mark habit ${item.num} complete">
          <span class="qs-num">${item.num}</span>
          <span class="qs-body">
            <strong>${escape(item.title)}</strong>
            <span>${escape(item.detail)}</span>
          </span>
        </label>
        <a class="qs-link" href="${item.href.startsWith("#") ? item.href : `${base}${item.href}`}">${escape(item.linkLabel)} →</a>
      </li>`).join("")}
    </ol>
    <div class="qs-footer">
      <p>${escape(overview.quickStart.scalingNote)}</p>
      <p class="qs-agnostic">${escape(overview.quickStart.callout)}</p>
    </div>
  </section>

  <section class="prose-section" id="working-agreement">
    <h2>${escape(overview.agreement.title)}</h2>
    <p class="section-intro">${escape(overview.agreement.intro)}</p>
    <dl class="decision-list">
      ${overview.agreement.questions.map(({ question, answer }) => `<div><dt>${escape(question)}</dt><dd>${escape(answer)}</dd></div>`).join("")}
    </dl>
    <p class="next-cta">The loop is reflexive when the team changes how it will catch the same mistake next time. In the illustrative cancellation walkthrough, engineers add regression tests for late provider webhooks. CI then runs those tests on future changes. <a href="${base}walkthrough/#step-evolve">See the production decision</a> or <a href="${base}case-study/">read the empirical Go + PostgreSQL case study</a>.</p>
  </section>

  <section class="prose-section" id="inversions">
    <div class="section-heading">
      <h2>What changes when agents write code</h2>
    </div>
    <p class="section-intro">Modularity, tests, and staged rollouts are proven engineering practices—not new inventions. Coding agents change the economics behind them because generation is now cheap and amnesiac while verification and human review remain scarce.</p>
    <div class="inversion-grid">
      ${overview.inversions.map((inv) => `<article class="inversion-card">
        <div class="inv-head"><span class="inv-num">${inv.num}</span><h3>${escape(inv.title)}</h3></div>
        <div class="inv-compare">
          <div class="inv-old"><small>Human-only assumption</small><p>${escape(inv.from)}</p></div>
          <div class="inv-new"><small>With coding agents</small><p>${escape(inv.to)}</p></div>
        </div>
      </article>`).join("")}
    </div>
  </section>

  <section class="directory-section" id="stages">
    <div class="section-heading">
      <h2>Explore the five stages</h2>
      <a class="related-link" href="${base}walkthrough/">${icon("walkthrough", 16)}End-to-end walkthrough</a>
    </div>
    <ol class="chapter-directory">
      ${stages.map((s) => `<li><a href="${base}${s.href}">
        <span class="directory-icon">${icon(s.id, 18)}</span>
        <div class="row-text">
          <div class="row-heading">
            <span class="row-number">${s.num}</span>
            <strong>${escape(s.title)}</strong>
            <span class="row-loop">${escape(s.loopTag.split(" · ")[0])}</span>
          </div>
          <p>${escape(s.description)}</p>
        </div>
        ${icon("chevron", 16)}
      </a></li>`).join("")}
    </ol>
  </section>

  <section class="prose-section" id="responsibilities">
    <h2>${escape(overview.responsibilities.title)}</h2>
    ${principleQuote(overview.responsibilities.principle)}
    <p class="section-intro">${escape(overview.responsibilities.intro)}</p>
    ${renderTable({
      caption: overview.responsibilities.caption,
      headers: overview.responsibilities.headers,
      rows: overview.responsibilities.rows,
    })}
  </section>

  <section class="prose-section" id="pillars">
    <h2>Core properties</h2>
    <p class="section-intro">Every stage in this playbook reinforces four engineering properties.</p>
    <div class="pillar-grid">
      ${overview.pillars.map((p) => `<div class="pillar-card"><h3>${escape(p.label)}</h3><p>${escape(p.text)}</p></div>`).join("")}
    </div>
    <p class="next-cta">Ready to put this in your repo today? Install the <a href="${base}skills/">Portable Agent Skills</a> (Claude Code, Codex, Antigravity), copy the drop-in files from the <a href="${base}starter-kit/">Starter Kit</a>, or compare low, standard, and high-risk paths in the <a href="${base}walkthrough/">End-to-End Walkthrough</a>.</p>
  </section>

  <section class="prose-section" id="${overview.nonGoals.id}">
    <h2>${escape(overview.nonGoals.title)}</h2>
    <p class="section-intro">${escape(overview.nonGoals.intro)}</p>
    <ul class="compact-list">
      ${overview.nonGoals.items.map((item) => `<li>${escape(item)}</li>`).join("")}
    </ul>
  </section>

  <dialog class="map-dialog" id="map-dialog" aria-label="Expanded Reflexive Engineering lifecycle diagram">
    <button class="map-close icon-button" type="button" data-close-map aria-label="Close expanded diagram">${icon("close")}</button>
    ${renderSystemMap(base, true)}
  </dialog>
  ${pager(null, stages[0], base)}`;
}

function stageToc(s) {
  const links = [
    ["#shift", "What matters more"],
    ["#diagram", "Diagram"],
  ];
  if (s.repoDesign) links.push([`#${s.repoDesign.id}`, "Agent-ready repo"]);
  if (s.contextArchitecture) links.push([`#${s.contextArchitecture.id}`, "Context architecture"]);
  if (s.localReasoning) links.push([`#${s.localReasoning.id}`, "Local reasoning"]);
  if (s.engineeringInterface) links.push([`#${s.engineeringInterface.id}`, "Engineering interface"]);
  links.push(["#mechanics", "Core mechanics"]);
  if (s.autonomySecurity) links.push([`#${s.autonomySecurity.id}`, "Autonomy & security"]);
  if (s.parallelExecution) links.push([`#${s.parallelExecution.id}`, "Parallel execution"]);
  if (s.prEvidence) links.push([`#${s.prEvidence.id}`, "Commit-checked PR"]);
  if (s.secondaryFigure) links.push(["#governance", "Risk matrix"]);
  if (s.orgLearning) links.push([`#${s.orgLearning.id}`, "Repo memory"]);
  links.push(["#example", "Example"]);
  links.push(["#failures", "Failure modes"]);
  links.push(["#exit", "Exit signal"]);
  return `<nav class="local-contents" aria-label="On this page">
    <span>On this page</span>
    ${links.map(([href, label]) => `<a href="${href}">${escape(label)}</a>`).join("")}
  </nav>`;
}

function stageBody(s, base) {
  const prev = s.index === 0 ? overview : stages[s.index - 1];
  const next = s.index === stages.length - 1 ? walkthrough : stages[s.index + 1];
  return `${stageSwitcher(s, base)}

  <header class="article-heading detail-heading">
    <div class="stage-kicker">Stage ${s.num} <span>/</span> 05 <span>·</span> <em>${escape(s.loopTag)}</em></div>
    <h1>${escape(s.title)}</h1>
    <p class="lede">${escape(s.lede)}</p>
  </header>

  ${stageToc(s)}

  <section class="shift-box" id="shift" aria-labelledby="shift-heading">
    <h2 id="shift-heading">What becomes more important</h2>
    <div class="shift-cols">
      <div><small>Conventional assumption</small><p>${escape(s.shift.oldWay)}</p></div>
      <div><small>With agents in the loop</small><p>${escape(s.shift.newFundamental)}</p></div>
    </div>
  </section>

  ${drawFigure(stageFigures[s.figure], base, "diagram")}

  ${s.repoDesign ? renderRepoDesign(s.repoDesign) : ""}
  ${s.contextArchitecture ? renderContextArchitecture(s.contextArchitecture, base) : ""}
  ${s.localReasoning ? renderLocalReasoning(s.localReasoning, base) : ""}
  ${s.engineeringInterface ? renderEngineeringInterface(s.engineeringInterface) : ""}

  <section class="prose-section" id="mechanics">
    <h2>Core mechanics</h2>
    <ol class="practice-steps">
      ${s.mechanics.map((m) => `<li class="practice-item" id="${m.id}">
        <h3>${escape(m.title)}</h3>
        <p>${escape(m.text)}</p>
        ${m.callout ? `<div class="practice-callout"${m.callout.id ? ` id="${m.callout.id}"` : ""}>
          <h4>${escape(m.callout.title)}</h4>
          ${m.callout.paragraphs.map((p) => `<p>${escape(p)}</p>`).join("")}
        </div>` : ""}
        ${m.table ? renderTable(m.table) : ""}
        ${m.link ? `<a class="item-inline-link" href="${base}${m.link.href}">${escape(m.link.text)} ${icon("chevron", 16)}</a>` : ""}
      </li>`).join("")}
    </ol>
    ${renderTable(s.table)}
  </section>

  ${s.autonomySecurity ? renderAutonomySecurity(s.autonomySecurity, base) : ""}
  ${s.parallelExecution ? renderParallelExecution(s.parallelExecution, base) : ""}
  ${s.prEvidence ? renderPrEvidence(s.prEvidence, base) : ""}
  ${s.secondaryFigure ? drawFigure(stageFigures[s.secondaryFigure], base, "governance") : ""}
  ${s.orgLearning ? renderOrgLearning(s.orgLearning, base) : ""}

  <section class="example-box" id="example">
    <div class="example-label">${icon("terminal", 16)}Illustrative scenario <span>/</span> Order cancellation</div>
    <h2>${escape(s.example.title)}</h2>
    <p>${escape(s.example.context)}</p>
    ${specimen(s.example.artifact, s.example.title)}
    <p class="case-reading">${escape(s.example.reading)}</p>
  </section>

  <section class="prose-section" id="failures">
    <h2>Failure modes &amp; when to intervene</h2>
    <dl class="decision-list">
      ${s.failures.map((f) => `<div><dt>${escape(f.when)}</dt><dd>${escape(f.response)}</dd></div>`).join("")}
    </dl>
  </section>

  <section class="handoff" id="exit">
    <div class="handoff-icon">${icon("handoff", 16)}</div>
    <div>
      <h2>Exit signal</h2>
      <p>${escape(s.exit)}</p>
      ${s.exitLink ? `<p style="margin-top:8px"><a href="${base}${s.exitLink.href}">${escape(s.exitLink.text)} →</a></p>` : ""}
    </div>
  </section>

  ${pager(prev, next, base)}`;
}

function walkthroughBody(base) {
  return `<header class="article-heading">
    <h1>${escape(walkthrough.title)}</h1>
    <p class="lede">${escape(walkthrough.lede)}</p>
  </header>

  <nav class="local-contents" aria-label="On this page">
    <span>On this page</span>
    <a href="#fast-lane">Low-risk path</a>
    <a href="#standard-lane">Everyday 3-person feature</a>
    <a href="#${walkthrough.unitOfWork.id}">Unit of work</a>
    <a href="#${walkthrough.artifacts.id}">Artifacts &amp; memory</a>
    <a href="#order-cancellation">High-risk scenario</a>
  </nav>

  <section class="fast-lane" id="fast-lane">
    <div class="example-label">${icon("verify", 16)}Low-risk path</div>
    <h2>${escape(walkthrough.fastLane.title)}</h2>
    <p>${escape(walkthrough.fastLane.summary)}</p>
    <ol class="fast-steps">
      ${walkthrough.fastLane.steps.map((st) => `<li><strong>${escape(st.label)}</strong><span>${escape(st.text)}</span></li>`).join("")}
    </ol>
  </section>

  <section class="standard-lane" id="standard-lane">
    <div class="example-label">${icon("execute", 16)}Everyday 80% path</div>
    <h2>${escape(walkthrough.standardLane.title)}</h2>
    <p>${escape(walkthrough.standardLane.summary)}</p>
    <ol class="standard-steps">
      ${walkthrough.standardLane.steps.map((st) => `<li><strong>${escape(st.label)}</strong><span>${escape(st.text)}</span></li>`).join("")}
    </ol>
  </section>

  <section class="prose-section" id="${walkthrough.unitOfWork.id}">
    <h2>${escape(walkthrough.unitOfWork.title)}</h2>
    <p class="section-intro">${escape(walkthrough.unitOfWork.intro)}</p>
    ${drawFigure(stageFigures[walkthrough.unitOfWork.figure], base, "task-lifecycle-diagram", "h3")}
  </section>

  <section class="prose-section" id="${walkthrough.artifacts.id}">
    <h2>${escape(walkthrough.artifacts.title)}</h2>
    <p class="section-intro">${escape(walkthrough.artifacts.intro)}</p>
    ${renderTable(walkthrough.artifacts.table)}
  </section>

  <section class="prose-section" id="order-cancellation">
    <h2>${escape(walkthrough.feature.title)}</h2>
    <p class="section-intro">${escape(walkthrough.feature.summary)}</p>
    <div class="inline-link-row" style="margin-bottom:20px">
      <a href="${base}case-study/">Read the empirical Go + PostgreSQL 17 Case Study ${icon("chevron", 16)}</a>
      <a href="${escape(caseStudy.repoUrl)}">Browse alpercandemir/reflexive-showcase on GitHub ${icon("chevron", 16)}</a>
    </div>

    <nav class="example-index" aria-label="Jump to stage">
      ${walkthrough.feature.timeline.map((t) => `<a href="#step-${t.stageId}"><span>${t.num}</span> ${escape(t.stage)}</a>`).join("")}
    </nav>

    <div class="walkthrough-list">
      ${walkthrough.feature.timeline.map((step) => `<article class="wt-card" id="step-${step.stageId}">
        <div class="wt-meta">
          <a class="case-stage-link" href="${base}stages/${step.stageId}/">${icon(step.stageId, 16)} Stage ${step.num} <span>/</span> ${escape(step.stage)}</a>
          <span class="wt-loop">${escape(step.loop)}</span>
        </div>
        <h3>${escape(step.headline)}</h3>
        <p>${escape(step.whatHappens)}</p>
        ${step.link ? `<a class="item-inline-link" href="${base}${step.link.href}">${escape(step.link.text)} ${icon("chevron", 16)}</a>` : ""}
        ${specimen(step.artifact, `${step.stage} record`)}
      </article>`).join("")}
    </div>
  </section>

  ${pager(stages.at(-1), adoption, base)}`;
}

function adoptionBody(base) {
  const b = adoption.bootstrapping;
  const eff = adoption.effectiveness;
  return `<header class="article-heading">
    <h1>${escape(adoption.title)}</h1>
    <p class="lede">${escape(adoption.lede)}</p>
  </header>

  <nav class="local-contents" aria-label="On this page">
    <span>On this page</span>
    <a href="#${b.id}">Bootstrapping</a>
    <a href="#sizing">Right-sizing</a>
    <a href="#antipatterns">Six anti-patterns</a>
    <a href="#${eff.id}">Effectiveness &amp; economics</a>
    <a href="#pilot">Try one change</a>
  </nav>

  <section class="prose-section" id="${b.id}">
    <h2>${escape(b.title)}</h2>
    ${principleQuote(b.principle)}
    <p class="section-intro">${escape(b.intro)}</p>
    <div class="boot-grid">
      ${b.paths.map((p) => `<article class="boot-card">
        <div class="boot-head">
          <h3>${escape(p.label)}</h3>
          <p>${escape(p.subtitle)}</p>
        </div>
        <ol class="boot-steps">
          ${p.steps.map((step, i) => `<li><span class="boot-num">0${i + 1}</span><span>${escape(step)}</span></li>`).join("")}
        </ol>
        <div class="boot-foot">${escape(p.minimumNote)}</div>
      </article>`).join("")}
    </div>
    ${b.guidance ? `<div class="boot-guidance-grid">
      ${b.guidance.map((g) => `<article class="boot-guidance-card" id="${g.id}">
        <h3>${escape(g.title)}</h3>
        <p class="boot-guidance-lead">${escape(g.principle)}</p>
        ${g.paragraphs.map((p) => `<p>${escape(p)}</p>`).join("")}
        ${g.link ? `<a class="item-inline-link" href="${base}${g.link.href}">${escape(g.link.text)} ${icon("chevron", 16)}</a>` : ""}
      </article>`).join("")}
    </div>` : ""}
    <div class="inline-link-row">
      ${b.links.map((l) => `<a href="${base}${l.href}">${escape(l.text)} ${icon("chevron", 16)}</a>`).join("")}
    </div>
  </section>

  <section class="prose-section" id="sizing">
    <h2>${escape(adoption.sizing.title)}</h2>
    <p class="section-intro">${escape(adoption.sizing.intro)}</p>
    ${renderTable({
      caption: "Incremental adoption path across team sizes",
      headers: adoption.sizing.headers,
      rows: adoption.sizing.rows,
    })}
  </section>

  <section class="prose-section" id="antipatterns">
    <h2>${escape(adoption.antipatterns.title)}</h2>
    <p class="section-intro">${escape(adoption.antipatterns.intro)}</p>
    <div class="ap-grid">
      ${adoption.antipatterns.items.map((ap) => `<article class="ap-card" id="ap-${ap.num}">
        <div class="ap-head">
          <span class="ap-num">${ap.num}</span>
          <h3>${escape(ap.name)}</h3>
        </div>
        <dl class="ap-dl">
          <div><dt>Symptom</dt><dd>${escape(ap.symptom)}</dd></div>
          <div><dt>Root cause</dt><dd>${escape(ap.cause)}</dd></div>
          <div><dt>Fix</dt><dd>${escape(ap.fix)}</dd></div>
        </dl>
      </article>`).join("")}
    </div>
  </section>

  <section class="prose-section" id="${eff.id}">
    <div class="optional-badge">${escape(eff.badge)}</div>
    <h2>${escape(eff.title)}</h2>
    ${principleQuote(eff.principle)}
    <p class="section-intro">${escape(eff.intro)}</p>
    <p class="callout-note">${escape(eff.exampleCallout)}</p>
    ${renderTable(eff.table)}
    <p class="callout-note">${escape(eff.guardrails)}</p>
  </section>

  <section class="prose-section" id="pilot">
    <h2>${escape(adoption.monday.title)}</h2>
    <ol class="practice-steps">
      ${adoption.monday.steps.map((st) => `<li class="practice-item"><h3>${escape(st.title)}</h3><p>${escape(st.text)}</p></li>`).join("")}
    </ol>
  </section>

  ${pager(walkthrough, caseStudy, base)}`;
}

function caseStudyBody(base) {
  const cs = caseStudy;
  return `<header class="article-heading">
    <div class="stage-kicker">Empirical Reference <span>·</span> <em>Go 1.24 + PostgreSQL 17 · Live GitHub Actions</em></div>
    <h1>${escape(cs.title)}</h1>
    <p class="lede">${escape(cs.lede)}</p>
    <div class="hero-actions">
      <a class="btn-primary" href="${escape(cs.repoUrl)}">Inspect reference repo on GitHub</a>
      <a class="btn-secondary" href="${escape(cs.rulesetUrl)}">View live Branch Ruleset #28753612</a>
    </div>
  </header>

  <nav class="local-contents" aria-label="On this page">
    <span>On this page</span>
    <a href="#${cs.architecture.id}">System &amp; boundaries</a>
    <a href="#${cs.iterations.id}">Six iterations</a>
    <a href="#${cs.verification.id}">Green CI vs. verifier</a>
    <a href="#${cs.redteam.id}">Live 4-PR red-team</a>
    <a href="#${cs.outerLoop.id}">Pilots &amp; repo memory</a>
    <a href="#${cs.verdict.id}">Honest verdict</a>
  </nav>

  <p class="callout-note">${escape(cs.disclaimer)}</p>

  <div class="pillar-grid">
    ${cs.summaryMetrics.map((m) => `<div class="pillar-card"><h3>${escape(m.label)}</h3><p>${escape(m.text)}</p></div>`).join("")}
  </div>

  <section class="prose-section" id="${cs.architecture.id}">
    <h2>${escape(cs.architecture.title)}</h2>
    ${principleQuote(cs.architecture.principle)}
    <p class="section-intro">${escape(cs.architecture.intro)}</p>
    <ul class="compact-list">
      ${cs.architecture.points.map((p) => `<li>${escape(p)}</li>`).join("")}
    </ul>
  </section>

  <section class="prose-section" id="${cs.iterations.id}">
    <h2>${escape(cs.iterations.title)}</h2>
    <p class="section-intro">${escape(cs.iterations.intro)}</p>
    ${renderTable(cs.iterations.table)}
  </section>

  <section class="prose-section" id="${cs.verification.id}">
    <h2>${escape(cs.verification.title)}</h2>
    ${principleQuote(cs.verification.principle)}
    <p class="section-intro">${escape(cs.verification.intro)}</p>
    ${specimen(cs.verification.specimen, cs.verification.specimenLabel)}
    <h3 style="margin-top:24px">Unscripted blocking bugs caught on green builds</h3>
    <ul class="compact-list">
      ${cs.verification.unscripted.map((u) => `<li>${escape(u)}</li>`).join("")}
    </ul>
  </section>

  <section class="prose-section" id="${cs.redteam.id}">
    <h2>${escape(cs.redteam.title)}</h2>
    <p class="section-intro">${escape(cs.redteam.intro)}</p>
    ${renderTable(cs.redteam.table)}
    <div class="inline-link-row">
      ${cs.redteam.links.map((l) => `<a href="${escape(l.href)}">${escape(l.text)} ${icon("chevron", 16)}</a>`).join("")}
    </div>
  </section>

  <section class="prose-section" id="${cs.outerLoop.id}">
    <h2>${escape(cs.outerLoop.title)}</h2>
    <p class="section-intro">${escape(cs.outerLoop.intro)}</p>
    ${specimen(cs.outerLoop.specimen, cs.outerLoop.specimenLabel)}
    <p class="callout-note">${escape(cs.outerLoop.freshSessionNote)}</p>
  </section>

  <section class="prose-section" id="${cs.verdict.id}">
    <h2>${escape(cs.verdict.title)}</h2>
    <p class="section-intro">${escape(cs.verdict.intro)}</p>
    <div class="guardrail-grid">
      ${cs.verdict.cards.map((c) => `<div class="guardrail-card">
        <h3>${escape(c.title)}</h3>
        <ul class="compact-list">${c.items.map((item) => `<li>${escape(item)}</li>`).join("")}</ul>
      </div>`).join("")}
    </div>
    <div class="inline-link-row">
      <a href="${base}starter-kit/">Copy the updated Starter Kit templates ${icon("chevron", 16)}</a>
      <a href="${base}walkthrough/">Compare with the End-to-End Walkthrough ${icon("chevron", 16)}</a>
    </div>
  </section>

  ${pager(adoption, skills, base)}`;
}

function skillsBody(base) {
  const sk = skills;
  const init = sk.initSkill;
  const setup = sk.setupSkill;
  const doctor = sk.doctorSkill;

  return `<header class="article-heading">
    <div class="stage-kicker">Repository Adoption Toolkit <span>·</span> <em>Claude Code · OpenAI Codex · Google Antigravity</em></div>
    <h1>${escape(sk.title)}</h1>
    <p class="lede">${escape(sk.lede)}</p>
    <div class="hero-actions">
      <a class="btn-primary" href="#${init.id}">/reflexive-init</a>
      <a class="btn-secondary" href="#${setup.id}">/reflexive-setup</a>
      <a class="btn-secondary" href="#${doctor.id}">/reflexive-doctor</a>
      <a class="btn-secondary" href="${escape(sk.repoLinks.installGuide)}">Install guide ↗</a>
    </div>
  </header>

  <nav class="local-contents" aria-label="On this page">
    <span>On this page</span>
    <a href="#${sk.flow.id}">How they fit</a>
    <a href="#${init.id}">/reflexive-init</a>
    <a href="#${setup.id}">/reflexive-setup</a>
    <a href="#${doctor.id}">/reflexive-doctor</a>
    <a href="#${sk.resumption.id}">Plan &amp; scripts</a>
    <a href="#${sk.install.id}">Install &amp; status</a>
  </nav>

  <p class="callout-note">${escape(sk.quickStrip.note)}</p>

  <section class="prose-section" id="${sk.flow.id}">
    <h2>${escape(sk.flow.title)}</h2>
    <p class="section-intro">${escape(sk.flow.intro)}</p>
    <ol class="skill-flow">
      ${sk.flow.steps.map((st) => `<li class="skill-flow-step">
        <span class="skill-flow-num">${escape(st.num)}</span>
        <h3><a href="${st.href}">${escape(st.name)}</a></h3>
        <p>${escape(st.text)}</p>
      </li>`).join("")}
    </ol>
    <p class="skill-side-note">${escape(sk.flow.guidedNote)}</p>
  </section>

  <section class="skill-chapter" id="${init.id}" aria-labelledby="${init.id}-heading">
    <div class="skill-chapter-head">
      <div class="skill-cmd-row">
        <code class="skill-cmd-pill">${escape(init.command)}</code>
        <code class="skill-cmd-pill skill-cmd-alt">${escape(init.codexCommand)}</code>
        <span class="skill-chapter-tag">${escape(init.tag)}</span>
      </div>
      <h2 id="${init.id}-heading">${escape(init.title)}</h2>
      <p class="skill-subtitle">${escape(init.subtitle)}</p>
      <div class="inline-link-row" style="margin-top:10px">
        <a href="${escape(sk.repoLinks.initSkill)}">Read canonical SKILL.md on GitHub ${icon("chevron", 16)}</a>
      </div>
    </div>

    <div class="skill-prose">
      ${init.paragraphs.map((p) => `<p>${escape(p)}</p>`).join("")}
    </div>

    <div class="skill-sub">
      <h3>${escape(init.whenTitle)}</h3>
      <ul class="skill-bullets">
        ${init.whenItems.map((item) => `<li><strong>${escape(item.lead)}:</strong> ${escape(item.text)}</li>`).join("")}
      </ul>
    </div>

    <div class="skill-sub">
      <h3>${escape(init.gapsTitle)}</h3>
      <p class="skill-sub-intro">${escape(init.gapsIntro)}</p>
      <dl class="decision-list">
        ${init.gaps.map((g) => `<div><dt>${escape(g.term)}</dt><dd>${escape(g.detail)}</dd></div>`).join("")}
      </dl>
    </div>

    <div class="skill-sub">
      ${specimen(init.example, init.exampleLabel)}
    </div>

    <div class="skill-sub">
      <h3>${escape(init.workingTitle)}</h3>
      <ul class="skill-check-list">
        ${init.workingItems.map((item) => `<li>${icon("check", 16)}<span>${escape(item)}</span></li>`).join("")}
      </ul>
    </div>
  </section>

  <section class="skill-chapter" id="${setup.id}" aria-labelledby="${setup.id}-heading">
    <div class="skill-chapter-head">
      <div class="skill-cmd-row">
        <code class="skill-cmd-pill">${escape(setup.command)}</code>
        <code class="skill-cmd-pill skill-cmd-alt">${escape(setup.codexCommand)}</code>
        <span class="skill-chapter-tag">${escape(setup.tag)}</span>
      </div>
      <h2 id="${setup.id}-heading">${escape(setup.title)}</h2>
      <p class="skill-subtitle">${escape(setup.subtitle)}</p>
      <div class="inline-link-row" style="margin-top:10px">
        <a href="${escape(sk.repoLinks.setupSkill)}">Read canonical SKILL.md on GitHub ${icon("chevron", 16)}</a>
      </div>
    </div>

    <div class="skill-prose">
      ${setup.paragraphs.map((p) => `<p>${escape(p)}</p>`).join("")}
    </div>

    <div class="skill-sub">
      <h3>${escape(setup.modesTitle)}</h3>
      <div class="skill-modes">
        ${setup.modes.map((m) => `<div class="skill-mode-col">
          <h4>${escape(m.title)}</h4>
          <p>${escape(m.text)}</p>
        </div>`).join("")}
      </div>
    </div>

    <div class="skill-sub">
      <h3>${escape(setup.boundariesTitle)}</h3>
      <ul class="skill-bullets">
        ${setup.boundaries.map((b) => `<li><strong>${escape(b.lead)}:</strong> ${escape(b.text)}</li>`).join("")}
      </ul>
    </div>

    <div class="skill-sub">
      ${specimen(setup.example, setup.exampleLabel)}
    </div>

    <div class="skill-sub">
      <h3>${escape(setup.workingTitle)}</h3>
      <ul class="skill-check-list">
        ${setup.workingItems.map((item) => `<li>${icon("check", 16)}<span>${escape(item)}</span></li>`).join("")}
      </ul>
    </div>
  </section>

  <section class="skill-chapter" id="${doctor.id}" aria-labelledby="${doctor.id}-heading">
    <div class="skill-chapter-head">
      <div class="skill-cmd-row">
        <code class="skill-cmd-pill">${escape(doctor.command)}</code>
        <code class="skill-cmd-pill skill-cmd-alt">${escape(doctor.codexCommand)}</code>
        <span class="skill-chapter-tag">${escape(doctor.tag)}</span>
      </div>
      <h2 id="${doctor.id}-heading">${escape(doctor.title)}</h2>
      <p class="skill-subtitle">${escape(doctor.subtitle)}</p>
      <div class="inline-link-row" style="margin-top:10px">
        <a href="${escape(sk.repoLinks.doctorSkill)}">Read canonical SKILL.md on GitHub ${icon("chevron", 16)}</a>
      </div>
    </div>

    <div class="skill-prose">
      ${doctor.paragraphs.map((p) => `<p>${escape(p)}</p>`).join("")}
    </div>

    <div class="skill-sub">
      <h3>${escape(doctor.checksTitle)}</h3>
      <div class="skill-modes">
        ${doctor.checks.map((c) => `<div class="skill-mode-col">
          <h4>${escape(c.title)}</h4>
          <p>${escape(c.text)}</p>
        </div>`).join("")}
      </div>
    </div>

    <div class="skill-sub">
      ${specimen(doctor.example, doctor.exampleLabel)}
    </div>

    <div class="skill-sub">
      <h3>${escape(doctor.workingTitle)}</h3>
      <ul class="skill-check-list">
        ${doctor.workingItems.map((item) => `<li>${icon("check", 16)}<span>${escape(item)}</span></li>`).join("")}
      </ul>
    </div>
  </section>

  <section class="prose-section" id="${sk.resumption.id}">
    <h2>${escape(sk.resumption.title)}</h2>
    <p class="section-intro">${escape(sk.resumption.intro)}</p>
    <dl class="decision-list">
      ${sk.resumption.artifacts.map((a) => `<div><dt><code>${escape(a.file)}</code> · ${escape(a.role)}</dt><dd>${escape(a.detail)}</dd></div>`).join("")}
    </dl>
    <p class="skill-side-note">${escape(sk.resumption.note)}</p>
    <div class="inline-link-row">
      <a href="${escape(sk.repoLinks.examples)}">Browse 5 worked repository adoption plans ${icon("chevron", 16)}</a>
      <a href="${base}starter-kit/#adoption-plan-template">Copy Adoption Plan template in Starter Kit ${icon("chevron", 16)}</a>
    </div>
  </section>

  <section class="prose-section" id="${sk.install.id}">
    <h2>${escape(sk.install.title)}</h2>
    <p class="section-intro">${escape(sk.install.intro)}</p>

    <div class="skill-install-banner">
      <h3>${escape(sk.install.cardTitle)}</h3>
      <p>${escape(sk.install.cardText)}</p>
      <div style="margin-top:16px">
        ${specimen(sk.install.installCmd, sk.install.installCmdLabel)}
      </div>
      <ul class="skill-harness-list">
        ${sk.install.harnesses.map((h) => `<li><strong>${escape(h.name)}</strong><code>${escape(h.invoke)}</code><span>${escape(h.location)}</span></li>`).join("")}
      </ul>
      <div class="hero-actions" style="margin-top:20px">
        <a class="btn-primary" href="${escape(sk.repoLinks.installGuide)}">${escape(sk.install.ctaLabel)}</a>
        <a class="btn-secondary" href="${escape(sk.repoLinks.skillsTree)}">Browse .agents/skills/</a>
        <a class="btn-secondary" href="${escape(sk.repoLinks.fullGuide)}">Read full toolkit guide</a>
      </div>
    </div>

    <div class="skill-sub">
      <h3>${escape(sk.install.honestyTitle)}</h3>
      <ul class="compact-list">
        ${sk.install.honestyNotes.map((n) => `<li>${escape(n)}</li>`).join("")}
      </ul>
    </div>

    ${renderTable(sk.install.compatibilityTable)}

    <div class="inline-link-row">
      <a href="${escape(sk.repoLinks.evals)}">Inspect 9-scenario evaluation matrix &amp; trigger checks ${icon("chevron", 16)}</a>
      <a href="${base}adoption/#bootstrapping">Review greenfield &amp; existing-repo bootstrapping ${icon("chevron", 16)}</a>
    </div>
  </section>

  ${pager(caseStudy, starterKit, base)}`;
}

function starterKitBody(base) {
  return `<header class="article-heading">
    <h1>${escape(starterKit.title)}</h1>
    <p class="lede">${escape(starterKit.lede)}</p>
  </header>

  <nav class="local-contents" aria-label="On this page">
    <span>On this page</span>
    ${starterKit.items.map((item) => `<a href="#${item.id}">${escape(item.num)} · ${escape(item.title)}</a>`).join("")}
  </nav>

  <p class="callout-note">${escape(starterKit.introNote)}</p>

  <div class="kit-list">
    ${starterKit.items.map((item) => `<section class="kit-card" id="${item.id}" aria-labelledby="${item.id}-title">
      <div class="kit-meta">
        <span class="kit-stage">${escape(item.num)} · ${escape(item.stage)}</span>
        <span class="kit-target">Drop into: <code>${escape(item.dropTarget)}</code></span>
      </div>
      <h2 id="${item.id}-title">${escape(item.title)}</h2>
      <p class="kit-summary">${escape(item.summary)}</p>
      ${specimen(item.content, item.repoPath)}
      <div class="inline-link-row">
        <a href="${base}${item.stageHref}">${escape(item.stageLinkText)} ${icon("chevron", 16)}</a>
      </div>
    </section>`).join("")}
  </div>

  ${pager(skills, null, base)}`;
}

function pageHTML(page) {
  const depth = page.href.split("/").filter(Boolean).length;
  const base = depth ? "../".repeat(depth) : "./";
  const body =
    page.id === "overview"
      ? overviewBody(base)
      : page.id === "walkthrough"
        ? walkthroughBody(base)
        : page.id === "adoption"
          ? adoptionBody(base)
          : page.id === "case-study"
            ? caseStudyBody(base)
            : page.id === "skills"
              ? skillsBody(base)
              : page.id === "starter-kit"
                ? starterKitBody(base)
                : stageBody(page, base);
  const title = page.id === "overview" ? `${BRAND} · ${CONTEXT}` : `${page.title} · ${BRAND}`;
  const canonicalUrl = `${SITE_URL}${page.href}`;
  return `<!doctype html>
<html lang="en" data-base="${base}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(page.description)}">
<link rel="canonical" href="${canonicalUrl}">
<meta property="og:site_name" content="${escape(BRAND)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(page.description)}">
<meta property="og:url" content="${canonicalUrl}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="${base}assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="${base}assets/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.classList.add('js');try{const t=localStorage.getItem('${THEME_KEY}')||localStorage.getItem('${LEGACY_THEME_KEY}');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.dataset.theme='dark';}catch{}</script>
<link rel="stylesheet" href="${base}assets/handbook.css">
<script defer src="${base}assets/ui.js"></script>
<script defer src="${base}assets/search.js"></script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
${header(base)}
<div class="shell">${sidebar(page, base)}<main id="main" tabindex="-1"><article class="document">
${breadcrumbs(page, base)}
${body}
</article></main></div>
${searchMarkup()}
<script type="application/json" id="search-index">${searchJSON}</script>
</body></html>`;
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(source, "assets"), path.join(output, "assets"), { recursive: true });
const baseCSS = await readFile(path.join(source, "style.css"), "utf8");
await writeFile(
  path.join(output, "assets/handbook.css"),
  [baseCSS, systemMapStyles, stageFigureStyles, searchStyles].join("\n\n"),
);
await writeFile(
  path.join(output, "assets/mark.svg"),
  brandMark.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"'),
);
for (const page of pages) {
  const folder = path.join(output, page.href);
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, "index.html"), pageHTML(page));
}
await writeFile(path.join(output, ".nojekyll"), "");
console.log(`Built ${pages.length} ${BRAND} pages in site/dist/`);

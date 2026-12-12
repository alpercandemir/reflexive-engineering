#!/usr/bin/env node
/**
 * Progressive, read-only, zero-dependency repository scanner for reflexive-init.
 *
 * Collects verified repository facts (stack, manifests, commands, existing agent
 * instructions, docs, tests, CI/governance, sensitive areas, and adoption state)
 * within bounded traversal limits so large monorepos and legacy monoliths do not
 * flood an agent's context window.
 *
 * Usage:
 *   node scan-repo.mjs [target-repo-path] [--max-files=2500] [--summary]
 */

import { access, lstat, readdir, readFile, realpath } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";

const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  "vendor",
  "dist",
  "build",
  "target",
  "out",
  ".next",
  ".nuxt",
  ".svelte-kit",
  ".venv",
  "venv",
  "__pycache__",
  ".pytest_cache",
  ".mypy_cache",
  ".gradle",
  ".idea",
  ".vscode",
  "coverage",
  ".terraform",
  "site/dist",
]);

const SENSITIVE_DIR_PATTERNS = [
  { re: /(^|\/)(auth|authn|authz|oauth|identity|iam|rbac|security|crypto)(\/|$)/i, domain: "auth-and-security" },
  { re: /(^|\/)(pay|payment|payments|billing|invoice|invoicing|refund|refunds|ledger|wallet|money|checkout|settlement)(\/|$)/i, domain: "payments-and-money" },
  { re: /(^|\/)(migrations?|db\/init|schema|flyway|liquibase|alembic|prisma\/migrations)(\/|$)/i, domain: "database-and-migrations" },
  { re: /(^|\/)(tenant|tenants|isolation|multitenant)(\/|$)/i, domain: "tenant-isolation" },
  { re: /(^|\/)(infra|terraform|k8s|kubernetes|helm|deploy|deployment|ops)(\/|$)/i, domain: "infrastructure-and-deploy" },
  { re: /(^|\/)(contracts?|schemas?|proto|protobuf|openapi|graphql|events?)(\/|$)/i, domain: "public-contracts" },
];

const AGENT_INSTRUCTION_NAMES = new Set([
  "AGENTS.md",
  "CLAUDE.md",
  "GEMINI.md",
  ".cursorrules",
  ".windsurfrules",
  "COPILOT.md",
]);

const MANIFEST_FILES = new Map([
  ["package.json", "node-js-ts"],
  ["pnpm-workspace.yaml", "node-monorepo"],
  ["turbo.json", "node-monorepo"],
  ["nx.json", "node-monorepo"],
  ["lerna.json", "node-monorepo"],
  ["go.mod", "go"],
  ["Cargo.toml", "rust"],
  ["pom.xml", "java-maven"],
  ["build.gradle", "java-kotlin-gradle"],
  ["build.gradle.kts", "java-kotlin-gradle"],
  ["settings.gradle", "gradle-multi-module"],
  ["settings.gradle.kts", "gradle-multi-module"],
  ["pyproject.toml", "python"],
  ["requirements.txt", "python"],
  ["setup.py", "python"],
  ["Gemfile", "ruby"],
  ["composer.json", "php"],
  ["mix.exs", "elixir"],
  ["Makefile", "make"],
  ["GNUmakefile", "make"],
  ["Taskfile.yml", "taskfile"],
  ["Taskfile.yaml", "taskfile"],
  ["justfile", "just"],
  ["Justfile", "just"],
  ["docker-compose.yml", "docker-compose"],
  ["docker-compose.yaml", "docker-compose"],
  ["compose.yml", "docker-compose"],
  ["compose.yaml", "docker-compose"],
  ["Dockerfile", "docker"],
]);

const OBSERVABILITY_HINTS = [
  { re: /opentelemetry|otel/i, label: "OpenTelemetry" },
  { re: /prometheus|prom-client|micrometer/i, label: "Prometheus/Metrics" },
  { re: /sentry/i, label: "Sentry" },
  { re: /datadog|dd-trace/i, label: "Datadog" },
  { re: /grafana/i, label: "Grafana" },
  { re: /newrelic/i, label: "New Relic" },
  { re: /pino|winston|zap|zerolog|slog|structlog|slf4j|logback/i, label: "Structured logging" },
];

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function runGit(repoRoot, args) {
  try {
    return execFileSync("git", args, {
      cwd: repoRoot,
      stdio: ["ignore", "pipe", "pipe"],
      encoding: "utf8",
    }).trim();
  } catch {
    return null;
  }
}

function classifyGitHost(remoteUrl) {
  if (!remoteUrl) return "none";
  const lower = remoteUrl.toLowerCase();
  if (lower.includes("github.com") || lower.includes("github.")) return "github";
  if (lower.includes("gitlab.com") || lower.includes("gitlab.")) return "gitlab";
  if (lower.includes("bitbucket.org") || lower.includes("bitbucket.")) return "bitbucket";
  if (lower.includes("dev.azure.com") || lower.includes("visualstudio.com")) return "azure-devops";
  return "other";
}

function sanitizeRemote(remoteUrl) {
  if (!remoteUrl) return "";
  return remoteUrl.replace(/\/\/[^/@]+@/, "//***@");
}

function parseSimpleFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const result = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    const val = m[2].trim().replace(/^["']|["']$/g, "");
    result[m[1]] = val;
  }
  return result;
}

async function readTextSafe(filePath, maxBytes = 65536) {
  try {
    const stat = await lstat(filePath);
    if (!stat.isFile()) return null;
    const raw = await readFile(filePath, "utf8");
    return raw.length > maxBytes ? raw.slice(0, maxBytes) : raw;
  } catch {
    return null;
  }
}

function extractMakefileTargets(content) {
  const targets = [];
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_.-]+)\s*:/);
    if (m && !m[1].startsWith(".") && !targets.includes(m[1])) {
      targets.push(m[1]);
    }
  }
  return targets.slice(0, 30);
}

function extractTaskfileTasks(content) {
  const tasks = [];
  let inTasks = false;
  for (const line of content.split(/\r?\n/)) {
    if (/^tasks\s*:/.test(line)) {
      inTasks = true;
      continue;
    }
    if (inTasks) {
      if (/^\S/.test(line) && line.trim() !== "") {
        inTasks = false;
        continue;
      }
      const m = line.match(/^\s{2}([A-Za-z0-9_:-]+)\s*:/);
      if (m && !tasks.includes(m[1])) {
        tasks.push(m[1]);
      }
    }
  }
  return tasks.slice(0, 30);
}

function extractJustfileRecipes(content) {
  const recipes = [];
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^([a-zA-Z0-9_-]+)(?:\s+[^:]*)?:/);
    if (m && !recipes.includes(m[1])) {
      recipes.push(m[1]);
    }
  }
  return recipes.slice(0, 30);
}

async function scanDirectoryTree(repoRoot, maxFiles = 2500, maxDepth = 10) {
  const files = [];
  const dirs = [];
  let truncated = false;

  async function walk(currentAbs, relPrefix, depth) {
    if (files.length >= maxFiles) {
      truncated = true;
      return;
    }
    let entries;
    try {
      entries = await readdir(currentAbs, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name) || SKIP_DIRS.has(relPath)) continue;
        dirs.push(relPath);
        if (depth < maxDepth) {
          await walk(path.join(currentAbs, entry.name), relPath, depth + 1);
        }
      } else if (entry.isFile()) {
        if (files.length >= maxFiles) {
          truncated = true;
          return;
        }
        files.push(relPath);
      }
    }
  }

  await walk(repoRoot, "", 0);
  return { files, dirs, truncated };
}

export async function scanRepository(targetPath, { maxFiles = 2500 } = {}) {
  const repoRoot = path.resolve(targetPath || process.cwd());
  const topEntriesRaw = await readdir(repoRoot, { withFileTypes: true });
  const topLevelEntries = topEntriesRaw
    .filter((e) => e.name !== ".git")
    .map((e) => (e.isDirectory() ? `${e.name}/` : e.name))
    .sort();

  const { files, dirs, truncated } = await scanDirectoryTree(repoRoot, maxFiles);

  // 1. Git metadata
  const insideWorkTree = runGit(repoRoot, ["rev-parse", "--is-inside-work-tree"]) === "true";
  const headFull = insideWorkTree ? runGit(repoRoot, ["rev-parse", "HEAD"]) : null;
  const headShort = headFull ? headFull.slice(0, 12) : "untracked";
  const branch = insideWorkTree ? runGit(repoRoot, ["rev-parse", "--abbrev-ref", "HEAD"]) : null;
  const porcelain = insideWorkTree ? runGit(repoRoot, ["status", "--porcelain"]) : null;
  const originUrl = insideWorkTree ? runGit(repoRoot, ["remote", "get-url", "origin"]) : null;
  const gitHost = classifyGitHost(originUrl);

  const git = {
    isGitRepo: insideWorkTree,
    headRevision: headShort,
    headFull: headFull || "untracked",
    branch: branch || "none",
    hasUncommittedChanges: Boolean(porcelain && porcelain.length > 0),
    vcsHost: gitHost,
    originSanitized: sanitizeRemote(originUrl),
  };

  // 2. Extensions & source counts
  const extCounts = new Map();
  let testFileCount = 0;
  for (const rel of files) {
    const base = path.posix.basename(rel);
    const ext = path.posix.extname(base).toLowerCase() || "(no-ext)";
    extCounts.set(ext, (extCounts.get(ext) || 0) + 1);
    if (
      /(^|\/)(tests?|__tests__|spec|specs|src\/test)\//i.test(rel) ||
      /(\.test\.|\.spec\.|_test\.go$|Test\.java$|_test\.py$|_test\.rs$)/i.test(base)
    ) {
      testFileCount += 1;
    }
  }
  const topExtensions = [...extCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([ext, count]) => ({ ext, count }));

  // 3. Manifests, stacks, and commands
  const manifests = [];
  const ecosystems = new Set();
  const commands = {
    packageScripts: {},
    makefileTargets: [],
    taskfileTasks: [],
    justfileRecipes: [],
    verifyScripts: [],
  };
  const observabilityFound = new Set();

  for (const rel of files) {
    const base = path.posix.basename(rel);
    const depth = rel.split("/").length - 1;
    if (MANIFEST_FILES.has(base) && depth <= 2) {
      const eco = MANIFEST_FILES.get(base);
      manifests.push({ path: rel, ecosystem: eco });
      ecosystems.add(eco);
    } else if (/\.csproj$|\.sln$/i.test(base) && depth <= 2) {
      manifests.push({ path: rel, ecosystem: "dotnet" });
      ecosystems.add("dotnet");
    }

    if (/^scripts\/.*verify/i.test(rel) || /^bin\/.*verify/i.test(rel)) {
      commands.verifyScripts.push(rel);
    }
  }

  // Inspect root build/task manifests for commands & observability hints
  const rootPkgRaw = await readTextSafe(path.join(repoRoot, "package.json"));
  let hasWorkspaces = false;
  if (rootPkgRaw) {
    try {
      const pkg = JSON.parse(rootPkgRaw);
      if (pkg.scripts && typeof pkg.scripts === "object") {
        commands.packageScripts = pkg.scripts;
      }
      if (pkg.workspaces) hasWorkspaces = true;
      for (const hint of OBSERVABILITY_HINTS) {
        if (hint.re.test(rootPkgRaw)) observabilityFound.add(hint.label);
      }
    } catch {
      // Ignore malformed JSON; doctor will report if needed.
    }
  }

  for (const makeName of ["Makefile", "GNUmakefile"]) {
    const content = await readTextSafe(path.join(repoRoot, makeName));
    if (content) {
      commands.makefileTargets = extractMakefileTargets(content);
      break;
    }
  }

  for (const tfName of ["Taskfile.yml", "Taskfile.yaml"]) {
    const content = await readTextSafe(path.join(repoRoot, tfName));
    if (content) {
      commands.taskfileTasks = extractTaskfileTasks(content);
      break;
    }
  }

  for (const jfName of ["justfile", "Justfile"]) {
    const content = await readTextSafe(path.join(repoRoot, jfName));
    if (content) {
      commands.justfileRecipes = extractJustfileRecipes(content);
      break;
    }
  }

  // Check additional manifests for observability libraries
  for (const m of manifests.slice(0, 10)) {
    if (["go.mod", "pom.xml", "build.gradle", "build.gradle.kts", "pyproject.toml", "Cargo.toml"].includes(path.posix.basename(m.path))) {
      const content = await readTextSafe(path.join(repoRoot, m.path));
      if (content) {
        for (const hint of OBSERVABILITY_HINTS) {
          if (hint.re.test(content)) observabilityFound.add(hint.label);
        }
      }
    }
  }

  // 4. Existing agent instructions
  const agentInstructions = [];
  for (const rel of files) {
    const base = path.posix.basename(rel);
    const isAgentDoc =
      AGENT_INSTRUCTION_NAMES.has(base) ||
      rel === ".github/copilot-instructions.md" ||
      rel.startsWith(".cursor/rules/") ||
      /^\.agents\/skills\/[^/]+\/SKILL\.md$/.test(rel) ||
      /^\.claude\/skills\/[^/]+\/SKILL\.md$/.test(rel);
    if (isAgentDoc) {
      const content = await readTextSafe(path.join(repoRoot, rel));
      const lines = content ? content.split(/\r?\n/).length : 0;
      const referencesAgentsMd = content ? /@AGENTS\.md|AGENTS\.md/.test(content) : false;
      agentInstructions.push({
        path: rel,
        lines,
        referencesAgentsMd,
      });
    }
  }

  // 5. Documentation, contracts, ADRs, runbooks
  const documentation = {
    readme: files.filter((f) => /^readme(\.[a-z0-9]+)?$/i.test(f)),
    contributing: files.filter((f) => /^contributing(\.[a-z0-9]+)?$/i.test(f)),
    architectureDocs: files.filter((f) => /(^|\/)(architecture|arch|system-design|design)\.md$/i.test(f)),
    domainDocs: files.filter((f) => /(^|\/)(domain|invariants|business-rules)\.md$/i.test(f)),
    conventionsDocs: files.filter((f) => /(^|\/)(conventions|styleguide|coding-standards)\.md$/i.test(f)),
    adrs: files.filter((f) => /(^|\/)(adr|adrs|decisions)\/.*\.md$/i.test(f)),
    runbooks: files.filter((f) => /(^|\/)(runbooks?|playbooks?|ops)\/.*\.md$/i.test(f)),
    contracts: files.filter(
      (f) =>
        /(^|\/)(contracts?|schemas?|proto|openapi|swagger)\//i.test(f) ||
        /(openapi|swagger)\.(ya?ml|json)$|\.proto$|\.graphql$/i.test(f),
    ),
  };
  if (documentation.runbooks.length > 0) observabilityFound.add("Operational runbooks");

  // 6. Testing & verification surfaces
  const testDirs = dirs.filter((d) =>
    /(^|\/)(tests?|__tests__|spec|specs|src\/test|tests\/protected|tests\/architecture|tests\/integration|tests\/contract)$/i.test(
      d,
    ),
  );
  const protectedTestDirs = dirs.filter((d) => /(^|\/)tests?\/protected$/i.test(d));
  const architectureTestDirs = dirs.filter((d) => /(^|\/)tests?\/architecture$/i.test(d));

  // 7. CI/CD & governance
  const ciWorkflows = files.filter(
    (f) =>
      /^\.github\/workflows\/.+\.ya?ml$/i.test(f) ||
      f === ".gitlab-ci.yml" ||
      f === "bitbucket-pipelines.yml" ||
      f === "azure-pipelines.yml" ||
      f === "Jenkinsfile" ||
      f === ".circleci/config.yml" ||
      f.startsWith(".buildkite/"),
  );
  const ciPlatforms = new Set();
  for (const wf of ciWorkflows) {
    if (wf.startsWith(".github/workflows/")) ciPlatforms.add("github-actions");
    else if (wf === ".gitlab-ci.yml") ciPlatforms.add("gitlab-ci");
    else if (wf === "bitbucket-pipelines.yml") ciPlatforms.add("bitbucket-pipelines");
    else if (wf === "azure-pipelines.yml") ciPlatforms.add("azure-pipelines");
    else if (wf === "Jenkinsfile") ciPlatforms.add("jenkins");
    else if (wf === ".circleci/config.yml") ciPlatforms.add("circleci");
    else if (wf.startsWith(".buildkite/")) ciPlatforms.add("buildkite");
  }

  const codeownersFiles = files.filter((f) =>
    [".github/CODEOWNERS", "CODEOWNERS", "docs/CODEOWNERS", ".gitlab/CODEOWNERS"].includes(f),
  );
  const prTemplates = files.filter((f) =>
    /^\.github\/pull_request_template/i.test(f) ||
    /^\.github\/PULL_REQUEST_TEMPLATE\//i.test(f) ||
    /^\.gitlab\/merge_request_templates\//i.test(f),
  );

  // 8. Sensitive / critical boundary candidates
  const sensitiveCandidatesMap = new Map();
  for (const entry of [...dirs, ...files]) {
    for (const { re, domain } of SENSITIVE_DIR_PATTERNS) {
      if (re.test(entry)) {
        if (!sensitiveCandidatesMap.has(domain)) {
          sensitiveCandidatesMap.set(domain, new Set());
        }
        const topSegment = entry.split("/").slice(0, 2).join("/");
        if (sensitiveCandidatesMap.get(domain).size < 6) {
          sensitiveCandidatesMap.get(domain).add(topSegment);
        }
      }
    }
  }
  const sensitiveAreaCandidates = [...sensitiveCandidatesMap.entries()].map(([domain, paths]) => ({
    domain,
    samplePaths: [...paths].sort(),
  }));

  // 9. Existing adoption state
  const planRelPath = ".reflexive/adoption-plan.md";
  let existingAdoptionPlan = { exists: false };
  if (await exists(path.join(repoRoot, planRelPath))) {
    const planRaw = await readTextSafe(path.join(repoRoot, planRelPath));
    existingAdoptionPlan = {
      exists: true,
      path: planRelPath,
      frontmatter: planRaw ? parseSimpleFrontmatter(planRaw) : null,
    };
  }

  // 10. Archetype inference (clearly labeled as inference with evidence)
  const languageManifests = manifests.filter((m) =>
    ["node-js-ts", "go", "rust", "java-maven", "java-kotlin-gradle", "python", "ruby", "php", "elixir", "dotnet"].includes(
      m.ecosystem,
    ),
  );
  const distinctLanguages = new Set(languageManifests.map((m) => m.ecosystem));
  const subProjectManifests = languageManifests.filter((m) => m.path.includes("/"));
  const hasMonorepoConfig =
    hasWorkspaces ||
    ecosystems.has("node-monorepo") ||
    ecosystems.has("gradle-multi-module") ||
    dirs.some((d) => ["apps", "packages", "services"].includes(d));

  let archetype = "service-or-app";
  const archetypeEvidence = [];
  if (files.length <= 5 && languageManifests.length === 0) {
    archetype = "empty-greenfield";
    archetypeEvidence.push(`Only ${files.length} file(s) and zero language/build manifests found.`);
  } else if (hasMonorepoConfig || subProjectManifests.length >= 2 || distinctLanguages.size >= 2) {
    archetype = distinctLanguages.size >= 2 ? "polyglot-monorepo" : "monorepo";
    if (distinctLanguages.size >= 2) {
      archetypeEvidence.push(`Multiple language ecosystems detected: ${[...distinctLanguages].join(", ")}.`);
    }
    if (hasMonorepoConfig) archetypeEvidence.push("Workspace or multi-package directory layout detected.");
    if (subProjectManifests.length >= 2) {
      archetypeEvidence.push(`Nested manifests found (${subProjectManifests.slice(0, 4).map((m) => m.path).join(", ")}).`);
    }
  } else if (
    (ecosystems.has("java-maven") || ecosystems.has("java-kotlin-gradle") || ecosystems.has("dotnet")) &&
    (files.length >= 50 || truncated) &&
    documentation.architectureDocs.length === 0 &&
    agentInstructions.length === 0
  ) {
    archetype = "legacy-monolith";
    archetypeEvidence.push(`Established ${[...distinctLanguages].join("/")} codebase with ${files.length}${truncated ? "+" : ""} files and minimal/no architecture or agent docs.`);
  } else if (files.length <= 25 && ciWorkflows.length === 0 && testFileCount <= 3) {
    archetype = "early-stage";
    archetypeEvidence.push(`Small codebase (${files.length} files), no CI workflows, and minimal test suite (${testFileCount} test files).`);
  } else {
    archetype = "established-app-or-service";
    archetypeEvidence.push(`Single-stack repo (${[...distinctLanguages].join(", ") || "custom"}) with ${files.length}${truncated ? "+" : ""} files, ${testFileCount} test file(s), and ${ciWorkflows.length} CI workflow(s).`);
  }

  // 11. Preliminary functional capability signals (NOT final judgment — agent refines)
  const hasVerifyCommand =
    commands.verifyScripts.length > 0 ||
    commands.makefileTargets.includes("verify") ||
    commands.taskfileTasks.includes("verify") ||
    commands.justfileRecipes.includes("verify") ||
    Boolean(commands.packageScripts.verify);
  const hasAnyTestCommand =
    commands.makefileTargets.includes("test") ||
    commands.taskfileTasks.includes("test") ||
    commands.justfileRecipes.includes("test") ||
    Boolean(commands.packageScripts.test);

  const rootAgentDocs = agentInstructions.filter((a) => !a.path.includes("/") || a.path === ".github/copilot-instructions.md");
  const unlinkedMultipleAgentDocs =
    rootAgentDocs.length > 1 && rootAgentDocs.filter((a) => a.path !== "AGENTS.md").some((a) => !a.referencesAgentsMd);

  const preliminaryCapabilities = {
    context_routing:
      rootAgentDocs.length === 0
        ? "missing"
        : unlinkedMultipleAgentDocs
          ? "conflicting_or_duplicated"
          : rootAgentDocs.some((a) => a.lines > 120)
            ? "partial_bloated"
            : "implemented_or_partial",
    verify_command: hasVerifyCommand ? "implemented" : hasAnyTestCommand ? "partial" : "missing",
    automated_tests:
      protectedTestDirs.length > 0 || architectureTestDirs.length > 0
        ? "implemented_with_protected_layer"
        : testFileCount > 0
          ? "partial_no_protected_split"
          : "missing",
    ci_and_governance:
      ciWorkflows.length > 0 && codeownersFiles.length > 0
        ? "implemented_or_partial"
        : ciWorkflows.length > 0 || codeownersFiles.length > 0
          ? "partial"
          : "missing",
    pr_evidence_template: prTemplates.length > 0 ? "implemented_or_partial" : "missing",
    architecture_and_domain_docs:
      documentation.architectureDocs.length > 0 || documentation.domainDocs.length > 0 || documentation.adrs.length > 0
        ? "implemented_or_partial"
        : "missing",
    observability_and_runbooks: observabilityFound.size > 0 ? "partial_or_implemented" : "unknown_needs_review",
  };

  return {
    scannerVersion: "1.0.0",
    scannedAt: new Date().toISOString().slice(0, 10),
    repoRoot,
    verifiedFacts: {
      git,
      scale: {
        topLevelEntries,
        scannedFilesCount: files.length,
        scannedDirsCount: dirs.length,
        truncated,
        maxFilesLimit: maxFiles,
        topExtensions,
      },
      ecosystems: [...ecosystems].sort(),
      manifests,
      commands,
      agentInstructions,
      documentation,
      testing: {
        testFileCount,
        testDirs: testDirs.slice(0, 20),
        protectedTestDirs,
        architectureTestDirs,
      },
      ciAndGovernance: {
        ciPlatforms: [...ciPlatforms].sort(),
        ciWorkflows,
        codeownersFiles,
        prTemplates,
      },
      observabilityHints: [...observabilityFound].sort(),
      existingAdoptionPlan,
    },
    inferences: {
      archetype,
      archetypeEvidence,
      sensitiveAreaCandidates,
      preliminaryCapabilities,
    },
    unknownsRequiringJudgmentOrHumanInput: [
      "Critical business invariants not encoded in tests or contracts",
      "Team size, human approval policy, and whether solo or multi-engineer principal separation applies",
      "Protected vs. editable boundaries, compliance constraints, and acceptable adoption effort",
      "Production rollout constraints, feature-flag strategy, and behavioral signals",
    ],
  };
}

function formatSummary(report) {
  const vf = report.verifiedFacts;
  const inf = report.inferences;
  const lines = [
    `# Repository Scan Summary (${report.scannedAt})`,
    "",
    `- **Path:** \`${report.repoRoot}\``,
    `- **Git:** ${vf.git.isGitRepo ? `branch \`${vf.git.branch}\` @ \`${vf.git.headRevision}\` (host: ${vf.git.vcsHost}, dirty: ${vf.git.hasUncommittedChanges})` : "Not a git repository"}`,
    `- **Scale:** ${vf.scale.scannedFilesCount}${vf.scale.truncated ? "+" : ""} files scanned (${vf.scale.topLevelEntries.length} top-level entries)${vf.scale.truncated ? " [TRUNCATED — use scoped progressive discovery]" : ""}`,
    `- **Inferred archetype:** \`${inf.archetype}\` — ${inf.archetypeEvidence.join(" ")}`,
    `- **Ecosystems:** ${vf.ecosystems.length ? vf.ecosystems.join(", ") : "None detected"}`,
    `- **Agent instructions:** ${vf.agentInstructions.length ? vf.agentInstructions.map((a) => `${a.path} (${a.lines}L)`).join(", ") : "None"}`,
    `- **CI / CODEOWNERS / PR templates:** CI=${vf.ciAndGovernance.ciPlatforms.join(",") || "none"} | CODEOWNERS=${vf.ciAndGovernance.codeownersFiles.join(",") || "none"} | PR templates=${vf.ciAndGovernance.prTemplates.length}`,
    `- **Tests:** ${vf.testing.testFileCount} test file(s); protected dirs=${vf.testing.protectedTestDirs.length}; arch dirs=${vf.testing.architectureTestDirs.length}`,
    `- **Verify command signals:** scripts=${vf.commands.verifyScripts.join(",") || "none"} | make verify=${vf.commands.makefileTargets.includes("verify")} | task verify=${vf.commands.taskfileTasks.includes("verify")} | npm verify=${Boolean(vf.commands.packageScripts.verify)}`,
    `- **Existing adoption plan:** ${vf.existingAdoptionPlan.exists ? `${vf.existingAdoptionPlan.path} (${JSON.stringify(vf.existingAdoptionPlan.frontmatter || {})})` : "None"}`,
    "",
    "## Preliminary Capability Signals",
    ...Object.entries(inf.preliminaryCapabilities).map(([k, v]) => `- \`${k}\`: ${v}`),
    "",
    "## Candidate Sensitive / Critical Areas (verify with human)",
    ...(inf.sensitiveAreaCandidates.length
      ? inf.sensitiveAreaCandidates.map((s) => `- **${s.domain}:** ${s.samplePaths.join(", ")}`)
      : ["- None mechanically detected (confirm critical domains with owner)"]),
  ];
  return `${lines.join("\n")}\n`;
}

// Earlier Node 22 releases need a resolved entry path for symlinked temporary directories.
const isMain = import.meta.main ?? (process.argv[1] && (await realpath(process.argv[1]).catch(() => null)) === import.meta.filename);
if (isMain) {
  const args = process.argv.slice(2);
  let target = process.cwd();
  let maxFiles = 2500;
  let summary = false;

  for (const arg of args) {
    if (arg === "--summary") {
      summary = true;
    } else if (arg.startsWith("--max-files=")) {
      const parsed = Number.parseInt(arg.slice("--max-files=".length), 10);
      if (Number.isInteger(parsed) && parsed > 0) maxFiles = parsed;
    } else if (!arg.startsWith("-")) {
      target = arg;
    }
  }

  const report = await scanRepository(target, { maxFiles });
  process.stdout.write(summary ? formatSummary(report) : `${JSON.stringify(report, null, 2)}\n`);
}

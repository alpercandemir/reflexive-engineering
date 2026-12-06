import { access, readdir, readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "site/dist");

const expectedPages = [
  "index.html",
  "stages/foundation/index.html",
  "stages/intent/index.html",
  "stages/execute/index.html",
  "stages/verify/index.html",
  "stages/evolve/index.html",
  "walkthrough/index.html",
  "adoption/index.html",
  "case-study/index.html",
  "skills/index.html",
  "starter-kit/index.html",
];

const expectedTemplates = [
  "templates/README.md",
  "templates/intent-templates.md",
  "templates/adoption-plan-template.md",
  "templates/github/pull_request_template.md",
  "templates/github/workflows/protected-verify.yml",
  "templates/github/CODEOWNERS",
  "templates/github/ruleset-and-selftest.md",
  "templates/independent-verifier-prompt.md",
  "templates/reflexive-loop-cadence.md",
];

const expectedAssets = [
  "assets/handbook.css",
  "assets/mark.svg",
  "assets/ui.js",
  "assets/search.js",
  "assets/fonts/geist-latin.woff2",
  ".nojekyll",
];

const disallowedRepoFiles = [
  "reflexive-engineering-implementation-brief.md",
];

const disallowedCopyPatterns = [
  { pattern: /\b500-person\b/i, reason: "Unverified large-org scale claim" },
  { pattern: /\bforty services\b/i, reason: "Unverified regulated-org scale claim" },
  { pattern: /\bengineering operating model\b/i, reason: "Consulting jargon; use engineering playbook" },
  { pattern: /\bdurable substrate\b/i, reason: "Over-abstract jargon; use repo foundation" },
  { pattern: /\brevision-bound evidence packet\b/i, reason: "Over-abstract jargon; use commit-checked PR or PR proof" },
  { pattern: /\bundefined\b/, reason: "Possible broken template interpolation" },
];

const failures = [];
const fail = (scope, message) => failures.push(`[${scope}] ${message}`);

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function collectMarkdownFiles(dirPath) {
  const results = [];
  if (!(await exists(dirPath))) return results;
  const entries = await readdir(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectMarkdownFiles(full)));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      results.push(full);
    }
  }
  return results.sort();
}

// 1. Build site cleanly
try {
  execFileSync(process.execPath, [path.join(root, "site/build.mjs")], {
    cwd: root,
    stdio: "pipe",
  });
} catch (error) {
  const stderr = error.stderr ? String(error.stderr) : error.message;
  fail("build", `site/build.mjs failed:\n${stderr}`);
}

// 2. Check repository hygiene
for (const rel of disallowedRepoFiles) {
  if (await exists(path.join(root, rel))) {
    fail("repo", `Internal planning artifact should not live at repo root: ${rel}`);
  }
}

for (const asset of expectedAssets) {
  if (!(await exists(path.join(distDir, asset)))) {
    fail("assets", `Missing expected build artifact: site/dist/${asset}`);
  }
}

for (const tpl of expectedTemplates) {
  const full = path.join(root, tpl);
  if (!(await exists(full))) {
    fail("templates", `Missing expected starter template: ${tpl}`);
  } else {
    const content = await readFile(full, "utf8");
    if (content.trim().length < 50) {
      fail("templates", `Starter template looks unexpectedly empty: ${tpl}`);
    }
    for (const { pattern, reason } of disallowedCopyPatterns) {
      if (pattern.test(content)) {
        fail("templates", `${tpl} matched ${pattern} (${reason})`);
      }
    }
  }
}

// Verify templates/README.md relative links exist on disk
const templatesReadme = await readFile(path.join(root, "templates/README.md"), "utf8");
for (const match of templatesReadme.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
  const target = match[1].trim();
  if (target.startsWith("http://") || target.startsWith("https://") || target.startsWith("#")) continue;
  const cleanTarget = target.split("#")[0];
  if (!(await exists(path.join(root, "templates", cleanTarget)))) {
    fail("templates", `Broken link in templates/README.md: ${target}`);
  }
}

// Guardrails against known gate security regressions (captured from review feedback)
const gateWorkflow = await readFile(path.join(root, "templates/github/workflows/protected-verify.yml"), "utf8");
const gateWorkflowCode = gateWorkflow.replace(/^\s*#.*$/gm, "");
if (/\bpull_request_target\b/.test(gateWorkflowCode)) {
  fail("gate", "protected-verify.yml must not run untrusted PR code under pull_request_target");
}
if (/touched_protected\s*!=\s*['"]true['"]/.test(gateWorkflowCode)) {
  fail("gate", "protected-verify.yml must run main baseline overlay unconditionally, never skipped when protected paths change");
}
if (/approved-baseline-update/.test(gateWorkflowCode)) {
  fail("gate", "protected-verify.yml must not rely on spoofable PR labels as a security bypass");
}
if (!/rm -rf -- "\$\{path\}"/.test(gateWorkflowCode)) {
  fail("gate", "protected-verify.yml must remove PR-injected files before overlaying main baseline paths");
}
if (!/git rev-parse HEAD/.test(gateWorkflowCode)) {
  fail("gate", "protected-verify.yml must report the actual tested tree SHA (git rev-parse HEAD) alongside head.sha");
}

const prTemplate = await readFile(path.join(root, "templates/github/pull_request_template.md"), "utf8");
if (/Did this PR modify protected/i.test(prTemplate)) {
  fail("gate", "pull_request_template.md must not rely on self-reported protected-path checkboxes");
}
if (!/never unlocks auto-merge/i.test(prTemplate)) {
  fail("gate", "pull_request_template.md must explicitly state that self-selected risk tiers never unlock auto-merge");
}

const codeowners = await readFile(path.join(root, "templates/github/CODEOWNERS"), "utf8");
for (const docPath of ["/docs/architecture.md", "/docs/domain.md", "/docs/conventions.md"]) {
  if (!codeowners.includes(docPath)) {
    fail("gate", `CODEOWNERS must protect agent-routed doc ${docPath} as a Meta-change`);
  }
}

const foundationSrc = await readFile(path.join(root, "site/content/stages/foundation.mjs"), "utf8");
if (/\.ci\//.test(foundationSrc)) {
  fail("consistency", "foundation.mjs must use .github/ (not .ci/) to stay consistent with Starter Kit templates");
}
if (!foundationSrc.includes("tests/protected/")) {
  fail("consistency", "foundation.mjs must reference tests/protected/ to stay consistent with Starter Kit templates");
}

const walkthroughSrc = await readFile(path.join(root, "site/content/walkthrough.mjs"), "utf8");
if (/non-executable markdown under docs\/\s/i.test(walkthroughSrc)) {
  fail("gate", "walkthrough.mjs must not imply generic docs/ auto-merge; scope Low-risk auto-merge to external docs/public/");
}

// 3. Load built pages and collect IDs
const pageHtml = new Map();
const pageIds = new Map();

for (const rel of expectedPages) {
  const fullPath = path.join(distDir, rel);
  if (!(await exists(fullPath))) {
    fail("pages", `Missing expected page: site/dist/${rel}`);
    continue;
  }
  const html = await readFile(fullPath, "utf8");
  pageHtml.set(rel, html);

  const ids = new Set();
  for (const match of html.matchAll(/\bid="([^"]+)"/g)) {
    ids.add(match[1]);
  }
  pageIds.set(rel, ids);
}

function resolveTargetPage(fromRel, hrefPath) {
  const fromDir = path.posix.dirname(fromRel);
  const joined = path.posix.normalize(path.posix.join(fromDir, hrefPath));
  if (joined === "." || joined === "./" || joined === "") return "index.html";
  if (joined.endsWith("/")) return `${joined}index.html`;
  if (joined.endsWith(".html")) return joined;
  return `${joined}/index.html`;
}

// 4. Verify internal links, anchors, search index, and copy guardrails
let checkedLinks = 0;
let checkedSearchEntries = 0;

for (const [rel, html] of pageHtml.entries()) {
  // Check disallowed patterns on visible text + markup (excluding script JSON/code internals where needed)
  const withoutScripts = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  for (const { pattern, reason } of disallowedCopyPatterns) {
    if (pattern.test(withoutScripts)) {
      fail("copy", `${rel} matched ${pattern} (${reason})`);
    }
  }

  // Verify every internal href (HTML anchors and SVG links)
  for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const rawHref = match[1];
    if (
      rawHref.startsWith("http://") ||
      rawHref.startsWith("https://") ||
      rawHref.startsWith("mailto:") ||
      rawHref.startsWith("tel:")
    ) {
      continue;
    }

    checkedLinks += 1;
    const [hrefPath, fragment] = rawHref.split("#");
    const targetRel = hrefPath ? resolveTargetPage(rel, hrefPath) : rel;

    if (!pageHtml.has(targetRel)) {
      fail("links", `${rel}: broken internal link "${rawHref}" (resolved to ${targetRel})`);
      continue;
    }
    if (fragment && !pageIds.get(targetRel).has(fragment)) {
      fail("anchors", `${rel}: broken anchor "${rawHref}" (#${fragment} missing on ${targetRel})`);
    }
  }
}

// 5. Verify search index JSON and every search entry target
const indexHtml = pageHtml.get("index.html") || "";
const searchMatch = indexHtml.match(/<script type="application\/json" id="search-index">([\s\S]*?)<\/script>/);
if (!searchMatch) {
  fail("search", "Could not locate #search-index JSON block in index.html");
} else {
  try {
    const entries = JSON.parse(searchMatch[1]);
    if (!Array.isArray(entries) || entries.length === 0) {
      fail("search", "Search index is empty");
    } else {
      for (const entry of entries) {
        checkedSearchEntries += 1;
        const [hrefPath, fragment] = String(entry.href || "").split("#");
        const targetRel = hrefPath ? resolveTargetPage("index.html", hrefPath) : "index.html";
        if (!pageHtml.has(targetRel)) {
          fail("search", `Search entry "${entry.title}" points to missing page "${entry.href}"`);
        } else if (fragment && !pageIds.get(targetRel).has(fragment)) {
          fail("search", `Search entry "${entry.title}" points to missing anchor "#${fragment}" on ${targetRel}`);
        }
      }
    }
  } catch (error) {
    fail("search", `Failed to parse #search-index JSON: ${error.message}`);
  }
}

// 6. Verify README local relative links exist on disk
const readmePath = path.join(root, "README.md");
const readme = await readFile(readmePath, "utf8");
for (const { pattern, reason } of disallowedCopyPatterns) {
  if (pattern.test(readme)) {
    fail("readme", `README.md matched ${pattern} (${reason})`);
  }
}
for (const match of readme.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
  const target = match[1].trim();
  if (
    target.startsWith("http://") ||
    target.startsWith("https://") ||
    target.startsWith("#") ||
    target.startsWith("mailto:")
  ) {
    continue;
  }
  const cleanTarget = target.split("#")[0];
  if (!(await exists(path.join(root, cleanTarget)))) {
    fail("readme", `Broken local link in README.md: ${target}`);
  }
}

// 7. Verify markdown links and copy guardrails across docs/skills/, .agents/skills/, and .claude/skills/
const skillDocDirs = ["docs/skills", ".agents/skills", ".claude/skills"];
let checkedSkillDocs = 0;
let checkedSkillDocLinks = 0;

for (const relDir of skillDocDirs) {
  const mdFiles = await collectMarkdownFiles(path.join(root, relDir));
  for (const fullPath of mdFiles) {
    checkedSkillDocs += 1;
    const relPath = path.relative(root, fullPath);
    const content = await readFile(fullPath, "utf8");
    const withoutFences = content.replace(/```[\s\S]*?```/g, "");

    for (const { pattern, reason } of disallowedCopyPatterns) {
      if (pattern.test(withoutFences)) {
        fail("skill-docs", `${relPath} matched ${pattern} (${reason})`);
      }
    }

    for (const match of withoutFences.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = match[1].trim();
      if (
        target.startsWith("http://") ||
        target.startsWith("https://") ||
        target.startsWith("#") ||
        target.startsWith("mailto:")
      ) {
        continue;
      }
      checkedSkillDocLinks += 1;
      const cleanTarget = target.split("#")[0];
      const resolved = path.resolve(path.dirname(fullPath), cleanTarget);
      if (!(await exists(resolved))) {
        fail("skill-docs", `Broken local link in ${relPath}: ${target}`);
      }
    }
  }
}

// 8. Verify portable agent skills, adapters, change specs, and automated skill tests
try {
  execFileSync(process.execPath, [path.join(root, "scripts/validate-skills.mjs")], {
    cwd: root,
    stdio: "pipe",
  });
} catch (error) {
  const stderr = error.stderr ? String(error.stderr) : error.message;
  fail("skills", `scripts/validate-skills.mjs failed:\n${stderr}`);
}

try {
  execFileSync(process.execPath, ["--test", path.join(root, "tests/skills.test.mjs")], {
    cwd: root,
    stdio: "pipe",
  });
} catch (error) {
  const output = [error.stdout, error.stderr].filter(Boolean).map(String).join("\n") || error.message;
  fail("tests", `tests/skills.test.mjs failed:\n${output}`);
}

if (failures.length > 0) {
  console.error(`Verification failed with ${failures.length} issue(s):`);
  for (const item of failures) {
    console.error(`  - ${item}`);
  }
  process.exit(1);
}

console.log(
  `Verified ${pageHtml.size} pages, ${expectedTemplates.length} templates, ${checkedLinks} internal links/anchors, ${checkedSearchEntries} search entries, and ${checkedSkillDocs} skill docs (${checkedSkillDocLinks} local links).`,
);

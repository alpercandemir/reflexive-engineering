import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, realpath, rm, utimes, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stages } from "../site/content/stages/index.mjs";
import starterKit from "../site/content/starter-kit.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => readFile(path.join(root, file), "utf8");
const skillFiles = {
  "reflexive-init": ["scripts/scan-repo.mjs", "references/adoption-plan-format.md", "references/discovery-and-gaps.md"],
  "reflexive-setup": ["references/implementation-patterns.md"],
  "reflexive-doctor": ["scripts/doctor-check.mjs", "references/doctor-checks.md"],
};

function playbook() {
  const sections = [
    "# Reflexive Engineering",
    "Selected practices and the order cancellation example from each stage of the playbook.",
    "The inner loop checks small edits locally. The verification loop checks each commit against the original intent. The outer loop brings production outcomes back into tests and rollout decisions.",
  ];
  for (const stage of stages) {
    const { title, context, artifact, reading } = stage.example;
    sections.push(`## ${stage.num} · ${stage.title}`, stage.lede);
    for (const item of stage.mechanics) sections.push(`### ${item.title}`, item.text);
    sections.push(`### ${title}`, context, `\`\`\`text\n${artifact}\n\`\`\``, reading, "### Exit signal", stage.exit);
  }
  return sections.join("\n\n") + "\n";
}

// Agensi loads one skill folder plus the shared files. Never depend on a sibling folder.
function adaptSkill(source) {
  return source
    .replace(/^  playbook: https:.*$/m, "  playbook: ../../shared/playbook.md")
    .replaceAll(/\[\.\.\/reflexive-[a-z]+\/references\//g, "[references/")
    .replaceAll(/\]\((?:\.\.\/reflexive-[a-z]+|\.)\/(references|scripts)\//g, "](../../shared/$1/")
    .replaceAll(/<(?:doctor-)?skill-dir>\/scripts\//g, "<temporary-directory>/")
    .replace("`/reflexive-setup` (or `$reflexive-setup` in Codex)", "the pack’s `reflexive-setup` skill")
    .replace("`/reflexive-init`", "`reflexive-init`")
    .replace("## Workflow", `## Using this pack

Read the [playbook](../../shared/playbook.md) as needed. The [example plan](../../shared/example-plan.md) illustrates partial approval. Its decisions never authorize changes to this repository. Adapt [starter templates](../../shared/templates/README.md) only within approved scope.

For each Node.js command, fetch the named file from the pack's shared/scripts directory. Write it unchanged to a temporary directory outside the repository. Substitute the absolute temporary path in the command, run from the target repository root and remove the temporary file afterwards. If execution is unavailable, use the manual checks and report the limitation. Load another skill by name only when the user has requested that work and its approval conditions are met.

## Workflow`);
}

export async function packFiles() {
  const [title] = (await read("docs/agensi/listing.md")).split("\n");
  const files = new Map([
    ["README.md", `${title}

Start with reflexive-doctor for a read-only audit or reflexive-init for an adoption plan. Review the plan before using reflexive-setup. Only a human can approve changes. Use the [playbook](shared/playbook.md) and [templates](shared/templates/README.md) for reference.
`],
    ["shared/playbook.md", playbook()],
    ["shared/example-plan.md", await read("docs/skills/examples/04-conflicting-instructions-blocked/adoption-plan.md")],
  ]);
  for (const [skill, resources] of Object.entries(skillFiles)) {
    const source = `.agents/skills/${skill}`;
    files.set(`skills/${skill}/SKILL.md`, adaptSkill(await read(`${source}/SKILL.md`)));
    for (const file of resources) {
      if (files.has(`shared/${file}`)) throw new Error(`Duplicate resource: ${file}`);
      files.set(`shared/${file}`, await read(`${source}/${file}`));
    }
  }
  for (const file of ["templates/README.md", ...starterKit.items.map((item) => item.repoPath)]) {
    files.set(`shared/${file}`, await read(file));
  }
  for (const [name, body] of files) {
    if (!name.endsWith(".md")) continue;
    for (const [, link] of body.matchAll(/\]\(([^)]+)\)/g)) {
      const target = path.posix.join(path.posix.dirname(name), link.split("#")[0]);
      if (!target.startsWith("shared/") || !files.has(target)) throw new Error(`${name}: unresolved pack link ${link}`);
    }
  }
  return files;
}

async function build() {
  const files = await packFiles();
  const output = path.join(root, ".reflexive/scratch/agensi-pack/reflexive-engineering.zip");
  const stage = await mkdtemp(path.join(tmpdir(), "reflexive-pack-"));
  try {
    for (const [name, body] of files) {
      const filename = path.join(stage, name);
      await mkdir(path.dirname(filename), { recursive: true });
      await writeFile(filename, body);
      await utimes(filename, 946684800, 946684800);
      const bytes = Buffer.byteLength(body);
      if (name.endsWith(".mjs") && bytes > 20_000) {
        console.warn(`${name}: ${bytes} bytes total. Review against Agensi's 20 KB script logic guideline.`);
      }
    }
    // Always create a fresh archive. Updating an existing ZIP can retain obsolete files.
    const archive = execFileSync("zip", ["-X", "-q", "-", ...[...files.keys()].sort()], {
      cwd: stage, env: { ...process.env, TZ: "UTC", ZIPOPT: "" },
    });
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, archive);
    console.log(`Wrote ${output} (${files.size} files, ${archive.length} bytes)`);
  } finally {
    await rm(stage, { recursive: true, force: true });
  }
}

// Earlier Node 22 releases need a resolved entry path for symlinked temporary directories.
const isMain = import.meta.main ?? (process.argv[1] && (await realpath(process.argv[1]).catch(() => null)) === import.meta.filename);
if (isMain) await build();

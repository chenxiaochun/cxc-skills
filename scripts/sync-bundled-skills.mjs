#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { loadCatalog } from "./lib/catalog.mjs";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const SKILLS_DIR = path.join(REPO_ROOT, "skills");
const TEXT_FILE_PATTERN = /\.(md|mdx|txt|py|sh|cjs|mjs|js|ts|json|csv|html|css)$/i;

async function main() {
  const catalog = await loadCatalog();
  const localSkills = new Set(getLocalSkillNames(catalog));

  for (const source of catalog.sources) {
    if (source.local) {
      continue;
    }
    await syncRemoteSource(source, localSkills);
  }

  console.log("Bundled skills synced into skills/");
}

function getLocalSkillNames(catalog) {
  const names = [];
  for (const source of catalog.sources) {
    if (!source.local) {
      continue;
    }
    if (Array.isArray(source.skills)) {
      names.push(...source.skills);
    }
  }
  return names;
}

function resolveDestName(source, upstreamName) {
  const prefix = source.destPrefix ?? "";
  if (!prefix) {
    return upstreamName;
  }
  if (upstreamName.startsWith(prefix)) {
    return upstreamName;
  }
  return `${prefix}${upstreamName}`;
}

async function syncRemoteSource(source, localSkills) {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "cxc-skills-sync-"));
  const repoUrl = `https://github.com/${source.repo}.git`;
  const branch = source.branch ?? "main";

  console.log(`Syncing ${source.repo} (${branch})...`);

  const clone = spawnSync(
    "git",
    ["clone", "--depth", "1", "--branch", branch, repoUrl, tempDir],
    { stdio: "inherit" },
  );

  if (clone.status !== 0) {
    throw new Error(`Failed to clone ${source.repo}`);
  }

  const remoteSkillsRoot = path.join(tempDir, source.skillsPath ?? "skills");
  const entries = await fs.readdir(remoteSkillsRoot, { withFileTypes: true });
  const include = source.include ?? "*";
  const selected = include === "*"
    ? entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    : include;

  const prefix = source.bundlePrefix ?? "";
  const installed = new Set();
  const nameMap = new Map();

  for (const upstreamName of selected.sort()) {
    const destName = resolveDestName(source, upstreamName);
    nameMap.set(upstreamName, destName);

    if (localSkills.has(destName)) {
      console.warn(`warn: skip ${destName}, reserved for local skill`);
      continue;
    }

    const from = path.join(remoteSkillsRoot, upstreamName);
    const to = path.join(SKILLS_DIR, destName);

    try {
      await fs.access(path.join(from, "SKILL.md"));
    } catch {
      console.warn(`warn: skip ${upstreamName}, missing SKILL.md`);
      continue;
    }

    await fs.rm(to, { recursive: true, force: true });
    await copyDir(from, to);
    await rewriteSkillFrontmatter(to, destName);
    installed.add(destName);
    console.log(`  + ${destName}`);
  }

  for (const destName of installed) {
    const skillDir = path.join(SKILLS_DIR, destName);
    await applyPathRewrites(skillDir, source, nameMap);
  }

  if (prefix) {
    const existing = await fs.readdir(SKILLS_DIR, { withFileTypes: true });
    for (const entry of existing) {
      if (!entry.isDirectory() || !entry.name.startsWith(prefix)) {
        continue;
      }
      if (!installed.has(entry.name) && !localSkills.has(entry.name)) {
        await fs.rm(path.join(SKILLS_DIR, entry.name), { recursive: true, force: true });
        console.log(`  - ${entry.name}`);
      }
    }
  }

  await fs.rm(tempDir, { recursive: true, force: true });
}

async function rewriteSkillFrontmatter(skillDir, destName) {
  const skillPath = path.join(skillDir, "SKILL.md");
  let content = await fs.readFile(skillPath, "utf8");
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) {
    return;
  }

  const lines = match[1].split("\n");
  let replaced = false;
  const nextLines = lines.map((line) => {
    if (!line.startsWith("name:")) {
      return line;
    }
    replaced = true;
    return `name: ${destName}`;
  });

  if (!replaced) {
    nextLines.unshift(`name: ${destName}`);
  }

  content = content.replace(match[0], `---\n${nextLines.join("\n")}\n---`);
  await fs.writeFile(skillPath, content);
}

async function applyPathRewrites(skillDir, source, nameMap) {
  const replacements = buildPathReplacements(source, nameMap);
  if (replacements.length === 0) {
    return;
  }

  await walkFiles(skillDir, async (filePath) => {
    if (!TEXT_FILE_PATTERN.test(filePath)) {
      return;
    }

    let content = await fs.readFile(filePath, "utf8");
    let changed = false;

    for (const [from, to] of replacements) {
      if (!content.includes(from)) {
        continue;
      }
      content = content.split(from).join(to);
      changed = true;
    }

    if (changed) {
      await fs.writeFile(filePath, content);
    }
  });
}

function buildPathReplacements(source, nameMap) {
  const replacements = [];

  const mainDest = nameMap.get("ui-ux-pro-max");
  if (mainDest) {
    replacements.push([`skills/ui-ux-pro-max/`, `{baseDir}/`]);
  }

  for (const [upstreamName, destName] of nameMap.entries()) {
    replacements.push([`.claude/skills/${upstreamName}/`, `../${destName}/`]);
    replacements.push([`skills/${upstreamName}/`, `../${destName}/`]);
    replacements.push([`~/.claude/skills/${upstreamName}/`, `../${destName}/`]);
  }

  if (source.pathRewrites) {
    for (const rule of source.pathRewrites) {
      replacements.push([rule.from, rule.to]);
    }
  }

  return replacements;
}

async function walkFiles(dir, visitor) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walkFiles(fullPath, visitor);
    } else if (entry.isFile()) {
      await visitor(fullPath);
    }
  }
}

async function copyDir(from, to) {
  await fs.mkdir(to, { recursive: true });
  const entries = await fs.readdir(from, { withFileTypes: true });

  for (const entry of entries) {
    const sourcePath = path.join(from, entry.name);
    const targetPath = path.join(to, entry.name);

    if (entry.name === ".git") {
      continue;
    }

    if (entry.isDirectory()) {
      await copyDir(sourcePath, targetPath);
    } else if (entry.isFile()) {
      await fs.copyFile(sourcePath, targetPath);
    }
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});

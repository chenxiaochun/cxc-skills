#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { loadCatalog } from "./lib/catalog.mjs";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const SKILLS_DIR = path.join(REPO_ROOT, "skills");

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

  for (const skillName of selected.sort()) {
    if (localSkills.has(skillName)) {
      console.warn(`warn: skip ${skillName}, reserved for local skill`);
      continue;
    }

    const from = path.join(remoteSkillsRoot, skillName);
    const to = path.join(SKILLS_DIR, skillName);

    try {
      await fs.access(path.join(from, "SKILL.md"));
    } catch {
      console.warn(`warn: skip ${skillName}, missing SKILL.md`);
      continue;
    }

    await fs.rm(to, { recursive: true, force: true });
    await copyDir(from, to);
    installed.add(skillName);
    console.log(`  + ${skillName}`);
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

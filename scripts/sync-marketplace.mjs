#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const MARKETPLACE_PATH = path.join(REPO_ROOT, ".claude-plugin", "marketplace.json");
const SKILLS_DIR = path.join(REPO_ROOT, "skills");

async function main() {
  const marketplace = JSON.parse(await fs.readFile(MARKETPLACE_PATH, "utf8"));
  const skillNames = await listSkillDirs();
  const skillPaths = skillNames.map((name) => `./skills/${name}`).sort();

  if (!marketplace.plugins?.[0]) {
    throw new Error("marketplace.json must contain plugins[0]");
  }

  marketplace.plugins[0].skills = skillPaths;

  await fs.writeFile(MARKETPLACE_PATH, `${JSON.stringify(marketplace, null, 2)}\n`);
  console.log(`Synced ${skillPaths.length} skills to marketplace.json`);
}

async function listSkillDirs() {
  const entries = await fs.readdir(SKILLS_DIR, { withFileTypes: true });
  const skills = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith("_") || entry.name.startsWith(".")) {
      continue;
    }

    try {
      await fs.access(path.join(SKILLS_DIR, entry.name, "SKILL.md"));
      skills.push(entry.name);
    } catch {
      // skip
    }
  }

  return skills.sort();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});

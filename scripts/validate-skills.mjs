#!/usr/bin/env node

import fs from "node:fs/promises";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "..");
const SKILLS_DIR = path.join(REPO_ROOT, "skills");
const MARKETPLACE_PATH = path.join(REPO_ROOT, ".claude-plugin", "marketplace.json");

const NAME_PATTERN = /^[a-z0-9-]{1,64}$/;
const FRONTMATTER_PATTERN = /^---\n([\s\S]*?)\n---/;

async function main() {
  const errors = [];

  const skillDirs = await listSkillDirs();
  const marketplace = JSON.parse(await fs.readFile(MARKETPLACE_PATH, "utf8"));
  const registered = new Set(
    (marketplace.plugins?.[0]?.skills ?? []).map((entry) =>
      path.basename(String(entry).replace(/^\.\//, "")),
    ),
  );

  for (const skillName of skillDirs) {
    const skillDir = path.join(SKILLS_DIR, skillName);
    const skillPath = path.join(skillDir, "SKILL.md");

    let content;
    try {
      content = await fs.readFile(skillPath, "utf8");
    } catch {
      errors.push(`${skillName}: missing SKILL.md`);
      continue;
    }

    const frontmatter = parseFrontmatter(content);
    if (!frontmatter) {
      errors.push(`${skillName}: SKILL.md must start with YAML frontmatter`);
      continue;
    }

    const name = frontmatter.name?.trim();
    const description = frontmatter.description?.trim();

    if (!name || !NAME_PATTERN.test(name)) {
      errors.push(`${skillName}: invalid or missing frontmatter.name`);
    } else if (name !== skillName) {
      errors.push(`${skillName}: frontmatter.name (${name}) must match directory name`);
    }

    if (!description) {
      errors.push(`${skillName}: missing frontmatter.description`);
    } else if (description.length > 1024) {
      errors.push(`${skillName}: description exceeds 1024 characters`);
    }

    if (registered.has(skillName) && !registered.delete(skillName)) {
      // no-op; keep Set in sync
    }
  }

  for (const orphan of registered) {
    errors.push(`marketplace.json registers unknown skill: ${orphan}`);
  }

  if (errors.length > 0) {
    console.error("Skill validation failed:\n");
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log(`Skill validation passed (${skillDirs.length} skill director${skillDirs.length === 1 ? "y" : "ies"} checked).`);
}

async function listSkillDirs() {
  let entries;
  try {
    entries = await fs.readdir(SKILLS_DIR, { withFileTypes: true });
  } catch {
    return [];
  }

  return entries
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith("_"))
    .map((entry) => entry.name)
    .sort();
}

function parseFrontmatter(content) {
  const match = content.match(FRONTMATTER_PATTERN);
  if (!match) {
    return null;
  }

  const result = {};
  for (const line of match[1].split("\n")) {
    const separator = line.indexOf(":");
    if (separator === -1) {
      continue;
    }
    const key = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    result[key] = value;
  }
  return result;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});

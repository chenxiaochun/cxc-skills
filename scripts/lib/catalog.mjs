import fs from "node:fs/promises";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
const CATALOG_PATH = path.join(REPO_ROOT, "skills-catalog.json");
const LOCAL_SKILLS_DIR = path.join(REPO_ROOT, "skills");
const FRONTMATTER_PATTERN = /^---\n([\s\S]*?)\n---/;

export async function loadCatalog() {
  const raw = await fs.readFile(CATALOG_PATH, "utf8");
  return JSON.parse(raw);
}

export async function listAllSkills() {
  const catalog = await loadCatalog();
  const groups = [];

  for (const source of catalog.sources) {
    const skills = source.local
      ? await listLocalSkills()
      : await listRemoteSkills(source);

    groups.push({
      source,
      skills,
    });
  }

  return groups;
}

export async function findSkill(skillName) {
  const groups = await listAllSkills();
  const matches = [];

  for (const group of groups) {
    for (const skill of group.skills) {
      if (skill.name === skillName) {
        matches.push({ ...skill, source: group.source });
      }
    }
  }

  return matches;
}

async function listLocalSkills() {
  const entries = await readDirSafe(LOCAL_SKILLS_DIR);
  const skills = [];

  for (const entry of entries) {
    if (!entry.isDirectory() || entry.name.startsWith("_")) {
      continue;
    }

    const skillPath = path.join(LOCAL_SKILLS_DIR, entry.name, "SKILL.md");
    let content;
    try {
      content = await fs.readFile(skillPath, "utf8");
    } catch {
      continue;
    }

    const frontmatter = parseFrontmatter(content);
    skills.push({
      name: entry.name,
      description: parseDescription(content) || frontmatter?.description || "",
    });
  }

  return skills.sort((a, b) => a.name.localeCompare(b.name));
}

async function listRemoteSkills(source) {
  const skillsPath = source.skillsPath ?? "skills";
  const apiUrl = `https://api.github.com/repos/${source.repo}/contents/${skillsPath}?ref=${source.branch}`;
  const response = await fetch(apiUrl, {
    headers: { Accept: "application/vnd.github+json", "User-Agent": "cxc-skills" },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch ${source.repo} (${response.status})`);
  }

  const entries = await response.json();
  const dirs = entries.filter((entry) => entry.type === "dir");
  const skills = [];

  for (const dir of dirs) {
    const rawUrl = `https://raw.githubusercontent.com/${source.repo}/${source.branch}/${skillsPath}/${dir.name}/SKILL.md`;
    const skillResponse = await fetch(rawUrl, {
      headers: { "User-Agent": "cxc-skills" },
    });

    if (!skillResponse.ok) {
      continue;
    }

    const content = await skillResponse.text();
    const frontmatter = parseFrontmatter(content);
    skills.push({
      name: dir.name,
      description: frontmatter?.description ?? "",
    });
  }

  return skills.sort((a, b) => a.name.localeCompare(b.name));
}

async function readDirSafe(dirPath) {
  try {
    return await fs.readdir(dirPath, { withFileTypes: true });
  } catch {
    return [];
  }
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
    let value = line.slice(separator + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"'))
      || (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    result[key] = value;
  }
  return result;
}

function parseDescription(content) {
  const match = content.match(FRONTMATTER_PATTERN);
  if (!match) {
    return "";
  }

  const block = match[1];
  const folded = block.match(/^description:\s*>\-?\s*\n((?:  .+\n?)+)/m);
  if (folded) {
    return folded[1].replace(/^  /gm, "").replace(/\s+/g, " ").trim();
  }

  const inline = block.match(/^description:\s*(.+)$/m);
  if (!inline) {
    return "";
  }

  return inline[1].trim().replace(/^["']|["']$/g, "");
}

#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import { findSkill, listAllSkills } from "./lib/catalog.mjs";

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const skillNames = options.skills.length > 0
    ? options.skills
    : options.interactive
      ? await promptSkills()
      : [];

  if (skillNames.length === 0) {
    printUsage();
    process.exit(1);
  }

  for (const skillName of skillNames) {
    await installSkill(skillName, options);
  }
}

async function installSkill(skillName, options) {
  const matches = await findSkill(skillName);

  if (matches.length === 0) {
    throw new Error(`Unknown skill: ${skillName}. Run: npm run skills:list`);
  }

  if (matches.length > 1) {
    throw new Error(`Ambiguous skill name: ${skillName}`);
  }

  const match = matches[0];
  const source = match.source;
  const args = [
    "skills",
    "add",
    source.repo,
    "-s",
    skillName,
    "-y",
  ];

  if (options.global) {
    args.push("-g");
  }

  for (const agent of options.agents) {
    args.push("-a", agent);
  }

  if (options.copy) {
    args.push("--copy");
  }

  console.log(`\n→ Installing ${skillName} from ${source.repo}`);
  const result = spawnSync("npx", args, { stdio: "inherit" });

  if (result.status !== 0) {
    throw new Error(`Failed to install ${skillName}`);
  }
}

async function promptSkills() {
  const groups = await listAllSkills();
  const indexed = [];

  console.log("\n可选 Skills：\n");

  let index = 1;
  for (const group of groups) {
    console.log(`${group.source.label} (${group.source.repo})`);
    for (const skill of group.skills) {
      indexed.push(skill.name);
      const description = skill.description
        ? skill.description.replace(/\s+/g, " ").slice(0, 80)
        : "";
      console.log(`  ${String(index).padStart(2, " ")}. ${skill.name}${description ? ` — ${description}` : ""}`);
      index += 1;
    }
    console.log("");
  }

  const rl = readline.createInterface({ input, output });
  const answer = await rl.question("输入编号（多个用逗号分隔），或 skill 名称：");
  rl.close();

  const tokens = answer
    .split(/[,\s]+/)
    .map((token) => token.trim())
    .filter(Boolean);

  const selected = [];
  for (const token of tokens) {
    if (/^\d+$/.test(token)) {
      const skillName = indexed[Number(token) - 1];
      if (!skillName) {
        throw new Error(`Invalid index: ${token}`);
      }
      selected.push(skillName);
      continue;
    }
    selected.push(token);
  }

  return selected;
}

function parseArgs(argv) {
  const options = {
    skills: [],
    agents: [],
    global: false,
    copy: false,
    interactive: true,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];

    if (arg === "-g" || arg === "--global") {
      options.global = true;
      continue;
    }
    if (arg === "--copy") {
      options.copy = true;
      continue;
    }
    if (arg === "-a" || arg === "--agent") {
      options.agents.push(argv[index + 1] ?? "");
      index += 1;
      continue;
    }
    if (arg === "-h" || arg === "--help") {
      printUsage();
      process.exit(0);
    }
    if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    }

    options.interactive = false;
    options.skills.push(arg);
  }

  return options;
}

function printUsage() {
  console.log(`Usage:
  npm run skills:list
  npm run skills:install
  npm run skills:install -- merge-to-test baoyu-image-gen
  npm run skills:install -- -g -a cursor baoyu-xhs-images

Installs each skill from its upstream repository via \`npx skills add\`.
Remote skill lists are fetched live from GitHub (no submodule).`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});

#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scriptsDir = path.join(repoRoot, "scripts");

const [command = "install", ...rest] = process.argv.slice(2);

if (command === "list" || command === "ls") {
  run("list-skills.mjs");
} else if (command === "install" || command === "add" || command === "i") {
  run("install-skills.mjs", rest);
} else if (command === "help" || command === "-h" || command === "--help") {
  printHelp();
} else {
  run("install-skills.mjs", [command, ...rest]);
}

function run(scriptName, args = []) {
  const result = spawnSync(process.execPath, [path.join(scriptsDir, scriptName), ...args], {
    stdio: "inherit",
    cwd: repoRoot,
  });
  process.exit(result.status ?? 1);
}

function printHelp() {
  console.log(`cxc-skills — 自有 + 宝玉 skill 统一安装入口

用法:
  npx github:chenxiaochun/cxc-skills              交互式安装
  npx github:chenxiaochun/cxc-skills list         列出全部 skill（含宝玉，实时读 GitHub）
  npx github:chenxiaochun/cxc-skills install -- baoyu-image-gen merge-to-test

说明:
  npx skills add chenxiaochun/cxc-skills 只会发现本仓库内的 SKILL.md，
  不会自动列出宝玉 skill。请用本命令代替。

示例:
  npx github:chenxiaochun/cxc-skills install -- -g -a cursor baoyu-xhs-images`);
}

#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import path from "node:path";

const repoRoot = path.resolve(import.meta.dirname, "..");
const hooksPath = path.join(repoRoot, ".githooks");

const result = spawnSync("git", ["config", "core.hooksPath", hooksPath], {
  cwd: repoRoot,
  stdio: "inherit",
});

if (result.status !== 0) {
  console.error("Failed to configure core.hooksPath");
  process.exit(1);
}

console.log(`Configured git hooks path: ${hooksPath}`);

#!/usr/bin/env node

import { listAllSkills } from "./lib/catalog.mjs";

async function main() {
  const groups = await listAllSkills();

  for (const group of groups) {
    const { source, skills } = group;
    console.log(`\n${source.label} (${source.repo})`);
    console.log("-".repeat(60));

    for (const skill of skills) {
      const description = skill.description
        ? skill.description.replace(/\s+/g, " ").slice(0, 100)
        : "(no description)";
      console.log(`  ${skill.name}`);
      console.log(`    ${description}${skill.description?.length > 100 ? "…" : ""}`);
    }
  }

  const total = groups.reduce((sum, group) => sum + group.skills.length, 0);
  console.log(`\n共 ${total} 个 skill。安装示例：`);
  console.log("  npm run skills:install -- merge-to-test");
  console.log("  npm run skills:install -- baoyu-image-gen");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});

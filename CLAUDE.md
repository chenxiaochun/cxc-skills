# CLAUDE.md

Personal Agent Skills marketplace. Version: **0.4.0**.

## Architecture

| Path | Purpose |
|------|---------|
| `skills/` | All installable skills (local + bundled baoyu-*) |
| `skills-catalog.json` | Defines owned skills and upstream sync sources |
| `.claude-plugin/marketplace.json` | Plugin registry for `npx skills add` |
| `scripts/sync-bundled-skills.mjs` | Pull upstream skills into `skills/` |
| `scripts/sync-marketplace.mjs` | Regenerate marketplace.json from `skills/` |

Install for end users:

```bash
npx skills add chenxiaochun/cxc-skills
```

## Adding a Local Skill

1. Copy `docs/skill-template` → `skills/<name>`
2. Add name to `skills-catalog.json` → `sources[cxc].skills`
3. Run `npm run sync:marketplace && npm run validate`

## Syncing Baoyu Skills

```bash
npm run sync:skills
```

Copies from `JimLiu/baoyu-skills` into `skills/baoyu-*`.

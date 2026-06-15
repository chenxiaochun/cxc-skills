# CLAUDE.md

Personal Agent Skills marketplace. Version: **0.4.0**.

**Integration model**: [docs/integration.md](docs/integration.md) — bundle sync from upstream into `skills/` for unified `npx skills add`.

## Architecture

| Path | Purpose |
|------|---------|
| `skills/` | All installable skills (owned + bundled `baoyu-*`) |
| `skills-catalog.json` | Owned skill list + upstream sync sources |
| `.claude-plugin/marketplace.json` | Generated plugin registry |
| `scripts/sync-bundled-skills.mjs` | Pull upstream into `skills/` |
| `scripts/sync-marketplace.mjs` | Regenerate marketplace from `skills/` |

## End users

```bash
npx skills add chenxiaochun/cxc-skills
```

## Maintainers

| Task | Command |
|------|---------|
| Sync baoyu skills | `npm run sync:skills` |
| Add owned skill | Edit catalog → `npm run sync:marketplace` → `npm run validate` |
| Validate | `npm run validate` |

Do not hand-edit `marketplace.json` skills array. Do not edit `skills/baoyu-*` (overwritten on sync).

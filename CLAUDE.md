# CLAUDE.md

Personal Agent Skills marketplace. Version: **0.3.0**.

## Architecture

| Path | Purpose |
|------|---------|
| `skills/` | Local skill directories owned by this repo |
| `skills-catalog.json` | Remote skill sources (repo + branch), fetched at install time |
| `.claude-plugin/marketplace.json` | Plugin marketplace for **local skills only** |
| `scripts/list-skills.mjs` | List local + remote skills (live GitHub fetch) |
| `scripts/install-skills.mjs` | Install selected skills from upstream via `npx skills add` |

Third-party skills (e.g. baoyu-skills) are **not vendored**. Install them from their upstream repo on demand.

## Adding a Local Skill

1. Copy `docs/skill-template` → `skills/<name>`
2. Edit `SKILL.md` frontmatter and body
3. Register `./skills/<name>` in `.claude-plugin/marketplace.json`
4. Run `npm run validate`

## Installing Skills

```bash
npm run skills:list
npm run skills:install -- baoyu-image-gen
npm run skills:install -- merge-to-test
```

See [docs/install-skills.md](docs/install-skills.md).

## Validation

```bash
npm run validate
```

Validates local `skills/*` and marketplace registration only.

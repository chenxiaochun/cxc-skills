# CLAUDE.md

Personal Agent Skills marketplace. Version: **0.1.0**.

## Architecture

| Path | Purpose |
|------|---------|
| `skills/` | Individual skill directories |
| `.claude-plugin/marketplace.json` | Plugin marketplace metadata and skill registration |
| `docs/creating-skills.md` | Authoring guide for new skills |
| `scripts/validate-skills.mjs` | Validates SKILL.md frontmatter and marketplace registration |

Each skill is self-contained: `SKILL.md` plus optional `scripts/`, `references/`, `prompts/`.

## Adding a Skill

1. Copy `skills/_template` → `skills/<name>`
2. Edit `SKILL.md` frontmatter and body
3. Register `./skills/<name>` in `.claude-plugin/marketplace.json`
4. Run `npm run validate`

## Skill Self-Containment

- Never link from `SKILL.md` to files outside the skill directory
- Shared repo docs (`docs/`, `CLAUDE.md`) are for authors only, not for runtime skill loading

## Validation

```bash
npm run validate
```

Checks:
- Each `skills/<name>` directory has valid `SKILL.md` frontmatter
- `name` matches directory name
- Marketplace entries point to existing skills

## Release Checklist

When publishing a new version:

1. Bump `metadata.version` in `.claude-plugin/marketplace.json`
2. Update `README.md` / `README.zh.md` skill list
3. Run `npm run validate`

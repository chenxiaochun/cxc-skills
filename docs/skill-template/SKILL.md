---
name: _template
description: Template only — copy this directory to create a new skill. Do not register in marketplace.json.
---

# Skill Template

Copy this directory when creating a new skill:

```bash
cp -R docs/skill-template skills/your-skill-name
```

Then:

1. Rename the directory to `<name>` (lowercase, hyphens only)
2. Update `SKILL.md` frontmatter (`name`, `description`, optional `version`)
3. Replace this body with your workflow instructions
4. Add optional `scripts/`, `references/`, `prompts/` as needed
5. Register the skill in `.claude-plugin/marketplace.json`

## Recommended SKILL.md Structure

```markdown
---
name: your-skill-name
description: Third-person description of what it does and when to use it.
version: 0.1.0
---

# Your Skill Title

Brief intro.

## Workflow

1. Step one
2. Step two

## Examples

Concrete usage examples.
```

## Optional Directories

| Directory | Purpose |
|-----------|---------|
| `scripts/` | Executable helpers (TypeScript, Python, shell, etc.) |
| `references/` | Detailed docs loaded on demand |
| `prompts/` | Reusable prompt templates |

See [docs/creating-skills.md](../../docs/creating-skills.md) for full authoring guide.

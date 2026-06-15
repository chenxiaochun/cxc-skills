# cxc-skills

English | [中文](./README.zh.md)

Personal Agent Skills collection for Claude Code, Cursor, Codex, and other AI agents.

## Prerequisites

- Node.js 18+ (for validation scripts)
- An AI agent that supports Skills / plugin marketplaces

## Installation

> **Tip**: Install only the skills you actually need. Loading every skill adds context overhead on every agent run.

### Quick Install

```bash
npx skills add <your-github-username>/cxc-skills
```

Replace `<your-github-username>` with your GitHub username after pushing this repo.

### Register as Plugin Marketplace (Claude Code)

```bash
/plugin marketplace add <your-github-username>/cxc-skills
/plugin install cxc-skills@cxc-skills
```

### Install to Cursor

Copy or symlink individual skill directories into `~/.cursor/skills/`:

```bash
ln -s "$(pwd)/skills/my-skill" ~/.cursor/skills/my-skill
```

Or install the whole repo and let Cursor discover skills from the configured skills path.

## Available Skills

| Skill | Description |
|-------|-------------|
| **merge-to-test** | 当前分支合并到 test 并 push，然后切回 |

## Development

### Create a New Skill

```bash
cp -R skills/_template skills/my-skill
# Edit skills/my-skill/SKILL.md
# Register in .claude-plugin/marketplace.json
npm run validate
```

See [docs/creating-skills.md](./docs/creating-skills.md) for the full authoring guide.

### Validate

```bash
npm run validate
```

### Git Hooks (optional)

```bash
npm run hooks:install
```

Enables a pre-push hook that runs skill validation automatically.

## Repository Structure

```
cxc-skills/
├── .claude-plugin/marketplace.json   # Plugin marketplace config
├── skills/                           # Skill directories
│   └── _template/                    # Copy this to create new skills
├── docs/creating-skills.md           # Authoring guide
├── scripts/validate-skills.mjs       # Validation script
├── CLAUDE.md                         # Repo guidance for agents
└── README.md
```

## License

MIT

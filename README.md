# cxc-skills

English | [中文](./README.zh.md)

Personal Agent Skills collection for Claude Code, Cursor, Codex, and other AI agents.

Local skills live in this repo. Third-party skills (e.g. baoyu-skills) are **fetched from upstream at install time** — no copy, no submodule.

## Prerequisites

- Node.js 18+
- Network access (for live remote skill listing)

## List Available Skills

```bash
git clone git@github.com:chenxiaochun/cxc-skills.git
cd cxc-skills
npm run skills:list
```

Shows local skills plus baoyu-skills fetched live from GitHub.

## Install

```bash
# Interactive
npm run skills:install

# Install from this repo
npm run skills:install -- merge-to-test

# Install from baoyu-skills upstream
npm run skills:install -- baoyu-image-gen
```

See [docs/install-skills.md](./docs/install-skills.md).

## Local Skills

| Skill | Description |
|-------|-------------|
| **merge-to-test** | Merge current branch to test, push, switch back |

## License

MIT

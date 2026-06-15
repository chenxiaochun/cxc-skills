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

> **Note:** `npx skills add chenxiaochun/cxc-skills` only discovers skills inside this repo (`merge-to-test`). Baoyu skills are **not** included. Use the unified entry below.

### Recommended (local + baoyu)

```bash
npx github:chenxiaochun/cxc-skills list
npx github:chenxiaochun/cxc-skills
npx github:chenxiaochun/cxc-skills install -- baoyu-image-gen merge-to-test
```

### Local skills only

```bash
npx skills add chenxiaochun/cxc-skills -s merge-to-test -y
```

### Baoyu skills only (upstream)

```bash
npx skills add JimLiu/baoyu-skills -s baoyu-image-gen -y
```

See [docs/install-skills.md](./docs/install-skills.md).

## Local Skills

| Skill | Description |
|-------|-------------|
| **merge-to-test** | Merge current branch to test, push, switch back |

## License

MIT

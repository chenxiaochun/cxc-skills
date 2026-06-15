# cxc-skills

[English](./README.md) | 中文

个人 Agent Skills 技能集，适用于 Claude Code、Cursor、Codex 等 AI Agent。

自有 skill 放在本仓库；第三方 skill（如宝玉 baoyu-skills）**安装时从上游仓库实时拉取**，不复制、不用 submodule。

## 前置要求

- Node.js 18+
- 网络（列出/安装远程 skill 时需访问 GitHub）

## 列出所有可选 Skill

```bash
git clone git@github.com:chenxiaochun/cxc-skills.git
cd cxc-skills
npm run skills:list
```

会显示：

- **自有**：`skills/merge-to-test` 等
- **宝玉**：实时从 `JimLiu/baoyu-skills` 读取 skill 列表与描述

## 安装

> **注意**：`npx skills add chenxiaochun/cxc-skills` 只会列出本仓库内的 skill（目前只有 `merge-to-test`），**不会**显示宝玉 skill。宝玉 skill 需用下面的统一入口安装。

### 推荐：统一入口（自有 + 宝玉）

```bash
# 列出全部（宝玉 skill 实时从 GitHub 读取）
npx github:chenxiaochun/cxc-skills list

# 交互式安装
npx github:chenxiaochun/cxc-skills

# 直接安装
npx github:chenxiaochun/cxc-skills install -- baoyu-image-gen merge-to-test
```

克隆仓库后也可用：

```bash
npm run skills:list
npm run skills:install
```

### 仅安装本仓库 skill

```bash
npx skills add chenxiaochun/cxc-skills -s merge-to-test -y
```

### 仅安装宝玉 skill（直接从上游）

```bash
npx skills add JimLiu/baoyu-skills -s baoyu-image-gen -y
```

## 自有 Skills

| Skill | 说明 |
|-------|------|
| **merge-to-test** | 当前分支合并到 test 并 push，然后切回 |

## 开发

```bash
cp -R docs/skill-template skills/my-skill
# 编辑 SKILL.md，注册到 .claude-plugin/marketplace.json
npm run validate
```

## 仓库结构

```
cxc-skills/
├── skills/                    # 自有 skill
├── skills-catalog.json        # 远程 skill 来源配置
├── scripts/
│   ├── list-skills.mjs        # 实时列出本地 + 远程
│   └── install-skills.mjs     # 从上游仓库安装
└── docs/install-skills.md
```

## License

MIT

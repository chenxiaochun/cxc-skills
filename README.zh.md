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

### 交互式

```bash
npm run skills:install
```

### 指定 skill 名称

```bash
# 自有 skill → 从 chenxiaochun/cxc-skills 安装
npm run skills:install -- merge-to-test

# 宝玉 skill → 从 JimLiu/baoyu-skills 安装
npm run skills:install -- baoyu-image-gen

# 全局 + 指定 Cursor
npm run skills:install -- -g -a cursor baoyu-xhs-images
```

详见 [docs/install-skills.md](./docs/install-skills.md)。

## 自有 Skills

| Skill | 说明 |
|-------|------|
| **merge-to-test** | 当前分支合并到 test 并 push，然后切回 |

## 开发

```bash
cp -R skills/_template skills/my-skill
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

# cxc-skills

[English](./README.md) | 中文

个人 Agent Skills 技能集，适用于 Claude Code、Cursor、Codex 等 AI Agent。

## 前置要求

- Node.js 18+（用于校验脚本）
- 支持 Skills / 插件市场的 AI Agent

## 安装

> **提示**：按需安装你真正会用到的 skill，不要一次性全装 —— 每个 skill 都会在 Agent 每次运行时占用额外上下文。

### 快速安装

```bash
npx skills add <your-github-username>/cxc-skills
```

推送仓库到 GitHub 后，将 `<your-github-username>` 替换为你的 GitHub 用户名。

### 注册插件市场（Claude Code）

```bash
/plugin marketplace add <your-github-username>/cxc-skills
/plugin install cxc-skills@cxc-skills
```

### 安装到 Cursor

将单个 skill 目录复制或软链接到 `~/.cursor/skills/`：

```bash
ln -s "$(pwd)/skills/my-skill" ~/.cursor/skills/my-skill
```

## 已有 Skills

| Skill | 说明 |
|-------|------|
| **merge-to-test** | 当前分支合并到 test 并 push，然后切回 |

## 开发

### 创建新 Skill

```bash
cp -R skills/_template skills/my-skill
# 编辑 skills/my-skill/SKILL.md
# 在 .claude-plugin/marketplace.json 中注册
npm run validate
```

完整编写指南见 [docs/creating-skills.md](./docs/creating-skills.md)。

### 校验

```bash
npm run validate
```

### Git Hooks（可选）

```bash
npm run hooks:install
```

启用 pre-push 钩子，推送前自动校验 skill 格式。

## 仓库结构

```
cxc-skills/
├── .claude-plugin/marketplace.json   # 插件市场配置
├── skills/                           # skill 目录
│   └── _template/                    # 复制此目录创建新 skill
├── docs/creating-skills.md           # 编写指南
├── scripts/validate-skills.mjs       # 校验脚本
├── CLAUDE.md                         # Agent 仓库指引
└── README.zh.md
```

## License

MIT

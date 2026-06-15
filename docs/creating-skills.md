# Creating New Skills

编写 **自有 skill**。宝玉等第三方 skill 通过 [integration.md](./integration.md) 中的同步合入方式集成，不在此文档维护。

## 命名规范

| 规则 | 说明 |
|------|------|
| 目录名 | 与 `SKILL.md` 中 `name` 字段完全一致 |
| `name` | 最多 64 字符，仅小写字母、数字、连字符 |
| `description` | 最多 1024 字符，第三人称，包含「做什么 + 何时使用」 |
| 前缀 | **不要** 使用 `baoyu-`（预留给上游同步 skill） |

## 快速开始

```bash
# 1. 从模板复制
cp -R docs/skill-template skills/my-skill

# 2. 编辑 SKILL.md

# 3. 登记到 skills-catalog.json（sources[cxc].skills）

# 4. 刷新 marketplace 并校验
npm run sync:marketplace
npm run validate
```

## SKILL.md Frontmatter 模板

```yaml
---
name: my-skill
description: Does X for Y workflows. Use when the user asks for "keyword-a", "keyword-b".
version: 0.1.0
---
```

## 目录结构

```
skills/my-skill/
├── SKILL.md              # 必需：主指令文件（建议 < 500 行）
├── references/           # 可选：按需加载的详细文档
├── prompts/              # 可选：提示词模板
└── scripts/              # 可选：可执行脚本
```

## 注册到插件市场

**不要手改** `.claude-plugin/marketplace.json` 的 `skills` 数组。

1. 在 [skills-catalog.json](../skills-catalog.json) 的 `sources[cxc].skills` 中加入 skill 名
2. 运行 `npm run sync:marketplace` 自动生成 marketplace 条目

发布时手动 bump `marketplace.json` 的 `metadata.version`。

## 编写 Description

**必须使用第三人称**：

```yaml
# Good
description: Generates weekly reports from git activity. Use when the user asks for "weekly report" or "git summary".

# Bad
description: I can help you generate weekly reports
```

## 渐进式披露

- 核心流程放在 `SKILL.md`
- 详细 API、样式表、示例放到 `references/`
- 从 `SKILL.md` 只链接一层深度的文件

## 用户扩展（EXTEND.md，可选）

| 优先级 | 路径 | 作用域 |
|--------|------|--------|
| 1 | `.cxc-skills/<skill-name>/EXTEND.md` | 项目 |
| 2 | `$HOME/.cxc-skills/<skill-name>/EXTEND.md` | 用户 |

## 发布前检查

```bash
npm run sync:marketplace
npm run validate
npm run hooks:install   # 可选：启用 pre-push 校验
```

## 相关文档

- [Skill 集成方式](./integration.md) — 自有 + 第三方 skill 的整体集成模型
- [安装 Skills](./install-skills.md) — 用户安装说明
- [Agent Skills 最佳实践](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)

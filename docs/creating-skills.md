# Creating New Skills

本仓库采用 **单插件 + 多 skill 目录** 的结构。

## 命名规范

| 规则 | 说明 |
|------|------|
| 目录名 | 与 `SKILL.md` 中 `name` 字段完全一致 |
| `name` | 最多 64 字符，仅小写字母、数字、连字符 |
| `description` | 最多 1024 字符，第三人称，包含「做什么 + 何时使用」 |

## 快速开始

```bash
# 1. 从模板复制
cp -R docs/skill-template skills/my-skill

# 2. 编辑 SKILL.md
# 3. 注册到 marketplace
# 4. 校验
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

## 注册 Skill

编辑 `.claude-plugin/marketplace.json`，在 `plugins[0].skills` 数组中添加路径：

```json
"skills": [
  "./skills/my-skill"
]
```

同时更新 `metadata.version`（semver）。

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

如需支持项目级/用户级配置，可在 skill 中约定 EXTEND.md 加载顺序：

| 优先级 | 路径 | 作用域 |
|--------|------|--------|
| 1 | `.cxc-skills/<skill-name>/EXTEND.md` | 项目 |
| 2 | `$HOME/.cxc-skills/<skill-name>/EXTEND.md` | 用户 |

## 发布前检查

```bash
npm run validate
npm run hooks:install   # 可选：启用 pre-push 校验
```

## 参考

- [Agent Skills 最佳实践](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)

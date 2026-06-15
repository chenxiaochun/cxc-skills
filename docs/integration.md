# Skill 集成方式

本文档描述 **cxc-skills** 如何把自有 skill 与第三方 skill（如宝玉 baoyu-skills）集成到同一仓库，并使用户通过 **一条命令** 完成安装。

## 设计目标

| 目标 | 说明 |
|------|------|
| 一条命令安装 | 用户只需 `npx skills add chenxiaochun/cxc-skills`，无需再跑别的仓库 |
| 不区分来源 | 安装界面统一列出所有 skill，用户不必关心是自有还是宝玉 |
| 上游可更新 | 宝玉、UI/UX Pro Max 等由各自上游维护，本仓库通过同步脚本跟进 |
| 自有 skill 可扩展 | 在 `skills/` 中维护自有 skill，与同步来的 skill 共存 |

## 为什么采用「同步合入」？

官方 `npx skills add` 的工作方式：

1. `git clone` 目标仓库
2. 扫描仓库内所有 `SKILL.md`
3. 把选中的 skill 目录安装到 Agent（如 `~/.cursor/skills/`）

它 **不会** 读取 `skills-catalog.json`，也 **不会** 在安装时去别的 GitHub 仓库拉 skill。

因此若要坚持 `npx skills add chenxiaochun/cxc-skills` 一条命令装全部，第三方 skill **必须以文件形式存在于本仓库的 `skills/` 目录中**。

### 曾考虑、未采用的方案

| 方案 | 问题 |
|------|------|
| git submodule | `skills add` 默认不 `--recurse-submodules`，clone 后 `vendor/` 为空 |
| 安装时实时拉取（`skills-catalog` + 自定义 install 脚本） | 无法用 `npx skills add` 统一列出与安装 |
| 仅文档指引用户分别安装两个仓库 | 不符合「一条命令、不区分来源」 |

### 当前方案：Bundle Sync（同步合入）

维护者定期（或按需）把上游 skill **同步复制** 到 `skills/`（宝玉为 `baoyu-*`，UI/UX 为 `uiux-*`）。对用户来说仍是安装一个仓库；对维护者来说上游有独立更新路径。

```
JimLiu/baoyu-skills (上游)
        │
        │  npm run sync:skills  (shallow clone + 复制)
        ▼
nextlevelbuilder/ui-ux-pro-max-skill (上游)
        │
        │  npm run sync:skills
        ▼
chenxiaochun/cxc-skills/skills/
        ├── merge-to-test/          ← 自有（catalog 声明，不被同步覆盖）
        ├── baoyu-image-gen/        ← 宝玉同步合入
        ├── baoyu-xhs-images/
        ├── uiux-ui-ux-pro-max/     ← UI/UX Pro Max 同步合入
        ├── uiux-design/
        └── ...
        │
        │  npx skills add chenxiaochun/cxc-skills
        ▼
~/.cursor/skills/  (或项目 .cursor/skills/)
```

## 核心文件

| 文件 | 作用 |
|------|------|
| [skills-catalog.json](../skills-catalog.json) | 声明「自有 skill 名单」与「上游同步源」 |
| [skills/](../skills/) | 所有可安装 skill 的实体目录（自有 + 已同步） |
| [.claude-plugin/marketplace.json](../.claude-plugin/marketplace.json) | Claude Code / `skills add` 插件注册表（由脚本生成） |
| [scripts/sync-bundled-skills.mjs](../scripts/sync-bundled-skills.mjs) | 从上游拉取 skill 写入 `skills/` |
| [scripts/sync-marketplace.mjs](../scripts/sync-marketplace.mjs) | 根据 `skills/` 目录刷新 `marketplace.json` |
| [scripts/validate-skills.mjs](../scripts/validate-skills.mjs) | 校验 `SKILL.md` 与 marketplace 一致性 |

## skills-catalog.json 约定

```json
{
  "sources": [
    {
      "id": "cxc",
      "label": "自有 Skills",
      "local": true,
      "skills": ["merge-to-test"]
    },
    {
      "id": "baoyu",
      "label": "宝玉 Skills",
      "repo": "JimLiu/baoyu-skills",
      "branch": "main",
      "skillsPath": "skills",
      "include": "*",
      "bundlePrefix": "baoyu-"
    },
    {
      "id": "uiux",
      "label": "UI/UX Pro Max",
      "repo": "nextlevelbuilder/ui-ux-pro-max-skill",
      "branch": "main",
      "skillsPath": ".claude/skills",
      "include": "*",
      "destPrefix": "uiux-",
      "bundlePrefix": "uiux-"
    }
  ]
}
```

### 自有 skill 源（`local: true`）

| 字段 | 说明 |
|------|------|
| `skills` | 本仓库自维护的 skill 名称列表；同步时 **绝不会被覆盖或删除** |
| 目录位置 | `skills/<name>/` |

新增自有 skill 时，必须把名称加入此数组。

### 上游同步源（`local` 省略或为 false）

| 字段 | 说明 |
|------|------|
| `repo` | `owner/name` 格式的 GitHub 仓库 |
| `branch` | 同步使用的分支 |
| `skillsPath` | 上游仓库内 skill 根目录，默认 `skills`（UI/UX 上游为 `.claude/skills`） |
| `include` | `"*"` 表示同步该目录下全部 skill；或字符串数组白名单 |
| `destPrefix` | 可选。复制到本仓库时给目录名加前缀（如 `uiux-`），避免与通用名 `design`、`brand` 冲突 |
| `bundlePrefix` | 仅清理此前缀的目录（如 `baoyu-`、`uiux-`），避免误删自有 skill |

同步逻辑（`sync-bundled-skills.mjs`）：

1. `git clone --depth 1` 上游仓库到临时目录
2. 将 `skillsPath` 下选中的每个 skill 目录复制到 `skills/<destPrefix><skill-name>/`（无 `destPrefix` 时保持原名）
3. 重写 `SKILL.md` 的 `name:` 为最终目录名（解决上游 `ckm:design` 等非法/不一致命名）
4. 批量替换文档与脚本中的路径引用（`.claude/skills/X/` → `../uiux-X/`；主 skill 的 `skills/ui-ux-pro-max/` → `{baseDir}/`）
5. 删除 `skills/` 中匹配 `bundlePrefix`、但已不在上游列表中的旧目录
6. **跳过** `local.skills` 中声明的自有 skill

## 维护者工作流

### 同步上游 skill（宝玉 / UI/UX 等有更新时）

```bash
npm run sync:skills    # = sync-bundled-skills + sync-marketplace
npm run validate
git add skills/ .claude-plugin/marketplace.json skills-catalog.json scripts/
git commit -m "chore: sync bundled skills from upstream"
git push
```

### UI/UX Pro Max 说明

上游 [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) 的 skill 位于 `.claude/skills/`，同步后在本仓库为 7 个 `uiux-*` 目录：

| 上游目录 | 本仓库目录 |
|----------|------------|
| `ui-ux-pro-max` | `uiux-ui-ux-pro-max` |
| `design` | `uiux-design` |
| `design-system` | `uiux-design-system` |
| `ui-styling` | `uiux-ui-styling` |
| `brand` | `uiux-brand` |
| `banner-design` | `uiux-banner-design` |
| `slides` | `uiux-slides` |

`uiux-design`、`uiux-slides` 等会引用 `../uiux-design-system/` 下的脚本；**建议用 `--all` 安装全部 UI/UX skill**，或至少同时安装存在交叉引用的那几个。

### 新增自有 skill

```bash
cp -R docs/skill-template skills/my-skill
# 编辑 skills/my-skill/SKILL.md
```

1. 在 `skills-catalog.json` → `sources[cxc].skills` 中加入 `"my-skill"`
2. 运行：

```bash
npm run sync:marketplace   # 把新 skill 写入 marketplace.json
npm run validate
```

> **注意**：不要手改 `marketplace.json` 的 `skills` 数组，应通过 `sync:marketplace` 生成，避免与 `skills/` 目录不一致。

### 新增另一个上游仓库

在 `skills-catalog.json` 的 `sources` 中追加一项，例如：

```json
{
  "id": "other",
  "label": "其他来源",
  "repo": "org/other-skills",
  "branch": "main",
  "skillsPath": "skills",
  "include": ["some-skill", "another-skill"],
  "bundlePrefix": "other-"
}
```

然后执行 `npm run sync:skills`。`bundlePrefix` 应与该上游 skill 目录名前缀一致，便于增量清理。若上游 skill 不在 `skills/` 根目录，设置 `skillsPath`；若目录名过于通用，设置 `destPrefix`。

### 只同步部分宝玉 skill

将宝玉源的 `include` 从 `"*"` 改为白名单：

```json
"include": ["baoyu-image-gen", "baoyu-xhs-images", "baoyu-markdown-to-html"]
```

再运行 `npm run sync:skills`。不在列表中的 `baoyu-*` 目录会被移除。

## 用户安装方式

```bash
# 交互式（推荐）
npx skills add chenxiaochun/cxc-skills

# 全部安装
npx skills add chenxiaochun/cxc-skills --all -y

# 安装单个
npx skills add chenxiaochun/cxc-skills -s baoyu-image-gen -y
npx skills add chenxiaochun/cxc-skills -s uiux-ui-ux-pro-max -y
npx skills add chenxiaochun/cxc-skills -s merge-to-test -y
```

用户 **不需要** 也 **不应该** 再单独执行 `npx skills add JimLiu/baoyu-skills` 或 `npx skills add nextlevelbuilder/ui-ux-pro-max-skill`，除非想绕过本仓库、直接从上游安装。

## 校验与 Git Hooks

```bash
npm run validate
```

检查项：

- `skills/` 下每个 skill 目录有合法 `SKILL.md` frontmatter
- `name` 与目录名一致
- `marketplace.json` 中的路径与 `skills/` 一一对应

可选启用推送前校验：

```bash
npm run hooks:install
```

## 边界与约定

1. **不要** 直接编辑 `skills/baoyu-*`、`skills/uiux-*` 下的文件——下次 `sync:skills` 会被覆盖；定制应 fork 上游或做自有 skill。
2. **不要** 把自有 skill 命名为 `baoyu-*` 或 `uiux-*` 前缀，以免与同步清理逻辑冲突。
3. **不要** 在 `skills/` 下放 `_template` 等模板目录——会被 `npx skills add` 当成可安装 skill；模板放在 `docs/skill-template/`。
4. 同步是 **完整目录复制**（含 `scripts/`、`references/` 等），保证安装后与上游 skill 行为一致。
5. 本仓库 `marketplace.json` 的 `metadata.version` 在发布时手动 bump；同步宝玉后建议一并更新版本号。

## 相关文档

- [安装 Skills](./install-skills.md) — 用户向安装说明
- [Creating New Skills](./creating-skills.md) — 自有 skill 编写规范

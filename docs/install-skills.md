# 安装 Skills

本仓库**只托管自有 skill**（`skills/`）。第三方 skill（如宝玉 baoyu-skills）通过 **安装时实时从上游仓库拉取**，不使用 git submodule。

## 列出所有可选 Skill

```bash
npm run skills:list
```

会合并显示：

- 本地 `skills/` 下的自有 skill
- `skills-catalog.json` 中配置的远程仓库 skill（实时读 GitHub）

## 安装

### 交互式选择

```bash
npm run skills:install
```

按编号或名称选择，脚本会调用 `npx skills add <上游仓库> -s <skill名>` 从对应仓库安装。

### 直接安装指定 skill

```bash
# 自有 skill
npm run skills:install -- merge-to-test

# 宝玉 skill（从 JimLiu/baoyu-skills 安装，不经过本仓库复制）
npm run skills:install -- baoyu-image-gen

# 多个
npm run skills:install -- merge-to-test baoyu-xhs-images baoyu-markdown-to-html
```

### 常用参数

```bash
# 全局安装到 ~/.cursor/skills 等
npm run skills:install -- -g baoyu-image-gen

# 指定 agent
npm run skills:install -- -a cursor merge-to-test
```

## 添加新的远程来源

编辑 [skills-catalog.json](../skills-catalog.json)：

```json
{
  "id": "baoyu",
  "label": "宝玉 Skills",
  "repo": "JimLiu/baoyu-skills",
  "branch": "main",
  "skillsPath": "skills"
}
```

保存后 `npm run skills:list` 即可看到新来源下的 skill。

## 原理

| 步骤 | 行为 |
|------|------|
| `skills:list` | GitHub API 读取远程 `skills/` 目录 + 拉取各 `SKILL.md` 的 description |
| `skills:install` | 根据 skill 名定位来源仓库，执行 `npx skills add owner/repo -s skill-name` |

本仓库的 `marketplace.json` 仅注册自有 skill；宝玉 skill 永远从 `JimLiu/baoyu-skills` 原仓安装。

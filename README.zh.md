# cxc-skills

[English](./README.md) | 中文

个人 Agent Skills 技能集：自有 skill + 宝玉 baoyu-skills，**一条命令全部安装**。

## 安装（推荐）

```bash
npx skills add chenxiaochun/cxc-skills
```

勾选需要的 skill，或一次全装：

```bash
npx skills add chenxiaochun/cxc-skills --all -y
```

无需区分本仓库还是宝玉——安装时都从 `chenxiaochun/cxc-skills` 统一列出。

## 自有 Skills

| Skill | 说明 |
|-------|------|
| **merge-to-test** | 当前分支合并到 test 并 push，然后切回 |

另有 21 个 **baoyu-*** skill（与 [JimLiu/baoyu-skills](https://github.com/JimLiu/baoyu-skills) 同步）。

## 开发

```bash
cp -R docs/skill-template skills/my-skill
# 编辑 SKILL.md，运行 npm run sync:marketplace
npm run validate
```

更新宝玉 skill：

```bash
npm run sync:skills
```

详见 [docs/install-skills.md](./docs/install-skills.md)。

## License

MIT

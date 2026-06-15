# 安装 Skills

用户只需一条命令，自有 skill、宝玉 skill 与 UI/UX skill 统一列出、统一安装：

```bash
npx skills add chenxiaochun/cxc-skills
```

全部安装（跳过交互）：

```bash
npx skills add chenxiaochun/cxc-skills --all -y
```

安装单个：

```bash
npx skills add chenxiaochun/cxc-skills -s baoyu-image-gen -y
npx skills add chenxiaochun/cxc-skills -s uiux-ui-ux-pro-max -y
npx skills add chenxiaochun/cxc-skills -s merge-to-test -y
```

## 集成方式说明

本仓库采用 **Bundle Sync（同步合入）**：宝玉、UI/UX Pro Max 等上游 skill 由维护者通过 `npm run sync:skills` 合入 `skills/`，从而满足 `npx skills add` 只能扫描本仓库文件的限制。

完整架构、配置字段与维护流程见 **[integration.md](./integration.md)**。

## 维护者速查

```bash
npm run sync:skills   # 从上游同步 + 刷新 marketplace.json
npm run validate
```

配置：[skills-catalog.json](../skills-catalog.json)

# 安装 Skills

一条命令安装本仓库内的全部 skill（自有 + 宝玉）：

```bash
npx skills add chenxiaochun/cxc-skills
```

交互式勾选，或跳过确认：

```bash
npx skills add chenxiaochun/cxc-skills --all -y
```

只装某一个：

```bash
npx skills add chenxiaochun/cxc-skills -s baoyu-image-gen -y
npx skills add chenxiaochun/cxc-skills -s merge-to-test -y
```

## 原理

宝玉 skill 通过 `npm run sync:skills` 从 [JimLiu/baoyu-skills](https://github.com/JimLiu/baoyu-skills) 同步到本仓库的 `skills/` 目录。  
`npx skills add` 只会扫描仓库内文件，因此需要先把上游 skill 合入仓库，才能实现「一条命令、不区分来源」的安装体验。

## 维护者：更新宝玉 skill

```bash
npm run sync:skills
npm run validate
git add skills/ .claude-plugin/marketplace.json
git commit -m "chore: sync bundled skills from baoyu-skills"
```

配置见 [skills-catalog.json](../skills-catalog.json)。

---
name: merge-to-test
description: >-
  将当前分支合并到 test 分支、push 远端，然后切回原分支。Use when the user says
  merge to test, push to test, 合并到 test, 同步到 test, /merge-to-test,
  merge-push-test, 推到 test, or wants one-command deploy to test branch.
disable-model-invocation: true
---

# Merge to Test

一键工作流：**当前分支 → merge 到 `test` → push → 切回原分支**。

## 触发方式

用户输入以下任一即可执行本 skill（无需额外确认，除非 pre-flight 失败）：

- `/merge-to-test`
- `合并到 test`
- `merge push test`
- `同步到 test`

## 默认参数

| 项 | 默认值 |
|----|--------|
| 目标分支 | `test` |
| 远程 | `origin` |
| 源分支 | 执行前 `git branch --show-current` |

用户若指定其他目标分支（如 `staging`），替换 `test` 即可，其余流程相同。

## Pre-flight（必须先做）

并行执行：

```bash
git branch --show-current
git status --short
git fetch origin
```

**中止并告知用户**（不要继续 merge）若：

1. 工作区有未提交改动（`git status` 非 clean）
2. 当前已在 `test` 分支
3. 当前分支无 upstream 且本地有未 push 的 commit — 先问用户是否要先 push 源分支

若源分支有未 push 的 commit，**默认先** `git push origin HEAD` 再 merge，避免 test 合不到最新代码。

## 推荐执行方式

优先运行脚本（可重复、可回滚）。`{baseDir}` = 本 `SKILL.md` 所在目录：

```bash
bash {baseDir}/scripts/merge-to-test.sh
```

指定目标分支：

```bash
bash {baseDir}/scripts/merge-to-test.sh staging
```

## 手动步骤（脚本不可用时）

按顺序执行，**全程记住源分支名** `SOURCE`：

```bash
SOURCE=$(git branch --show-current)
git fetch origin
git checkout test
git pull origin test
git merge "$SOURCE" --no-edit
git push origin test
git checkout "$SOURCE"
```

## 冲突处理

若 merge 冲突：

```bash
git merge --abort
git checkout "$SOURCE"
```

然后向用户报告冲突文件列表，**不要** force push，**不要**留用户在 test 上的半成品 merge。

## 完成后汇报

用简短中文总结：

- 源分支名
- 是否先 push 了源分支
- test 上 merge 的 commit 范围（`git log test -1 --oneline`）
- 已切回源分支（`git branch --show-current`）

## 安全规则

- **禁止** `git push --force` 到 `test`
- **禁止** `git config` 修改
- **禁止** `--no-verify` 除非用户明确要求
- 不要 amend 已有 push 的 commit

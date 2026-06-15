#!/usr/bin/env bash
set -euo pipefail

TARGET="${1:-test}"
REMOTE="${2:-origin}"
SOURCE="$(git branch --show-current)"

if [[ -z "$SOURCE" ]]; then
  echo "error: detached HEAD, checkout a branch first" >&2
  exit 1
fi

if [[ "$SOURCE" == "$TARGET" ]]; then
  echo "error: already on $TARGET" >&2
  exit 1
fi

if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "error: working tree not clean; commit or stash first" >&2
  git status --short >&2
  exit 1
fi

echo "source=$SOURCE target=$TARGET remote=$REMOTE"

git fetch "$REMOTE" --prune

# Push source first so test merges latest remote tip
if git rev-parse --abbrev-ref "@{u}" >/dev/null 2>&1; then
  git push "$REMOTE" HEAD
else
  echo "warn: no upstream for $SOURCE, merging local tip only" >&2
fi

git checkout "$TARGET"
git pull "$REMOTE" "$TARGET"

if ! git merge "$SOURCE" --no-edit; then
  echo "error: merge conflict" >&2
  git merge --abort
  git checkout "$SOURCE"
  exit 2
fi

git push "$REMOTE" "$TARGET"
git checkout "$SOURCE"

echo "ok: merged $SOURCE -> $TARGET, pushed to $REMOTE, back on $SOURCE"
git log "$REMOTE/$TARGET" -1 --oneline

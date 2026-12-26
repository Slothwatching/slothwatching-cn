#!/usr/bin/env bash
# 把某个提交（默认 HEAD）打成云函数代码包 dist/scf.zip：
# scf/ 里的两个文件加上 site/ 里的中文站文件（和 scripts/deploy.sh 打包的文件相同）。
set -euo pipefail
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
REF="${1:-HEAD}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/site" dist
git ls-tree -r --name-only "$REF" | grep -E '^([^/]+\.html|assets/.+)$' > "$WORK/files"
# shellcheck disable=SC2046
git archive "$REF" -- $(cat "$WORK/files") | tar -x -C "$WORK/site"
for f in index.js scf_bootstrap; do git show "$REF:scf/$f" > "$WORK/$f"; done
chmod 755 "$WORK/scf_bootstrap"
rm -f dist/scf.zip
(cd "$WORK" && zip -q -r "$OLDPWD/dist/scf.zip" scf_bootstrap index.js site)
echo "dist/scf.zip：$(git rev-parse --short "$REF")，$(wc -l < "$WORK/files") 个文件，$(wc -c < dist/scf.zip) 字节"

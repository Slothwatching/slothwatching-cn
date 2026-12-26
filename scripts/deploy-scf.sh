#!/usr/bin/env bash
# 把中文站发布到线上的云函数（腾讯云 SCF，广州，Web 函数），www.slothwatching.cn 就指向它。
#
# 用法：
#   scripts/deploy-scf.sh deploy [REF]   打包某个提交（默认 HEAD）、更新云函数、再核对线上内容
#   scripts/deploy-scf.sh verify [REF]   只核对线上内容是否与某个提交一致（不需要密钥）
#
# deploy 需要环境变量 TENCENTCLOUD_SECRET_ID / TENCENTCLOUD_SECRET_KEY（子账号要有云函数权限），
# 并装好 tccli（pip install tccli）。
# 可选：SLOTH_URL，核对时请求的地址，默认 https://www.slothwatching.cn
set -euo pipefail
FUNCTION=slothwatching-cn
REGION=ap-guangzhou
URL="${SLOTH_URL:-https://www.slothwatching.cn}"
cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
die() { echo "错误：$*" >&2; exit 1; }

deploy() {
  scripts/build-scf.sh "$1"
  python3 - "$FUNCTION" > "$WORK/req.json" <<'PY'
import base64, json, sys
code = base64.b64encode(open("dist/scf.zip", "rb").read()).decode()
print(json.dumps({"FunctionName": sys.argv[1], "ZipFile": code}))
PY
  tccli scf UpdateFunctionCode --region "$REGION" --cli-input-json "file://$WORK/req.json" > /dev/null
  local status=""
  for _ in $(seq 1 30); do
    sleep 2
    status="$(tccli scf GetFunction --region "$REGION" --FunctionName "$FUNCTION" \
      | python3 -c 'import json,sys; print(json.load(sys.stdin)["Status"])')"
    case "$status" in
      Active) echo "云函数已更新"; return ;;
      *Failed) break ;;
    esac
  done
  die "云函数更新没有完成，状态：$status"
}

check_one() {
  local got
  got="$(curl -fsS --compressed -m 30 --retry 5 --retry-all-errors "$URL/$1?v=$RANDOM" | sha256sum | cut -d' ' -f1)" || got=""
  if [ "$got" = "$(git show "$2:$1" | sha256sum | cut -d' ' -f1)" ]; then echo "一致    $1"
  else echo "不一致  $1"; return 1; fi
}

verify() {
  local ref="$1" fail=0 pids=() pid path
  echo "== 核对 $URL 与 $(git rev-parse --short "$ref") =="
  while read -r path; do
    check_one "$path" "$ref" & pids+=($!)
  done < <(git ls-tree -r --name-only "$ref" | grep -E '^([^/]+\.html|assets/.+)$')
  for pid in "${pids[@]}"; do wait "$pid" || fail=1; done
  [ "$fail" = 0 ] || die "线上内容与 $ref 不一致"
}

REF="${2:-HEAD}"
case "${1:-}" in
  deploy) deploy "$REF"; verify "$REF" ;;
  verify) verify "$REF" ;;
  *) sed -n '2,11s/^# \{0,1\}//p' "$0"; exit 1 ;;
esac

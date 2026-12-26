#!/usr/bin/env bash
# 把仓库里的静态站点部署到新加坡的备用服务器。线上的 www.slothwatching.cn 用 scripts/deploy-scf.sh 发布。
#
# 不用 SSH：通过腾讯云自动化助手（TAT）的 `tccli tat RunCommand` 远程执行。
# 流程：git archive 打 zip -> base64 -> 分片传到服务器 -> 解压到站点根目录、
# 设权限 -> 在服务器上检查各页面返回 200 且内容校验和一致 -> 从本机再检查一遍。
#
# 用法：
#   scripts/deploy.sh check            只读检查：列出线上文件、请求各页面（不改任何东西）
#   scripts/deploy.sh deploy [REF]     部署某个提交（默认 HEAD）
#   scripts/deploy.sh verify [REF]     只从本机核对线上内容是否与某个提交一致
#   scripts/deploy.sh build  [REF]     只在本地生成 zip 并打印清单，不联网
#
# 需要的环境变量（仓库是公开的，所以这些都不写进仓库）：
#   TENCENTCLOUD_SECRET_ID / TENCENTCLOUD_SECRET_KEY   腾讯云 API 密钥（tccli 直接读取）
#   SLOTH_INSTANCE_ID    轻量服务器实例 ID（lhins-...）
# 可选：
#   SLOTH_REGION         默认 ap-singapore
#   SLOTH_SERVER_IP      填了就在本机核对时直连该 IP（绕过 DNS/缓存）
#   SLOTH_WEBROOT        默认 /var/www/slothwatching
#   SLOTH_DOMAIN         默认 www.slothwatching.cn
#   TCCLI                tccli 可执行文件路径，默认 tccli
set -euo pipefail

REGION="${SLOTH_REGION:-ap-singapore}"
WEBROOT="${SLOTH_WEBROOT:-/var/www/slothwatching}"
DOMAIN="${SLOTH_DOMAIN:-www.slothwatching.cn}"
TCCLI="${TCCLI:-tccli}"
# TAT 的 Content 上限是 base64 后 64KB；每片 3 万字符，留足余量。
CHUNK_CHARS=${CHUNK_CHARS:-30000}

cd "$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

die() { echo "错误：$*" >&2; exit 1; }
b64() { base64 | tr -d '\n'; }

need_cloud() {
  command -v "$TCCLI" >/dev/null || die "找不到 tccli（pip install tccli）"
  [ -n "${TENCENTCLOUD_SECRET_ID:-}" ] && [ -n "${TENCENTCLOUD_SECRET_KEY:-}" ] \
    || die "请设置 TENCENTCLOUD_SECRET_ID 和 TENCENTCLOUD_SECRET_KEY"
  [ -n "${SLOTH_INSTANCE_ID:-}" ] || die "请设置 SLOTH_INSTANCE_ID"
}

# 站点文件 = 仓库里所有 .html 加 assets/ 目录。
site_files() { git ls-tree -r --name-only "$1" | grep -E '^([^/]+\.html|assets/.+)$'; }

# 生成 $WORK/site.zip 和 $WORK/manifest（sha256  路径）。
build() {
  local ref="$1"
  git rev-parse --verify -q "$ref^{commit}" >/dev/null || die "找不到提交 $ref"
  site_files "$ref" > "$WORK/files"
  [ -s "$WORK/files" ] || die "$ref 里没有站点文件"
  # shellcheck disable=SC2046
  git archive --format=zip -o "$WORK/site.zip" "$ref" -- $(cat "$WORK/files")
  mkdir "$WORK/tree"
  unzip -q "$WORK/site.zip" -d "$WORK/tree"
  (cd "$WORK/tree" && sha256sum $(cat "$WORK/files")) > "$WORK/manifest"
}

# 在服务器上执行一段 shell 脚本（stdin），等待结束并打印输出。失败则返回非 0。
remote_run() {
  local name="$1" content inv out status
  content="$(b64)"
  [ "${#content}" -le 65000 ] || die "命令内容过大（${#content} 字符），TAT 上限 64KB"
  python3 - "$content" "$name" > "$WORK/req.json" <<'PY'
import json, os, sys
print(json.dumps({
    "Content": sys.argv[1],
    "InstanceIds": [os.environ["SLOTH_INSTANCE_ID"]],
    "CommandName": sys.argv[2],
    "CommandType": "SHELL",
    "Timeout": 120,
}))
PY
  inv="$("$TCCLI" tat RunCommand --region "$REGION" --cli-input-json "file://$WORK/req.json" \
        | python3 -c 'import json,sys; print(json.load(sys.stdin)["InvocationId"])')"
  for _ in $(seq 1 60); do
    sleep 2
    out="$("$TCCLI" tat DescribeInvocationTasks --region "$REGION" \
          --Filters "[{\"Name\":\"invocation-id\",\"Values\":[\"$inv\"]}]")"
    status="$(python3 -c '
import json,sys
t = json.load(sys.stdin)["InvocationTaskSet"]
print(t[0]["TaskStatus"] if t else "PENDING")' <<<"$out")"
    case "$status" in PENDING|RUNNING|DELIVERING|START_FAILED_RETRY) continue ;; esac
    python3 -c '
import base64,json,sys
r = json.load(sys.stdin)["InvocationTaskSet"][0]["TaskResult"]
sys.stdout.write(base64.b64decode(r.get("Output") or "").decode("utf-8", "replace"))' <<<"$out"
    [ "$status" = SUCCESS ] || die "远程命令 $name 结束状态：$status"
    return 0
  done
  die "远程命令 $name 等待超时（$inv）"
}

# 服务器端：请求各页面，要求 200。
remote_http_check_snippet() {
  cat <<EOS
fail=0
for p in / \$(cd '$WEBROOT' && ls *.html | sed 's#^#/#'); do
  code=\$(curl -sk -o /dev/null -w '%{http_code}' --resolve '$DOMAIN:443:127.0.0.1' "https://$DOMAIN\$p")
  echo "\$code  \$p"
  [ "\$code" = 200 ] || fail=1
done
EOS
}

cmd_check() {
  need_cloud
  { cat <<EOS
set -u
echo "== $WEBROOT =="
find '$WEBROOT' -type f -printf '%M %u:%g %8s %TY-%Tm-%Td %TH:%TM  %P\n' | sort -k6
echo "== HTTP =="
EOS
    remote_http_check_snippet
    echo 'exit $fail'
  } | remote_run sloth-check
}

cmd_verify() {
  local ref="${1:-HEAD}" fail=0 path want got resolve=()
  [ -f "$WORK/manifest" ] || build "$ref"
  [ -n "${SLOTH_SERVER_IP:-}" ] && resolve=(--resolve "$DOMAIN:443:$SLOTH_SERVER_IP")
  echo "== 从本机核对 https://$DOMAIN =="
  while read -r want path; do
    got="$(curl -fsS -m 20 "${resolve[@]}" "https://$DOMAIN/$path?v=$RANDOM" | sha256sum | cut -d' ' -f1)" || got="请求失败"
    if [ "$got" = "$want" ]; then echo "一致    $path"; else echo "不一致  $path"; fail=1; fi
  done < "$WORK/manifest"
  [ "$fail" = 0 ] || die "线上内容与 $ref 不一致"
}

cmd_deploy() {
  local ref="${1:-HEAD}" id tmp n=0 total
  need_cloud
  build "$ref"
  if [ "$ref" = HEAD ] && [ -n "$(git status --porcelain -- $(cat "$WORK/files"))" ]; then
    echo "注意：工作区有未提交的改动，部署的是已提交的 HEAD。" >&2
  fi
  id="$(git rev-parse --short "$ref")-$(date +%s)"
  tmp="/tmp/sloth-deploy-$id"
  b64 < "$WORK/site.zip" > "$WORK/site.b64"
  fold -w "$CHUNK_CHARS" "$WORK/site.b64" > "$WORK/chunks"; echo >> "$WORK/chunks"
  total="$(grep -c . "$WORK/chunks")"
  echo "部署 $(git rev-parse --short "$ref")：$(wc -l < "$WORK/files") 个文件，zip $(wc -c < "$WORK/site.zip") 字节，分 $total 片上传"

  while read -r chunk <&3; do
    [ -n "$chunk" ] || continue
    n=$((n + 1))
    printf "set -e\nmkdir -p '%s'\nprintf %%s '%s' >> '%s/site.b64'\necho 'chunk %s/%s ok'\n" \
      "$tmp" "$chunk" "$tmp" "$n" "$total" | remote_run "sloth-upload-$n"
  done 3< "$WORK/chunks"

  { cat <<EOS
set -eu
cd '$tmp'
base64 -d site.b64 > site.zip
echo '$(sha256sum < "$WORK/site.zip" | cut -d' ' -f1)  site.zip' | sha256sum -c -
mkdir tree && unzip -q site.zip -d tree
cat > manifest <<'MANIFEST'
$(cat "$WORK/manifest")
MANIFEST
(cd tree && sha256sum -c --quiet ../manifest)
mkdir -p '$WEBROOT'
cp -R tree/. '$WEBROOT'/
cd '$WEBROOT'
cut -d' ' -f3- '$tmp/manifest' | while read -r f; do chmod 644 "\$f"; done
find . -type d -exec chmod 755 {} +
sha256sum -c --quiet '$tmp/manifest'
rm -rf '$tmp'
echo "已解压到 $WEBROOT"
EOS
    remote_http_check_snippet
    echo 'exit $fail'
  } | remote_run sloth-install

  cmd_verify "$ref"
  echo "部署完成。"
}

case "${1:-}" in
  check)  cmd_check ;;
  deploy) cmd_deploy "${2:-HEAD}" ;;
  verify) cmd_verify "${2:-HEAD}" ;;
  build)  build "${2:-HEAD}"; ls -l "$WORK/site.zip" | awk '{print "zip", $5, "字节"}'; cat "$WORK/manifest" ;;
  *) sed -n '2,24p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac

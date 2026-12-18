#!/usr/bin/env bash
# Builds what is published to www.slothwatching.com (Azure Static Web Apps):
# the generated English pages plus the Azure-specific files in i18n/azure/.
# Output: dist/azure/
#
# Also builds dist/azure-zh/ for www.slothwatching.net, a second Static Web App that
# stands in for the Chinese site while slothwatching.cn is offline for its ICP filing.
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
SOURCE="$HERE"
BASE="https://www.slothwatching.com"

node "$SOURCE/i18n/build.mjs" --check
node --check "$SOURCE/dist/en/assets/cases.js"

rm -rf "$HERE/dist/azure"
mkdir -p "$HERE/dist/azure"
cp -R "$SOURCE/dist/en/." "$HERE/dist/azure/"
cp -R "$HERE/i18n/azure/." "$HERE/dist/azure/"

# Sitemap: every generated page (404 is not a page to index).
{
  echo '<?xml version="1.0" encoding="UTF-8"?>'
  echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  for f in "$SOURCE"/dist/en/*.html; do
    name="$(basename "$f")"
    [ "$name" = index.html ] && name=""
    echo "  <url><loc>$BASE/$name</loc></url>"
  done
  echo '</urlset>'
} > "$HERE/dist/azure/sitemap.xml"

# Which source commit this build came from.
git -C "$SOURCE" rev-parse HEAD > "$HERE/dist/azure/version.txt" 2>/dev/null || true

# www.slothwatching.net. While cnMirror in i18n/en.config.mjs is on, it serves the Chinese
# pages unchanged (their canonical address stays www.slothwatching.cn). Once the switch is
# off, every address on it redirects to the same page on www.slothwatching.cn.
ZH="$HERE/dist/azure-zh"
rm -rf "$ZH"
mkdir -p "$ZH"
if node --input-type=module -e "import('$SOURCE/i18n/en.config.mjs').then((m) => process.exit(m.cnMirror ? 0 : 1))"; then
  cp "$SOURCE"/*.html "$ZH/"
  cp -R "$SOURCE/assets" "$ZH/assets"
  cp "$HERE/i18n/azure-zh/staticwebapp.config.json" "$ZH/"
  echo "dist/azure-zh/ serves the Chinese pages"
else
  routes=""
  for f in "$SOURCE"/*.html; do
    name="$(basename "$f")"
    [ "$name" = index.html ] && continue
    routes="$routes    { \"route\": \"/$name\", \"redirect\": \"https://www.slothwatching.cn/$name\", \"statusCode\": 302 },
"
  done
  printf '{\n  "routes": [\n%s    { "route": "/*", "redirect": "https://www.slothwatching.cn/", "statusCode": 302 }\n  ]\n}\n' "$routes" > "$ZH/staticwebapp.config.json"
  printf '<!DOCTYPE html>\n<html lang="zh-CN"><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=https://www.slothwatching.cn/"><title>Slothwatching 思洛沃奇</title><a href="https://www.slothwatching.cn/">www.slothwatching.cn</a></html>\n' > "$ZH/index.html"
  echo "dist/azure-zh/ redirects to www.slothwatching.cn"
fi
printf 'User-agent: *\nAllow: /\n' > "$ZH/robots.txt"
git -C "$SOURCE" rev-parse HEAD > "$ZH/version.txt" 2>/dev/null || true
node -e 'JSON.parse(require("fs").readFileSync(process.argv[1], "utf8"))' "$ZH/staticwebapp.config.json"

test -f "$HERE/dist/azure/index.html"
echo "dist/azure/ ready: $(find "$HERE/dist/azure" -type f | wc -l) files"
echo "dist/azure-zh/ ready: $(find "$ZH" -type f | wc -l) files"

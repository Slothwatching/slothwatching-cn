#!/usr/bin/env bash
# Builds what is published to www.slothwatching.com (Azure Static Web Apps):
# the generated English pages plus the Azure-specific files in i18n/azure/, and,
# while slothwatching.cn is offline for its ICP filing, the Chinese pages under /zh/.
# Output: dist/azure/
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

# The Chinese pages. While slothwatching.cn is offline for its ICP filing (cnMirror in
# i18n/en.config.mjs), they are published unchanged under /zh/. Every path in them is
# relative, so they work from a subfolder as they are, and their canonical address stays
# www.slothwatching.cn. Once the switch is off, /zh/ redirects to the .cn site instead.
if node --input-type=module -e "import('$SOURCE/i18n/en.config.mjs').then((m) => process.exit(m.cnMirror ? 0 : 1))"; then
  mkdir -p "$HERE/dist/azure/zh"
  cp "$SOURCE"/*.html "$HERE/dist/azure/zh/"
  cp -R "$SOURCE/assets" "$HERE/dist/azure/zh/assets"
  echo "Chinese pages included under /zh/"
else
  node -e '
    const fs = require("fs"), file = process.argv[1];
    const config = JSON.parse(fs.readFileSync(file, "utf8"));
    config.routes.push(
      { route: "/zh", redirect: "https://www.slothwatching.cn/", statusCode: 302 },
      { route: "/zh/*", redirect: "https://www.slothwatching.cn/", statusCode: 302 },
    );
    fs.writeFileSync(file, JSON.stringify(config, null, 2) + "\n");
  ' "$HERE/dist/azure/staticwebapp.config.json"
  echo "/zh/ redirects to www.slothwatching.cn"
fi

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

test -f "$HERE/dist/azure/index.html"
echo "dist/azure/ ready: $(find "$HERE/dist/azure" -type f | wc -l) files"

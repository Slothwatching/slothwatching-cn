#!/usr/bin/env bash
# Builds what is published to www.slothwatching.com (Azure Static Web Apps):
# the generated English pages plus the Azure-specific files in i18n/azure/.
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

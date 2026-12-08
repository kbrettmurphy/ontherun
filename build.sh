#!/bin/sh
# Builds dist/ (and dist.zip) with only the files the live site needs.
# Cloudflare Pages runs this on every push (build command: sh build.sh, output: dist).
set -e
cd "$(dirname "$0")"
rm -rf dist dist.zip
mkdir -p dist/assets
cp index.html robots.txt sitemap.xml dist/
cp -R css js dist/
cp -R assets/img assets/og-image.jpg dist/assets/
find dist -name '.DS_Store' -delete
# zip is only for manual uploads; skip it where zip isn't installed (e.g. Cloudflare's build servers)
if command -v zip >/dev/null 2>&1; then (cd dist && zip -qr ../dist.zip .); fi
echo "Built dist/ ($(du -sh dist | cut -f1)), $(find dist -type f | wc -l | tr -d ' ') files"

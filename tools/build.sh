#!/usr/bin/env bash
# Builds dist/ from the production source plus the new layer.
# index.html (the production page) stays byte-identical to the production deployment.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && mkdir -p dist
python3 tools/patch_legacy.py index.html dist/index.html assets/cover-kotel.webp
cp -r web/. dist/
echo "built dist/ ($(du -sh dist | cut -f1))"

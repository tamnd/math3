#!/usr/bin/env bash
# Write small pages at /read/ and /vi/read/. The home pages link to them, and mhb site sync makes the real ones from the handbook. The checks on
# GitHub build only the shell, so the links need something to go to. Do not run it in a folder with real generated pages.
set -euo pipefail
cd "$(dirname "$0")/.."
if [[ -e site ]]; then
  echo "stand-ins: site/ exists, so nothing is written" >&2
  exit 1
fi
for lang in en vi; do
  folder="site/read"
  [[ "$lang" == en ]] || folder="site/$lang/read"
  mkdir -p "$folder"
  printf '<!doctype html>\n<html lang="%s"><head><meta charset="utf-8"><title>Math 3.0</title></head><body><main>Math 3.0</main></body></html>\n' "$lang" >"$folder/index.html"
done

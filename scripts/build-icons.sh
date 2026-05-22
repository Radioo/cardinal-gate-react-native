#!/usr/bin/env bash
# Rasterizes assets/source/icon-*.svg to 1024x1024 PNGs in assets/images/.
# Requires librsvg (brew install librsvg).
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v rsvg-convert >/dev/null 2>&1; then
  echo "rsvg-convert not found. Install with: brew install librsvg" >&2
  exit 1
fi

for variant in light dark tinted clear; do
  src="assets/source/icon-${variant}.svg"
  out="assets/images/icon-${variant}.png"
  rsvg-convert -w 1024 -h 1024 "$src" -o "$out"
  echo "✓ ${out}"
done

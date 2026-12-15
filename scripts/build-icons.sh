#!/usr/bin/env bash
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

for variant in light dark; do
  src="assets/source/splash-${variant}.svg"
  out="assets/images/splash-${variant}.png"
  rsvg-convert -w 1024 -h 1024 "$src" -o "$out"
  echo "✓ ${out}"
done

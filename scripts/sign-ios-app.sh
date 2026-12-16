#!/usr/bin/env bash
set -euo pipefail

APP_PATH="$1"
IOS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../ios" && pwd)"
APP_GROUPS_KEY="com.apple.security.application-groups"

sign_with_entitlements() {
  local bundle="$1"
  local target
  target="$(basename "${bundle%.*}")"
  codesign --force --sign - --entitlements "$IOS_DIR/$target/$target.entitlements" "$bundle"

  if ! codesign --display --entitlements - --xml "$bundle" 2>/dev/null | grep "$APP_GROUPS_KEY" >/dev/null; then
    echo "$target has no app group, so its widget would stay blank" >&2
    exit 1
  fi
}

shopt -s nullglob

for framework in "$APP_PATH"/Frameworks/*; do
  codesign --force --sign - "$framework"
done

extensions=("$APP_PATH"/PlugIns/*.appex)
if [ "${#extensions[@]}" -eq 0 ]; then
  echo "No widget extension found in $APP_PATH" >&2
  exit 1
fi

for extension in "${extensions[@]}"; do
  sign_with_entitlements "$extension"
done

sign_with_entitlements "$APP_PATH"
codesign --verify --deep --strict "$APP_PATH"

#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BINARY="$ROOT/apps/desktop/src-tauri/target/release/binlab-desktop"
BUILD_DIR="$ROOT/build/flatpak/build"
REPO_DIR="$ROOT/build/flatpak/repo"
OUTPUT="$ROOT/build/flatpak/BinLab.flatpak"

if [[ ! -x "$BINARY" ]]; then
  echo "Desktop binary not found. Build it first with: bash scripts/build-linux.sh deb" >&2
  exit 1
fi
command -v flatpak-builder >/dev/null || {
  echo "flatpak-builder is required. Install Flatpak Builder and GNOME 51 runtime/SDK." >&2
  exit 1
}

mkdir -p "$ROOT/build/flatpak"
cd "$ROOT"
flatpak-builder --force-clean --install-deps-from=flathub --repo="$REPO_DIR" \
  "$BUILD_DIR" packaging/flatpak/org.binlab.simulator.yml
flatpak build-bundle "$REPO_DIR" "$OUTPUT" org.binlab.simulator stable
printf '\nFlatpak bundle created: %s\n' "$OUTPUT"

#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET="${1:-all}"

case "$TARGET" in
  all) BUNDLES="deb,rpm,appimage,pacman" ;;
  check) BUNDLES="" ;;
  help|-h|--help)
    printf "Usage: bash scripts/build-linux.sh [check|check|all|deb|rpm|appimage|pacman]\n"
    printf "  check  Validate Node.js, npm, Rust and CMake availability\n"
    printf "  all    Build DEB, RPM, AppImage and Pacman source bundle\n"
    exit 0
    ;;
  deb|rpm|appimage|pacman) BUNDLES="$TARGET" ;;
  *)
    printf 'Usage: bash scripts/build-linux.sh [all|deb|rpm|appimage|pacman]\n' >&2
    exit 2
    ;;
esac

command -v node >/dev/null || { echo "Node.js 22 is required." >&2; exit 1; }
command -v npm >/dev/null || { echo "npm is required." >&2; exit 1; }
command -v cargo >/dev/null || { echo "Rust stable/Cargo is required." >&2; exit 1; }
command -v cmake >/dev/null || { echo "CMake is required for the native C17 engine." >&2; exit 1; }

if [[ "$TARGET" == "check" ]]; then
  node --version
  npm --version
  cargo --version
  cmake --version | head -n1
  echo "Build toolchain check passed. Install Tauri Linux system dependencies before packaging."
  exit 0
fi

cd "$ROOT/apps/web"
npm ci

# The Tauri project root is apps/desktop; its config resolves the Web app
# at ../web and the frontend bundle at ../web/dist.
cd "$ROOT/apps/desktop"
../web/node_modules/.bin/tauri build --config src-tauri/tauri.conf.json --no-bundle
../web/node_modules/.bin/tauri bundle --config src-tauri/tauri.conf.json --bundles "$BUNDLES"

printf '\nBuild completed. Artifacts: %s\n' "$ROOT/apps/desktop/src-tauri/target/release/bundle"

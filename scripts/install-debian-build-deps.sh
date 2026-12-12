#!/usr/bin/env bash
set -euo pipefail

if ! command -v apt-get >/dev/null 2>&1; then
  echo "This helper supports Debian/Ubuntu and derivatives using apt-get." >&2
  exit 2
fi

if [[ "${EUID}" -eq 0 ]]; then
  SUDO=()
elif command -v sudo >/dev/null 2>&1; then
  SUDO=(sudo)
else
  echo "Run as root or install sudo; no packages were changed." >&2
  exit 1
fi

"${SUDO[@]}" apt-get update
"${SUDO[@]}" apt-get install --no-install-recommends -y \
  build-essential pkg-config curl wget file cmake clang \
  libwebkit2gtk-4.1-dev libxdo-dev libssl-dev \
  libayatana-appindicator3-dev librsvg2-dev \
  rpm fakeroot patchelf libfuse2 cpio squashfs-tools

cat <<'EOF'

System dependencies installed.
You must also provide Node.js 22 and Rust stable:
  node --version
  npm --version
  cargo --version

Then run:
  bash scripts/build-linux.sh check
  bash scripts/build-linux.sh deb
  bash scripts/build-linux.sh all

The all target creates DEB, RPM, AppImage and Pacman/AUR source bundles.
EOF

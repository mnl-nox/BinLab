# Linux build and installation

## Supported packaging targets

| Target | Intended systems | Output |
|---|---|---|
| DEB | Debian, Ubuntu and derivatives | .deb package |
| RPM | Fedora, RHEL-compatible and openSUSE systems | .rpm package |
| AppImage | Multiple distributions | Portable .AppImage; WebKitGTK compatibility still applies |
| Pacman | Arch Linux and AUR workflows | .tar.gz containing PKGBUILD and .SRCINFO |
| Flatpak | Distribution-independent sandboxed installation | Planned; separate manifest and runtime validation required |

The Tauri bundler supports DEB, RPM, AppImage and Pacman. Pacman output is an AUR-ready source package, not a prebuilt .pkg.tar.zst. Flatpak is not a native Tauri bundle target and is defined separately in `packaging/flatpak/` using the GNOME 51 runtime, which includes WebKitGTK.

## Quick start — Debian/Ubuntu/Parrot

No diretório raiz do repositório:

```bash
bash scripts/install-debian-build-deps.sh
# Instale Node.js 22 e Rust stable antes de continuar.
bash scripts/build-linux.sh check
bash scripts/build-linux.sh deb
```

Para produzir todos os formatos configurados:

```bash
bash scripts/build-linux.sh all
```

Para gerar um formato individual, use `deb`, `rpm`, `appimage` ou `pacman` como argumento. O helper de dependências instala somente pacotes de sistema via apt; não instala Node.js nem Rust e não executa o build automaticamente.

## Build host

The CI baseline is Ubuntu 22.04 x86_64. Tauri 2 requires WebKitGTK 4.1 development libraries. On Debian/Ubuntu:

```bash
sudo apt update
sudo apt install --no-install-recommends \
  build-essential curl wget file pkg-config \
  libwebkit2gtk-4.1-dev libxdo-dev libssl-dev \
  libayatana-appindicator3-dev librsvg2-dev \
  rpm fakeroot patchelf libfuse2
```

Install Node.js 22, Rust stable and CMake. The exact system dependencies vary by distribution; use the official [Tauri Linux prerequisites](https://v2.tauri.app/start/prerequisites/) for Fedora, Arch and openSUSE.

## Build all Linux packages

From the repository root:

```bash
bash scripts/build-linux.sh all
```

Or use the npm commands:

```bash
cd apps/web
npm ci
npm run tauri:build -- --no-bundle
npm run tauri:bundle:linux
```

Artifacts are written under:

`apps/desktop/src-tauri/target/release/bundle/`

Subdirectories are `deb/`, `rpm/`, `appimage/` and `pacman/`.

## Build one target

```bash
bash scripts/build-linux.sh deb
bash scripts/build-linux.sh rpm
bash scripts/build-linux.sh appimage
bash scripts/build-linux.sh pacman
```

The selected target's native packaging tools must be installed. Building all formats on one host requires all relevant tools.

## Build Flatpak

After building the desktop binary with `bash scripts/build-linux.sh deb`, install Flatpak and Flatpak Builder, then add Flathub and install the GNOME 51 runtime/SDK:

```bash
sudo apt install flatpak flatpak-builder
flatpak remote-add --user --if-not-exists flathub https://flathub.org/repo/flathub.flatpakrepo
flatpak install --user flathub org.gnome.Platform//51 org.gnome.Sdk//51
bash scripts/build-flatpak.sh
```

Install locally with `flatpak install --user ./BinLab.flatpak`. The manifest grants only IPC, Wayland/X11 display and GPU access; filesystem and network permissions are not requested by the current app.

## Installation and validation

- Debian/Ubuntu: `sudo apt install ./path/to/binlab_*.deb`
- Fedora/RHEL/openSUSE: use the system package manager with the generated RPM.
- AppImage: `chmod +x BinLab*.AppImage && ./BinLab*.AppImage`.
- Arch: inspect the generated PKGBUILD/SRCINFO and build/install through makepkg or publish the AUR recipe after review.

After each package build:
1. Inspect package metadata and dependency declarations.
2. Install in a clean VM/container matching the target distribution.
3. Launch with a graphical session and verify IPC-to-C17 simulation.
4. Verify desktop entry, icon, uninstall behavior and user-data paths.
5. Generate SHA-256, SBOM and provenance before release.

AppImage is not automatically independent of system libraries. Build against the oldest supported baseline that provides WebKitGTK 4.1; Ubuntu 22.04 and Debian 12 are suitable starting points according to Tauri's distribution guidance.

## Release gate

CI package generation is a validation artifact, not a public release. No package is considered supported until clean-install and launch smoke tests pass on its target distribution. Flatpak, signing, SBOM and provenance remain release blockers.


## Referências oficiais

- [Tauri — Linux prerequisites](https://v2.tauri.app/start/prerequisites/)
- [Tauri — distribution and bundle workflow](https://v2.tauri.app/distribute/)
- [Tauri — AppImage baseline and limitations](https://v2.tauri.app/distribute/appimage/)
- [Tauri — Flatpak packaging](https://v2.tauri.app/distribute/flatpak/)
- [Flatpak — available runtimes](https://docs.flatpak.org/en/latest/available-runtimes.html)

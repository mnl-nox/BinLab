# BinLab Digital Logic Simulator 0.1.0-alpha.1

**Status:** prerelease / alpha. Not a stable release.

## Scope

This first alpha is a local-first educational digital logic simulator with a visual circuit editor and a native C17 simulation engine hosted by Tauri 2.

## Included

- Visual combinational circuit editor and simulation.
- Sequential logic learning lab with D flip-flop stepping.
- Six circuit templates: half adder, full adder, MUX 2:1, decoder 2:4, DEMUX 1:2 and one-bit ALU.
- JSON project import/export with schema validation and bounded project size.
- SVG export and PNG export support in the editor.
- Linux packaging targets: DEB, RPM, AppImage and Arch PKGBUILD source bundle.
- Threat model, build documentation and CI validation.

## Security posture

- Tauri capability is limited to explicit simulation commands; no core default, filesystem, shell, dialog or updater permissions are granted.
- Production CSP blocks remote scripts and embedded objects; development CSP only allows the local Vite HMR endpoint.
- IPC uses a closed component enum, strict DTO fields and bounded component/wire sequences.
- C17 engine tests run with sanitizers; fuzz smoke and dependency audits are part of CI.

These controls reduce attack surface but do not constitute process isolation or a security certification. Treat imported project files as untrusted. Do not run BinLab with administrative privileges.

## Known limitations

- Alpha software; not certified for production hardware design or safety-critical verification.
- AppImage depends on host WebKitGTK 4.1.
- Official Linux build target is x86_64.
- Flatpak is a local build path; Flathub is not published.
- Snap package, APT repository and automatic updater are not provided.
- PNG export and native file-dialog behavior require manual runtime verification before stable status.
- No signed update channel is provided by this alpha.

## Installation

Use the matching Linux package from the GitHub release assets. Verify SHA-256 checksums and the detached GPG signatures against the published project release key before installation.

## Reporting security issues

Do not publish exploit details in public issues. Use the repository's private vulnerability reporting channel where available, or contact the maintainers privately.

## Source

This release is built from the exact commit recorded in `SOURCE-COMMIT.txt` and accompanied by a CycloneDX SBOM, SHA-256 manifest and detached signatures.

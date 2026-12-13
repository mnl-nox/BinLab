# CI/CD and production delivery

## Workflow topology

| Workflow | Trigger | Responsibility | Publishes |
|---|---|---|---|
| `CI` | Pull requests, pushes to `main`, manual | Web tests/build, C17 sanitizers, fuzz smoke, site validation, Tauri build and Linux bundle checks | Short-lived validation artifacts |
| `License compliance` | Pull requests, pushes to `main`, release tags, manual | Checks repository license declarations and scope separation | No release artifact |
| `Deploy institutional site` | Push to `main` when website or Web app changes | Builds the static site and embeds the Web application, then deploys GitHub Pages | Published Pages site |
| `Legacy Python archive validation` | Changes under `archive/legacy-python/`, manual | Tests the frozen historical package on Python 3.8 and 3.13 | No product release |
| `Publish BinLab release` | Manual dispatch from `main`, explicit approval and secrets | Revalidates source, builds Linux packages, generates SBOM/checksums, signs payload, then publishes | Signed GitHub release |

## Conflict and duplication controls

- The product CI runs once for each pull request and once for pushes to `main`; it does not run again on every feature-branch push.
- CI uses a concurrency group keyed by pull request number or ref. A newer commit cancels obsolete in-progress validation.
- Pages deployment does not run on pull requests. Pull request quality is handled by the CI workflow; Pages runs only after changes reach `main`.
- Archived Python compatibility tests are isolated from the active product pipeline and run only when that archive changes or on manual dispatch.
- Lockfiles are generated from committed manifests and validated with `npm ci` and `cargo test --locked`. CI must not commit generated lockfiles back into a feature branch.
- Release publishing is serialized and remains a manual, explicitly approved operation.

## Required pull-request gates

Configure branch protection / repository rules for `main` to require the checks below. The exact check names are the GitHub job names, not workflow titles:

1. `Web quality, tests and production build`
2. `C17 engine with sanitizers`
3. `C17 libFuzzer smoke test`
4. `Institutional website validation`
5. `Tauri desktop build and Linux package validation`
6. `Install smoke tests (Ubuntu and Fedora)`
7. `Validate project license metadata`
8. `npm dependency advisories`
9. `Rust dependency advisories`

Require review for changes to `.github/workflows/`, `LICENSE`, `NOTICE`, `docs/legal/`, package manifests and release scripts. Do not enable automatic merge for release, licensing or packaging changes.

## Linux packaging coverage

The Tauri job builds DEB, RPM, AppImage and the Pacman/AUR source bundle on Ubuntu 22.04 x86_64.

- DEB: inspect package metadata and payload; install in a clean Ubuntu 22.04 container; verify installed executable and shared-library resolution.
- RPM: inspect RPM identity, metadata and requirements; install in a clean Fedora container; verify installed executable and shared-library resolution.
- AppImage: inspect file type, execute the AppImage extraction mode and verify the bundled executable/AppRun.
- Pacman: verify source archive, PKGBUILD and .SRCINFO. The Tauri output is an AUR-ready source package, not a prebuilt Arch `.pkg.tar.zst`.

This is x86_64 CI coverage. It does not claim ARM64 builds or graphical launch tests. Those require separate runners or hardware and a display session.

## Release policy

A release must use a new immutable `sim-vX.Y.Z` tag and a matching version in npm, Cargo and Tauri metadata. The release workflow additionally requires:

- `BINLAB_RELEASE_APPROVED=true` repository variable;
- manual dispatch with `publish=true`;
- configured GPG private key and passphrase secrets;
- release notes at `docs/releases/sim-vX.Y.Z.md`;
- passing CI, license and human review gates.

Never move an immutable version tag. Channel aliases are separate mutable references and must only be moved by the approved release workflow.

## Operational maintenance

- Dependabot groups minor/patch updates by ecosystem; major updates remain separate.
- Review dependency changes and license changes before merging.
- Keep GitHub Actions pinned to full commit SHAs.
- Keep workflow permissions least-privilege; only the Pages deploy and release publish jobs receive write permissions.
- Review validation artifacts and SBOM before each release.
- A green CI run is evidence for the tested commit and environment only; it is not a guarantee for every Linux distribution or desktop session.

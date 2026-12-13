# Relicensing audit — Apache License 2.0

**Scope:** BinLab Digital Logic Simulator source and documentation.  
**Target license:** Apache License 2.0.  
**Separate scopes:** branding under CC BY 4.0; archived Python package under MIT.

## Repository-history review

A review of the visible GitHub commit metadata for the main history and the active migration branch (up to 200 recent commits per ref) identified one human GitHub author account, `mnl-nox`, plus automation identities such as Dependabot and GitHub Actions. The open migration and simulator pull requests are also authored by the repository owner account.

This is a positive provenance signal, but it is not proof of copyright ownership. Commit author metadata can be configured by the committer, does not identify every upstream source, and does not prove that code or assets were independently authored.

## Required ownership confirmations

The repository owner confirmed in the project conversation that they own the BinLab product. This is recorded as an owner declaration, not as independent legal verification of every file or third-party right.

Before treating the Apache-2.0 migration as legally complete, the repository owner must confirm and record:

- [x] The owner declared ownership of the BinLab product. File-level authorship and rights to all active source code and original documentation still require a provenance review; the declaration is not a substitute for that review.
- [ ] No code copied from external repositories, tutorials, books, courses, Stack Overflow answers or generated output has been included without compatible terms and required attribution.
- [ ] Third-party source files, vendored code, fonts, icons, diagrams, screenshots and other media retain their original notices and license obligations.
- [ ] Historical contributors, if identified in future history review, have granted sufficient rights or their contributions remain under their original license with notices preserved.
- [ ] The root `LICENSE`, `NOTICE`, package metadata and distribution notices accurately describe the scope of the Apache-2.0 grant.

## Dependency and asset audit

The automated metadata checker validates the project's own declarations. It does not establish the licenses of transitive npm/Cargo dependencies, toolchain components, bundled WebKit/GTK libraries, downloaded AppImage runtime components, fonts or other third-party assets.

Before a stable release, retain a reviewed CycloneDX SBOM and a separate license inventory for:

- npm production and development dependency trees;
- Cargo direct and transitive dependencies;
- native system libraries and package dependencies;
- fonts, icons, logos, diagrams and website media;
- downloaded bundler/runtime components.

Unclear, missing or incompatible license declarations are release blockers until resolved.

## Decision

**Status: conditional / owner declaration received; file-level provenance and third-party rights review still required.**

The sampled GitHub history did not reveal a second human commit author, so no additional contributor consent request was identified from that metadata sample. The project must not describe the relicensing as legally certified until the ownership and third-party content checklist above is completed. The CI metadata check is not a legal opinion and cannot replace this review.

This document records engineering provenance checks and is not legal advice.

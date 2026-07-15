# `@auora/design-ci`

Transactional v0.1 implementation for AUORA's trusted install, rendered evaluation, explain, proposal, apply, and recheck workflow.

The installer accepts only a signature-verified release with one concrete Design CI profile that exactly matches the initialized `app/` or `src/app/` project config. It verifies the complete source-copy delivery and canonical JSON intent/assertion-plan sidecars, cross-binds their artifact and source identities, then commits source, both sidecars, and the immutable lock through one journaled transaction. Candidate releases, missing profiles, path rewriting, partial byte sets, and unsigned fallback are rejected before consumer writes.

The lock records the selected profile, exact delivery files, sidecar descriptors, release digest, catalog generation, and runtime versions. Its delivery records are also the sole canonical input to current-source digest derivation, so a clean install starts with origin/current digest parity.

Forward exact-reference upgrades are lock-aware. Before replacing any byte, the installer validates the canonical existing lock, concrete profile, complete tracked source set, and both installed sidecars against their recorded digests and sizes. It then uses those digests as explicit transaction preimages for source, intent, assertion plan, and lock. Downgrades, same-reference manifest substitution, profile drift, target-set changes, missing files, unmanaged collisions, and local tampering fail closed without writes.

This package may be published because `@auora/cli` requires it at npm runtime. It is not a supported direct consumer interface: its exports, error details, and module organization may change with the CLI. Use `@auora/cli` for the supported v0.1 workflow.

No npm availability or Released artifact is claimed by this workspace documentation.

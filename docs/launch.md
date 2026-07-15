# AUORA open-source readiness checklist

AUORA is an implementation workspace, not a release candidate. The repository contains a legacy V1 preview catalog, unpublished workspace packages, and an in-progress V2 trust plane. There are currently zero public installs and zero released V2 artifacts.

## Before the first public repository release

- Decide which workspace packages are actually included in the first open-source release and mark all others private or internal.
- Remove local caches, generated build output, credentials, absolute paths, private benchmark material, and unapproved drafts from release archives and history.
- Run the private-corpus analysis without publishing source prompts, names, URLs, paths, phrase matches, or media.
- Keep every V2 artifact at candidate status until deterministic checks, independent originality evaluation, provenance review, rendered evidence, compatibility evidence, and human approval pass against exact digests.
- Do not present the V1 registry's Preview/Lab records as authenticated releases or verified installs.
- Build and test packages from a clean clone using `pnpm install`, `pnpm typecheck`, `pnpm test`, and `pnpm build`.
- Run `pnpm check:release` only as repository verification; a passing command is not itself publication approval.
- Publish contribution, security, governance, and release-key procedures before accepting external artifacts.

## Storefront truth gates

- `/`, `/library`, `/docs`, `/framework`, and artifact pages describe the current local preview accurately.
- The store states that V1 has 60 local Preview/Lab records and zero public installs.
- No V2 artifact or channel appears until it comes from a cryptographically verified catalog snapshot.
- Install controls remain absent or explicitly local-only until exact payload, command, consumer compile, rights, and release evidence are verified.
- Hosted API, MCP, npm, GitHub, pricing, checkout, and commercial claims remain absent until those services or releases exist.
- Public bundles contain no private prompt text, benchmark URLs, commerce metadata, credentials, or unapproved assets.

## First V2 release gate

- An authorized key signs every immutable release and the containing catalog generation.
- Every public record is generated from a `VerifiedReleaseEnvelope`, uses digest-addressed routes, and matches the signed generation.
- Exact source, displayed source, specimen source, fixtures, parameter schema, delivery files, and docs are digest-bound.
- Evidence identifiers resolve in an owned evidence store and every evidence digest matches.
- Accessibility, responsive, reduced-motion, performance, security, consumer-compile, exact-source, originality, provenance, and human-approval gates all pass.
- Rollback to the previous signed generation is exercised before publication.

## After a real release

- Record package and artifact versions independently.
- Preserve immutable release manifests, changelogs, evidence, and signing-key rotation history.
- Add families only through the verified V2 release path.
- Treat any hosted or commercial service as a separate, explicit product decision.

# Contributing to AUORA

AUORA accepts improvements to contracts, tooling, documentation, evaluation, and original interface artifacts. Contribution is a candidate workflow. Merging code does not make an artifact a verified release.

## Start locally

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm skill:validate
pnpm typecheck
pnpm test
pnpm build
pnpm consumer:preview:validate
pnpm test:e2e
```

Node 22 and pnpm 9.15.9 are the supported workspace baseline.

## Choose the correct boundary

- V1 packages and routes are compatibility surfaces. Preserve their public behavior unless a change is explicitly versioned.
- V2 contracts live in `@auora/catalog-contracts`; Node cryptography stays behind Node-specific subpaths.
- The legacy registry is presentation-only and must expose zero public installs.
- Only a `VerifiedReleaseEnvelope` may enter a signed V2 catalog generation.
- The store may show candidates and legacy previews, but must not imply they are released or installable.

## Propose an original artifact

1. Use `skills/design-with-auora` and choose the matching artifact contract.
2. Write all nine Intent Planes and one observable acceptance condition per plane.
3. State one design thesis and at least three task-specific decisions.
4. Implement one exact entry with fixtures, parameters, responsive behavior, reduced motion, and semantic fallback.
5. Run text originality privately. Do not submit the corpus or match details.
6. Attach evidence as `not-run`, `recorded`, `measured`, `passed`, or `failed`; never infer it from a clean build.
7. Request human review. Release signing happens outside generator and contributor authority.

Reference products may inform abstract animation, layout, interaction, and token techniques. Do not reproduce their source, names, copy, illustrations, screenshots, or distinctive compositions.

## Private corpus boundary

The prompt, section, and background collections outside this repository are private. Never commit excerpts, filenames, paths, URLs, media, source-derived hashes, nearest matches, or reproduction instructions. Only the fixed-vocabulary aggregate profile may be persisted.

## Pull requests

Keep changes scoped, document contract migrations, and add tests at the seam you changed. Do not weaken a gate to make a candidate pass. Call out user-owned changes if working in a dirty tree and never regenerate unrelated content.

## Release authority

Maintainers may merge candidates without releasing them. A V2 release additionally requires complete digest-bound evidence, rights confirmation, authorized human approval, an Ed25519 release signature, and inclusion in a signed catalog generation.

Repository-local preview proof does not grant that authority. `pnpm consumer:preview` regenerates the packed clean-consumer journey and its immutable proof; `pnpm consumer:preview:validate` only validates the committed pointer and bundle. Commit regenerated evidence only when the changed implementation intentionally changes the proof, and review the pointer diff as release-sensitive data. Ephemeral preview keys must never be promoted, persisted, or described as public signing keys.

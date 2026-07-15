# `@auora/cli`

AUORA v0.1 Design CI for a deliberately narrow environment: Node 22, pnpm 9, Next.js 16 App Router, React 19, TypeScript 5, and explicitly installed Chromium.

```bash
pnpm exec auora init
pnpm exec auora browser install chromium
pnpm exec auora add auora/nacre-control-plane@stable
pnpm exec auora check --url http://127.0.0.1:3000
pnpm exec auora explain <run-id>
pnpm exec auora apply <proposal.json> --url http://127.0.0.1:3000 --yes
```

- `init` validates the supported project and writes local configuration plus proposal-only agent instructions.
- `browser install chromium` is the only command that downloads the managed browser.
- `add` first reads the initialized App Router profile, then accepts only a matching cryptographically verified Nacre release. Exact source, the immutable intent contract, the closed assertion plan, and the lock are installed in one transaction. Builds without trusted signed release material fail closed without writing source.
- `check` verifies config, lock, intent, assertion-plan, profile, and complete delivery bindings before it opens Chromium. The closed interpreter accepts only the signed assertion operations; consumer source remains read-only while evidence is written below `.auora/runs`.
- `explain` writes a sanitized, provider-neutral repair brief. It never edits consumer source.
- `apply` is the only post-install command allowed to edit consumer source. It applies a bound `PatchProposalV1`, independently rechecks the same explicit loopback URL when supplied, and rolls back any rejected result.

Machine-readable output is available with `--json`. No telemetry is required or sent.

## Package support

`@auora/cli` is the only supported consumer interface in v0.1. Its npm runtime closure also requires `@auora/catalog-contracts`, `@auora/design-ci`, and `@auora/release-engine`; those packages may be published as transitive implementation dependencies, but direct consumer imports are unsupported. The remaining workspace packages are private.

This repository does not claim that the CLI, its implementation dependencies, or Nacre are already published to npm or Released. Until trusted release material exists, `add` continues to fail closed.

## Workspace verification

```bash
pnpm --filter @auora/cli typecheck
pnpm --filter @auora/cli test
pnpm --filter @auora/cli build
```

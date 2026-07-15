# AUORA

AUORA is an open-source Design CI system for agent-built interfaces. It binds an interface to explicit visual intent, detects design drift after a requested change, explains the smallest safe repair, and applies an approved patch transactionally with an independent recheck.

## Current boundary

AUORA v0.1 is a repository-local technical preview, not a production release. The packed clean-consumer journey is implemented and independently recheckable, but no AUORA package is available from a public registry, no `stable` artifact alias exists, and the Nacre candidate remains unsigned, unapproved, evidence-incomplete, and on hold.

The proof is intentionally narrow:

- `@auora/cli` — the only supported product interface: `init`, explicit Chromium setup, exact-source `add`, `check`, `explain`, and guarded `apply`.
- `@auora/design-ci`, `@auora/catalog-contracts`, and `@auora/release-engine` — publishable transitive implementation dependencies required by the CLI package graph. Direct consumer use is unsupported in v0.1.
- `skills/design-with-auora` — full design guidance plus a proposal-only Design CI repair mode.
- `@auora/artifacts-react` — the workspace-private source of Nacre Control Plane, the canonical release-candidate proof artifact.
- `apps/store` — the five-surface product site: home, library, Nacre, framework, and docs.

These four publishable package names describe the packed dependency topology. `@auora/cli` is the sole supported interface; the other three packages are unsupported implementation transitives. “Publishable” means eligible to enter that package closure, not published to npm or publicly available.

Public HTTP API, MCP, hosted Studio, accounts, pricing, and commerce are deferred. They are not v0.1 capabilities.

## Requirements

- Node.js 22
- pnpm 9
- Next.js 16 App Router, React 19, and TypeScript 5 for consumer projects
- Chromium installed explicitly for rendered checks

## Work on the repository

```bash
pnpm install
pnpm check
pnpm dev
```

The Store runs at `http://localhost:3010`. Run the full repository suite, including the read-only validation of committed preview evidence and Store browser journeys, with:

```bash
pnpm check:release
```

The future public command contract can be inspected locally after building:

```bash
pnpm --filter @auora/cli build
node packages/taste-cli/dist/cli.js --help
```

## Reproduce the packed technical preview

```bash
pnpm consumer:preview
pnpm consumer:preview:validate
```

`consumer:preview` packs the exact four-package closure, installs it into a clean offline Next.js consumer, and executes the full Original → explicit contract transition → intentional drift → check → explain → rollback drill → apply → independent recheck journey in Chromium. It writes a content-addressed proof bundle and the canonical pointer at `data/evidence/nacre/technical-preview.json`.

The preview uses ephemeral, in-memory signing keys strictly as a trust-path test fixture; it does not persist private material or create release authority. `consumer:preview:validate` is read-only: it checks the committed pointer, every referenced proof byte, the exact five intended drift failures, all six requested-behavior passes, rollback, accepted repair, and final independent result.

The `1.0.0` Original and `1.1.0` requested refs inside that historical proof are harness-only variants. They record the explicit contract transition without representing either ref as a public release.

The journey uses an already-installed local Chromium. The separate packed-package audit verifies that `auora browser install` resolves the Playwright command from the installed package closure; it deliberately invokes help rather than downloading a browser during the audit.

The normal resolver remains fail-closed. `auora add auora/nacre-control-plane@stable` exits without source writes until exact source, complete release evidence, named human approval, a trusted release signature, and a signed catalog generation all verify. The repository-local preview is not a substitute for any of those gates.

## Trust model

- The Store preview, install output, and evidence bind to one immutable source digest.
- Agent output is a versioned patch proposal; the agent does not own filesystem mutation.
- `apply` checks scope, preimages, budgets, role boundaries, and contract bindings before writing.
- Writes use staging, journaled backups, atomic commit, independent recheck, and rollback on regression or inconclusive evidence.
- Stale, missing, environment-error, and unverified results never render as success.
- Release authority remains human and signature-bound.

## Measured research

The 56-pass research runner is adapter-driven and preregistered: 54 one-axis development mutations followed by two sealed holdout audits with three blinded reviewers. It may recommend human review; it cannot edit the skill, approve a candidate, sign a release, or publish anything. Until a live adapter and blinded evidence exist, AUORA does not claim that the system is self-improving.

## Originality and privacy

The prompt and section collections outside this package are private research inputs. AUORA may learn generalized patterns and evaluation criteria from them, but it does not publish source prose, source visuals, URLs, or reconstructable examples. Public artifacts must be written from scratch, provenance-complete, and independently reviewed.

## Open-source workspace

The workspace is MIT licensed and prepared for future repository publication. No Git remote or public package release is claimed here. See [CONTRIBUTING.md](./CONTRIBUTING.md), [SECURITY.md](./SECURITY.md), [GOVERNANCE.md](./GOVERNANCE.md), and [docs/auora-master-plan.md](./docs/auora-master-plan.md).

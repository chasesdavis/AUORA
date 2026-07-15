# Architecture

Status: repository-local technical preview. The packed clean-consumer journey is implemented and committed as immutable local proof. No AUORA package or artifact is represented here as an available npm release, hosted service, stable alias, or Released install.

## Supported product seam

`@auora/cli` is the only supported consumer interface in v0.1. It owns the six-command journey: `init`, `browser install`, `add`, `check`, `explain`, and `apply`. The CLI keeps install resolution fail-closed until trusted signed release material exists.

Three packages sit behind that seam and may need to be publishable so a packed CLI can resolve its npm runtime dependency closure:

- `@auora/catalog-contracts` provides versioned schemas.
- `@auora/release-engine` provides digest and release-verification implementation.
- `@auora/design-ci` provides rendered evaluation and transactional repair implementation.

They are transitive implementation packages, not independently supported product interfaces. Direct consumer imports are unsupported in v0.1. This topology gives CLI callers a small interface while keeping the contract, trust, and evaluation implementation local to dedicated modules.

```text
@auora/cli                         supported consumer interface
  ├─ @auora/catalog-contracts      unsupported transitive implementation
  └─ @auora/design-ci              unsupported transitive implementation
       ├─ @auora/catalog-contracts
       └─ @auora/release-engine    unsupported transitive implementation
            └─ @auora/catalog-contracts
```

The repository validates this exact four-package publishable set and audits the packed CLI dependency closure. The clean-consumer preview installs those archives offline and exercises the CLI from the packed result. Package topology and local execution do not authorize npm publication or artifact release.

## Workspace-private modules

All other packages are private in v0.1. This includes Nacre source (`@auora/artifacts-react`), the legacy taste compiler/evaluator/learning modules, React experiment modules, catalog drafts, the SDK, API, MCP, specimen runtime, effects runtime, and generated registry. They remain useful implementation and research inputs without becoming launch promises.

Nacre is copied as exact source through the CLI's signed-release workflow; consumers do not install `@auora/artifacts-react` as a runtime package.

## Design CI trust path

```text
signed catalog record + immutable source bytes
  -> CLI verification and transactional install
  -> immutable local lock + intent contract
  -> caller-managed Next.js render
  -> browser observations + deterministic rules
  -> bound report and provider-neutral explanation
  -> proposal-only agent output
  -> preimage/scope/budget validation
  -> transactional apply + independent recheck
  -> commit on acceptance or selective rollback
```

The first adapter is deliberately narrow: Node 22, pnpm 9, React 19, Next.js 16 App Router, TypeScript 5, and explicitly installed Chromium.

## Technical-preview proof boundary

`pnpm consumer:preview` creates a clean temporary consumer, installs the four packed archives offline, and exercises the full historical proof journey:

```text
Original source + Original contract
  -> explicit human-recorded approval-queue contract transition
  -> requested behavior implemented with intentional design drift
  -> rendered check + deterministic explanation
  -> rejected partial repair + exact rollback
  -> bound complete proposal + transactional apply
  -> independent rendered recheck
```

The generator persists a content-addressed bundle below `runs/technical-preview/consumer/` and updates `data/evidence/nacre/technical-preview.json`, a canonical repository-relative pointer using schema `auora.technical-preview-pointer/1.0.0`. `pnpm consumer:preview:validate` performs no generation or mutation; it verifies the pointer, integrity envelope, referenced files, reports, frames, final source, and outcome invariants.

The proof is scoped `technical-preview-test-only` and records `publicReleaseClaim: false`. Its ephemeral Ed25519 keys exist only in memory to test the signed path. This establishes that the implemented packed journey works locally; it is not a public key ceremony, public registry test, named human approval, protected release, or production certification.

The proof's `auora/nacre-control-plane@1.0.0` Original and `@1.1.0` requested refs are harness-only historical variants. Their purpose is to make the contract transition and exact source history explicit; neither ref is a public release or registry version.

The capability manifest therefore records three separate facts for each CLI command: `implemented`, `technicalPreviewVerified`, and `publicAvailable`. The first two are true; the last remains false until an independently authorized public release exists. The golden journey covers `init`, `add`, `check`, `explain`, and `apply`; the packed-package audit verifies `browser install` command discovery without performing a network browser download.

## Authority and privacy

- The CLI owns filesystem mutation; an agent may only propose a bound patch.
- A candidate, schema-valid manifest, package tarball, or local technical-preview proof is not release authority.
- Human approval and a trusted signature remain mandatory for a Released artifact.
- Generation and measured-learning modules cannot approve, sign, publish, or silently rewrite the skill.
- Private prompts, sections, backgrounds, provenance inputs, credentials, and benchmark holdouts must not enter packed packages or public payloads.
- Public HTTP API, MCP, SDK, hosted Studio, accounts, pricing, and commerce remain deferred.

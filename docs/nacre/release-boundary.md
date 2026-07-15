# Nacre candidate and release boundary

Nacre is currently an unsigned, evidence-incomplete candidate on hold. The deterministic candidate builder derives byte-level file digests, an aggregate immutable origin source digest, strict profile-bound Design CI contracts, and a schema-valid V2 candidate manifest. The local packed technical preview proves an end-to-end test journey against those mechanisms. Neither fact makes the artifact released, publicly installable, or production-ready.

The lifecycle is deliberately one-way:

1. **Candidate build** — `pnpm nacre:candidate:build` regenerates the source bundle, intent contract, and candidate manifest from canonical repository bytes. The manifest remains `status: "candidate"`, its evidence bundle remains incomplete, its blocking rendered gates remain `not-run`, and it has no release signature.
2. **Candidate validation** — `pnpm nacre:candidate:validate` rebuilds everything in memory and fails when any canonical source, fixture, documentation file, generated digest, contract, or manifest has drifted. Package typecheck and tests are separate checks; the candidate manifest does not claim they ran merely because a developer generated it.
3. **Rendered evidence** — a clean consumer and authenticated Chromium adapter must produce accessibility, responsive, interaction, reduced-motion, performance, originality, provenance, security, SBOM, and license evidence bound to the same candidate source digest. The repository-local technical preview covers its declared Design CI journey only. It does not fill unmeasured release gates. Missing evidence remains missing; it is never represented by a placeholder pass.
4. **Human approval** — Chase or another explicitly authorized human reviews the exact source, reports, unresolved risks, originality, and visual result. An agent, generated fixture, or CI identity cannot stand in for this decision.
5. **Signed release** — only after complete passing evidence and human approval may a separate release process create a verified manifest, sign its canonical payload with a trusted private key, and include the immutable ref in a signed catalog generation. Only that signed generation may create a `stable` alias.

The candidate builder has no signer, private-key input, approval constructor, verified-status branch, or catalog-alias output. Generated `IntentContractV1` and candidate metadata are digest bindings and are excluded from the origin bytes they describe; their own digests are recorded in `release/source-bundle.json`.

## Local proof, not release authority

`pnpm consumer:preview` packs `@auora/cli` and its three implementation dependencies, installs them into a clean offline consumer, and records the full Original → contract transition → drift → repair → independent recheck story. It writes an immutable content-addressed bundle below `runs/technical-preview/consumer/` and a canonical pointer at `data/evidence/nacre/technical-preview.json`.

`pnpm consumer:preview:validate` is the read-only verifier for that committed pointer. The pointer is schema-versioned, repository-relative, scoped `technical-preview-test-only`, and explicitly carries `publicReleaseClaim: false`. The test uses ephemeral in-memory keys to exercise signature verification without creating a public trust root or retaining private material.

The preview's `@1.0.0` Original and `@1.1.0` requested refs are harness-only historical variants. They make the approval-queue contract transition auditable; they do not publish a new Nacre version, authorize either ref, or create a `stable` alias.

Accordingly, the preview may support the claim “the packed local Design CI journey passed.” It may not support “Nacre is Released,” “install from npm,” “use `@stable`,” “production-ready,” or “publicly signed.” Those claims remain blocked by complete release evidence, named human approval, public key governance, protected signing, signed catalog inclusion, and registry verification.

The proof specification uses dotted human-facing IDs such as `request.approvals.nav-destination`. `IntentContractV1` uses the contract schema's equivalent lowercase hyphenated slug, `request-approvals-nav-destination`; `intent/approval-queue-proof.json` records both values so the mapping is explicit and deterministic.

# V2 release protocol

Use this protocol for implemented artifacts and any claim about release status.

## Lifecycle

1. Keep new work at `candidate`.
2. Build one canonical artifact contract and one complete nine-plane Design Graph.
3. Derive every file digest and the aggregate source digest from exact bytes. Do not accept caller-supplied digests as authority.
4. Execute the exact entry source in the specimen. The preview, displayed code, delivery files, fixtures, and evidence must bind to the same revision.
5. Run deterministic gates, rendered evidence, text and visual originality, provenance, license, security, SBOM, and human review.
6. Permit signing only when every required evidence kind passed, rights are complete, and the gate report is review-eligible.
7. Sign the canonical manifest payload with Ed25519. Then place the full-manifest digest in a separately signed catalog generation.
8. Expose search, aliases, installation, API, and MCP delivery only from a cryptographically verified catalog snapshot.

## Required evidence

Require schema, typecheck, unit, consumer compile, exact source, interaction, accessibility, responsive, reduced motion, performance, text originality, visual originality, provenance, license, human approval, security, and SBOM evidence.

A missing result is `not-run`, never a pass and never zero similarity.

## Invariants

- Require exactly one product, content, visual, interaction, accessibility, responsive, motion, performance, and originality plane.
- Require unique source paths, fixture ids, property names, state ids, transition ids, and surface tokens.
- Require acyclic composition parents and a reading order containing every composition node once.
- Require every behavior state to be reachable from the initial state.
- Require JSON artifacts to use an `application/json` entry.
- Require release prompts to reference digest-bound Markdown or JSON documentation source.
- Exclude candidate and yanked releases from search and channel aliases.
- Never project a legacy preview into V2 verified state.

## Learning authority

A learning run may recommend a candidate for human review. It may not sign, publish, install, mutate the skill automatically, or claim blind visual/originality certification. Change one generator variable per pass, keep evaluator policy fixed, and preserve holdout cases.

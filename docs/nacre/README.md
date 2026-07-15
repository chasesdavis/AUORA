# Nacre Control Plane implementation brief

Status: `draftReady`; not `publishable` until coded fixtures, rendered comparison, provenance verification, accessibility review, and the AUORA release gates pass.

Nacre is AUORA v0.1's sole release-candidate proof system. It is a fictional product with transparently labeled sample data, not an AUORA dashboard and not evidence of customer adoption. It remains unreleased until its rendered evidence, clean-consumer journey, named human approval, signature, and protected catalog publication all pass.

## Thesis

Nacre feels like governed momentum: a matte operational field is organized around an offset evidence spine, and every state transition leaves a visible causal trace before a human gate can open.

This thesis rejects unrelated choices. A decorative visual that does not clarify sequence, evidence, consequence, or recovery does not belong in Nacre.

## Files and implementation order

1. [`art-direction.md`](./art-direction.md) defines audience, spatial system, tokens, responsive behavior, component boundaries, motion, accessibility, and asset provenance.
2. [`content-model.md`](./content-model.md) defines the real page information architecture, exact launch copy, sample run data, and complete async/approval/offline/retry behavior.
3. [`proof-fixtures.md`](./proof-fixtures.md) defines hostile content fixtures and the immutable Original, Requested, Drift, and Repaired frames used by the public preservation story.
4. [`release-boundary.md`](./release-boundary.md) defines the candidate, rendered-evidence, human-approval, and signed-release boundary.

Implementation order:

1. Approve the content and asset manifest.
2. Build Nacre as a clean-consumer artifact, without AUORA chrome.
3. Build and digest immutable fixtures from that source.
4. Run responsive, state, keyboard, reduced-motion, fallback-font, and provenance checks.
5. Render Nacre through the disclosed AUORA iframe harness.
6. Conduct a post-implementation visual audit before any Released status or install command appears.

## Product boundary

Nacre supplies a product-launch page with an embedded operational specimen. It demonstrates one coherent visual system across marketing explanation, product UI, state transitions, and documentation handoff.

It does not supply:

- A functioning backend, authentication system, or production agent runner.
- Claims of real customers, reliability, adoption, or benchmark advantage.
- AUORA's check/evidence interface inside the artifact.
- A generic dashboard shell, card kit, or collection of detachable visual effects.

## Fixed proof scenario

The sample run is `NAC-0421`, a fictional workflow that proposes a retrieval-policy update across three regions. The run gathers evaluation evidence, pauses at a consequence boundary, and requires human approval before promotion. Every page metric and event is labeled `Sample run`.

The public AUORA change request adds a cross-run approval queue and a navigation destination. The repaired frame must retain that queue and destination while restoring Nacre's hierarchy, trace continuity, keyboard order, and narrow-screen fit.

## Definition of done

The artifact is implementation-ready when these documents contain no unresolved product decisions. It is release-ready only when:

- Installed source and preview source digests match.
- All fixture manifests contain generated, not hand-authored, digests.
- Requested-behavior assertions pass independently of design checks.
- Every named state is reachable in the state control and keyboard operable.
- The trace loom remains continuous at 320, 390, 768, 1024, and 1440px.
- There is no page-level overflow at 320px, 200% text zoom, or fallback-font load.
- Status, approval, and completion remain distinguishable without color or motion.
- Asset licenses and origins are recorded and human-reviewed.
- The rendered design passes a separate post-implementation design audit.

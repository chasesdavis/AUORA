# AUORA Design Graph V2

Status: implementation draft. This document describes the V2 contract being built beside the legacy V1 preview. No V2 artifact is released; the eight current V2 artifacts are candidates with release evidence marked `not-run`.

## Purpose

AUORA treats design as a proof-carrying compilation process. A brief does not compile directly into decorative code. It first becomes an explicit intent, composition, behavior, and surface model. A release is valid only when the resulting artifact is bound to accessibility, responsive, performance, originality, provenance, and exact-source evidence.

```text
Brief -> Intent -> Composition -> Behavior -> Surface
      -> Source -> Render -> Evaluate -> Repair -> Verify -> Release
```

The graph is provider-neutral. Model adapters may propose or repair graph nodes, but deterministic schemas and release gates remain authoritative.

## Five planes

### Intent plane

Captures the audience, objective, primary action, content obligations, platform, accessibility needs, motion tolerance, density, and delivery constraints. Missing low-risk details may use declared defaults; missing decisions that change the product outcome remain unresolved.

### Composition graph

Describes semantic regions and their relationships rather than a screenshot-shaped list of coordinates. Nodes declare hierarchy, reading order, container behavior, intrinsic size, responsive transitions, and edge contracts. This lets the same design intent survive content growth and viewport changes.

### Behavior graph

Describes inputs, states, transitions, feedback, interruption, and recovery. Every transition names its trigger, purpose, affected property, timing band, interruption rule, and reduced-motion behavior. Decorative motion without a semantic or feedback role is rejected.

### Surface system

Defines typography roles, spacing rhythm, semantic color, geometry, material, imagery, effects, and rendering budgets. V2 uses an ink-and-warm-white foundation with semantic color reserved for evidence, selection, and state. Effects must protect reading and control zones.

### Evidence ledger

Binds checks to the exact source revision. Accessibility, performance, responsiveness, originality, provenance, install parity, and human approval evidence become stale whenever bound source, documentation, parameters, or fixtures change.

## Artifact lifecycle

- A **specimen** is original source at one immutable revision.
- A **fixture** is safe content or state data used to demonstrate the specimen.
- A **parameter schema** is the serializable, validated customization surface.
- A **variant** is a reviewed parameter preset, not a separate artifact unless source or behavior materially differs.
- A **candidate** is an unreleased revision under evaluation.
- A **release** is an immutable candidate with complete digest-bound evidence and human approval.
- A **demo** executes the exact released source with a fixture.
- A **reference** is private benchmark material and can never become a specimen or release.

Publication is deliberately separate from draft readiness. Generation and learning systems can create and rank candidates; they cannot promote releases.

## Exact-source invariant

The preview, code view, install payload, release manifest, generated usage, and generated implementation prompt must resolve from the same canonical artifact record.

```text
previewSourceDigest
  = displayedCodeDigest
  = installPayloadDigest
  = releaseManifest.sourceDigest
```

No storefront-specific proxy implementation may stand in for delivered source.

## Parameter safety

V2 parameters support booleans, bounded numbers, enums, colors, lengths, restricted text, deterministic seeds, two-dimensional points, and named fixtures or slots. Values are parsed and clamped before reaching source.

Parameter data may not contain executable JavaScript, arbitrary CSS, shaders, imports, remote code, or serialized React markup. Content slots resolve only to declared fixtures or application-owned children.

## Rendering tiers

| Tier | Renderer | Compressed budget | Baseline |
| --- | --- | ---: | --- |
| 0 | Static CSS | 5 KB | No frame loop |
| 1 | CSS or SVG motion | 15 KB | At most two concurrent animations |
| 2 | Canvas 2D | 35 KB | 60 FPS target, 30 FPS floor, DPR at most 2 |
| 3 | WebGL | 65 KB lazy | Context-loss recovery and bounded GPU memory |

Fallback order is WebGL, Canvas, SVG, then static CSS. Effects pause when hidden or outside the viewport. A renderer failure must preserve semantic content and actions. Reduced motion receives a stable static frame unless motion is essential to understanding the state.

## Originality boundary

The sibling prompt, section, and background collections are private benchmark material. AUORA may abstract aggregate pattern families and numeric similarity results in memory. Public artifacts must not expose reference text, names, URLs, paths, media, or identifiable compositions.

Every candidate combines multiple pattern families and at least three task-specific decisions. Repeated release structures are rejected by the batch-diversity gate. Numeric similarity is evidence, not proof of authorship; rendered comparison and provenance review remain required.

## Release gate

A release requires:

- quality at least 80/100;
- originality at least 16/20;
- no rubric dimension below 14/20;
- text and rendered originality evidence;
- verified accessibility, responsive, performance, and clean-install evidence;
- dependency and asset-rights records;
- exact-source digest parity;
- complete provenance;
- digest-bound human approval.

Missing evidence blocks publication and must never be represented as a successful zero-similarity result.

These requirements are the implemented contract boundary and intended release policy. They do not mean a current candidate has satisfied the gate. A release becomes available to V2 consumers only through a valid artifact signature and a valid signed catalog generation.

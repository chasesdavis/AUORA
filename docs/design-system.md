# AUORA product design system

Status: visual direction for the local preview. This document describes intended product behavior; it is not release, install, accessibility, or originality evidence.

The current flagship concepts at `docs/design/flagship/gallery-concept.png` and `docs/design/flagship/button-detail-concept.png` are the visual references for the open-source product surface. Browser renders and interaction evidence remain the implementation source of truth.

## Direction

- Technical artifact atlas: true-black canvas, matte near-black surfaces, white instrument frames, and gray rules.
- Condensed, emphatic display typography paired with neutral sans-serif body text and monospaced operational UI.
- Offset spines, package rails, workbenches, code windows, evidence ledgers, and precise diagrams.
- Square corners, one-pixel rules, no shadow, and density that comes from information—not decoration.
- Syntax colors are reserved for code and semantic terminal output. Product chrome remains monochrome.
- No gradients, glass, glow, purple marketing effects, floating orbs, pricing walls, fake metrics, or unlabelled research.

## Tokens

| Token | Value |
| --- | --- |
| canvas | `#050505` |
| surface | `#0b0b0b` |
| raised surface | `#111111` |
| ink | `#f7f7f5` |
| muted ink | `#969696` |
| rule | `#282828` |
| strong rule | `#484848` |
| syntax cyan | `#64d8f4` |
| syntax amber | `#f4c15d` |
| syntax violet | `#b7a5ff` |
| terminal success | `#68d391` |
| terminal danger | `#ff7b72` |
| max width | `1540px` |

## Product copy

- Navigation: `AUORA`, `Library`, `Docs`, `SDK`, `CLI`, and configured `GitHub`.
- Homepage headline: `Design infrastructure for agents.`
- Homepage support: `Plan, compile, evaluate, and ship original interfaces from a typed, provider-agnostic system.`
- Primary actions: `Explore the SDK`, `Browse specimens`.
- Library title: `The design artifact atlas.`
- Library families: `Components`, `Sections`, `Templates`, `Mobile`, `Backgrounds`, `Agent kits`.
- SDK title: `Taste as a typed system.`

## Core surfaces

- Dark split hero with a working brief-file switcher, syntax-colored contract, and compile ledger.
- Six-package rail that exposes the actual monorepo boundaries.
- Brief → Plan → Compile → Evaluate pipeline with explicit evidence artifacts.
- Searchable, family-filterable atlas showing the legacy V1 catalog's 60 local Preview/Lab records across seven families.
- V2 specimen surfaces for twelve draft candidates, once wired to exact-source fixtures and the signed-catalog trust path.
- Code-native previews for a component, editorial section, full template, mobile flow, generated background, and agent kit.
- In-depth documentation frame with filterable navigation, SDK APIs, CLI commands, package architecture, and release evidence.
- Candidate detail pages with source, fixtures, parameters, intended anatomy, evidence state, and release blockers. Install controls appear only for a future signed V2 release.

## Maturity language

- `Ready` requires exact-source preview identity, consumer-install verification, accessibility evidence, approved provenance, and human release approval. The current workspace contains zero Ready artifacts.
- `Preview` is legacy V1 presentation metadata for a coherent local concept with release gates pending. It is not an authenticated V2 status and currently carries no public install authority.
- `Lab` means inspectable local design research with incomplete behavior, delivery, or evidence. Lab artifacts have no public install authority.
- `Candidate` is the V2 draft state. All eight current V2 artifacts are candidates with evidence `not-run` and `publishable: false`.
- Generated starters remain quarantined until deterministic evaluation, provenance review, and human approval pass.

## Responsive behavior

- Desktop uses a split hero, three-column atlas, persistent documentation navigation, and on-page contents rail.
- Tablet stacks major narrative/code pairs and changes atlas cards to two columns.
- Mobile collapses the site navigation, stacks actions, keeps code horizontally scrollable, and reduces documentation navigation to the active section.
- Maintain 44px primary interaction targets, visible focus, semantic landmarks, no horizontal page overflow, and a reduced-motion path.

## Fidelity checks

- True-black canvas and white-only product accents outside syntax and terminal semantics.
- Oversized condensed headlines with no clipping at 1440px or 390px.
- Working search/filter interactions on the atlas and documentation navigation.
- Colored syntax, line numbers, copy controls, and horizontally resilient code.
- Hairline rules align across the header, workbench, package rail, atlas, docs frame, and footer.
- Preview, Lab, and Candidate artifacts never imply Ready status. A future install surface must derive only from a cryptographically verified V2 catalog snapshot.
- The generated Quiet Current image is visible in its background specimen.

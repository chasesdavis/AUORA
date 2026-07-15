# AUORA v0.1 Design Contract

> Current boundary: Nacre is a release candidate, not a Released artifact. In this document, `Released` names the lifecycle state and post-gate interface requirements; it is not a claim about the current repository or Store.

## Authority and release scope

This file is the binding public-product design contract for AUORA v0.1. It implements the approved route, lifecycle, trust, responsive, accessibility, and deferred-surface decisions in `docs/auora-master-plan.md`.

The earlier concept images in `docs/design/v2/` are historical references only. They do not override this contract, and no visual mockup is release-approved until the rendered product passes the post-implementation design audit.

AUORA v0.1 has five public product surfaces:

- **Home** (`/`): understand and experience design-intent preservation.
- **Library** (`/library`): distinguish the one Released system from experimental Labs.
- **Nacre Control Plane** (`/library/nacre-control-plane`): inspect, run, install, and verify the exact-source proof.
- **Framework** (`/framework`): understand contracts, hard rules, soft intent, evidence, and repair.
- **Docs** (`/docs` and chapters): complete add, change, check, explain, repair, and recheck without guesswork.

Global navigation is `Library`, `Framework`, `Docs`, and `GitHub`. The wordmark returns Home. GitHub is an external repository link.

Studio, public SDK, HTTP API, MCP, pricing, accounts, billing, hosted checks, and dashboard navigation are deferred. Existing implementation routes for deferred surfaces must redirect or display a plain “future interface” notice. They must not look available, released, or commercially purchasable.

## Product and design thesis

AUORA is design CI for agent-built interfaces. The site must first demonstrate a complete visual system, then show a requested product change causing material drift, then prove that AUORA can explain and repair the drift without deleting the request.

The host product is a quiet technical gallery: restrained near-black and white chrome creates trust and leaves visual authorship to the artifact. Originality comes from inspectable design anatomy, coherent state behavior, and context-bound decisions—not from decorative technology motifs.

The host and artifact are separate visual systems. Nacre follows `docs/nacre/`; AUORA chrome must not recolor, restyle, or visually absorb it.

## Public lifecycle and result language

Artifact lifecycle and check status are independent.

### Artifact lifecycle

- **Released:** exact source, install path, evidence, license, named human approval, and rollback are current.
- **Lab:** visual research only. It has no install button, no disabled install control, and no implied verification. Every Lab detail surface states `Preview only—not released` and links to Nacre as the Released proof.

Do not use `Beta`, `Verified`, `Available soon`, fake queue states, or maturity percentages as substitutes for these lifecycle values.

### Check status

- Hard constraints: `pass`, `fail`, `environment-error`, `not-run`.
- Soft intent: `aligned`, `drift`, `inconclusive`, `not-run`.
- Requested change: `preserved`, `regressed`, `unverified`.
- Freshness: `fresh`, `stale-after-edit`.
- Repair outcome: `not-requested`, `accepted`, `rejected`, `failed`, `rolled-back`.

A green `Intent preserved` result requires hard pass, soft aligned, requested change preserved, and fresh evidence. Inconclusive, stale, environment-error, and unverified states never render as green success.

## Homepage hierarchy

The homepage uses this order. Do not insert Labs, framework diagrams, or contribution promotion before the preservation story.

1. **Hero / Released proof:** concrete design-CI promise, Nacre live composition, one add command, and a compact trust strip.
2. **Preservation story:** Original → Requested change → Drift detected → Repaired.
3. **Trust in depth:** parity manifest, compatibility, dependencies, approval, evidence, and benchmark method.
4. **How the contract works:** hard constraints, soft intent, and requested-change preservation.
5. **Released artifact depth:** responsive states, exact source, contract, evidence, and add command.
6. **Labs:** clearly experimental previews organized by family.
7. **Framework, Docs, and contribution:** one next action per audience.

Every add command has an adjacent trust cluster. In the hero, its default view shows `Released`, exact-source parity, artifact/contract version, license, and last-verified time; an in-place `Compatibility and evidence` disclosure exposes React/Next ranges, runtime dependencies, approver role, benchmark, and complete evidence without sending the user elsewhere. All later add commands show the full trust cluster expanded.

## AUORA host visual system

### Aesthetic rules

- Quiet, precise, technical, and calm.
- Near-black canvas with white brand emphasis.
- Color appears only inside artifacts, syntax, focus, and semantic status.
- Prefer open bands, rails, ruled lists, tables, and large preview canvases over nested cards.
- Use sentence case. Utility labels may use compact capitalization, never decorative tracking or exhibition-style all caps.
- No aurora fields, neon glow, floating glass, abstract orbs, prisms, bento collages, grid backgrounds, marquees, calibration gauges, or decorative pseudo-system labels as the primary concept.
- No fake popularity, adoption, company, funding, testimonial, star, or benchmark claims.

### Typography

No custom font project is permitted in v0.1.

- **Display, reading, and UI:** Instrument Sans Variable, self-hosted, weights 400–650.
- **Code and utility data:** IBM Plex Mono, self-hosted, weights 400 and 500.
- **UI fallback:** `ui-sans-serif`, `system-ui`, `sans-serif`.
- **Code fallback:** `ui-monospace`, `SFMono-Regular`, `Consolas`, `monospace`.
- Use `font-display: swap`; fallback layouts must pass the same overflow and content-order checks.

Type scale:

- Hero: `clamp(3rem, 5.25vw, 5.75rem)`, line-height `0.98`, maximum 12 words before responsive copy review.
- Page title: `clamp(2.25rem, 4vw, 4.25rem)`, line-height `1.02`.
- Section title: `clamp(1.75rem, 3vw, 3rem)`, line-height `1.08`.
- Body large: `18–20px`, line-height `1.5`, maximum measure `62ch`.
- Body: `15–17px`, line-height `1.6`, maximum measure `72ch`.
- UI: `13–14px`, line-height `1.4`.
- Utility/code: `11–13px`, line-height `1.5`.

Hierarchy comes from scale, measure, placement, and space before color or extra font weight.

### Color

| Token | Value | Use |
|---|---:|---|
| `--auora-canvas` | `#080808` | Page background |
| `--auora-panel` | `#111111` | Bounded functional regions |
| `--auora-raised` | `#171717` | Menus, disclosures, active evidence |
| `--auora-strong-surface` | `#1D1D1D` | Pressed or selected utility surfaces |
| `--auora-border` | `#292929` | Structural rules |
| `--auora-border-strong` | `#3A3A3A` | Active boundaries |
| `--auora-text` | `#F5F5F3` | Primary text |
| `--auora-text-secondary` | `#A1A19A` | Supporting text |
| `--auora-text-quiet` | `#7F7F78` | Nonessential metadata only |
| `--auora-focus` | `#F5F5F3` | Focus indicator |
| `--auora-success` | `#78C990` | Confirmed success with text/icon redundancy |
| `--auora-warning` | `#E7B66B` | Warning or inconclusive evidence |
| `--auora-error` | `#E98484` | Failure or regression |
| `--auora-info` | `#8FB5E8` | Informational evidence |

Semantic color never becomes a persistent brand accent and never carries meaning alone. Text contrast must meet WCAG 2.2 AA in the rendered context; quiet text below `4.5:1` is restricted to nonessential decoration or qualifying large text.

### Layout and geometry

- Base unit: `4px`; spacing scale: `4, 8, 12, 16, 24, 32, 48, 64, 96, 128`.
- Maximum product width: `1536px`.
- Page gutter: `20px` narrow, `32px` tablet, `48px` desktop.
- Grid: 4 columns narrow, 8 columns tablet, 12 columns desktop.
- Use one physical-pixel rules wherever the device permits.
- Radius: `4px` controls, `6px` compact regions, `8px` preview frames, `10px` major functional surfaces, full only for circular controls.
- Do not wrap whole sections in decorative rounded containers.
- Artifact pages give the live preview more area and visual weight than marketing copy.

## Core surface contracts

### Library

- The Released Nacre proof always appears first and outside the Labs result grid.
- Labs expose family navigation, filters, view control, active filters, and result count without fake popularity sorting.
- A Lab result has a large useful preview, title, job, family, and `Preview only—not released`; it has no install affordance.
- Loading reserves specimen dimensions. Empty results preserve the query and offer clear-one/clear-all actions. Labs metadata failure must not remove the Released proof.
- At 320px Labs are a one-column preview list; 768px uses two columns; 1024px and above use three larger columns, never more tiny thumbnails.

### Nacre artifact detail

- Header order: breadcrumb, title/job, lifecycle, add command, adjacent trust, then preview.
- The preview boundary is visually labeled `AUORA preview tooling`; viewport, state, motion, reset, and evidence controls remain outside Nacre.
- Sections are `Preview`, `Source`, `Contract`, `Evidence`, `Accessibility`, and `Changelog`. There is no public API tab.
- On narrow screens use native headings and disclosures; do not make horizontal tab scrolling the only navigation method.
- `Source` defaults to exact installed files. Preview-only harnesses, fixtures, fonts/assets, dependencies, and reproduction commands appear in the parity manifest.

### Framework

- Explain the loop using the Released Nacre evidence, not abstract diagrams alone.
- Separate hard rules, soft intent, and requested-change assertions.
- Every framework concept returns to `Run the proof` or the relevant Docs chapter.
- Do not promote a public SDK, API, or MCP interface.

### Docs

- Preserve dense chapter navigation, code, tables, callouts, and outlines without page-level horizontal overflow.
- Version mismatch remains visible while preserving the current chapter and anchor.
- Offline cached pages show freshness and disable external/install actions.
- Documentation may describe internal architecture, but it must not imply deferred interfaces are public products.

## Preview isolation and evidence interaction

Released previews run in a titled, same-origin iframe using the clean-consumer harness. AUORA and artifact styles must not cross the boundary.

- `Enter preview` moves focus to the artifact's first landmark.
- First and last focus sentinels offer `Return to AUORA controls` and restore focus to the initiating control.
- Parent/iframe messaging is typed and limited to fixture ID, viewport, motion preference, reset, and focus-return events.
- Contract prose and executable instructions never cross the message channel.
- Reload retains the selected fixture. Crash replaces the frame with an environment-error panel and `Retry` / `Open standalone` actions.
- A preview harness may add isolation and focus utilities, but the parity manifest must identify every non-installed file and DOM contribution. Harness UI must not change artifact layout, source order, measurements, or state assertions.

The preservation story is a manual-activation tablist. Left/Right and Home/End move focus among tabs without changing the panel. Enter or Space activates the focused tab, updates `aria-selected`, and replaces the associated panel. Focus stays on the activated tab. Status changes use a polite live region.

Each finding targets a stable `data-auora-node`, exact source range, viewport, bounds, rendered-source digest, and screenshot digest. If the source digest changes, live highlighting and repair disable until recheck; historical evidence remains visible and labeled stale. Missing nodes report `target-unresolved` and never highlight a nearby element.

## Motion

Motion is minimal and functional:

- Input feedback: `80–140ms`.
- State transitions: `140–220ms`.
- Larger preview transitions: `220–360ms`.
- Entrances use ease-out, exits ease-in, spatial changes ease-in-out.
- Never animate more than two decorative properties at once.
- Motion must orient, explain, pace, or respond. Decorative loops are excluded from AUORA chrome.
- Essential explanation never autoplays. Motion longer than five seconds has Pause/Replay.
- `prefers-reduced-motion` replaces motion with immediate state changes while preserving order, content, and causality.

## Accessibility and responsive acceptance

WCAG 2.2 AA is release-blocking.

- Semantic landmarks and logical headings.
- Complete keyboard operation and visible focus.
- Every interactive mobile target is at least `44×44` CSS pixels.
- No information communicated only by hue, icon, position, or motion.
- No page-level horizontal overflow at `320px`; code and long commands scroll inside labeled regions.
- Preview iframes have titles, documented focus entry/exit, and no traps.
- Errors have associated summaries; focus moves only after explicit submission, never during background progress.
- Check/repair updates use `aria-live="polite"` without repeating unchanged content.
- Evidence crops have text alternatives describing the relevant region and violation.
- DOM order follows the 320px reading order at every width.

Release checks cover `320`, `390`, `768`, `1024`, and `1440px`; 200% text zoom; 400% browser zoom; keyboard-only; screen-reader sequence; forced colors/high contrast; reduced motion; touch; fallback fonts; and long/unbroken content.

## Content and trust rules

- State the requested user change separately from AUORA's repair.
- Always show that repaired output retains the requested behavior.
- Label fictional/sample evidence; do not imply customer use.
- Use direct product language and falsifiable claims.
- Name artifacts by job, not vague laboratory metaphor.
- Released source, live preview, fixtures, contract, evidence, and install output must remain honest about version and freshness.
- Never copy component source, brand expression, distinctive composition, names, or copy from reference libraries.

## Decisions log

| Date | Decision | Rationale |
|---|---|---|
| 2026-07-14 | Use Instrument Sans and IBM Plex Mono; no custom font | Stable open typography is more credible and testable than a type side project. |
| 2026-07-14 | Use near-black and white AUORA chrome | Neutral host chrome creates trust and keeps authorship inside artifacts. |
| 2026-07-14 | Limit v0.1 navigation to Library, Framework, Docs, and GitHub | Public IA must reflect the interfaces that are actually released. |
| 2026-07-14 | Defer Studio, public SDK/API/MCP, pricing, and account surfaces | They are not part of the approved design-CI proof. |
| 2026-07-14 | Use only Released and Lab lifecycle values | Installation and evidence claims must remain fail-closed. |
| 2026-07-14 | Isolate artifacts in a disclosed same-origin iframe harness | Exact artifacts need independent CSS/runtime behavior and explicit focus boundaries. |
| 2026-07-14 | Make Design Anatomy concrete through Contract and Evidence | Inspectable decisions and actual reports differentiate AUORA from a visual catalog. |

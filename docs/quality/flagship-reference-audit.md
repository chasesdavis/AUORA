# AUORA flagship reference audit

**Historical baseline notice:** This research audit predates the current 60-record V1 preview and the twelve V2 draft candidates. Its external capability analysis remains a planning reference. Counts and “AUORA today” statements below describe the dated snapshot, not released product state. The current workspace has zero public installs and zero released V2 artifacts.

Snapshot: 2026-07-14  
Scope: AUORA Components, Motion, and Backgrounds; public capability surfaces of 21st.dev, Magic UI, React Bits, Aceternity UI, Motion Primitives, shadcn/ui, and Radix Primitives.

## Executive decision

AUORA should not try to win by reproducing the market's largest effect catalog. Its credible opening is a smaller set of unusually complete primitives where the implementation, live preview, state model, accessibility contract, provenance, and recovery behavior all agree.

The current site has the beginnings of that position, but the visual product overstates the artifact fidelity:

1. The gallery preview is a separate miniature implementation, not the component users install.
2. Gallery interactions are disabled globally, so the motion and control pages are demonstrations in name but mostly static posters in practice.
3. Multiple catalog items install the same shared source file. The item names imply a one-component payload that does not yet exist.
4. State and accessibility notes are thoughtful, but the preview rarely proves them.
5. The black-and-white system is coherent but too uniform. Components, motion specimens, and backgrounds collapse into the same small dark rectangle.

The reset should therefore lead with **preview truth, state coverage, and an AUORA-specific behavior language**. The suggested brand territory is:

> **State is the ornament.** AUORA components make intent, progress, consequence, recovery, and evidence visible without decorative excess.

That is more defensible than another library of glow cards, gradient buttons, shaders, or cloned landing-page sections.

## Research boundary and provenance policy

This audit used official/public catalog, documentation, licensing, and repository pages only. No external implementation file, prompt, media asset, template, or source excerpt was imported into AUORA. Reference links below identify capabilities to study, not material to copy.

The following boundary is mandatory for any future self-improving loop:

- Learn from **abstract capability classes**: interaction model, state coverage, demo affordances, installation flow, documentation structure, and performance disclosures.
- Do not ingest external component code, prompts, screenshots, preview media, exact metadata, distinctive copy, or exact motion values as a training or generation corpus.
- Generate AUORA briefs from product jobs and constraints, not from one named external component.
- Require at least two independent reference systems for a concept, then add an AUORA-specific behavioral thesis before implementation.
- Record the reference URLs, access date, observed capability, license, and exclusion decision with every brief.
- Treat public visibility as neither permission nor license. Verify the exact item and current terms before any reuse.

This is a product and engineering audit, not legal advice.

## Source and licensing ledger

| Source | Public capability surface observed | License / terms observed | AUORA use decision |
| --- | --- | --- | --- |
| [Radix Primitives introduction](https://www.radix-ui.com/primitives/docs/overview/introduction) and [component showcase](https://www.radix-ui.com/primitives) | Low-level accessible behavior, focus management, keyboard navigation, collision handling, controlled/uncontrolled APIs, composable parts | [Repository license](https://github.com/radix-ui/primitives/blob/main/LICENSE): MIT | Safe for capability benchmarking. AUORA still creates original upper-layer visual and behavioral compositions. Preserve license notices if code is ever intentionally reused. |
| [shadcn/ui introduction](https://ui.shadcn.com/docs), [component catalog](https://ui.shadcn.com/docs/components), [CLI](https://ui.shadcn.com/docs/cli), and [MCP](https://ui.shadcn.com/docs/mcp) | Open-code distribution, large production primitive catalog, blocks, registry schema, namespaced registries, CLI inspection, MCP search/install | [Repository license](https://github.com/shadcn-ui/ui/blob/main/LICENSE.md): MIT | Benchmark distribution and documentation architecture. Do not let shadcn defaults become AUORA's visual identity. Any dependency or copied implementation must be declared. |
| [Motion Primitives catalog](https://motion-primitives.com/docs) and [repository](https://github.com/ibelick/motion-primitives) | Practical motion primitives, variant examples, transition APIs, preview/code pairing, CLI install, interactive and reduced-scope effects | Repository identifies MIT license | Benchmark motion API and demo completeness. Build AUORA timing, geometry, state semantics, and demos from original briefs. |
| [Magic UI component catalog](https://magicui.design/docs/components), [MCP documentation](https://magicui.design/docs/mcp), and [public repository](https://github.com/magicuidesign/magicui) | Broad visual-effects catalog, device mocks, motion/text/background families, multiple examples, prop tables, shadcn install, MCP | Public repository is MIT. [Magic UI Pro license](https://pro.magicui.design/license) restricts redistribution and competing derivative products | Public OSS pages may inform high-level capability coverage. Pro templates/blocks are excluded entirely. Never blend Pro material into AUORA's library or loop. |
| [React Bits index](https://reactbits.dev/get-started/index), [repository](https://github.com/DavidHDev/react-bits), and [license](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md) | Large animation/background/cursor catalog, multiple implementation variants, background and texture tools, CLI distribution | MIT plus Commons Clause; current license prohibits selling, sublicensing, or redistributing the components themselves or ports | Catalog-level capability benchmarking only. Do not reuse or port implementation, shader, effect composition, demo, or distinctive visual treatment into AUORA's redistributable library. |
| [Aceternity UI Explore](https://ui.aceternity.com/explore), [categories](https://ui.aceternity.com/categories), [CLI](https://ui.aceternity.com/components/cli), and [changelog](https://ui.aceternity.com/changelog) | Components, blocks, templates, labs, shaders, interactive demonstrations, full-screen preview, controls, shadcn-compatible registry, MCP | [General terms](https://ui.aceternity.com/terms) reserve site material and prohibit copying/redistribution. [Item licence](https://ui.aceternity.com/licence) prohibits marketplace redistribution and derivative template products | Capability and product-surface observation only. No source, prompt, preview asset, or derivative visual composition may enter AUORA's marketplace. |
| [21st.dev public marketplace](https://21st.dev/), [community browse surface](https://21st.dev/community/components), [publishing guidance](https://help.21st.dev/publishing/component-structure), and [terms](https://21st.dev/terms) | Broad community marketplace across components, marketing blocks, templates, themes, shaders, screens, CLI/MCP, and AI-assisted creation | Terms updated 2026-06-23 prohibit scraping, AI training on marketplace content without consent, redistribution, and reuse of media/structured metadata | **Restricted benchmark.** Use only the existence of broad product capability classes. Do not retain item-level prompts, code, screenshots, media, or metadata; do not include marketplace content in AUORA's self-improving loop. Exact author and artifact license would need separate verification and permission. |

### Important conflicts to resolve conservatively

- “Open source” marketing language does not supersede site terms or an item-specific license.
- A permissive repository license does not cover separate paid templates, media, trademarks, or marketplace submissions.
- React Bits' current Commons Clause makes its components unsuitable as implementation inputs for a competing redistributable component library.
- Aceternity's marketplace/template restrictions make even modified derivative products unsuitable for AUORA.
- 21st.dev's terms explicitly exclude its marketplace content from an automated training loop without consent. AUORA must not use it for the proposed Karpathy-style prompt-learning corpus.

## Capability taxonomy

The market separates into three layers. AUORA needs all three, but should differentiate at the behavioral-contract layer.

### 1. Behavioral foundations

| Capability | Strong public examples | AUORA today | Reset implication |
| --- | --- | --- | --- |
| Accessible overlays, focus, keyboard, collision | Radix, shadcn/ui | Dialog and command concepts exist, but are not full focus-managed primitives in the public source | Use a proven accessibility foundation or implement equivalent tests; make AUORA's consequence and recovery model the original layer. |
| Forms and compound inputs | Radix, shadcn/ui, 21st.dev taxonomy | Field group and file drop are basic | Add async validation, dependency states, upload lifecycle, error recovery, and density variants. |
| Navigation and disclosure | Radix, shadcn/ui, Motion Primitives | One static navigation rail; no robust mobile collapse, nested state, or overflow proof | Ship one adaptive navigation flagship with desktop, compact, and mobile behavior from the same source. |
| Data and feedback | shadcn/ui, Radix, community catalogs | Data table, notices, empty state, event timeline exist | Upgrade from visual samples to production behavior: sorting, selection, pagination, retry, durable notices, empty/error/offline. |

### 2. Motion and visual atmosphere

| Capability | Strong public examples | AUORA today | Reset implication |
| --- | --- | --- | --- |
| Presence and layout transition | Motion Primitives, Magic UI | Presence is a show/hide transform; preview loops independently of the source | Add interruptible lifecycle semantics, replay/scrub controls, focus continuity, and real source-driven demos. |
| Scroll and narrative motion | Motion Primitives, Magic UI, Aceternity | One hard-coded 64% poster | Ship a scrollable, chapter-aware demonstration with live values and reduced-motion mode. |
| Pointer, spotlight, magnetic, cursor | Motion Primitives, Magic UI, React Bits | One radial gradient following pointer in source; preview itself is noninteractive | Keep pointer effects bounded and informationally neutral; support keyboard/touch/static paths and performance evidence. |
| Text and number effects | Motion Primitives, Magic UI, React Bits | Text reveal and number ticker exist | Add interruption, dynamic content changes, locale/format coverage, replay, and before/after accessibility snapshots. |
| CSS/SVG/Canvas/WebGL backgrounds | Magic UI, React Bits, Aceternity, 21st.dev taxonomy | Six mostly low-contrast CSS fields | Create tiered renderers, explicit content-safe zones, luminance controls, static posters, and device budgets. |

### 3. Library product and delivery

| Capability | Strong public examples | AUORA today | Reset implication |
| --- | --- | --- | --- |
| Search, taxonomy, full-screen demos | 21st.dev, Aceternity, Magic UI, React Bits | Filtering is useful; cards are visually small and detail previews are not full-screen | Add full-screen/playground mode, meaningful family-specific filters, and a state matrix thumbnail. |
| Registry and CLI | shadcn/ui, Aceternity, Magic UI, React Bits | Registry, API, CLI, and MCP exist | Preserve this advantage, but enforce one item = one truthful payload and add `view`, `diff`, and dry-run proof. |
| Agent discovery | shadcn MCP, Magic UI MCP, Aceternity CLI/MCP | AUORA exposes MCP/API documentation | Return design contract, state inventory, evidence status, and compatible compositions, not just install metadata. |
| Documentation depth | Radix, shadcn/ui, Motion Primitives, Magic UI | Good site-wide docs; artifact anatomy is mostly family-generic | Generate artifact-specific props, anatomy, state charts, accessibility behaviors, test evidence, and performance budgets from source metadata. |

## AUORA baseline at the audit date

Local snapshot:

- 48 legacy V1 preview records across seven families.
- Components: 13; Motion: 6; Backgrounds: 6.
- The detail page already has viewport, theme, code, API, accessibility, design-anatomy, and changelog surfaces.
- Registry delivery, API, CLI, MCP, documented accessibility intent, and provenance policy are real strategic assets.

### What is already worth keeping

- The restrained black-and-white shell is legible and consistent.
- Artifact family filters and maturity metadata make the catalog inspectable.
- Accessibility and state notes exist as first-class registry data.
- The distinction between ready and preview material is visible.
- Background descriptions already mention content-safe zones and reduced motion.
- The framework can expose the same registry through site, API, CLI, and MCP.

### Visual and product-quality gaps

#### P0 — preview and payload truth

Evidence in the current repository:

- `apps/store/components/ArtifactPreview.tsx` contains bespoke preview miniatures rather than rendering the exported registry components.
- `data-table` intentionally maps to the same `SignalTable` miniature as `signal-table`, so two catalog items show the same specimen.
- `apps/store/app/globals.css` applies `pointer-events: none` to preview buttons and inputs. Search, toggles, dialogs, uploads, navigation, and motion triggers cannot demonstrate their behavior.
- The detail “light theme” is an inversion filter over the dark preview, not a token-level light theme.
- Action button, command menu, data table, dialog, file drop, navigation, empty state, notices, and field group all deliver the same `components/auora/foundation.tsx` payload. The generated `action-button.json` and `command-menu.json` payloads are byte-equivalent.
- Motion items similarly deliver one shared motion file; several backgrounds deliver one shared field file.
- Detail usage examples are generated from the slug and render an empty component tag even when the component requires props.

Required correction:

1. Every flagship slug owns a source entry, demo fixture, manifest, props schema, and test suite.
2. Both gallery and detail previews import that exact source entry.
3. The installed result must match the preview at the documented default props.
4. Usage snippets must be generated from a checked example fixture, not from a slug-to-name guess.
5. Shared internal utilities are allowed, but each public artifact must have an explicit entry point and non-colliding target.

#### P0 — state proof

The registry describes more states than the product demonstrates. A professional component library must let a reviewer trigger the claim.

Required demo harness for every flagship:

- live interaction, keyboard path, and reset;
- default, hover/focus, busy, success, empty, error, offline, and reduced-motion states where applicable;
- responsive desktop/tablet/mobile widths;
- real dark and light tokens;
- props/variant controls with a copyable fixture;
- full-screen mode;
- replay/pause/scrub for motion;
- accessibility annotations and test results;
- performance and dependency disclosure.

#### P1 — visual range without brand drift

The current catalog is visually over-normalized: most previews use the same black panel, one-pixel border, tiny gray labels, and centered or left-aligned miniature. This makes distinct behaviors look interchangeable.

Keep the site shell monochrome, but let artifacts own controlled semantic range:

- white/black neutral chrome;
- one semantic accent only when state requires it;
- multiple compositions: edge-to-edge, isolated object, split canvas, dense table, overlay, scroll stage, and full-bleed field;
- artifact-specific typography scale based on task, not one miniature font scale;
- visible spatial behavior, not decorative glow as a default.

#### P1 — motion credibility

Current motion cards show hard-coded values or infinite CSS loops. They do not prove trigger, interruption, re-entry, focus behavior, or dynamic content updates.

Every motion flagship should expose:

- trigger and lifecycle state;
- pause, replay, scrub, and speed controls;
- interrupt/reverse scenario;
- reduced-motion output adjacent to the animated output;
- timing curve and duration visualization;
- DOM order and accessible-name proof;
- main-thread/GPU budget and cleanup behavior.

#### P1 — background credibility

Current fields are tasteful but too similar and too quiet to establish a serious background system. A flagship background is not merely a CSS pattern; it is a rendering contract.

Every background flagship should specify:

- CSS, SVG, Canvas, or WebGL tier and fallback chain;
- content-safe zones for at least three crops;
- contrast sampling over intended text areas;
- density, energy, seed, palette, and motion controls;
- static poster for reduced motion and server rendering;
- device-tier and frame-rate budget;
- teardown, resize, high-DPI, and tab-visibility behavior.

#### P2 — artifact-specific documentation

The design-anatomy UI is valuable, but its content is currently shared by family. Replace generic family anatomy with generated, artifact-specific information:

- actual public parts and slots;
- exact prop types and defaults;
- state chart and event table;
- keyboard interaction table;
- focus ownership and portal behavior;
- responsive adaptations;
- test and performance evidence;
- provenance decision record.

## Definition of a flagship AUORA artifact

An item may be called flagship only when all of the following are true:

1. It solves a real product job rather than showcasing an effect.
2. Its visual identity remains recognizably AUORA without resembling one source reference.
3. One public entry point maps to one non-colliding install payload.
4. The public preview renders the exact installed source.
5. The demo exposes happy, incomplete, empty, error, recovery, and reduced-motion paths as applicable.
6. Keyboard, screen reader, focus, contrast, responsive, and motion checks have recorded evidence.
7. No state depends only on color, animation, hover, or pointer position.
8. The API is controlled and uncontrolled where the pattern requires both.
9. The component works in real light and dark themes.
10. The item has visual regression tests at three widths and interaction tests for its primary path.
11. Performance and dependency budgets are documented.
12. The provenance record names abstractions studied, licenses, exclusions, and the AUORA-specific synthesis.

## Recommended first 12 flagship artifacts

The set deliberately favors product behavior over novelty. It gives AUORA eight production controls, two motion primitives, and two visual fields. Together they can power later sections and templates without importing another library's look.

### 1. Intent Command

**Job.** Find and execute an action while showing why the result is available, unavailable, or recommended.

**Reference cluster.** Study search grouping and composition in [shadcn Command](https://ui.shadcn.com/docs/components/command), focus/overlay behavior in [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog), and transition variants in [Motion Primitives Dialog](https://motion-primitives.com/docs/dialog).

**Original AUORA synthesis.** Each result carries an optional reason slot: scope, permission, prerequisite, recency, or evidence. Disabled actions remain searchable and explain the missing condition. Selecting a consequential action can hand off to Decision Dialog without losing the query context.

**State coverage.** Closed, opening, idle, querying, async loading, grouped results, active descendant, no results, unavailable result, permission blocked, executing, success, failure, offline, closing, and reduced motion.

**Demo requirements.** Real `⌘/Ctrl+K`, arrow navigation, Home/End, Enter, Escape, typeahead, async delay toggle, role/permission toggle, empty query, disabled-result explanation, failure injection, mobile sheet mode, and focus-return proof.

**Do not copy.** No borrowed command copy, result taxonomy, exact row geometry, shortcut layout, easing, or overlay treatment. Do not reproduce a named catalog's default palette or demo dataset.

### 2. Decision Dialog

**Job.** Confirm a consequential action with a precise explanation of impact and a safe recovery path.

**Reference cluster.** Study semantics and focus requirements in [Radix Alert Dialog](https://www.radix-ui.com/primitives/docs/components/alert-dialog), composition in [shadcn Alert Dialog](https://ui.shadcn.com/docs/components/alert-dialog), and source-to-overlay continuity in [Motion Primitives Morphing Dialog](https://motion-primitives.com/docs/morphing-dialog).

**Original AUORA synthesis.** A compact consequence ledger shows affected objects, reversibility, and the next recovery window. Destructive confirmation never relies on red alone. Reversible operations expose an inline undo receipt after completion.

**State coverage.** Trigger, open, low/medium/high consequence, typed confirmation, validating, busy, failed, completed, undo available, undo expired, canceled, focus return, and reduced motion.

**Demo requirements.** Open from a real row action, show affected-object changes, require confirmation only at high risk, inject server failure, retry without losing context, complete and undo, verify initial focus/Escape/outside-click policy, and test long localized labels.

**Do not copy.** No exact destructive-dialog copy, icon, modal proportions, shared-layout animation, or confirmation mechanics from a single reference. The consequence-ledger layout must be original.

### 3. Evidence Table

**Job.** Inspect, compare, and act on dense records without losing state or provenance.

**Reference cluster.** Study compositional table patterns in [shadcn Data Table](https://ui.shadcn.com/docs/components/data-table), native-feeling overflow in [Radix Scroll Area](https://www.radix-ui.com/primitives/docs/components/scroll-area), and action-menu keyboard behavior in [Radix Dropdown Menu](https://www.radix-ui.com/primitives/docs/components/dropdown-menu).

**Original AUORA synthesis.** A record can expose status, evidence freshness, unresolved constraints, and last decision without turning every cell into a badge. The table preserves selection and filter context through refresh, failure, and detail inspection.

**State coverage.** Loading skeleton, populated, sorting, filtering, selected rows, partial selection, expanded detail, empty dataset, no filter matches, stale data, permission-limited rows, refresh error, offline cache, pagination, and narrow overflow.

**Demo requirements.** Sort and multi-filter real data, select rows, open a row action, expand evidence, simulate stale/refresh/error/offline states, switch density, test 320px overflow, navigate cells/actions by keyboard, and exercise at least 500 rows without layout instability.

**Do not copy.** No TanStack/shadcn example dataset, column order, toolbar composition, pagination styling, status pills, or row-action layout. Dependency choices must be explicit and replaceable.

### 4. Validation Relay

**Job.** Keep a field's instruction, dependency, asynchronous validation, error, and recovery message in one understandable sequence.

**Reference cluster.** Study public field composition in [shadcn Field](https://ui.shadcn.com/docs/components/field), labeling foundations in [Radix Label](https://www.radix-ui.com/primitives/docs/components/label), and control semantics in [Radix Form](https://www.radix-ui.com/primitives/docs/components/form).

**Original AUORA synthesis.** Validation is represented as a relay: local format check, dependent-field check, remote check, and final readiness. Users can see which stage is pending or blocked without being flooded with messages. Offline validation remains honest.

**State coverage.** Empty, optional, required, focused, filled, local invalid, dependency blocked, async checking, valid, remote conflict, server unavailable, offline deferred, disabled, read-only, and submitted.

**Demo requirements.** Email/workspace pair with dependency, slow remote uniqueness check, offline toggle, server conflict, error-summary link, dynamic help text, disabled/read-only modes, keyboard-only correction, screen-reader announcement log, and 200% zoom.

**Do not copy.** No default form spacing, label animation, error prose, iconography, or validation timing from references. Do not make the relay a stepper clone.

### 5. Recovery Dropzone

**Job.** Add files while preserving each file's validation, transfer, processing, failure, and recovery state.

**Reference cluster.** Study the breadth of file interaction represented by [Aceternity File Upload](https://ui.aceternity.com/components/file-upload), progress semantics in [Radix Progress](https://www.radix-ui.com/primitives/docs/components/progress), and public input composition in [shadcn Input](https://ui.shadcn.com/docs/components/input).

**Original AUORA synthesis.** Each file becomes a small recovery record with source, validation, transfer, server processing, and outcome. A failed file never vanishes; retry, replace, and remove are distinct actions.

**State coverage.** Idle, drag enter/leave, keyboard browse, invalid type, oversize, duplicate, queued, hashing, uploading, paused, offline, retrying, server processing, complete, failed, replace, cancel, remove, and mixed batch.

**Demo requirements.** Simulated files with type/size controls, multi-file batch, network speed and failure toggles, pause/resume, offline recovery, replace invalid file, focus order, live-region log, and mobile touch layout.

**Do not copy.** No borrowed drop illustration, dashed-border proportions, upload animation, sample filenames, progress-row layout, or microcopy. Aceternity material is observation-only under its terms.

### 6. Adaptive Navigation Rail

**Job.** Preserve location, task context, and available destinations across wide, compact, and mobile layouts.

**Reference cluster.** Study responsive composition in [shadcn Sidebar](https://ui.shadcn.com/docs/components/sidebar), menu semantics in [Radix Navigation Menu](https://www.radix-ui.com/primitives/docs/components/navigation-menu), and compact-label support in [Radix Tooltip](https://www.radix-ui.com/primitives/docs/components/tooltip).

**Original AUORA synthesis.** The rail distinguishes destination, active task, unresolved count, and unavailable destination without becoming a dashboard chrome clone. Compact mode preserves the task marker; mobile mode becomes a context-preserving sheet, not a separate nav implementation.

**State coverage.** Expanded, compact, mobile sheet, current page, current subtask, hover, focus, nested open, overflow, badge, disabled by permission, offline unavailable, loading destinations, and persisted preference.

**Demo requirements.** Resizable frame, collapse/expand, nested navigation, keyboard traversal, tooltip delay, mobile open/close with focus return, permission toggle, long labels, RTL, 200% zoom, and active-task persistence.

**Do not copy.** No borrowed app-shell geometry, icon set, group labels, collapse button placement, active indicator, or mobile sheet composition.

### 7. Recovery Notice Queue

**Job.** Distinguish ephemeral feedback from durable work that needs retry, undo, review, or dismissal.

**Reference cluster.** Study announcement behavior in [Radix Toast](https://www.radix-ui.com/primitives/docs/components/toast), application-facing composition in [shadcn Sonner](https://ui.shadcn.com/docs/components/sonner), and sequencing in [Magic UI Animated List](https://magicui.design/docs/components/animated-list).

**Original AUORA synthesis.** Notices declare their persistence contract: transient confirmation, time-bounded undo, retryable failure, or durable inbox item. The queue groups repeated events and preserves failed-work context instead of stacking identical toasts.

**State coverage.** Queued, entering, visible, paused, grouped, expanded, action pending, undo, retry, success replacement, failed retry, dismissed, expired, durable, overflow, and reduced motion.

**Demo requirements.** Controls to enqueue each notice type, burst/group test, pause on hover and focus, undo timer, failed retry, durable handoff, viewport corners, keyboard actions, announcement transcript, and reduced-motion side-by-side.

**Do not copy.** No Sonner/Toast styling, swipe physics, placement defaults, icons, sample copy, or Magic UI list timing. AUORA's persistence contract must drive the composition.

### 8. State Morph Action

**Job.** Keep a primary action spatially stable while making pending work and its outcome unambiguous.

**Reference cluster.** Study base action composition in [shadcn Button](https://ui.shadcn.com/docs/components/button), bounded feedback in [Magic UI Ripple Button](https://magicui.design/docs/components/ripple-button), and input-responsive motion in [Motion Primitives Magnetic](https://motion-primitives.com/docs/magnetic).

**Original AUORA synthesis.** The button can hand off to an adjacent or inline progress receipt without shifting surrounding layout. The receipt says what happened, where it happened, and whether follow-up is available. Motion is subordinate to state clarity.

**State coverage.** Idle, hover, focus, pressed, disabled, validating, queued, busy determinate/indeterminate, success, warning, failure, retry, cancellation, long label, icon-only, and reduced motion.

**Demo requirements.** Trigger every state, vary latency/outcome, compare stable bounding box, cancel and retry, update accessible name, show high-contrast mode, keyboard/touch/pointer paths, and test long localized labels.

**Do not copy.** No recognizable shimmer, ripple, magnetic spring, button silhouette, success check animation, or reference-specific timing. Avoid spectacle on destructive or repetitive actions.

### 9. Presence Ledger

**Job.** Animate entry and exit while exposing lifecycle, interruption, focus ownership, and final semantic state.

**Reference cluster.** Study group orchestration in [Motion Primitives Animated Group](https://motion-primitives.com/docs/animated-group), overlay lifecycle in [Motion Primitives Dialog](https://motion-primitives.com/docs/dialog), and restrained reveal variants in [Magic UI Blur Fade](https://magicui.design/docs/components/blur-fade).

**Original AUORA synthesis.** A development-only ledger can reveal mounted, entering, present, exiting, interrupted, and unmounted phases next to the specimen. Production consumers get the primitive; the AUORA docs make its lifecycle auditable.

**State coverage.** Unmounted, mounting, entering, present, exiting, reversed, interrupted, nested, focus entering, focus returning, reduced motion, and server-rendered initial state.

**Demo requirements.** Toggle, rapid-toggle interruption, reverse mid-flight, nested child, focusable child, replay/pause/scrub/speed, lifecycle event log, reduced-motion comparison, and unmount cleanup proof.

**Do not copy.** No borrowed blur/translate recipe, shared-layout geometry, curve, duration, demo object, or lifecycle naming beyond platform-standard concepts.

### 10. Narrative Progress Rail

**Job.** Show a reader's position in meaningful document sections, not just a percentage.

**Reference cluster.** Study scroll tracking variants in [Motion Primitives Scroll Progress](https://motion-primitives.com/docs/scroll-progress), page-level treatment in [Magic UI Scroll Progress](https://magicui.design/docs/components/scroll-progress), and long-form spatial cues in [Aceternity Tracing Beam](https://ui.aceternity.com/components/tracing-beam).

**Original AUORA synthesis.** The rail maps progress to semantic chapter anchors and exposes the current claim, completed evidence, and next section. It supports skip navigation and backtracking without turning reading into a game.

**State coverage.** Before start, active chapter, between anchors, completed chapter, backtracking, resized content, dynamic insertion, short document, no-scroll document, focus jump, reduced motion, and print/static.

**Demo requirements.** Real scroll container with six semantic sections, clickable chapter anchors, dynamic section insertion, resize, short/no-scroll modes, keyboard skip, progressbar semantics, reduced-motion/static view, and live performance trace.

**Do not copy.** No tracing-beam visual, progress gradient, nav layout, sample article, scroll velocity mapping, or exact easing from references. Aceternity is capability-only.

### 11. Focus Field

**Job.** Provide bounded pointer emphasis while preserving content hierarchy and non-pointer access.

**Reference cluster.** Study configurable pointer light in [Motion Primitives Spotlight](https://motion-primitives.com/docs/spotlight), border/content response in [Magic UI Magic Card](https://magicui.design/docs/components/magic-card), and only the capability class represented by [React Bits Spotlight Card](https://reactbits.dev/components/spotlight-card).

**Original AUORA synthesis.** The field has declared content-safe zones and can share a coordinate system across a group without making the cursor itself the content. Keyboard focus produces a stable equivalent frame; touch gets a static or press-driven response.

**State coverage.** Pointer outside/inside, shared group, focus-visible, touch, coarse pointer, high contrast, reduced motion, disabled effect, nested interactive content, clipped edge, and static fallback.

**Demo requirements.** Live pointer, keyboard-only path, touch/coarse simulation, group mode, density/radius controls, content contrast meter, 60/30fps budget display, visibility pause, and static fallback comparison.

**Do not copy.** No reference gradient colors, cursor shape, orb/border mode, spotlight radius, spring values, card styling, or shader. React Bits implementation and ports are excluded by license.

### 12. Contrast Field

**Job.** Generate a distinctive background while guaranteeing readable content zones and predictable performance.

**Reference cluster.** Study controllability in [Magic UI Interactive Grid Pattern](https://magicui.design/docs/components/interactive-grid-pattern), density behavior in [Magic UI Flickering Grid](https://magicui.design/docs/components/flickering-grid), breadth only in the [React Bits background catalog](https://reactbits.dev/get-started/index), and category breadth only in [Aceternity Explore](https://ui.aceternity.com/explore).

**Original AUORA synthesis.** One API exposes three render tiers: CSS static, SVG layered, and Canvas dynamic. A named safe-zone mask, luminance envelope, energy budget, and deterministic seed make the background suitable for product UI rather than only hero decoration.

**State coverage.** CSS/SVG/Canvas tier, light/dark surface, low/medium/high energy, centered/left/right safe zone, static poster, reduced motion, forced colors, low-power device, resize, hidden tab, high DPI, and render failure.

**Demo requirements.** Tier switch, seed/density/energy/palette controls, draggable safe zone, actual heading/body/button overlay, live contrast samples, FPS and memory display, low-power simulation, reduced-motion poster, resize stress, and exportable token fixture.

**Do not copy.** No recognizable grid, dither, aurora, thread, particle, shader equation, palette, animation, demo layout, or control labels from any reference. React Bits and Aceternity implementations are excluded; 21st.dev content is excluded from the loop entirely.

## Reference-cluster protocol for implementation briefs

Every flagship brief should include this record before code is written:

```text
Product job:
Failure/recovery job:
Primary user and context:
Reference A — URL, capability studied, license, exclusions:
Reference B — URL, capability studied, license, exclusions:
Reference C — URL, capability studied, license, exclusions:
Shared convention to honor:
AUORA-specific synthesis:
Visual decisions created for this artifact:
State inventory:
Keyboard/focus contract:
Reduced-motion contract:
Performance budget:
Do-not-copy list:
Evidence required to publish:
```

Reference clusters are comparative research, not blend instructions. If a brief can be described as “Source A with Source B's animation,” it fails the originality gate.

## Recommended build sequence

### Phase 0 — truthful specimen infrastructure

1. Split public entry points and registry targets.
2. Create typed demo fixtures that import the public source.
3. Replace `ArtifactPreview` mock branches with source-driven renderers.
4. Remove the preview-wide interaction lock; isolate only links that would navigate away.
5. Add real token themes rather than a visual inversion filter.
6. Generate usage, prop tables, anatomy, and state metadata from artifact-owned definitions.
7. Add full-screen playground, state controls, and motion timeline controls.

No new flagship should be marketed before this phase is complete.

### Phase 1 — behavior core

Build in dependency order:

1. State Morph Action
2. Validation Relay
3. Decision Dialog
4. Intent Command
5. Recovery Notice Queue
6. Recovery Dropzone
7. Evidence Table
8. Adaptive Navigation Rail

These eight establish the public component API, common state language, overlays, forms, recovery, and dense-data patterns.

### Phase 2 — motion and fields

1. Presence Ledger
2. Narrative Progress Rail
3. Focus Field
4. Contrast Field

These should reuse the same lifecycle, reduced-motion, performance, and demo contracts established in Phase 1.

### Phase 3 — sections and templates

Only after the 12 flagships pass should AUORA assemble original sections and templates. Template originality should come from product narrative, content architecture, and composition—not from recombining recognizable marketplace blocks.

## Publication gates

For each flagship, require:

- source/demo identity test;
- manifest uniqueness test;
- TypeScript build and API-extractor check;
- keyboard and automated accessibility run;
- visual regression at 390px, 768px, and 1440px in both themes;
- reduced-motion and forced-colors snapshots;
- interaction test for success, error, and recovery;
- bundle/dependency budget;
- background/motion performance trace where applicable;
- provenance record and human originality review;
- no external source, prompt, screenshot, or media in repository history.

## Top findings for the product team

1. **Fix preview truth before adding volume.** A smaller catalog whose previews are exact, interactive, and state-complete will look more professional than dozens of additional static cards.
2. **Do not use 21st.dev in the self-improving corpus.** Its current terms explicitly prohibit AI training on marketplace content without consent. Aceternity and React Bits also present redistribution restrictions that are incompatible with using their artifacts as AUORA implementation inputs.
3. **Make recovery the signature.** Competitors are visually broad; fewer are organized around consequence, interruption, incomplete evidence, offline state, and explicit recovery.
4. **Turn the docs workbench into the product moat.** Exact source preview, state matrix, motion timeline, accessibility evidence, performance budget, provenance, API, CLI, and MCP in one artifact page would be meaningfully differentiated.
5. **Keep the shell monochrome, diversify the specimens.** The site can stay black with white accents while artifacts gain task-specific composition, semantic color, scale, and spatial behavior.
6. **One artifact must mean one installable artifact.** Shared internals are fine; shared public payloads under different catalog names erode trust and make the library appear larger than it is.

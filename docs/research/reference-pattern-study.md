# Reference pattern study

Status: public-interface research, 2026-07-14

This study records observable interface patterns from public product pages. It is not a source-code corpus and it is not permission to reproduce names, copy, implementation, illustrations, or distinctive compositions. AUORA uses the findings as constraints for original work.

## Research set

- [21st.dev](https://21st.dev/) — community discovery and component-detail workflows
- [Magic UI](https://magicui.design/) — animated component documentation and delivery
- [React Bits](https://reactbits.dev/) — live effect customization and renderer-heavy specimens
- [Aceternity UI](https://ui.aceternity.com/components) — broad effect taxonomy and block discovery
- [Impeccable](https://impeccable.style/) — agent-facing design guidance and restraint

## What the interfaces teach

### Discovery should be visual and immediately actionable

21st.dev treats the preview as the primary object and places prompt, source, remix, save, and CLI actions beside it. Aceternity exposes a dense category system while keeping preview and code close together. Magic UI uses a simpler editorial hierarchy, then demonstrates adoption before asking users to inspect individual artifacts.

AUORA should therefore make every family browsable through large, real specimens—not thumbnails with invented behavior—and expose a consistent action order:

1. Preview the exact source.
2. Change safe parameters.
3. Inspect anatomy, states, and accessibility.
4. Read the code and delivery plan.
5. Inspect evidence and lifecycle.

### A detail page is a workbench, not a marketing card

Across the libraries, strong detail pages converge on preview/code tabs, installation, usage, props, dependencies, and adjacent examples. React Bits adds the most useful differentiator: live, typed customization controls next to renderer-heavy effects. 21st.dev adds prompt/remix workflows. Magic UI makes package-manager and manual-install choices explicit.

AUORA's original workbench must add what these surfaces do not unify:

- the nine Intent Planes;
- a state/recovery graph;
- viewport, theme, motion, and renderer controls;
- exact-source and rendered-source digest parity;
- capability fallback and performance budgets;
- evidence state and release authority;
- a read-only CLI/API/MCP delivery plan.

### Motion quality comes from hierarchy, not motion volume

The sampled interfaces rely heavily on short state transitions rather than constant page animation. Common timings cluster around 150–300ms. Expressive effects use long, linear cycles for marquees, field drift, or orbital motion, while interaction feedback uses decelerating curves. Renderer-heavy specimens isolate animation inside the preview instead of animating the entire documentation shell.

AUORA's motion grammar:

- **Micro response:** 120–180ms for color, border, opacity, and pressed feedback.
- **Spatial response:** 220–360ms with a decelerating curve for panels, selection, and layout handoff.
- **Ambient loop:** 12–90s, linear or gently eased, visually subordinate to content.
- **State receipt:** one purposeful transition that explains success, warning, recovery, or failure.
- **Interruption:** every transition must define cancellation and final state.
- **Reduced motion:** preserve state and hierarchy with opacity, color, or immediate replacement; never remove information.

### Effects need a capability contract

React Bits and Aceternity demonstrate that canvas and shader effects can make a library memorable. They also expose a maintenance risk: an effect that only works in one renderer or at one performance tier is not a durable design primitive.

AUORA effects must keep semantic content outside the renderer and declare:

- deterministic seed;
- WebGL, Canvas, SVG, and CSS fallback order;
- maximum device-pixel ratio and animation budget;
- hidden, offscreen, and reduced-motion pause behavior;
- content-safe zones and minimum contrast;
- pointer interaction as an optional enhancement;
- cleanup and initialization-failure behavior.

### Token systems work when they are intentionally narrow

The references use neutral surfaces, restrained border ladders, a small radius vocabulary, and one or two expressive accents. Their strongest pages create depth through contrast steps and inset highlights rather than many unrelated colors.

AUORA's public identity will use a dark, white-accented system named **Signal White**:

- near-black canvas and three neutral elevation steps;
- white as the primary action and focus color;
- cool gray text tiers with WCAG-tested contrast;
- optional artifact-local spectral color that never changes navigation or product chrome;
- 2px, 6px, 12px, and round radius roles only;
- hairline borders plus one inset highlight, avoiding stacked glass cards;
- display type for editorial hierarchy and mono only for code, evidence, and machine-readable labels.

This is a rule set, not a copy of any reference palette.

### Taste guidance must include subtraction

Impeccable's most transferable lesson is procedural: a design system should teach an agent when to simplify, clarify, harden, and remove. More visual effects are not a proxy for better design.

Every AUORA pass must answer:

- What user decision became easier?
- What state or edge case became clearer?
- What was removed or consolidated?
- Is the expressive treatment subordinate to content?
- Does the artifact still work with motion and advanced rendering disabled?

## AUORA information architecture

The public product should have distinct, linked surfaces:

| Surface | Primary job |
| --- | --- |
| Home | Explain the open design-intelligence thesis through real specimens |
| Library | Search and filter every artifact family |
| Family index | Teach the family's quality contract and show full-size examples |
| Artifact workbench | Preview, customize, inspect, and plan delivery for exact source |
| Framework | Explain Design Graph, Intent Planes, compilation, evaluation, and release boundaries |
| SDK | Typed integration examples and package architecture |
| CLI | Verifiable read-only catalog and delivery workflows |
| API | Exact V1/V2 routes, schemas, cache behavior, and examples |
| MCP | Agent tools/resources and explicit authority limits |
| Docs | Deep task-oriented guides plus reference material |
| Studio | Candidate exploration only; never implicit publication |

## Original artifact families

The reference taxonomy is useful, but AUORA's catalog language should reflect behavior and design intent:

- **Components:** decision controls, evidence displays, recovery inputs, navigation, overlays, and state receipts.
- **Sections:** proof-led heroes, capability narratives, integration maps, evidence bands, handoff CTAs, and editorial footers.
- **Templates:** complete launch, documentation, product, portfolio, commerce, and operational experiences.
- **Mobile:** connected multi-screen flows with safe areas, offline behavior, interruption, and recovery.
- **Motion:** state morphs, continuity transitions, attention routing, progress, and interruption patterns.
- **Backgrounds:** content-safe procedural fields with deterministic fallbacks.
- **Agent kits:** closed, provider-neutral workflows that produce typed design artifacts.
- **Collections:** coherent cross-family compositions with a shared token and content contract.

## What AUORA will not copy

- Public component source from reference libraries.
- Their component names, marketing copy, illustrations, or screenshots.
- A distinctive composition with only colors or labels changed.
- Undocumented shader code or opaque generated effects.
- Popularity as evidence of accessibility, originality, or release readiness.
- Private AUORA prompt text in public packages, logs, or learning reports.

## Self-improving loop target

The learning loop consumes aggregate technique labels from this study and private-corpus fingerprints, never raw private prompts. A run uses fixed development and holdout cases, mutates one declared axis per pass, renders the exact candidate source, and records before/after digests. The evaluator may recommend a candidate for human review; it cannot sign, publish, rewrite the skill, or mark evidence complete.

Recommended 56-pass schedule:

| Passes | One-variable axes |
| --- | --- |
| 01–08 | hierarchy and information density |
| 09–16 | layout rhythm and responsive composition |
| 17–24 | state clarity and recovery behavior |
| 25–32 | interaction and motion grammar |
| 33–40 | token restraint, contrast, and content-safe effects |
| 41–48 | accessibility, renderer fallback, and performance |
| 49–54 | source/documentation/delivery parity |
| 55–56 | fixed holdout comparison and recommendation stability |

Evaluator-policy changes run separately from generator experiments and require a new benchmark generation. Holdout results never feed mutations within the same run.

## Acceptance bar

An artifact is impressive only when all of these are true:

- its purpose is obvious without reading the source;
- its visual signature is original and tied to behavior;
- its important states are interactive in the specimen;
- its layout remains coherent at 320px and with long content;
- keyboard, screen-reader, forced-colors, and reduced-motion behavior are explicit;
- advanced rendering fails down without losing meaning;
- customization is typed and bounded;
- the displayed code is the source being rendered;
- public claims match signed evidence;
- a human approves the digest-bound release.

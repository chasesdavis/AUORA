# Artifact contracts

Return the smallest complete contract for the requested surface. Put the artifact first; place assumptions and open questions after it.

Every contract also carries the nine Intent Planes: product, content, visual, interaction, accessibility, responsive, motion, performance, and originality. Give each plane one observable acceptance condition.

## Component contract

```yaml
component_job: task, context, and outcome this primitive owns
semantics: native element/role, accessible name, description, and live-region policy
api:
  root: ref type and native props preserved
  state: controlled value, default value, and change callbacks
  composition: named slots/parts and which are optional
  variants: bounded visual or behavioral variants
state_machine:
  initial: state
  states: default, hover, focus-visible, pressed, disabled, busy, empty, error, success
  transitions: event, guard, next state, visible receipt, recovery
input_contract: keyboard, pointer, touch, form, and programmatic behavior
containment: intrinsic size, overflow, long content, repeated-instance IDs
visual_system: type, spacing, color, geometry, and one behavior-linked signature
responsive: narrow container, wide container, zoom, and large-text behavior
motion: purpose, timing, interruption, and reduced-motion result
implementation: target stack, dependencies, server/client boundary, exact-source fixture
acceptance_checks: API, interaction, accessibility, hydration, responsive, and budget tests
```

## Landing page contract

```yaml
concept:
  thesis: emotional register + spatial idea + signature behavior
  audience: who arrives and what they need to believe
  primary_action: one conversion target
narrative:
  - section: name
    job: role in the persuasion sequence
    content: headline, supporting copy, proof, and action intent
    layout: hierarchy, container, alignment, and transition
visual_system:
  composition: grid, spacing rhythm, geometry
  typography: display, reading, utility roles
  color_material_image: palette behavior, material, image role
interaction: triggers, states, signature behavior, reduced motion
responsive: mobile-first changes plus wide-screen behavior
implementation: stack, components, assets, accessibility, performance
acceptance_checks: observable completion criteria
```

## Standalone section contract

```yaml
section_job: semantic and narrative role
content_model: required copy/data slots and optional slots
isolated_layout: container, grid, intrinsic height, overflow
edge_contract: entry and exit treatment; neighboring assumptions
visual_system: type, color, geometry, imagery/background
states: default, hover/focus/press, loading/empty/error if applicable
responsive: narrow, medium, wide behavior
implementation: component boundary, props/data, assets, accessibility, budget
acceptance_checks: observable completion criteria
```

## Mobile flow contract

```yaml
goal: user outcome and success signal
entry_points: where and in what state users arrive
navigation_model: stack, tabs, modal, sheet, or hybrid with rationale
flow:
  - screen: name
    purpose: one job
    content_actions: hierarchy and available actions
    transition: destination, feedback, interruption behavior
state_matrix: loading, empty, error, offline, permission, success, recovery
system_behavior: keyboard, safe areas, back gesture, deep link, resume
visual_motion: type, color, components, signature motion, reduced motion
implementation: platform/stack, reusable units, data/analytics boundaries
acceptance_checks: happy path and recovery tests
```

## Background specification contract

```yaml
role: what the background contributes without competing with content
canvas: aspect ratios, crop anchors, focal-safe and contrast-safe regions
layers:
  - depth: back-to-front order
    element: shape/light/texture/media
    behavior: scale, blend, parallax, response
palette_luminance: colors plus bright/dark zone map
edges: crop, bleed, tile, seam, and viewport behavior
motion: trigger, loop length, continuity, reduced-motion frame
delivery: static/runtime format, dimensions, color space, transparency
performance: byte, decode, frame-rate, and device constraints
acceptance_checks: readability, seams, crops, loop, fallback
```

## Motion-system contract

```yaml
motion_job: state, relationship, progress, orientation, or narrative role
semantic_baseline: complete content and state without animation
trigger: event, observer, state transition, or explicit progress value
timeline:
  - phase: name
    property: bounded transform, opacity, color, clip, or layout handoff
    duration_easing: range and easing character
    receipt: what the phase communicates
interruption: cancellation, reversal, repeated input, and final-state behavior
context_retention: focus, selection, scroll, and user-entered data invariants
reduced_motion: static or near-instant equivalent
performance: concurrent limit, compositor policy, frame budget, pause rules
implementation: API, cleanup, SSR/hydration, and deterministic fixture
acceptance_checks: causality, interruption, reduced motion, and runtime budget tests
```

## Template or collection contract

```yaml
product_job: audience, primary outcome, and complete experience boundary
design_thesis: emotional register + spatial system + signature behavior
regions:
  - id: stable semantic region
    job: one narrative or product responsibility
    content_binding: required data and fallbacks
    artifact_reference: exact component/section/template dependency
shared_system: tokens, type roles, geometry, interaction grammar, background policy
navigation_flow: region order, routes/screens, primary action, recovery paths
responsive_composition: narrow, medium, wide, and container-query recomposition
capabilities: optional renderer or platform features plus fallback order
evidence_handoffs: source, state, accessibility, responsive, performance, and provenance refs
delivery: target stack, entry points, fixtures, dependencies, and compatibility
acceptance_checks: coherent composition, no duplicated source, full flow, and batch diversity
```

Collections must reference immutable artifact identities; they do not copy component source into the collection entry.

## Agent-kit contract

```yaml
kit_job: bounded decision or transformation the agent performs
input_schema: closed JSON-safe fields, defaults, and rejected unknowns
output_schema: closed JSON-safe artifact and evidence references
steps:
  - id: deterministic step
    reads: explicit input fields or prior step outputs
    decides: bounded decision and allowed alternatives
    writes: explicit output fields
    failure: visible diagnostic and recovery
assumptions_unknowns: machine-readable separation
privacy_boundary: permitted sources, forbidden material, and redaction policy
repair_policy: one-axis rule, maximum candidate repairs, and stop conditions
provider_boundary: no model-vendor-specific contract fields in the open core
authority: recommendation maximum; signing, publishing, installation, and skill mutation false
evidence: exact-source, evaluation, holdout, and human-review references with honest state
acceptance_checks: schema closure, determinism, privacy, failure, and no-authority tests
```

## Contract rules

- Replace placeholders with decisions; do not return the schema unchanged.
- Separate visual intent from implementation mechanics while keeping them traceable.
- Define unknowns as assumptions only when they do not block use.
- Make acceptance checks testable from the rendered result.

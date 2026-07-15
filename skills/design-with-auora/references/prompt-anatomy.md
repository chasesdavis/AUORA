# Prompt anatomy

Build prompts from decisions, not adjective clouds. Keep each block short and make conflicts explicit.

## Core sequence

1. **Job:** Name the surface, product, audience, primary action, and desired response.
2. **Design thesis:** State emotional register + spatial idea + signature behavior in one sentence.
3. **Narrative or flow:** List the hierarchy, sections, screens, or states in order and explain why that order serves the job.
4. **Visual system:** Specify composition, grid, spacing rhythm, type roles, palette behavior, geometry, material, imagery, and background.
5. **Interaction:** Tie motion and feedback to orientation, causality, or delight. Include focus, hover, press, loading, and reduced-motion behavior where relevant.
6. **Responsive behavior:** Describe what reflows, collapses, scrolls, crops, or becomes fixed at narrow and wide widths.
7. **Implementation envelope:** Name the target stack, reusable components, asset strategy, accessibility baseline, and performance constraints.
8. **Originality constraints:** Ban direct source imitation; require a recombination of multiple pattern families and three context-specific decisions.
9. **Output contract:** Request the exact fields defined in [artifact-contracts.md](artifact-contracts.md).

## Decision language

Prefer measurable or observable direction:

- Use “a 12-column frame with a deliberately empty right third above the fold,” not “modern editorial layout.”
- Use “one 450 ms entrance that establishes depth, then interaction feedback under 180 ms,” not “smooth animations.”
- Use “body copy remains readable over a quiet contrast zone at every crop,” not “high contrast.”
- State what must remain invariant and what the implementer may interpret.

## Surface-specific additions

### Component

Include native semantics, controlled and uncontrolled API, ref/native-prop composition, named parts, state machine, keyboard/pointer/touch behavior, repeated-instance safety, failure recovery, narrow-container behavior, and an exact-source fixture.

### Landing page

Include value proposition, proof, mechanism, objection handling, conversion moment, footer behavior, and the transition logic between them. Describe the first viewport at mobile and desktop sizes.

### Standalone section

Include the section's semantic role, entry/exit edges, intrinsic height, container width, overflow rules, neighboring-section assumptions, and an isolated preview state.

### Mobile flow

Include entry points, navigation model, screen sequence, primary and secondary actions, keyboard/safe-area rules, data states, interruption recovery, and device permissions.

### Background

Include canvas ratio, visual layers back-to-front, focal-safe area, edge treatment, palette and luminance map, texture scale, crop/tiling strategy, loop behavior, reduced-motion frame, and asset/runtime budget.

### Template or collection

Include complete semantic region order, shared token and interaction grammar, navigation or screen flow, referenced artifacts, capability fallbacks, responsive recomposition, data/content bindings, and evidence handoffs. Reference reusable source; do not duplicate it into the composition.

### Motion system

Include semantic baseline, trigger, phased timeline, causality, interruption and reversal, focus/selection/data retention, reduced-motion result, cleanup, and a maximum concurrent/runtime budget.

### Agent kit

Include closed JSON-safe inputs and outputs, deterministic bounded steps, assumptions and unknowns, privacy boundary, one-axis repair policy, provider neutrality, evidence references, and an explicit maximum authority of recommendation for human review.

## Compact prompt frame

```text
Design [surface] for [audience] to [primary action].
Thesis: [emotion] through [spatial idea], made memorable by [behavior].
Structure/flow: [ordered hierarchy with rationale].
Visual system: [composition, type, palette, geometry, material, imagery, background].
Interaction/responsiveness: [stateful behavior, breakpoints, accessibility].
Implementation: [stack, components, asset and performance boundaries].
Originality: recombine [families]; add [three context-specific decisions]; imitate no named work.
Return: [matching artifact contract].
```

Before delivery, remove redundant adjectives, resolve contradictory directions, and verify that every major visual choice supports the thesis.

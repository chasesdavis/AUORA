# Quality and originality rubric

Score each dimension from `0–20`. Cite one concrete reason for every score below 18.

| Dimension | 0–7 | 8–13 | 14–17 | 18–20 |
| --- | --- | --- | --- | --- |
| Purpose and hierarchy | Job or action is unclear | Basic structure exists but priorities compete | Clear path with minor ambiguity | Every layer advances one legible outcome |
| System coherence | Unrelated styles and effects | Recurring choices lack rules | Consistent type, spacing, material, and image logic | A compact system creates unity and deliberate exceptions |
| Usability and resilience | Key states or access needs missing | Happy path works; edge behavior is vague | Responsive, accessible, and state-aware | Behavior remains clear across content, device, input, and failure changes |
| Implementation readiness | Mostly mood words | Some dimensions or mechanics, many guesses remain | Components, behavior, and constraints are actionable | A builder can implement and verify without inventing major decisions |
| Originality and specificity | Direct imitation or generic bundle | Familiar formula with cosmetic changes | Recombined patterns plus task-specific choices | A defensible thesis produces a distinctive, context-bound system |

## Acceptance gates

- Total at least `80/100`.
- Originality at least `16/20`.
- No dimension below `14/20`.
- Originality checker verdict `pass` for reusable generation prompts.
- Measured text evidence, rendered visual evidence, and verified provenance must each be present before `publishable` can be true. Missing evidence is not a zero-similarity result.
- In a release batch, no creative six-token overlap may exceed the configured containment threshold and no structural signature may repeat more than twice without human justification.
- No hard failure.

## Hard failures

- Source copy, URL, brand name, identifiable composition, or style-name imitation leaks into the artifact.
- The primary action, responsive behavior, or accessibility baseline is absent.
- Motion lacks purpose or a reduced-motion alternative.
- A background compromises content readability at an intended crop.
- The prompt contains contradictory requirements that the implementer must guess how to resolve.
- A score claims visual originality without rendered comparison evidence, or accepts a caller-supplied provenance boolean as verification.
- Requirements are merely repeated as acceptance text instead of resolved as a named region, state, transition, layer, or test.

## Interpreting the checker

The checker compares normalized token shingles in memory and emits no match details.

- `pass`: similarity stays below both per-file and aggregate review thresholds.
- `review`: revise distinctive phrasing, structure, or pattern combination, then rerun.
- `fail`: the candidate is exact or substantially contained in one corpus artifact; rebuild from the thesis rather than paraphrasing.

The checker is evidence, not proof of authorship. A numeric pass cannot rescue a visually derivative section order, composition, or interaction model; evaluate those with the rubric.

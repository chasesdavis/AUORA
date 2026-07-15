# Self-improvement loop

Use a bounded loop to improve behavior without polishing aimlessly or writing back to the private corpus.

## Loop

1. **Baseline:** Save only the task-local candidate, rubric scores, and numeric checker result.
2. **Diagnose:** Name the single weakest dimension and the observable symptom. Find the decision that caused it.
3. **Mutate one axis:** Change one load-bearing axis—thesis, hierarchy, composition, type, material, image role, motion, responsive model, or wording. Preserve choices that already pass.
4. **Rebuild downstream:** Update every field affected by that decision so the artifact stays coherent.
5. **Verify:** Rescore all five dimensions, rerun the originality checker, compare numeric results, and run the batch-diversity gate when multiple candidates exist.
6. **Stop or repeat:** Stop when all gates pass. Otherwise repeat for at most three focused revisions, always choosing the current weakest dimension.

## Originality repair order

When the checker returns `review` or `fail`:

1. Replace distinctive borrowed phrasing with direct, task-specific language.
2. Change the narrative or section sequence if it follows a familiar source too closely.
3. Swap one dominant pattern family and recompute dependent choices.
4. Add three decisions grounded in the actual audience, content, or interaction.
5. Rerun the checker; never evade it with meaningless synonym replacement.

## Learning note

Keep this note inside the current task or user-authorized deliverable, not in corpus files:

```yaml
weakest_dimension: name and prior score
root_decision: what caused the weakness
revision: one axis changed
result: new rubric total and originality verdict
carry_forward: one reusable principle stated without source content
```

Do not automatically modify this skill, its references, or the private corpus. Propose a protocol change only when the same failure recurs across multiple tasks and the user authorizes maintenance.

Treat prompt readiness and publication readiness as separate states. A prompt may be ready for rendering while visual comparison and verified provenance are still pending; it must remain quarantined and must never be labeled publishable.

## Long learning runs

A learning run is a separate recommendation experiment, not an extended candidate-repair loop.

- Default to 56 passes with fixed development and holdout cases.
- Declare the single mutable axis before each pass. Reject a pass whose diff changes more than that axis or its mechanically dependent fields.
- Keep generator-policy experiments and evaluator-policy experiments in separate benchmark generations.
- Use the aggregate corpus profile only to select abstract technique families and apply a diversity penalty. Never load raw corpus text into a candidate prompt or report.
- Penalize a frequently observed bundle more than a single compatible technique. Do not "balance" the corpus by adding unrelated rare effects.
- Render and evaluate the exact candidate source, record before/after digests, and keep holdout results hidden from mutation selection until the run ends.
- A run may emit `recommendation: human-review`; it has no signing, publishing, installation, skill-maintenance, or release authority.

The default pass schedule is hierarchy (8), composition/responsiveness (8), states/recovery (8), interaction/motion (8), token/contrast/effects (8), accessibility/fallback/performance (8), source/documentation parity (6), and holdout stability (2). Within a band, each pass still mutates one axis only.

Use `@auora/taste-learning/measured` for any claim that a 56-pass run improved design behavior. Its adapter must supply generated source, consumer build, rendered output, an authenticated Design CI report, originality evidence, requested-behavior results, and three distinct blinded reviewer scores. Passes 55 and 56 are sealed initial/final holdout audits after development selection ends. The older `v2` enum optimizer may test scheduling and isolation mechanics only; never cite its synthetic score as design improvement.

# Evaluation and learning

Status: deterministic V1 policy experimentation plus V2 release-contract implementation. This is not a completed originality, blind-review, or production certification program.

## What V1 currently evaluates

The local V1 loop follows a champion/challenger discipline: change one bounded policy field, generate against fixed cases, evaluate the declared contract, reject regressions, and record the result. The implemented evaluator checks schemas, linked identifiers, required states, responsive and accessibility declarations, reduced-motion declarations, feasibility, caller-supplied originality/provenance fields, and batch diversity.

Those results are **contract evaluations**. They can establish that a prompt or graph declares required behavior; they do not establish that rendered code actually meets it. Text similarity, rendered visual similarity, provenance, accessibility, performance, compatibility, and human approval require independent evidence systems.

Missing text comparison, rendered comparison, or provenance remains `not-run`. `draftReady` can be true while `publishable` remains false. In V1, even a fully shaped caller assertion does not become authenticated release authority.

The repository defines a proposed 60-pass curriculum:

1. Five baseline and evaluator-calibration passes.
2. Ten universal prompt-structure passes.
3. Twelve landing-page passes.
4. Ten mobile-flow passes.
5. Ten reusable-section passes.
6. Ten atmosphere/background passes.
7. Three cross-domain holdout and adversarial-originality passes.

This is a policy configuration and intended experiment sequence, not a claim that all passes ran, that blind evaluators reviewed them, or that any output was certified original.

## V2 evidence and release boundary

V2 makes evidence digest-bound. A candidate can become a verified release only after every required evidence record, gate report, rights record, exact-source digest, and human approval is present and bound to the same immutable bytes. The release engine then verifies signatures rather than trusting status labels supplied by a caller.

The twelve V2 artifacts in `@auora/artifacts-react` remain candidates at `0.0.0-draft`. Their text originality, rendered originality, accessibility, performance, provenance, and human approval states are `not-run`; `publishable` is `false`.

The target thresholds remain:

- aggregate rubric score at least 80/100;
- originality at least 16/20;
- no dimension below 14/20;
- independent text and rendered originality evidence;
- accessibility, responsive, reduced-motion, performance, compatibility, and clean-install evidence;
- complete provenance and asset/dependency rights;
- exact-source parity;
- digest-bound human approval.

These thresholds define eligibility. They are not evidence that a current artifact passed.

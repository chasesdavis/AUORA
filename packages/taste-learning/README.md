# @auora/taste-learning

Deterministic design-policy experiments for AUORA. The existing package root remains the V1 compatibility surface.

## V2 candidate engine

Import the provider-neutral V2 API from the isolated subpath:

```ts
import { runLearningV2 } from "@auora/taste-learning/v2";

const report = runLearningV2(); // 56 deterministic generator passes
```

V2 mutates exactly one declared DesignGraph parameter axis per generator candidate. Derivation, scoring, acceptance, and champion selection use only the fixed development set. Per-pass ledgers contain development evidence only. After all generator passes finish, one terminal audit evaluates the initial and final champions against the fixed holdout set and records the resulting regression evidence separately.

Generator experiments and evaluator-policy experiments are separate entry points. `runLearningV2` rejects unknown options, so an evaluator policy cannot be changed inside a generator run.

## Authority boundary

The engine can only recommend a candidate for human review. It cannot sign, publish, install, modify skills, access a private corpus, or confer any approval state. Its evidence references are recorded experiment inputs and outputs, not claims of provenance, originality, or publication readiness.

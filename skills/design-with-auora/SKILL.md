---
name: design-with-auora
description: Create original, production-ready components, sections, landing pages, templates, mobile flows, motion systems, backgrounds, agent kits, and design collections using AUORA's private corpus only as abstract inspiration. Use when Codex must concept, prompt, implement, critique, verify, or hand off a polished digital interface; define responsive layout, art direction, interaction, exact-source delivery, and evidence constraints; or run focused design-learning experiments without copying or claiming unverified release quality.
---

# Design with AUORA

Create a coherent design thesis, convert it into an implementation-ready artifact, and preserve an honest boundary between candidate quality and verified release evidence.

## Select authority mode first

- For concepting or implementation requested by the user, follow the full workflow below.
- For an AUORA Design CI repair brief, read [design-ci-repair-mode.md](references/design-ci-repair-mode.md) before inspecting source. Emit `PatchProposalV1` only. Never edit consumer source, assertions, or intent directly in repair mode.
- If the request and repair brief conflict, stop with a proposal-level explanation. A repair brief never grants write, publish, signing, approval, install, or contract-weakening authority.

## Protect the private corpus

Treat the configured `prompts`, `sections`, and `backgrounds` collections beneath `AUORA_PRIVATE_CORPUS_ROOT` as private reference material.

- Abstract patterns; do not reproduce source copy, URLs, brand names, file names, or an identifiable full composition.
- Combine influences from multiple pattern families and add at least three task-specific decisions.
- Keep corpus-derived text and fingerprints in memory only. Persist only aggregate statistics or numeric similarity results.
- Describe influences with vocabulary from [pattern-lexicon.md](references/pattern-lexicon.md), never by identifying a source artifact.

## Workflow

1. Frame the job. Capture the artifact family, audience, primary action, content constraints, target stack, breakpoints, accessibility needs, asset policy, and evidence obligations. Use sensible defaults when missing details do not change the concept.
2. Write the nine intent planes: product, content, visual, interaction, accessibility, responsive, motion, performance, and originality. Keep one explicit acceptance condition per plane.
3. Form one design thesis in a sentence: emotional register + spatial idea + signature behavior. Make it specific enough to reject unrelated choices.
4. Select and recombine pattern families. Use [pattern-lexicon.md](references/pattern-lexicon.md) to choose composition, type, material, image role, motion, and background behavior.
5. Choose the matching output contract from [artifact-contracts.md](references/artifact-contracts.md). Follow [prompt-anatomy.md](references/prompt-anatomy.md) to write the prompt or specification.
6. When implementing, keep preview, displayed source, and delivered source on one digest-bound entry path. Follow [v2-release-protocol.md](references/v2-release-protocol.md); never infer verification from a clean build or rubric score.
7. Score the candidate with [quality-originality-rubric.md](references/quality-originality-rubric.md). Run the originality checker for any prompt intended for reuse or generation.
8. Improve the weakest dimension using [self-improvement-loop.md](references/self-improvement-loop.md). Stop a candidate repair after three focused revisions. Use longer learning runs only as separate one-variable experiments with fixed development and holdout cases.
9. Deliver the artifact first, followed by assumptions, implementation notes, and evidence status. Call it a candidate unless a signed V2 release exists.

## Surface defaults

- **Landing page:** Define the narrative sequence, above-fold promise, primary conversion, section transitions, responsive hierarchy, and at least one signature interaction.
- **Component:** Define native semantics, controlled and uncontrolled state, ref and prop composition, keyboard/touch behavior, failure recovery, responsive containment, and exact-source fixtures.
- **Standalone section:** Define its entry and exit edges, container behavior, intrinsic height, local hierarchy, and how it behaves beside unknown neighboring sections.
- **Template or collection:** Define semantic region order, content bindings, capability requests, evidence handoffs, narrow/medium/wide recomposition, and shared behavior without duplicating source.
- **Mobile flow:** Define entry, happy path, recovery path, loading/empty/error/success states, keyboard and safe-area behavior, gestures, and reduced-motion behavior.
- **Motion system:** Assign every transition a response, state, progress, orientation, or narrative role; define interruption, retained context, reduced motion, and static comprehension.
- **Background:** Define visual layers, focal region, edge behavior, contrast zones, tiling or crop behavior, motion loop, reduced-motion fallback, and performance budget.
- **Agent kit:** Define closed JSON-safe input/output contracts, provider neutrality, assumptions, unknowns, privacy boundaries, repair limits, and evidence status. Do not emit publication authority.

## Corpus tools

Run the aggregate inventory without exposing source material:

```bash
AUORA_PRIVATE_CORPUS_ROOT=/path/to/private/corpus node scripts/analyze-corpus.mjs
```

Check a candidate from standard input. Exit codes are `0` pass, `2` review, `3` fail, and `1` execution error.

```bash
AUORA_PRIVATE_CORPUS_ROOT=/path/to/private/corpus node scripts/check-originality.mjs < candidate-prompt.txt
```

Use `--candidate <file>` when the candidate already exists on disk and `--root <directory>` only for an explicitly authorized corpus. The checker reports numeric metrics plus a digest of the candidate bytes so evidence can be invalidated when the candidate changes. Never add logging that emits paths, excerpts, URLs, corpus-derived hashes, or matched phrases.

## Quality gates

- Require a rubric score of at least `80/100`, with originality at least `16/20` and no dimension below `14/20`.
- Require an originality verdict of `pass`. Treat `review` as a revision request unless the user explicitly accepts it.
- Keep `draftReady` and `publishable` separate. Missing text, rendered visual, or verified provenance evidence blocks publication and must never be interpreted as zero similarity.
- Require canonical JSON entry files for JSON artifacts. A TypeScript authoring wrapper may support the artifact but cannot masquerade as its JSON delivery entry.
- Never convert V1 evaluator results, caller evidence IDs, or legacy registry metadata into V2 evidence.
- For a collection, run the batch-diversity gate; reject repeated creative phrasing or a structural signature used more than twice without a documented reason.
- Reject generic adjective piles, style-name imitation, copied section order, inaccessible contrast, unspecified responsive behavior, and decorative motion without purpose.
- If the corpus is unavailable, continue with the lexicon and rubric, label the corpus check as not run, and do not imply that originality was verified.

## Reference map

- Read [prompt-anatomy.md](references/prompt-anatomy.md) whenever drafting or restructuring a generation prompt.
- Read [pattern-lexicon.md](references/pattern-lexicon.md) when selecting or naming a visual system.
- Read [artifact-contracts.md](references/artifact-contracts.md) for the required landing-page, section, mobile-flow, or background deliverable.
- Read [quality-originality-rubric.md](references/quality-originality-rubric.md) before accepting a draft.
- Read [self-improvement-loop.md](references/self-improvement-loop.md) whenever a gate fails or the user requests another pass.
- Read [v2-release-protocol.md](references/v2-release-protocol.md) whenever implementing source, preparing evidence, generating registry data, or discussing release status.
- Read [design-ci-repair-mode.md](references/design-ci-repair-mode.md) whenever `.auora/runs/*/repair-brief.json`, `PatchProposalV1`, `auora explain`, or `auora apply` is part of the task.

<!-- /autoplan restore point: /Users/chase/.gstack/projects/platform/main-autoplan-restore-20260714-190027.md -->

# AUORA Master Product Plan

Status: product premises approved; sequential `/autoplan` reviews in progress. This is not an implementation approval.

Office-hours design source: `/Users/chase/.gstack/projects/platform/chase-main-design-20260714-190834.md` (adversarially reviewed, 9/10).

## Product thesis

AUORA should become design CI for agent-built interfaces: a system that pins a product's visual intent, detects when agent-driven changes violate that intent, explains the drift, and helps the agent repair it without undoing the requested product change.

The original visual library remains the front door and proof surface. It supplies complete, high-quality reference systems rather than isolated decorative widgets. The framework is the differentiated engine: each launch artifact carries a machine-readable intent contract, rendered probes, and repair guidance that survive repeated edits.

Registry, CLI, SDK, and MCP distribution alone are not a durable wedge. Shadcn already exposes registries through a CLI, programmatic API, and MCP, while 21st.dev, Magic UI, and Aceternity compete through catalog breadth and visual abundance. AUORA must prove a job those products do not currently foreground: preserving design decisions across uncontrolled agent modification.

## Intended users

### Primary launch user

A design engineer or product-minded frontend engineer building a differentiated web or mobile interface with an AI coding agent.

### Secondary users

- Product designers who want implementation-ready references and complete compositions.
- Agent builders who need portable design constraints, critique tools, and structured outputs.
- Open-source contributors publishing original components, sections, templates, motion, mobile flows, backgrounds, or agent kits.

### Not the first launch user

- Enterprise procurement teams.
- No-code consumers looking for a hosted site builder.
- Buyers choosing a subscription marketplace.
- Teams expecting a production design platform with hosted accounts and collaboration.

## User promise

“Give your project and your agent a visual point of view, then keep that point of view intact from brief to interface.”

The first five minutes prove honest delivery: a developer browses the released system, opens its exact source and intent contract, and renders it locally. The next five minutes prove AUORA: the developer requests a realistic agent change, sees drift explained, accepts a bounded repair, and confirms the requested behavior survived.

## Product layers

### 1. AUORA Library

An original open-source catalog of:

- Components
- Sections and blocks
- Full templates and boilerplates
- Mobile app screens and connected flows
- Motion and interaction primitives
- Backgrounds and visual fields
- Agent design kits

The library is the acquisition surface and the visual proof. It must not feel like documentation, an internal QA console, or a gallery of tiny proxy cards. Large live specimens, complete product contexts, interaction states, source, and adaptation controls are the core experience.

### 2. AUORA Design Framework

A portable model for the decisions behind an interface:

- Brief and audience
- Visual and product intent
- Composition and hierarchy
- Behavior and state
- Tokens and surface
- Responsive rules
- Accessibility constraints
- Evidence, critique, and provenance

The framework should make design judgment explicit enough for agents to use without reducing taste to one score or one visual style.

### 3. AUORA Developer Platform

The v0.1 public workflow is deliberately thin:

- `design-with-auora` skill
- `auora init`, `auora add`, `auora check`, and `auora explain` CLI commands
- A versioned intent-contract schema and React/Next evaluator
- A source registry used by the site and CLI

The skill uses structured check output to perform a bounded repair, then reruns the evaluator. Existing SDK, API, and MCP packages remain internal foundations until external usage proves which interface users actually pull for. No interface may imply a release, install, or verification state the underlying artifact has not earned.

### 4. AUORA Learning System

A bounded self-improvement loop that studies private benchmark material for abstract patterns, generates original candidates, evaluates them against fixed and holdout criteria, records failures, and proposes improvements for human review.

It may recommend. It may not silently publish, self-certify originality, or mutate the public skill and registry without review.

## Brand and product experience

- Dark, restrained AUORA chrome with white accents.
- The host brand stays neutral enough for artifacts to carry their own art direction.
- The site opens with a memorable live composition, then a category path, then large original artifacts.
- Framework, verification, and implementation detail appear after visual proof, not before it.
- Code is readable, syntax-colored, complete, and connected to what is rendered.
- No pricing or commerce in the open-source launch.
- No cloned branded components or copied source. References teach patterns, not outputs.

## Launch scope

### Required for the first credible open-source launch

- One exceptional, original web product-launch template that demonstrates a complete visual system across a real page rather than a collection of unrelated effects.
- One machine-readable intent contract describing the template's hierarchy, composition anchors, token relationships, responsive transitions, interaction states, motion envelope, accessibility constraints, and permitted adaptations.
- Exact-source parity between the live artifact page and the installed files.
- A thin registry and CLI path that initializes AUORA, installs the proof template, checks a consumer project, and emits machine-readable explanations.
- A `design-with-auora` skill that performs the loop: understand requested change, preserve or explicitly renegotiate intent, edit, check, repair, and recheck.
- Deterministic React/Next evaluation at defined viewports, including contract validation, consumer compilation, accessibility, overflow, state, reduced-motion, token, and composition probes.
- A focused multi-page public site: Home, Library/Labs, the proof artifact, Framework, and Docs. Existing component, section, template, mobile, background, motion, and agent-kit material stays discoverable but is labeled Preview or Lab until independently verified.
- Basic provenance, originality record, license, human approval, rollback, and protected package publishing for anything marked Released.
- A benchmark that compares AUORA against source-only and prompt-only controls across several realistic agent edits.

### Explicitly later

- Pricing, subscriptions, à-la-carte sales, and lifetime plans.
- Hosted accounts, cloud rendering, analytics, or team collaboration.
- Figma, SwiftUI, and additional platform adapters.
- Federated catalogs and commercial/private registries.
- Autonomous publication or approval.
- Seven-family verified launch parity.
- Public SDK, HTTP API, and MCP packaging.
- Bespoke catalog signing, artifact-level SBOM policy, custody drills, and multi-role release governance beyond the minimum already required for a protected release.

## Current state

- The repository contains a large V1 preview catalog, a V2 contract and trust-plane foundation, packages for SDK/API/CLI/MCP, a design skill, docs, and a local storefront.
- The storefront has been repeatedly redesigned but has not yet established a stable visual thesis or a consistent flagship quality bar.
- Many catalog previews are independent facsimiles rather than the source a user would receive.
- Current install and release truth is intentionally fail-closed: zero public installs and zero released V2 artifacts.
- The private prompt and section corpus has informed structural analysis, but public originals and their evidence pipeline are not yet complete.

## Proposed execution sequence

1. Freeze the v0.1 design-CI contract and benchmark protocol before expanding the catalog.
2. Art-direct and implement the single proof template as an exact-source artifact with complete desktop, tablet, mobile, interaction, loading, empty, error, and reduced-motion states where applicable.
3. Encode the decisions that make the template coherent as explicit hard constraints, soft intent, permitted adaptations, and rendered probes.
4. Implement the thin consumer workflow: initialize, add, check, explain, skill-guided repair, and recheck.
5. Rebuild the public experience around the proof: visual demonstration first, then a visible agent-change-and-repair story, source, contract, and documentation.
6. Run clean-consumer, accessibility, responsive, performance, provenance, and rollback gates.
7. Run the blinded intent-retention benchmark against source-only and prompt-only controls with external design engineers.
8. Launch only if the preservation claim is supported; use observed demand to choose the next artifact family and public interface.

## Success measures

- A new visitor can explain AUORA as “design CI for agents,” not merely another component library.
- A developer can install and render the proof template in a clean React/Next consumer in under five minutes.
- The same user can ask an agent to complete at least three realistic edits: a content-density change, a layout/feature change, and an interaction/state change.
- `auora check` identifies violated hard constraints and material soft-intent drift without blocking valid product changes.
- The AUORA-assisted agent produces a bounded repair, preserves the requested change, and passes a second check with materially less human repair time than source-only and prompt-only controls.
- In a blinded review, AUORA-assisted results retain the original hierarchy, composition, motion character, and responsive intent more reliably than both controls.
- At least four of five external design engineers finish the complete add/edit/check/repair/recheck task in ten minutes and understand why each reported issue matters.
- Released source, live preview, fixtures, documentation, provenance, and lifecycle state remain exact and honest.

## Approved premises

- The library should be the primary acquisition product, with the framework as the differentiating engine behind it.
- The first launch should focus on design engineers using coding agents rather than all designers, developers, and agents at once.
- A small exact-source flagship set is more credible than a very large catalog of uneven previews.
- The design framework should be a portable contract and evaluation system, not a mandatory visual style.
- The open-source launch should defer monetization until AUORA proves repeat usage and contribution demand.

## Product-premise workshop

### What users do without AUORA

The target user currently moves between visual libraries, design-skill prompts, screenshots, and an AI coding agent. They manually translate inspiration into code, then repeatedly prompt the agent to repair hierarchy, spacing, motion, responsiveness, and visual coherence. The strongest existing products solve one slice of the workflow well, but the user still has to preserve the design intent across references, implementation, critique, and iteration.

### Evidence available today

The strongest evidence is founder evidence: repeated dissatisfaction with generic agent output, repeated visual revisions, and a clear desire to combine a compelling public library with machine-readable design judgment. The repository also proves that the technical surfaces can exist together. What AUORA does not yet have is external evidence of repeat usage, contributor demand, willingness to pay, or a preferred developer interface.

This makes AUORA a builder-stage open-source product today. Commercial positioning remains a valid option, but it should be earned through adoption evidence rather than encoded into the first launch.

### Premises Sol recommends locking

1. **The library is the front door; the framework is the engine.** People should discover AUORA through useful, original visual work. The design framework explains, transports, and evaluates the judgment behind that work.
2. **The first user is a design engineer working with a coding agent.** Designers, agent builders, and contributors remain important secondary users, but the first workflow is browse, inspect, apply, and adapt in code.
3. **Launch quality is measured by a curated flagship cohort, not catalog size.** AUORA should first release a small set of exact-source artifacts with complete states, fixtures, documentation, and evidence. The larger experimental catalog can remain available as a clearly labeled lab or archive.
4. **The framework is a portable design-decision graph, not a universal taste score.** It should model intent, hierarchy, composition, behavior, tokens, responsive rules, constraints, provenance, and evaluation. Adapters can express different visual styles without forcing one AUORA look.
5. **Installation is necessary; intent retention is the launch KPI.** A user should render the proof artifact in under five minutes, then complete an agent-driven edit, check, bounded repair, and recheck within ten minutes.
6. **Open source comes before monetization.** Pricing, hosted services, private registries, and enterprise support should be designed only after repeat use and contributor pull reveal what people value.
7. **The learning loop remains bounded and reviewable.** It may analyze abstract patterns, generate original candidates, compare results against rubrics and holdouts, and propose changes. It may not copy source, publish autonomously, or certify its own originality and quality.

### Approaches to evaluate after premise approval

#### A. Library-first wedge

Ship a focused original library, excellent browsing, artifact source, installation, and documentation. Keep most framework machinery internal until users demonstrate that they want it directly. This is the fastest route to visual credibility, but it risks making AUORA appear to be another component collection.

#### B. Integrated open design platform

Use the visual library as the front door while exposing the design contract, evaluation model, skill, SDK, CLI, API, and MCP as progressively deeper layers of the same artifact system. The first milestone still behaves like a library-first release, but the architecture and documentation show the larger platform thesis. This is Sol's recommendation because it preserves the distinctive idea without asking the homepage to explain every layer at once.

#### C. Framework-first protocol

Lead with the design contract, evaluation system, and agent interfaces, using the visual library as a reference implementation. This is intellectually differentiated and could become the strongest long-term standard, but it asks users to trust an abstract framework before AUORA has demonstrated consistently excellent visual outcomes.

### Selected approach after strategic challenge

The mandatory AutoPlan challenge gate selected a reduced design-CI proof. This is not a rejection of the integrated platform thesis. It changes the order of proof: AUORA first demonstrates intent preservation on one complete visual system, then earns additional artifact families and developer interfaces with usage evidence.

---

## Phase 1 — CEO and Product Review

### 0A. Premise challenge

| Premise | Verdict | Evidence and correction |
|---|---|---|
| A large visual library creates the moat | Rejected for v0.1 | 21st.dev already competes on thousands of community artifacts; Magic UI and Aceternity already compete on polished motion and template breadth. Breadth is an acquisition tactic, not AUORA's unique technical claim. |
| A registry, SDK, CLI, API, and MCP make AUORA a platform | Rejected as differentiation | Shadcn already documents registries, a programmatic registry API, CLI search/install, and MCP. AUORA should reuse compatible distribution conventions where helpful and differentiate at the intent-preservation layer. |
| Visual quality alone can prove the framework | Rejected | A beautiful static artifact proves art direction, not survival under agent changes. The benchmark must include repeated edits, drift detection, and repair. |
| One artifact is too small to launch a framework | Accepted only as a proof constraint | One complete product-launch system is enough if it exercises hierarchy, responsive composition, motion, interaction states, code installation, intent contracts, and repair. The Lab can preserve visible breadth without false release claims. |
| A universal taste score is useful | Rejected | AUORA should report explainable constraint and intent evidence. It must not pretend that taste collapses into one scalar. |
| The system can self-improve autonomously | Rejected | Generation and evaluation may iterate, but originality, policy changes, and publication require a named human reviewer. |

### 0B. Existing-code leverage map

| Sub-problem | Existing foundation | Decision |
|---|---|---|
| Versioned artifact and intent schemas | `@auora/catalog-contracts` | Extend; do not create a parallel contract system. |
| Exact source and live specimen rendering | `@auora/artifacts-react`, `@auora/specimen-react`, storefront preview surfaces | Rework the proof artifact so preview and install resolve from one source package. |
| Effects and motion primitives | `@auora/effects-react` | Use selectively inside the proof template; no effect collage. |
| Release lifecycle and fail-closed truth | `@auora/release-engine`, catalog index/registry, zero released V2 artifacts | Preserve fail-closed states; simplify the v0.1 ceremony rather than bypassing it. |
| CLI/SDK/API/MCP packages | Existing workspace packages | Reuse internal code, expose only the minimum CLI path at v0.1. |
| Agent design workflow | `skills/design-with-auora` | Rewrite around contract negotiation, check output, bounded repair, and recheck. |
| Public acquisition surface | Existing Next storefront and docs | Keep route structure where useful; replace dashboard-like chrome and proxy specimens with the proof narrative. |
| Training/reference corpus | Private `prompts/` and `sections/` material | Use only for abstract pattern analysis and holdout evaluation; never publish copied expression or source. |

### 0C. Dream-state path

```text
CURRENT
60 Preview/Lab records + zero released V2 artifacts
many proxy previews + broad platform-shaped package surface
        |
        v
V0.1 — THIS PLAN
one exact-source product system
+ intent contract + rendered probes
+ add/check/explain + skill-guided repair/recheck
+ benchmark against source-only and prompt-only controls
        |
        v
12-MONTH IDEAL
open design-CI protocol used across many original artifact systems
+ demanded adapters and agent interfaces
+ community publishing with stronger trust infrastructure
+ optional hosted evaluation and collaboration based on observed pull
```

### 0C-bis. Implementation alternatives

| Approach | Effort | Principal risk | Advantage | Decision |
|---|---:|---|---|---|
| Seven-family platform launch | Very high | Quality and trust gates fragment across multiple unfinished products | Broadest demo | Rejected for v0.1. |
| Three proof kits | High | Still splits art direction and benchmark design before the core loop is proven | Covers web, section, and mobile earlier | Defer until the first benchmark passes. |
| One complete product system + design CI | Moderate | May look small if presentation is weak | Tests the actual wedge with the least confounding scope | Selected. |

### 0D. Scope mode and decisions

Mode: **SCOPE REDUCTION**, explicitly selected by the user at AutoPlan's mandatory strategic-challenge gate.

| Decision | Outcome | Reason |
|---|---|---|
| Verified launch cohort | Reduce from seven artifacts to one complete product system | Optimize for proof depth, not taxonomy completeness. |
| Component/section/mobile/background/agent-kit pages | Keep as honest Labs | Preserve the long-term information architecture without claiming production readiness. |
| Public SDK/API/MCP | Defer | Existing competitors already make these table stakes; expose the interface users request after the check/repair loop proves useful. |
| CLI | Keep thin | Required for repeatable initialization, install, checking, and structured evidence. |
| Skill | Keep and sharpen | It is the provider-neutral orchestration path for repair. |
| Existing release engine | Reuse minimum necessary path | Do not build new trust bureaucracy, but do not weaken exact-source, approval, provenance, rollback, or package protection. |
| Monetization | Defer | No evidence yet for the correct paid surface. |

### 0E. Temporal interrogation

| Time | User action | Product proof |
|---|---|---|
| Minute 0–2 | Visitor sees the complete template and a before/after agent-change example | AUORA communicates a visual standard and the design-CI wedge without requiring docs. |
| Minute 2–5 | Developer adds the artifact to a clean consumer | Registry integrity, source parity, and consumer compatibility are proven. |
| Minute 5–7 | Developer asks an agent for a realistic feature/layout change | AUORA permits product evolution instead of freezing pixels. |
| Minute 7–9 | `auora check` reports material drift with evidence | The intent contract becomes tangible and explainable. |
| Minute 9–10 | The skill repairs and rechecks | The user experiences the differentiated loop. |
| Hour 1 | Developer changes the design contract intentionally | AUORA supports renegotiation, not blind enforcement. |
| Hour 6+ | Developer repeats the loop on another change or returns to docs | Repeat usefulness begins to replace founder intuition with evidence. |

### 0F. Mode confirmation

The reduced proof preserves AUORA's long-term platform structure while cutting the launch claim to something falsifiable. No implementation phase may restore the seven-family verified launch, public API/MCP, or autonomous learning without a new evidence-backed plan.

### 0.5. Independent CEO voices

#### Independent strategy reviewer

Five findings: the five-minute KPI measured installation instead of preservation; CLI/registry/API/MCP parity was not a wedge; v0.1 was too broad; trust infrastructure was premature; and the 12-month path lacked usage gates. Recommended scope reduction and reframing the framework as design CI.

#### Codex CEO reviewer

Five findings: AUORA was a bundle rather than a differentiated product; the benchmark did not exercise uncontrolled agent modification; seven families plus five platform interfaces were fatally broad; the trust plane preceded demand; and later phases were not evidence-gated. Recommended one exceptional product-launch system with an intent contract, thin add path, and repair skill.

#### CEO dual-voice consensus

| Dimension | Independent reviewer | Codex | Consensus |
|---|---|---|---|
| Premises valid? | Installation and breadth premises invalid | Same | Confirmed |
| Right problem? | Preserve design intent through agent edits | Same | Confirmed |
| Scope calibration? | Reduce to 2–3 proof specimens | Reduce to one complete system | Confirmed on reduction; degree differed |
| Alternatives explored? | Registry/library parity insufficient | Same | Confirmed |
| Competitive risk covered? | Existing tools own distribution primitives | Same | Confirmed |
| Six-month trajectory sound? | Gate expansion on repeated use | Same | Confirmed |

The only disagreement was whether v0.1 should contain one or up to three proof artifacts. The user selected the stronger reduction: one complete product system.

### Section 1. Architecture review

The v0.1 architecture has one canonical artifact identity and one canonical intent contract. The website and CLI resolve the same versioned source. The evaluator is deterministic and provider-neutral; the host coding agent performs source edits through the skill.

```text
Original proof source ───────┐
Intent contract ─────────────┼─> versioned registry item
Fixtures + rendered probes ──┘            |
                                         +--> live artifact page
                                         +--> `auora add`
                                                   |
                                                   v
                                            consumer project
                                                   |
                                        requested agent change
                                                   |
                                                   v
                     `auora check --json` <── render + static evaluator
                              |
                              v
                     explainable issue graph
                              |
                    design-with-auora skill
                              |
                       bounded patch proposal
                              |
                              └────────> recheck + evidence
```

Architecture decisions:

- The intent contract owns stable design decisions; it does not own business copy or freeze exact pixels.
- Hard rules fail with explicit paths. Soft-intent probes produce weighted evidence and may be inconclusive; they never masquerade as deterministic truth.
- The CLI does not call a hosted model in v0.1. It validates, renders, checks, and emits JSON. The installed skill lets the user's chosen agent interpret and repair.
- Contract changes are explicit source changes. If a requested product change legitimately conflicts with intent, the skill asks the user to update the contract rather than repeatedly “repairing” the new requirement away.
- Existing API/MCP packages may exercise conformance internally but are not public launch promises.

### Section 2. Error and rescue map

| Codepath | Failure class | Rescued? | Rescue/action | User impact |
|---|---|---:|---|---|
| Parse intent contract | `ContractParseError`, unsupported schema version | Yes | Stop before render; print exact JSON path and supported versions | Check fails visibly; no mutation. |
| Resolve registry item | `ArtifactNotFound`, `IntegrityMismatch` | Yes | Abort install; retain consumer tree unchanged | Add fails with remediation. |
| Plan install writes | `PathTraversal`, `FileCollision`, unsupported consumer | Yes | Reject unsafe paths; show diff/collision choices | No partial install. |
| Commit install writes | Filesystem/permission failure | Yes | Transactional temp write then rollback | Original files remain intact. |
| Build clean consumer | Compiler or dependency error | Yes | Capture command, exit code, and first actionable diagnostic | Artifact cannot be marked compatible. |
| Launch rendered probes | Browser missing, crash, or timeout | Yes | Mark run inconclusive/failing; never convert missing evidence to pass | Check explains environment failure. |
| Evaluate hard rules | Selector/role missing, overflow, a11y, state failure | Yes | Emit rule ID, target, expected/actual, evidence | Repairable failure. |
| Evaluate soft intent | Insufficient evidence or ambiguous relationship | Yes | Emit `inconclusive`, confidence, and probe data | Does not falsely block release. |
| Serialize report | Schema or write failure | Yes | Print fallback diagnostic and non-zero exit | No silent pass. |
| Skill-guided repair | Agent error, excessive diff, requested behavior removed | Yes | Abort, revert only the attempted repair, preserve user's pre-repair edit | User reviews evidence and retries. |
| Recheck after repair | New regression or unchanged violation | Yes | Keep failed state, show delta between runs | No false success. |
| Publish release | Missing human approval, provenance, license, or required evidence | Yes | Deny release and keep Preview/Verified state honest | No installable Released artifact. |

### Section 3. Security and threat model

Primary threats are malicious registry paths, dependency substitution, arbitrary agent edits, prompt injection hidden in artifact metadata, private-corpus leakage, and false release claims.

Required controls:

- Validate all registry and contract input with closed schemas; reject executable instructions in descriptive contract fields.
- Resolve writes beneath the consumer root, reject symlinks/path traversal, preview collisions, and use transactional writes.
- Pin or constrain production dependencies and run package/license/security scans on release candidates.
- Treat the skill as untrusted orchestration: it may edit only declared artifact and contract paths, must show a bounded diff, and must rerun checks.
- Keep private prompts and sections outside published packages, fixtures, snapshots, generated source, and provenance bundles.
- Require a named human approval for Released status; model or subagent approvals never satisfy the gate.
- Publish packages through protected CI with provenance and a tested rollback path.

### Section 4. Data flow and interaction edge cases

The plan must cover contract-version skew, missing optional states, dynamic copy length, localization expansion, reduced motion, font fallback, hydration differences, absent browser binaries, offline registry access, concurrent checks, stale caches, dirty consumer trees, and intentional contract renegotiation.

Rules:

- Reports include artifact ID, artifact version, contract version, evaluator version, consumer commit/digest when available, viewport, reduced-motion setting, and evidence timestamps.
- Dynamic text fixtures include short, normal, long, and unbroken values.
- Viewports include phone, narrow tablet, laptop, and wide desktop; checks include both pointer and keyboard paths.
- Rendered probes run from isolated fixtures with deterministic clocks/data and locally available assets.
- A dirty tree is allowed, but install/repair must enumerate exactly which files it will touch and preserve unrelated changes.
- A user can mark a violation as an intentional contract change only by editing the contract and recording the rationale; suppression does not silently weaken future checks.

### Section 5. Code quality review

The largest quality risk is parallel infrastructure. The implementation must extend existing contract, registry, artifact, release, and CLI packages rather than adding `v3`, `next`, or storefront-only schemas. Shared report types belong with contracts; React rendering belongs in the React adapter; CLI formatting must not leak into the evaluator.

New public APIs stay minimal and stable. Internal modules may evolve behind the CLI. Rule IDs, report schemas, and lifecycle vocabulary require documentation and compatibility tests because agents will depend on their exact meaning.

### Section 6. Test review

| Layer | Required confidence test | Hostile/edge test |
|---|---|---|
| Contract unit tests | Every rule parses and produces a stable normalized representation | Unknown keys, version skew, empty target, impossible breakpoint, circular references. |
| Registry/install integration | Preview source digest equals installed source digest in a clean consumer | Traversal path, collision, interrupted write, dependency conflict, offline registry. |
| Evaluator integration | Known fixture violations map to correct rule IDs and evidence | Missing selector, browser timeout, font fallback, long copy, reduced motion. |
| Skill system test | Requested feature survives repair and second check passes | Agent attempts to delete feature, rewrites unrelated files, or edits contract to hide drift. |
| Browser E2E | Add → render → edit → check → repair → recheck across four viewports | Keyboard-only path, motion disabled, network unavailable after install. |
| Benchmark | AUORA beats source-only and prompt-only controls on blind intent retention and repair time | Evaluators receive anonymized outputs; task/order rotation prevents treatment bias. |
| Release E2E | Released artifact is exact, approved, installable, and rollbackable | Tampered digest, missing provenance, revoked approval, previous version restore. |

Friday-2am confidence test: in a clean-cloned consumer, install the released proof, run all scripted edits, observe expected failures, run bounded repairs, pass rechecks, and verify that the requested behavior still works.

Chaos test: terminate the install or repair process during each write boundary, then prove the consumer is either fully unchanged or fully updated—never partially corrupted.

### Section 7. Performance review

There is no launch database or background queue. The slow path is browser startup and multi-viewport rendering. Target a warm `auora check` under eight seconds and a cold check under twenty seconds on the documented baseline machine. Reuse one browser process per run, cap parallel pages, stream artifacts rather than buffering unbounded catalogs, cache only content-addressed immutable source, and record per-probe duration. Performance work beyond these local targets is deferred until real projects expose bottlenecks.

### Section 8. Observability and debuggability review

Every check emits a human summary plus a versioned JSON report. Structured events cover contract load, artifact resolution, install plan, build, probe start/end, rule result, repair boundary, recheck delta, and release gate. Each event carries a run ID. Local reports remain on the user's machine by default; telemetry is opt-in and documents exactly what leaves the machine.

Day-one diagnostics:

- `auora doctor` or equivalent preflight included through `auora check` diagnostics.
- `--verbose` evidence paths and browser/build logs.
- A reproducible run bundle that excludes source and secrets unless the user explicitly opts in.
- Metrics for time-to-render, time-to-check, rule false-positive reports, repair success, repair regression, and benchmark completion.
- Runbooks for registry outage, broken release, evaluator regression, and provenance failure.

### Section 9. Deployment and rollout review

Rollout order:

1. Freeze schemas and evaluator fixtures.
2. Publish prerelease packages to an isolated tag.
3. Validate clean-consumer install/check/repair against that exact tag.
4. Deploy the site pointing at the same immutable artifact and package versions.
5. Run smoke checks from the public docs path.
6. Promote packages and artifact together only after human approval.

Rollback restores the previous package tag, registry item, and site reference as one release unit. A failed proof artifact remains visible as Preview but loses install/release CTAs. No database migration or dual-write risk exists in v0.1.

### Section 10. Long-term trajectory review

Reversibility: **4/5**. A source-first registry, versioned contract, and provider-neutral JSON report are portable. The main path dependency is the first contract vocabulary, so v0.1 must label experimental soft-intent fields and stabilize only hard-rule/report primitives proven by the benchmark.

Evidence-gated trajectory:

- Months 0–3: prove one web product system retains intent across agent edits.
- Months 4–6: prove repeated external use, lower repair effort, and acceptable false-positive rates.
- Months 7–9: add only the adjacent artifact family users request most; likely sections or full templates before isolated effects.
- Months 10–12: productize the interface users actually pull for—skill, CLI, SDK, MCP, or hosted check service—and add third-party publishing governance only when distribution risk exists.

### Section 11. Design and UX review

The public experience must make the product legible without becoming a monitoring dashboard.

```text
Home: complete product composition in motion
  |
  +--> See one agent change break the design
  |       |
  |       +--> See AUORA explain and repair it
  |
  +--> Open proof artifact
  |       +--> Preview / responsive states / interaction states
  |       +--> Source / intent contract / check evidence
  |       +--> Add command
  |
  +--> Library
  |       +--> Released proof
  |       +--> clearly labeled Labs by family
  |
  +--> Framework
  |       +--> intent graph / checks / repair contract
  |
  +--> Docs
          +--> quick start / contract / rules / CLI / skill / benchmark / contribution
```

| Surface | Loading | Empty | Error | Success | Partial/Preview |
|---|---|---|---|---|---|
| Home proof | Stable skeleton, motion paused | Never empty in production | Static fallback with explanation | Interactive before/change/repair story | Reduced-motion version |
| Library | Reserved specimen frames | Category guidance | Retry plus cached metadata | Large usable specimens | Lab badge and unavailable install CTA |
| Artifact | Preview placeholder | Not found | Render/source mismatch blocks install | Exact render, source, contract, evidence | Inconclusive checks named explicitly |
| Check demo | Step progress | Example invitation | Failed rule with evidence | Repair delta and pass | Some probes inconclusive |
| Docs search | Inline loading | Suggested routes | Local navigation remains usable | Relevant result | Version mismatch banner |

Visual direction: restrained black/white AUORA chrome, editorial pacing, large complete product imagery, highly legible syntax color, and artifact-specific color inside the specimen. Motion communicates state and causality; it is not a constant decorative layer. Responsive design is demonstrated through actual states rather than device mockup thumbnails. Accessibility includes visible focus, keyboard parity, semantic landmarks, high contrast, 44px touch targets, captions/transcripts for animated proof, and reduced-motion equivalents.

### What is not in v0.1 scope

- Seven verified artifact families — taxonomy breadth does not prove intent preservation.
- Public API or MCP — existing internal packages remain conformance scaffolding until external pull exists.
- Stable public SDK — keep evaluator modules internal behind CLI while the contract vocabulary changes.
- Hosted accounts, cloud checks, analytics, teams, or billing — no validated hosted job yet.
- Community publication — third-party content would multiply provenance and security work before the first artifact is credible.
- Autonomous self-publication — quality and originality require human accountability.
- Mobile-native, Figma, or SwiftUI adapters — web is the first bounded proof environment.
- New custom font — typography quality should come from disciplined use of an excellent licensed/open family, not an underdeveloped typeface side project.

### Dream-state delta

This plan reaches a falsifiable design-CI kernel, one world-class reference system, and a credible public explanation. It does not yet create the largest library, a universal design standard, community network effects, hosted collaboration, or monetization. Those remain dependent on repeated external use and measured repair value.

### CEO completion summary

| Area | Result |
|---|---|
| Strategic mode | User-selected scope reduction |
| Product wedge | Design-intent preservation through agent change |
| Launch proof | One complete web product system |
| Public interfaces | Site, skill, thin CLI, contract/report schema |
| Existing foundations reused | Contracts, artifact renderer, effects, registry, release engine, CLI, skill, storefront |
| Critical gaps resolved in plan | Success benchmark, scope, error behavior, security boundaries, states, release/rollback, evidence gates |
| Remaining product unknowns | External demand, false-positive tolerance, repeated-use behavior, preferred future interface |
| CEO dual-voice result | 6/6 dimensions confirmed; one degree-of-reduction disagreement resolved by user |
| Phase verdict | Proceed to deep design review with the reduced proof |

---

## Phase 2 — Product Design Review

### Design scope assessment

Initial plan-design rating: **3.5/10**. The product strategy was specific, but the public proof was not. The current rendered homepage also reveals a practical failure mode the plan must prevent: oversized empty vertical intervals, tiny catalog-like previews, and insufficient visual connection between the promise, evidence, and install path.

The gstack designer binary was unavailable, so no generated visual mockup is treated as approved. The following executable content, interaction, responsive, and accessibility specification is the binding fallback wireframe. It supersedes conflicting v0.1 navigation and surface guidance in `DESIGN.md`; synchronizing that file is implementation task zero.

### Design dual voices

#### Luna — independent product design review

Luna found nine issues: conflicting route models; unresolved homepage order; no executable flagship brief; a generic repair demo; underspecified run states; trust evidence too far from install; ambiguous exact-source parity; checklist-level responsive/accessibility/motion requirements; and a misleading single “pass” concept.

#### Codex — independent UX challenge

Codex found eight issues: reduced scope contradicted `DESIGN.md`; the flagship was an empty noun; hand-authored proof frames could accidentally fake the wedge; state precedence was absent; lifecycle and check results were conflated; responsive behavior was aspirational; accessibility was non-operational; and the repair/evidence panel lacked a UI contract.

#### Design consensus scorecard

| Dimension | Luna | Codex | Consensus |
|---|---:|---:|---|
| Information architecture | 5 | 3 | Confirmed problem |
| State and recovery coverage | 6 | 3 | Confirmed problem |
| Emotional journey and trust | 5 | 4 | Confirmed problem |
| Flagship specificity | 4 | 2 | Confirmed critical problem |
| Responsive intention | 6 | 2 | Confirmed problem |
| Operational accessibility | 6 | 4 | Confirmed problem |
| Evidence/repair credibility | 4 | 4 | Confirmed critical problem |

No strategic scope change was introduced. Both voices asked for deeper specification of the already-approved one-proof direction.

### Pass 1. Canonical information architecture

#### v0.1 route and navigation contract

| Route | Public label | Single job | Required return path |
|---|---|---|---|
| `/` | Home | Understand and experience design-intent preservation | Proof artifact or Quick start |
| `/library` | Library | See the one Released system separately from experimental Labs | Released proof |
| `/library/nacre-control-plane` | Nacre Control Plane | Inspect, run, install, and verify the exact-source proof | Quick start and Framework |
| `/framework` | Framework | Understand contracts, hard rules, soft intent, evidence, and repair | Run the proof or Docs |
| `/docs` and chapters | Docs | Complete the workflow without guesswork | Copy command, proof artifact, report schema |
| External GitHub URL | GitHub | Inspect source, issues, license, and contribution path | Repository-native |

Global navigation: `Library`, `Framework`, `Docs`, `GitHub`. Home is the wordmark target. There is no v0.1 Studio, SDK, API, MCP, Pricing, account, or dashboard navigation. Existing routes may redirect or carry an explicit “future interface” notice, but they may not look launch-ready.

#### Homepage order

```text
1. HERO / RELEASED PROOF
   design CI for agents + Nacre live composition + one install command
   + compact trust strip: Released, exact source, version, compatibility, license,
     last verified, and one “View full evidence” link
2. PRESERVATION STORY
   Original → Requested change → Drift detected → Repaired
3. TRUST IN DEPTH
   full parity manifest, compatibility, dependencies, approval, evidence, benchmark
4. HOW THE CONTRACT WORKS
   hard constraints / soft intent / requested-change preservation
5. RELEASED ARTIFACT DEPTH
   responsive states, source, contract, evidence, add command
6. LABS — CLEARLY EXPERIMENTAL
   components / sections / templates / mobile / motion / backgrounds / agent kits
7. FRAMEWORK + DOCS + CONTRIBUTION
   one next action per audience
```

This order resolves the earlier tension between “library first” and “framework first”: the complete artifact earns attention, and the preservation proof immediately explains why AUORA exists.

### Pass 2. Flagship art-direction and product brief

#### Released artifact: Nacre Control Plane

Nacre is a fictional control plane for long-running AI-agent work. It helps senior AI product and infrastructure teams inspect a run, understand its evidence, and require a human approval before a consequential action ships. It is not an AUORA dashboard and does not share AUORA's site chrome; it is an installable original product-launch system with an embedded, stateful product demonstration.

Primary buyer: an AI engineering lead evaluating whether autonomous workflows can be governed without slowing the team.

Canonical user task: open an active agent run, inspect the evidence trail, add or respond to an approval checkpoint, and safely retry a failed stage.

Required page inventory:

1. Navigation with product, method, evidence, and documentation anchors.
2. Hero with one decisive promise and a live run specimen, not a decorative orb.
3. “Trace loom” composition showing prompt, plan, tools, evidence, and approval as one continuous vertical rail.
4. Stateful run review demonstrating preparing, active, paused, offline-cached, failed, retrying, approved, and completed states.
5. Product method section explaining evidence and human control through a concrete scenario.
6. Responsive feature composition focused on approval, rollback, and provenance.
7. Case evidence with transparent fictional/sample labeling; no fake company logos or invented adoption metrics.
8. Documentation/CTA ending that continues the same visual and narrative system.

Art direction:

- AUORA host chrome: near-black, white, and neutral gray only; typography uses a proven open family and mono companion, not a new custom font.
- Nacre artifact: mineral-black and warm bone surfaces with one controlled verdigris signal color and a small amber warning color. No purple/blue glow soup.
- Defining anchor: the trace loom, a precise top-to-bottom evidence rail whose spacing, line weights, and status nodes encode sequence and accountability.
- Typography: compact grotesk headings, highly readable text, and mono only for evidence, IDs, and commands. No oversized line-broken slogan as the sole visual idea.
- Imagery: generated diagrams and UI-derived evidence only; no generic 3D spheres, floating glass cards, stock portraits, or anonymous gradient blobs.
- Motion: causal transitions along the trace loom, spring-limited panel changes, and short evidence reveals. No continuous marquee, cursor-following glow, or meaning dependent on autoplay.
- Surface system: 1px structural lines, restrained 6–12px radii, layered tone rather than heavy blur, and shadows only where elevation communicates interaction.

Contract-protected decisions:

- Hero headline remains the primary textual anchor and never competes with more than one high-emphasis action.
- The trace loom preserves sequence and line continuity across breakpoints.
- Status color always has text/icon redundancy.
- Approval is visually distinct from completion.
- Motion follows state causality and has an instant reduced-motion equivalent.
- Long copy and added features must not push the live run below the initial desktop viewport or reorder evidence before the requested action on mobile.

Adaptable decisions:

- Product name, copy, feature names, sample evidence, neutral surface tones, and signal hue.
- Number of trace stages within documented bounds.
- Case-study content and final CTA structure.

#### Three exact benchmark edits

1. **Content-density edit:** add a detailed enterprise evidence section with four metrics and a case narrative. Expected drift fixture: secondary copy competes with the hero, line lengths exceed the contract, and mobile reading order degrades.
2. **Layout/feature edit:** add a human approval queue to the live product specimen and navigation. Expected drift fixture: queue becomes a third focal plane, trace continuity breaks, and the 320px layout overflows.
3. **Interaction/state edit:** add paused/offline/retry behavior and bulk approval. Expected drift fixture: keyboard order breaks, color becomes the only status cue, reduced motion is ignored, and the requested bulk action disappears during repair unless explicitly protected.

Each task has source-only, prompt-only, and AUORA treatment fixtures. Requested behavior assertions are separate from design checks.

### Pass 3. Preservation-proof interaction

The home proof is a manual, keyboard-operable four-step story implemented as a manual-activation tablist. Left/Right moves focus to the previous or next tab without changing the panel; Home/End moves focus to the boundary tab. Enter or Space changes `aria-selected` and displays the focused tab's panel. Previous/Next buttons activate the adjacent step and move focus to its tab. It never relies on an autoplay video or a hand-authored “success” frame.

| Step | Source | Visible proof | Primary action |
|---|---|---|---|
| Original | Released Nacre fixture | Initial render, contract version, source digest | “Request the change” |
| Requested change | Scripted agent-edit fixture | Approval queue is present; visible hierarchy and responsive defects remain | “Run AUORA check” |
| Drift detected | Actual versioned JSON report | Hard failures, soft drift, viewport crop, affected source, expected/actual | Select issue or “Review repair” |
| Repaired | Actual repaired fixture and recheck report | Approval queue retained, violations resolved, no new regression, contract unchanged | View diff, replay, or install |

Clicking an issue highlights the exact region in the rendered preview and the related source lines. The evidence panel exposes rule type, severity, expected, actual, viewport, crop, source location, confidence where applicable, freshness, and report/run ID. The repair panel exposes touched files, bounded diff, preserved-request assertions, contract changes (`none` by default), and recheck delta.

Every rendered finding uses this locator contract:

```text
issue.target = {
  surfaceId,                         // stable fixture/screen identity
  nodeId,                            // stable data-auora-node value in exact source
  source: { path, startLine, endLine },
  viewport: { width, height, reducedMotion },
  bounds: { x, y, width, height },
  renderedSourceDigest,
  screenshotDigest
}
```

Selectors derived from generated class names or DOM position are forbidden. When the current rendered-source digest differs from `renderedSourceDigest`, the locator becomes stale: the UI keeps the prior crop for history, disables live highlighting and repair, and requires a recheck. Missing nodes produce an explicit `target-unresolved` evidence state rather than highlighting a nearby element.

Controls: Previous, Next, Reset, View diff, Copy command, and Pause/replay only when motion exists. Focus moves only after user action, returns to the initiating control when a panel closes, and status changes are announced through a polite live region. Reduced motion swaps transitions for immediate states while preserving the sequence and evidence.

The exact-source preview runs in a titled, sandboxed iframe on an uncredentialed preview origin so its CSS and runtime match the clean consumer without gaining access to AUORA chrome, cookies, or storage. Production uses a dedicated preview hostname and local development uses a distinct loopback origin. The frame omits `allow-same-origin`, receives a restrictive CSP, and validates the parent window, per-session nonce, and a closed message schema. A parent “Enter preview” control moves focus to the preview's first landmark. The iframe includes first and last “Return to AUORA controls” sentinels that restore focus to the parent initiator through that typed channel. Reload preserves the selected fixture; a crash replaces the frame with an environment-error panel and Retry/Open standalone actions. The iframe never receives contract text or executable instructions through messages—only fixture ID, viewport, motion setting, and reset events.

All four frames are built from immutable fixtures rendered by the same consumer harness used in tests. Hand-authored screenshots may illustrate documentation but cannot power the primary proof.

### Pass 4. Public lifecycle, run-state, and evidence grammar

Artifact lifecycle has only two public values in v0.1:

- **Released:** exact source, install path, required evidence, named human approval, and rollback are current.
- **Lab:** experimental visual research; no install button, no implied verification, and no “coming soon” spinner. The page states “Preview only—not released” and points to the Released proof.

Check status is independent of lifecycle.

| Axis | Values |
|---|---|
| Run phase | idle, preparing, rendering, evaluating, repairing, complete, canceled |
| Hard constraints | pass, fail, environment-error, not-run |
| Soft intent | aligned, drift, inconclusive, not-run |
| Requested change | preserved, regressed, unverified |
| Freshness | fresh, stale-after-edit |
| Connectivity | online, offline-cached |
| Repair outcome | not-requested, accepted, rejected, failed, rolled-back |

Precedence for the headline result:

1. Environment error: “Check could not complete”; retained prior evidence is labeled stale.
2. Repair rejected/failed: “Repair not applied”; pre-repair user edit remains intact.
3. Hard fail or requested-change regression: “Changes need attention.”
4. Soft drift or inconclusive evidence: “Review design evidence”; never green.
5. Hard pass + soft aligned + requested change preserved: “Intent preserved.”

Freshness and offline state are always visible overlays, never hidden by the headline result. A green global result is impossible when evidence is inconclusive, stale, or the requested change is unverified.

#### Non-check UI state matrix

| Surface/event | User sees | Preserved context | Primary recovery |
|---|---|---|---|
| Library loading | Stable Released and Labs frame skeletons; no layout jump | Query from URL | Wait or Retry if registry metadata fails |
| Library zero results | “No Labs match these filters” plus active filter chips | Query and filters | Clear one filter or Clear all |
| Library metadata error | Released proof remains available; Labs show a bounded error region | Query and cached Released metadata | Retry Labs metadata |
| Artifact not found | Honest 404 naming the requested slug | Requested slug | Open Released proof or Library |
| Released artifact temporarily invalid | Preview may remain historical; install action is removed | Version and failure reason | View last valid release or evidence |
| CLI install collision | Exact file list and diff summary; no writes made | Consumer tree and install plan | Abort, choose explicit overwrite per file, or install to new path |
| CLI interrupted install | Transaction rollback report | Original consumer files | Retry after doctor check |
| Command copy denied/fails | Command text stays selected and visible | Command and chosen package manager | Manual copy instructions |
| Docs version mismatch | Persistent banner: docs version vs installed CLI/contract version | Current chapter/anchor | Switch docs version or show migration guide |
| Offline docs/site | Cached page labeled offline; freshness timestamp visible | Current route and cached evidence | Reconnect; external/install actions disabled |
| Contract renegotiation required | Conflict names requested behavior and protected intent separately | User change, failing report, original contract | Edit contract with rationale, rerun check, or cancel change |
| Repair rejected | Repair diff discarded; user-requested pre-repair edit restored | Report and user edit | Revise repair constraints or leave unresolved |
| Stale report after edit | Prior report visible but muted; live highlight/repair disabled | Prior evidence history | Recheck |

### Pass 5. Exact-source and install trust UX

The primary add command on the artifact page is immediately adjacent to:

- Released/Lab status
- Artifact and contract version
- Source digest and exact-preview parity status
- React and Next compatibility range
- License and runtime dependencies
- Last verified timestamp
- Human approver identity or role
- Benchmark and complete evidence links

The homepage command uses the compact trust strip defined in Pass 1 and links to this complete evidence block. Documentation command examples must link back to the same artifact/version evidence rather than duplicating a possibly stale verification summary.

The artifact page includes a parity manifest:

| Boundary | Must disclose |
|---|---|
| Installed files | Exact paths and digests |
| Preview harness | Files never installed and why they exist |
| Fixture data | Source, deterministic seed, and sample-data labeling |
| Assets/fonts | License, provenance, fallback behavior |
| Dependencies | Package, version range, runtime/build-time role |
| Reproduction | Default route, command, viewport, and environment assumptions |

`Source` defaults to the exact installed files. Viewport, theme, state, reset, and evidence controls sit outside a visible artifact boundary labeled “AUORA preview tooling.”

### Pass 6. Responsive contract

| Surface | 320px | 768px | 1024px | 1440px |
|---|---|---|---|---|
| Global nav | Wordmark + 44px menu; one-sheet links | Same, wider sheet | Inline primary links; GitHub icon labeled | Full nav with restrained max width |
| Home hero | Copy, actions, then full-width live proof; no clipped canvas | Copy then proof with preserved rail | 5/7 split | 4/8 split, capped text measure |
| Four-step proof | Vertical step list; active preview below; evidence as disclosure | Horizontal steps, stacked preview/evidence | Preview + evidence split | Preview 8 columns, evidence 4 columns |
| Artifact header | Title, trust metadata, command; no side rail | Two groups | Title/command + summary trust | Sticky metadata rail only if it does not obscure preview |
| Artifact sections | Native headings and disclosures; no scroll-only tab dependency | Compact sticky section select | Horizontal section nav | Horizontal section nav + metadata rail |
| Code/evidence | Internal horizontal code scroll, sticky copy; page never overflows | Split only when both panes remain 320px | Side-by-side optional | Side-by-side default |
| Library | Released proof first; Labs as one-column preview list | Two-column Labs | Three-column Labs | Three-column with larger specimens, not more columns |
| Framework | Linear explanation and inline diagrams | Same | Content + local outline | Content + outline with 72ch max text |
| Docs | Chapter title + mobile index | Same | Sidebar + content | Sidebar + content + local outline |

Acceptance widths: 320, 390, 768, 1024, and 1440px, plus 200% text zoom and 400% browser zoom. DOM reading order follows the mobile order. No essential hover-only behavior. Preview evidence crops have text alternatives. Long commands and code scroll inside their own region without causing page-level overflow.

### Pass 7. Accessibility and motion acceptance

- WCAG 2.2 AA is release-blocking; quiet tokens below 4.5:1 may be used only for non-essential decoration or qualifying large text.
- Every interactive mobile target is at least 44×44 CSS pixels; “where practical” is removed.
- Keyboard path for the proof: enter the manual-activation tablist, move focus with Left/Right or Home/End, activate with Enter/Space, reach preview, open evidence, close evidence, return focus, view diff, and reset.
- Check/repair phase changes use `aria-live="polite"`; errors use an associated summary and focus only after explicit submission, never during background progress.
- Preview iframe or isolation boundaries have titles, documented focus entry/exit, and no traps.
- Status never depends only on hue, animation, position, or iconography.
- Motion has pause/replay when longer than five seconds, never autoplays essential explanation, and becomes immediate state replacement under reduced motion.
- Manual gates cover screen-reader sequence, 200% text zoom, keyboard-only use, high contrast, reduced motion, and touch use; automated axe coverage supplements but does not replace them.

### Design hard rules against generic output

- No abstract orb, globe, glass card, aurora, bento collage, marquee, or grid background may be the primary concept.
- No fake customers, funding, user counts, stars, testimonials, or benchmark wins.
- No “beautiful interfaces, faster” category-level headline without a concrete preservation claim.
- No tiny specimens used as decorative thumbnails; every showcased item must reveal purpose, state, and real interaction.
- No custom font project in v0.1.
- No animation without a state or spatial explanation role.
- No copying component source, brand expression, distinctive compositions, names, or copy from reference libraries.

### Design implementation tasks

```jsonl
{"id":"D0","task":"Synchronize DESIGN.md to the v0.1 route, lifecycle, typography, accessibility, and deferred-surface contract in this plan","depends_on":[],"acceptance":"No Studio, public SDK/API/MCP, API tab, or conflicting lifecycle guidance remains in launch requirements"}
{"id":"D1","task":"Create Nacre content model, fixture data, asset provenance, and art-direction sheet","depends_on":["D0"],"acceptance":"All required sections, states, trace-loom rules, responsive transformations, and hostile copy fixtures are documented before component implementation"}
{"id":"D2","task":"Build immutable Original, Requested-change, Drift, and Repaired consumer fixtures","depends_on":["D1"],"acceptance":"Every frame is reproducible from versioned source and evaluator reports; requested behavior has separate assertions"}
{"id":"D3","task":"Implement canonical Home, Library, Artifact, Framework, and Docs information architecture","depends_on":["D0","D1"],"acceptance":"Homepage follows the seven-level hierarchy; Labs and Released are visibly separate; every primary route returns to the proof"}
{"id":"D4","task":"Implement the keyboard-operable preservation proof and evidence UI","depends_on":["D2","D3"],"acceptance":"Issues map to preview/source evidence; diff, reset, focus restoration, announcements, and reduced-motion behavior pass manual checks"}
{"id":"D5","task":"Implement parity manifest and trust-adjacent install controls","depends_on":["D2","D3"],"acceptance":"Install action exposes exact source, versions, compatibility, license, dependencies, verification, approval, and benchmark evidence"}
{"id":"D6","task":"Run responsive and accessibility acceptance matrix","depends_on":["D4","D5"],"acceptance":"320/390/768/1024/1440, zoom, keyboard, screen reader, contrast, reduced motion, and touch gates pass"}
```

### Design review completion summary

| Pass | Initial | Planned after corrections |
|---|---:|---:|
| Information architecture | 3/10 | 9/10 |
| Interaction states | 4/10 | 9/10 |
| Journey and trust | 5/10 | 9/10 |
| Anti-slop specificity | 4/10 | 9/10 |
| Design-system alignment | 5/10 | 8/10 pending `DESIGN.md` synchronization |
| Responsive and accessibility | 4/10 | 9/10 |
| Unresolved design decisions | 8 material ambiguities | 0; decisions recorded above |
| Overall | 3.5/10 | 8.9/10 plan readiness |

No visual mockup is approved because the design binary was unavailable. Nacre implementation begins with an art-direction sheet and coded fixture, and the rendered result must receive a post-implementation design audit before release.

## Phase 3 — Engineering Architecture and Risk Review

### Engineering scope assessment

AUORA is not ready for an implementation freeze or an open-source production claim. The repository has valuable contract, source-digest, signed-release, registry, SDK, CLI, artifact, evaluation, and learning foundations, but the promised add → edit → check → explain → bounded repair → recheck slice does not exist. Current delivery is plan-only; current evaluators inspect prose; current parity accepts caller-supplied digests; current learning scores enum preferences; and current storefront proof is a hand-authored proxy.

This is a **no-go on the current implementation and a go on the architecture below**. Implementation must begin with an architecture freeze, not with visual Nacre work in isolation.

### Engineering dual voices

| Voice | Independent conclusion | Confirmed strengths | Blocking risks |
|---|---|---|---|
| Terra | The planned product is viable only after a real Design CI path replaces metadata simulations. | Signed snapshot verification, quarantined lifecycle, exact-byte digest derivation, existing package tests. | No public workflow, no executable intent, text-only evals, synthetic learning, proxy previews. |
| Codex adversarial reviewer | No-go for v0.1 freeze or release until trust, install, runtime, patch, and proof boundaries exist. | Fail-closed catalog verification, source-bundle hashing, typed contracts, CI scaffolding. | Unsigned public install metadata, unauthenticated evidence, incomplete delivery sets, unsafe paths, unconstrained agent writes, insecure preview, obsolete tests. |
| Sol decision | Preserve the trustworthy primitives, close their trust gaps, and add one focused Design CI package with explicit internal modules. | Reuses the most mature code and keeps the public story narrow. | Scope must not expand into public API/MCP/hosted services or a broad artifact launch. |

Both reviewers agree on the product gap. Sol rejects premature package fragmentation: v0.1 adds one package, `@auora/design-ci`, with strict `install`, `runtime`, `evaluate`, `report`, and `patch` modules. These seams may become packages only after two independent adapters require extraction.

### Section 1. Architecture review

#### Target package graph

```mermaid
flowchart LR
    AR["@auora/artifacts-react\nNacre source, fixtures, intent"] --> RE["@auora/release-engine\nexact bytes and attestations"]
    HA["Human approval\nsigned attestation"] --> RE
    RE --> CR["@auora/catalog-registry\nsigned public record and immutable CAS"]
    CR --> ST["apps/store\nmetadata and isolated proof"]
    CR --> CLI["@auora/cli\nthin command router"]
    CLI --> CI["NEW @auora/design-ci"]
    CI --> IN["install module\ntransactional materialization"]
    IN --> CP["Consumer Next project"]
    CP --> RT["runtime module\nbuild and browser adapter"]
    RT --> EV["evaluate module\nrules and requested behavior"]
    EV --> RP["report module\nexplainable evidence"]
    RP --> SK["design-with-auora\npatch proposal only"]
    SK --> PA["patch module\nscope, preimage, commit"]
    PA --> CP
    CP --> RT
    CC["@auora/catalog-contracts\nversioned schemas"] --> RE
    CC --> CI
    CR -. "same immutable ref" .-> ST
```

`@auora/taste-evals` remains a prompt/generation evaluator and is forbidden from issuing Design CI evidence. `@auora/taste-learning` remains an experimental ledger and has no release authority. `@auora/specimen-react` owns preview session UI, not source trust. The existing release engine remains the source of byte digests.

#### Public v0.1 workflow

1. `auora init` validates Node 22, pnpm, Next 16 App Router, React 19, TypeScript, and workspace paths; reports browser availability without silently downloading it; then writes an idempotent `.auora/config.json` only after validation.
2. `auora add auora/nacre-control-plane@stable` resolves a signed catalog record once, verifies its trusted key, downloads immutable CAS bytes, stages and validates the complete source set, transactionally commits it, and writes `.auora/lock.json` with the exact artifact, generation, source, delivery, CLI, contract, and adapter versions. CI never re-resolves the alias.
3. A person or agent makes one declared product change and adds or updates its requested-behavior assertion in the documented allowed files.
4. `auora check` builds the clean consumer and evaluates only the scenarios required by the active rules. It is read-only with respect to consumer source but writes an enumerated `.auora/runs/<id>/` report/evidence bundle and a human summary.
5. `auora explain <run-id>` maps each issue to intent, expected/actual evidence, source, and a preview target; stale targets are explicit.
6. `design-with-auora` may produce a bounded patch proposal. It never writes source directly.
7. `auora apply <proposal.json>` validates scope and preimages, commits the proposal transactionally, reruns requested-behavior and design checks as part of the same safety boundary, and restores only its own postimages if the recheck fails. A later standalone `auora check` produces independent final evidence.

Legacy compile, SDK demo, API, MCP, Studio, and learning commands do not appear in the v0.1 launch navigation or primary binary help. Existing legacy commands move behind a development-only entry point until they are deliberately redesigned.

#### Contract families

Every new family has its own stable schema ID and version; no new feature is tied to the global `"2.0"` version. Signed serialization adopts RFC 8785/JCS with cross-runtime golden vectors.

| Contract | Required fields and invariants |
|---|---|
| `IntentContractV1` | Immutable artifact ref and source digest; requested change; allowed paths; protected behavior; rule list; fixtures; scenario manifest; diff budget. |
| `RuleV1` | ID; `hard` or `soft`; severity; bounded rule kind; target node IDs; viewport/state/motion scenario; expected value or bounds; evidence obligations. |
| `IssueTargetV1` | Frame ID; stable `data-auora-node`; source path/range; coordinate space; bounds; viewport; scroll; DPR; zoom; source/screenshot digests; resolved/stale/unresolved state. |
| `CheckReportV1` | Run ID; contract and artifact refs; source digest; environment; freshness; result; per-rule expected/actual/evidence; requested-behavior result; probe provenance and duration. |
| `PatchProposalV1` | Base run/source digest; exact preimages; unified edits; allowed paths; line/byte/file budget; rationale; affected rules; contract-change declaration. |
| `RecheckDeltaV1` | Before/after report refs; repaired, unchanged, regressed, inconclusive, and environment-error sets; requested-behavior survival. |
| `EvidenceAttestationV1` | Evidence payload digest and retrieval address; producer identity; artifact/source/rule refs; timestamps; environment; signature/CI identity. |
| `HumanApprovalV1` | Principal and role; artifact/source digest; decision; signed timestamp; expiry/revocation; explicit unresolved risks. |

`IntentContractV1.sourceDigest` is the immutable source-origin snapshot against which the intent was authored; it does not make later source revisions stale. `CheckReportV1.sourceDigest` names the current checked snapshot. Freshness is determined by binding every observation, locator, and target to that current report source, while the same intent-contract id and digest remain stable across checks and repairs.

The v0.1 executable rule union is closed: `node-exists`, `source-order`, `no-overflow`, `within-viewport`, `relative-prominence`, `alignment`, `text-measure`, `computed-token`, `axe`, `focus-order`, `interaction-state`, `reduced-motion`, and `requested-behavior`. Soft rules may return `aligned`, `drift`, or `inconclusive`; they can never be silently promoted to a deterministic pass.

#### Signed catalog and exact-source trust

- The complete public record, including delivery targets and CAS routes, is signature-covered. Adding a mutable self-hash is insufficient.
- Evidence IDs resolve to typed, retrievable payloads whose bytes match their attested digest. Gate-to-evidence references, producer identity, and human approval are verified.
- Source files declare one role: `installed`, `harness`, `evidence`, or `documentation`. The delivered file set must equal the complete `installed` set.
- Store, CLI, clean consumer, docs, and preview all resolve the same immutable artifact ref. “Released” is the public projection of a verified signed V2 release; all other visible work is “Lab.”
- Public API routes are removed from the launch build. If retained for local development, authentication is mandatory outside development.

#### Transactional installer

The installer performs these steps without mutating the project until the plan is complete:

1. Fetch the static signed generation, manifests, public records, and key status; verify signature, sequence, revocation, and immutable refs.
2. Resolve only a Released manifest and its complete installed-role file set.
3. Download each CAS object and verify size and digest before staging.
4. Normalize Unicode and case; reject blank/dot/reserved/trailing-dot segments, path traversal, platform collisions, and absolute paths.
5. `lstat` every existing parent, reject symlinks, confirm realpath containment, and record preimage digest and mode for every touched path.
6. Plan identical, conflicting, dependency, and package-manifest changes. Per-file overwrite is explicit; unrelated dirty files are never touched.
7. Stage files and journals in a same-filesystem temporary directory; validate TypeScript/import/CSS wiring and clean-consumer build.
8. Commit through rename operations with a write-ahead journal. On permission, interruption, digest, or build failure, restore only paths whose current postimage still matches the installer write.
9. Re-read installed bytes, recompute parity, record the immutable receipt, and leave recovery instructions if automatic rollback cannot safely complete.

#### Runtime evaluator

The first adapter supports only Node 22, pnpm, React 19, Next 16 App Router, TypeScript, and Chromium. `--url` evaluates a caller-managed server. Otherwise AUORA starts only the known Next adapter declared by `.auora/config.json`; it never executes an arbitrary config command.

Preflight reports a missing/incompatible browser as an environment error, not design drift. The runtime performs a production or explicitly selected development build, starts a deterministic harness with blocked external network, fixed clock/data/locale, reuses one browser process, and creates isolated contexts. Browser media emulation sets reduced motion and color preferences; actual frame viewports—not wrapper widths—exercise viewport rules. Container-query probes are separate.

The scenario manifest is rule-driven and pairwise, not the cross-product of every viewport, state, motion mode, fixture, zoom, and input. Hard release scenarios still include 320/390/768/1024/1440, keyboard paths, reduced motion, 200% text, 400% zoom, hostile copy, offline state, and all declared Nacre workflow states.

#### Preview security and locator protocol

The Store renders executable artifacts on a dedicated uncredentialed preview origin. The sandbox omits `allow-same-origin`; CSP blocks external network, storage, top navigation, popups, and undeclared scripts. The message channel validates `event.source`, a per-session nonce, direction, schema version, and an allowlisted event union. Preview responses expose only fixture state and evidence identifiers.

The preview route alone receives a specific `frame-ancestors` policy for the Store origin; global `X-Frame-Options: DENY` remains on ordinary routes. Local development uses two loopback origins. A stale source, screenshot, frame, or node digest disables repair highlighting and offers rerun instead.

#### Bounded repair boundary

The agent receives intent, report, source snippets, requested-behavior assertions, and a repair budget. It returns `PatchProposalV1`; it has no direct write authority. The patch engine rejects forbidden/generated paths, oversized diffs, missing preimages, syntax errors, implicit contract weakening, and edits outside the active artifact. Contract edits require a separately declared rationale and user approval.

Before apply, AUORA stores content-addressed preimages under `.auora/runs/<id>/` and records modes. Commit is allowed only while every current preimage still matches. After apply, full requested-behavior assertions run before design rules. On rejection or regression, restoration occurs only where the current bytes equal the attempted postimage; concurrent user changes stop restoration and produce recovery instructions.

#### Learning and 56-pass protocol

The current enum optimizer is not described as self-improving design. Its useful safeguards remain: fixed development/holdout sets, one-axis mutation, append-only ledger, no publish/install/sign authority, and terminal holdout isolation.

The v0.1 research runner replaces synthetic scoring with an adapter that generates source from a fixed prompt/skill candidate, builds it, renders it, runs authenticated Design CI reports, and collects blinded human scores where judgment is required. Each of at least 56 passes changes one declared skill/prompt axis, uses fixed seeds and budgets, records failure analysis, and either rejects or quarantines the candidate. Hidden holdouts run only after candidate selection. No candidate edits the installed skill; Chase approves any promoted patch.

Private prompt and section corpora are used only to extract abstract technique labels and task constraints. Public outputs include no private path, filename, copy, media, URL, or source-derived fingerprint. Originality review compares decisions and expression, not merely token overlap.

#### Benchmark protocol

The launch study preregisters three treatments—source-only, prompt-only, and AUORA—across the three exact Nacre edits. The model/version, system prompt, context, tools, turns, repair attempts, stopping rules, random seeds, and task order are fixed. Each task/treatment has at least five independent runs, yielding 45 outputs before retries. Outputs are anonymized and randomized for at least three calibrated blinded reviewers; requested behavior is a separate hard gate.

Launch evidence passes when:

- AUORA's median intent-retention score is at least 0.75/5 above both controls with no quality dimension worse.
- Median human repair time is at least 30% lower than both controls.
- At least four of five external design engineers complete the loop within ten minutes.
- Fixture-suite hard-rule false positives are zero; sampled soft-rule false positives remain below 15%.
- Reviewer agreement and confidence intervals are reported; small samples are called launch evidence, never universal scientific proof.

### Section 2. Code quality and failure review

#### Boundaries and code-quality rules

- CLI handlers parse and render only; all stateful behavior is injected and unit-testable.
- Contracts are closed Zod schemas with unknown-field rejection, deterministic migrations, branded digests, and typed error codes.
- Filesystem, network, clock, process, browser, and signer dependencies are interfaces; tests use fault-injecting adapters.
- No catch block converts an environment error into drift, a soft judgment into a hard result, or missing evidence into pass.
- No storefront component invents verification receipts. UI consumes immutable fixture/report JSON generated by the same evaluator used by CLI.
- `DESIGN.md`, docs, CLI help, Store claims, and public lifecycle are checked against one launch-capabilities manifest.

#### Failure and rescue registry

| Failure | Classification | Safe response |
|---|---|---|
| Catalog or record signature invalid/revoked | Trust failure | Abort before download; preserve cache; identify key/ref without echoing sensitive payloads. |
| CAS byte missing/corrupt | Trust failure | Abort before writes; retry immutable address once; report expected/actual digest. |
| Collision, symlink, traversal, or dirty target | User-action required | Show exact path and choices; never broaden overwrite authority. |
| Mid-install interruption or permission failure | Transaction failure | Replay journal; restore matching postimages; emit manual recovery only for concurrent divergence. |
| Build/browser unavailable | Environment error | Preserve report as incomplete; show preflight command; do not label design as failed. |
| Frame crash or invalid message | Preview environment error | Tear down session; invalidate locator evidence; offer Retry/Open standalone. |
| Node/source/screenshot digest stale | Stale evidence | Disable highlight and repair; retain historical evidence; rerun required. |
| Agent exceeds diff budget or edits contract implicitly | Policy rejection | Apply nothing; explain exact rule and accepted scope. |
| Concurrent edit during repair | Concurrency conflict | Apply/revert nothing further; preserve both preimage and proposed patch. |
| Requested feature regresses after repair | Hard regression | Restore matching repair postimages; preserve the user's original requested change. |
| Soft evaluator uncertain | Inconclusive | Present evidence and require review; never auto-repair on that issue alone. |
| Learning candidate leaks/copies or regresses | Research rejection | Quarantine output; record reason; never promote. |
| Post-release smoke fails | Release incident | Roll back catalog pointer, site ref, and package tag as one tested procedure. |

### Section 3. Test review

The existing tests for signed snapshots and source hashing remain. The Store E2E suite is replaced because it protects the superseded 60-artifact, seven-family, SDK/API/MCP/Studio product. A standalone detailed test plan is stored beside this plan's AutoPlan artifacts.

```mermaid
flowchart TD
    U["Unit: schemas, rules, canonicalization"] --> I["Integration: signed registry and CAS"]
    I --> F["Filesystem fault matrix"]
    I --> C["Clean Next consumer"]
    C --> B["Browser and accessibility matrix"]
    B --> P["Patch and recheck matrix"]
    P --> S["Store exact-proof E2E"]
    S --> R["Protected release and rollback smoke"]
    B --> BM["Blinded benchmark"]
```

| Branch | Required proof |
|---|---|
| Init | New/existing/malformed/version-skew config; dirty tree; idempotence; validation failure makes no writes. |
| Catalog | Exact ref, alias, yanked/missing ref, untrusted/expired/revoked key, offline immutable cache, recomputed unsigned-payload attack. |
| Install plan | Dependency conflict, identical/different collision, Unicode/case collision, reserved path, traversal, symlink escape. |
| Install commit | Fault at every write/rename, process interruption, permission failure, concurrent edit, exact rollback and mode preservation. |
| Build/runtime | Clean Next production build, SSR/client boundary, hydration, missing dependency/browser, crash, timeout, page error, blocked network. |
| Hard/soft rules | Pass/fail/inconclusive for every kind; missing/duplicate node, overflow, keyboard, axe, state, token, zoom, reduced motion. |
| Locator/explain | Resolved, stale, unresolved, duplicate, transformed, scrolled, zoom/DPR, screenshot/source mismatch. |
| Patch | Valid, oversized, undeclared path, generated file, contract weakening, syntax error, concurrent edit, requested behavior missing/regressed. |
| Recheck | Repaired, unchanged, new regression, requested feature regression, environment error, soft inconclusive, headline precedence. |
| Store | Nacre immutable frames, manual tabs, iframe focus entry/exit, report-driven highlight, Released/Lab IA, responsive and accessibility matrix. |
| Release | Authenticated evidence/approval, incomplete delivery, clean npm/CLI consumer, tampered hosted bytes, atomic promotion and rollback. |
| Learning | One-axis mutation, hidden holdout, real rendered evidence, privacy/originality rejection, no authority, human promotion only. |

### Section 4. Performance review

The prior under-eight-second warm and under-twenty-second cold targets apply to the minimal rule-driven scenario manifest on a documented Apple M2/16 GB/Node 22/current supported Chromium baseline. CI records a separate Ubuntu two-vCPU baseline rather than pretending it is identical.

- Reuse one browser process, cap contexts at two locally and one in constrained CI, and close every context in `finally`.
- Cache only immutable source, successful clean builds keyed by source/config/lockfile digest, and scenario-independent static results.
- Invalidate rendered evidence when source, fixture, contract, browser, adapter, viewport, locale, font, or evaluator version changes.
- Each probe has a deadline and emits duration/memory metadata. The report remains incomplete if a deadline fires.
- Release performance gates: local median warm ≤8 seconds, cold ≤20 seconds, local p95 warm ≤12 seconds, CI cold ≤45 seconds, no repeated-run file-descriptor or context growth.
- Nacre itself receives bundle, layout-shift, interaction-latency, animation-frame, and memory budgets; performance evidence is measured, not copied from a manifest.

### Engineering rollout and release gates

1. **Architecture freeze:** schemas, canonicalization, trust coverage, capability manifest, error taxonomy, preview protocol, and package dependencies pass review.
2. **Infrastructure slice:** signed public record/CAS, installer transaction, clean-consumer harness, evaluator, report, and patch engine pass fault tests.
3. **Nacre slice:** exact source, fixtures, intent contract, three edits, four proof frames, and requested-behavior assertions pass.
4. **Product slice:** Home/Library/Artifact/Framework/Docs consume generated proof and pass design/accessibility review.
5. **Research slice:** 56-pass experiment completes with quarantined candidates and no authority violations.
6. **External evidence:** benchmark and five-person completion study meet thresholds or claims are reduced.
7. **Protected release:** npm provenance, signed CAS/catalog, site ref, post-promotion smoke, and coordinated rollback rehearsal pass.

No public API, MCP server, hosted account, monetization, broad SDK promise, or multi-framework adapter is added to unblock v0.1.

### Engineering implementation tasks

```jsonl
{"id":"E0","task":"Freeze v0.1 capabilities, package graph, error taxonomy, schema IDs, canonicalization, and DESIGN.md","depends_on":[],"acceptance":"All public claims map to implemented gates; JCS golden vectors and deferred surfaces are explicit"}
{"id":"E1","task":"Add executable intent, rule, target, report, proposal, recheck, evidence, and approval contracts","depends_on":["E0"],"acceptance":"Closed schemas cover pass/fail/inconclusive/stale/environment states and reject unknown or contradictory fields"}
{"id":"E2","task":"Close signed catalog, evidence, approval, and complete-delivery trust gaps","depends_on":["E1"],"acceptance":"Targets/routes are signature-covered; evidence bytes and principals verify; installed-role set equals delivery set"}
{"id":"E3","task":"Create @auora/design-ci install and transaction modules","depends_on":["E1","E2"],"acceptance":"Path, collision, symlink, dirty-tree, interruption, concurrency, and rollback fault matrix passes"}
{"id":"E4","task":"Create Next/React runtime adapter and rule evaluator","depends_on":["E1"],"acceptance":"Clean build plus real Chromium probes produce deterministic authenticated CheckReportV1 results"}
{"id":"E5","task":"Create explain, locator, patch proposal, transactional apply, and recheck modules","depends_on":["E3","E4"],"acceptance":"Stale evidence disables repair; preimage guards and requested behavior prevent unsafe or destructive repairs"}
{"id":"E6","task":"Rename the unpublished package to @auora/cli and refactor it to init, browser install, add, check, explain, and guarded apply","depends_on":["E3","E4","E5"],"acceptance":"Help, JSON, stderr, exit codes, preflight, exact lock, enumerated side effects, idempotence, and recovery docs match behavior; legacy commands are not primary"}
{"id":"E7","task":"Build Nacre exact-source artifact, intent, fixtures, edits, and signed candidate","depends_on":["E2","E4"],"acceptance":"One complete installable Next product survives all three requested edits and produces four immutable proof frames"}
{"id":"E8","task":"Implement isolated preview origin and typed frame protocol","depends_on":["E4","E7"],"acceptance":"Sandbox/CSP/message/focus/crash/stale-locator tests pass without parent or storage access"}
{"id":"E9","task":"Rebuild Store and docs around generated Nacre proof and Released/Lab lifecycle","depends_on":["E6","E7","E8"],"acceptance":"Canonical routes and seven-level home hierarchy pass exact-source, responsive, accessibility, and claim audits"}
{"id":"E10","task":"Upgrade design-with-auora and the research runner to proposal-only real-output evaluation","depends_on":["E5","E7"],"acceptance":"Skill cannot write directly or promote itself; 56 one-axis passes use build/render/check evidence and terminal holdout"}
{"id":"E11","task":"Replace obsolete tests and add protected release/rollback workflows","depends_on":["E6","E7","E8","E9"],"acceptance":"Branch matrix, clean consumer, E2E, signed publication, npm provenance, smoke, and coordinated rollback pass"}
{"id":"E12","task":"Run blinded launch benchmark, external completion study, and final design/engineering audits","depends_on":["E9","E10","E11"],"acceptance":"Thresholds pass or claims are reduced; no production/open-source-ready claim precedes evidence"}
```

### Engineering review completion summary

| Area | Current implementation | Plan readiness after corrections |
|---|---:|---:|
| Architecture and boundaries | 4/10 | 9/10 |
| Trust and mutation safety | 3/10 | 9/10 |
| Runtime evidence | 2/10 | 9/10 |
| Test strategy | 4/10 | 9/10 |
| Performance strategy | 5/10 | 8.5/10 pending measured baselines |
| Release safety | 3/10 | 9/10 |
| Unresolved engineering decisions | 20 material findings | 0 in the plan; implementation evidence remains outstanding |
| Verdict | No-go on current code | Go after E0 architecture freeze and sequential gates |

Test execution was attempted during review. Vitest could not create Vite temporary files in the review subprocess, so no test case actually ran; this is recorded as an environmental limitation, not a repository test failure.

## Phase 4 — Developer Experience Review

### Developer persona card

| Attribute | v0.1 primary developer |
|---|---|
| Role | Senior product/design engineer using a coding agent in a real Next application |
| Context | Comfortable with Git, pnpm, React, and CI; new to AUORA; skeptical of subjective “taste scores” |
| Trigger | An agent delivered the requested feature, but the surrounding hierarchy, interaction, or visual point of view degraded |
| Job | Prove the feature still works, locate design drift, create a reviewable repair, and land it without corrupting a dirty project |
| Constraints | No hosted account, no proprietary model, no telemetry requirement, less than ten minutes for the proof, existing uncommitted work |
| Trust threshold | Exact source, explicit side effects, stable errors, immutable locks, reversible writes, and evidence a teammate can inspect |

Secondary personas are an agent author consuming the structured contract and an open-source contributor extending a rule, adapter, or original Lab. A nontechnical template shopper is not the first launch persona.

### Developer empathy narrative

The user has already done the hard product work: they asked an agent for an approval queue, received code that appears to work, and now sense that the interface has become generic or incoherent. They do not want a prompt anthology, another component installer, or a score with no evidence. They want one command to show whether the requested feature survived, what design decision drifted, where the evidence lives, and what a safe repair may touch.

AUORA loses this user the moment it asks them to understand V1/V2 internals, build a monorepo, provide raw signing-key files, install a hidden browser, or trust an agent with unconstrained write access. The product becomes valuable when the developer sees a real failing check, opens an exact explanation, reviews a small proposal, applies it transactionally, and sees both the requested feature and the design contract pass.

### Competitive DX benchmark

Official shadcn documentation exposes a direct `init` and `add` workflow, and Magic UI deliberately uses that same installation model. AUORA cannot justify a worse component-install path merely because its internals are more ambitious. Its additional commands earn their cost only through the distinct preservation loop.

| Product pattern | Public setup footprint | AUORA lesson |
|---|---|---|
| shadcn CLI | Framework-aware `init`, then `add`; config captures project conventions | Detect the project, choose strong defaults, and put code in expected places. |
| Magic UI | Reuses the shadcn install/add mental model | Do not invent novelty in installation syntax. |
| AUORA v0.1 | Install CLI, `init`, `add`, baseline `check`, changed `check`, `explain`, proposal, `apply`, final `check` | The longer path must visibly prove design preservation and remain under ten minutes. |

Reference: `https://ui.shadcn.com/docs/cli` and `https://magicui.design/docs/installation`. No competitor-time claim is made without measured evidence.

### Magical moment specification

The magical moment is not the first render. It occurs after a real requested Nacre feature has been added:

1. `auora check` proves the requested behavior passes while identifying a specific protected design decision that drifted.
2. `auora explain <run-id>` opens the issue in source and preview with expected/actual evidence and a bounded repair brief.
3. The chosen agent emits a proposal without source-write authority.
4. `auora apply` validates and applies that proposal, rechecks transactionally, and reports that the requested feature survived.
5. A final independent `auora check` passes.

Success is a baseline first render in under five minutes when Chromium is ready and the complete edit/check/repair/recheck loop in under ten minutes. Browser download time is measured and disclosed separately.

### Developer journey map

| Stage | Developer question | Product response | Failure rescue | Target |
|---|---|---|---|---:|
| Discover | Is this another UI gallery or prompt skill? | Home shows the Nacre preservation proof before Labs. | Plain-language Design CI definition and two-minute video-free walkthrough. | 60 s |
| Evaluate | Will this touch my files or call a model? | Trust strip names exact source, local-only evaluator, side effects, license, and no hosted model. | Link to security, file map, and report example. | 2 min |
| Install | What package and environment do I need? | One pinned `@auora/cli` dev dependency and an environment-aware `init`. | Stable error plus exact recovery command. | 2 min |
| First render | Can I see a real product? | Add locked Nacre release and run a passing baseline check. | Transactional rollback, immutable receipt, browser preflight. | <5 min cumulative |
| Change | How do I tell AUORA the feature I intended? | Task tutorial edits the feature and its requested-behavior assertion in declared files. | Examples distinguish product change from contract weakening. | 2 min |
| Diagnose | Did the feature work, and what drifted? | Check separates requested behavior, hard violations, soft drift, inconclusive, and environment errors. | Run ID, source/preview target, rerun instructions. | <30 s after check |
| Repair | How can an agent help safely? | Explain produces a sanitized brief; agent writes only `PatchProposalV1`; apply owns mutation/recheck. | Stale/conflicting proposals fail without source writes. | <3 min |
| Adopt CI | Will local and CI agree? | Frozen lock, pinned browser revision, deterministic JSON, GitHub annotations. | Uploadable redacted report and cache guidance. | 5 min |
| Contribute | How do I improve AUORA honestly? | Bounded issue templates, candidate lifecycle, focused checks, review evidence. | Contributor quickstart and failure triage. | <20 min to first scoped test |

### First-time developer confusion report

| Current confusion | Evidence | Resolution |
|---|---|---|
| “What do I install?” | Current package is unpublished `@auora/taste-cli`; Store forbids public install commands. | Rename before first publication to `@auora/cli`; ship one exact install command only after a verified release. |
| “Why does Quick start run learning?” | Root README starts with `pnpm learn:v2`, repository checks, and Store development. | Replace it with the consumer golden path; move maintainer research to contributing docs. |
| “Where are init/add/check/explain/apply?” | Current dispatcher exposes only legacy generation and V2 snapshot operations. | Implement and test top-level help before launch; hide legacy commands from primary binary. |
| “Does check edit my code?” | Prior Phase 3 mixed apply into `check`. | Define check as consumer-source-read-only; enumerate its `.auora/runs` side effects; mutation lives only in `apply`. |
| “Where did the requested feature come from?” | A check immediately after add should pass; a repair requires an explicit change. | Tutorial includes a declared product edit and a separate requested-behavior assertion before the failing check. |
| “Will AUORA download Chromium or use sudo?” | Browser provisioning is absent from CLI package/docs. | `init` detects nonfatally; explicit idempotent `auora browser install chromium`; never silently download or elevate. |
| “How does my agent find the skill?” | Existing skill is broad and allows implementation; no consumer activation path exists. | Vendor a versioned proposal-only skill bundle and generate a provider-neutral repair brief; provider guides are adapters, not requirements. |
| “Does @stable change under CI?” | Alias resolution is mutable. | Resolve once interactively; commit exact `.auora/lock.json`; CI never runs add or re-resolves aliases. |
| “What is Taste?” | Package name implies subjective scoring. | Public vocabulary is Design CI, intent, requested behavior, drift, issue, proposal, and recheck; internal `taste-*` names stay internal. |
| “What did this error change?” | Current errors are redacted JSON with one exit code and no recovery state. | Every error reports stable code, phase/path when safe, run ID, next command, report path, and mutation outcome. |

### DX dual voices and decisions

| Topic | Luna | Codex outside voice | Sol decision |
|---|---|---|---|
| Current DX | 2.3/10; TTHW blocked | 1/10; golden path commands absent | Record current as 2/10 and TTHW not achievable. |
| Mutation command | Separate `auora apply` | Agree; apply must include recheck/rollback | Adopt explicit atomic `apply`; final `check` remains independent proof. |
| Check side effects | Read-only | Clarify source-read-only; reports must persist | Enumerate `.auora/runs` writes and keep consumer source unchanged. |
| Browser | Explicit command after detection | Agree; `init` detection must be nonfatal | No silent download/sudo; pinned managed browser installed explicitly. |
| Agent activation | Project-local skill plus generic brief | Existing skill is not proposal-only | Ship a versioned proposal-only repair mode/bundle; no agent is spawned automatically. |
| Golden path | Add, change, check, explain, apply | Add a passing baseline and explicit requested behavior | Adopt Codex transcript below. |
| Lock | Exact artifact/runtime lock | CI must freeze every relevant version | Commit exact lock; CI verifies and never resolves `@stable`. |

Consensus confirms six corrections and produces no remaining DX decision.

### Golden path and command contract

The public package is renamed before its first publication because no compatibility promise exists for the unpublished name.

```bash
# Pin the same CLI locally and in CI.
pnpm add -D -E @auora/cli@0.1.0

# Detect the supported project, write config/skill files, and report preflight.
pnpm exec auora init

# Printed only when managed Chromium is missing; never runs silently.
pnpm exec auora browser install chromium

# Resolve the signed alias once, install transactionally, and write the exact lock.
pnpm exec auora add auora/nacre-control-plane@stable

# Baseline first render and check must pass.
pnpm exec auora check
```

The tutorial then directs the developer or agent to implement the approval-queue task and update its requested-behavior assertion in the declared files.

```bash
# Requested behavior passes; protected intent drift is detected.
pnpm exec auora check

# Replace with the printed run ID.
pnpm exec auora explain nacre-01
```

Agent instruction:

```text
Read .auora/skills/design-with-auora/SKILL.md and
.auora/runs/nacre-01/repair-brief.json.
Write PatchProposalV1 only to .auora/proposals/nacre-01.json.
Do not edit consumer source or the intent contract directly.
```

```bash
# Validates, applies, rechecks, and restores its own attempted repair on regression.
pnpm exec auora apply .auora/proposals/nacre-01.json

# Independent final evidence.
pnpm exec auora check
```

CI uses the package lock and AUORA lock; it never runs `add`:

```bash
pnpm install --frozen-lockfile
pnpm exec auora browser install chromium
pnpm exec auora check --ci \
  --reporter=github \
  --reporter=json:.auora/reports/check.json
```

`--ci` disables prompts, spinners, update checks, and nondeterministic ordering; preserves evaluation semantics; uses bounded timeouts; and emits source annotations plus versioned JSON.

### Files, locks, and side effects

| Path | Default policy | Owner |
|---|---|---|
| `.auora/config.json` | Commit | Supported adapter, paths, policy, schema version |
| `.auora/lock.json` | Commit | Exact catalog generation, artifact/source/delivery, CLI, contract, evaluator, adapter, and browser revisions |
| `.auora/skills/design-with-auora/**` | Commit | Versioned proposal-only skill and references used by agents |
| Installed Nacre source/intent/assertions | Commit | User-owned editable product source and explicit contracts |
| `.auora/cache/**` | Ignore | Re-creatable immutable downloads/build/browser metadata |
| `.auora/runs/**` | Ignore locally; upload chosen CI reports | Check/explain evidence, screenshots, timings, sanitized repair brief |
| `.auora/proposals/**` | Ignore by default; optionally attach to review | Agent proposal before guarded apply |
| `.auora/recovery/**` | Ignore and preserve until resolved | Transaction journal and manual recovery data |

`check` may write only run/report/cache paths. `explain` may add a sanitized repair brief to an existing run. `apply` is the only public source mutation command after `add`; its complete touched-path plan is printed before interactive confirmation, while CI/noninteractive apply requires an explicit proposal and acceptance flag.

### Error and exit contract

| Exit | Meaning |
|---:|---|
| 0 | Command succeeded; required checks passed |
| 1 | Check completed with blocking findings |
| 2 | Invalid invocation, config, lock, or schema |
| 3 | Environment, build, or browser failure; report incomplete |
| 4 | Signature, digest, integrity, or security failure |
| 5 | Proposal rejected, stale, conflicting, or safely rolled back |
| 6 | Transaction recovery requires user action |
| 70 | Internal AUORA defect |

`--help` and `--version` return 0. Human output contains problem, cause, safe evidence, exact next command, run ID, report/recovery path, and whether any source write occurred. JSON output uses the same stable code and structured fields. No error echoes private prompts, credentials, corpus paths, or source by default.

Example:

```text
AUORA ENV_BROWSER_MISSING · Check did not run
Managed Chromium r1234 is not installed. Consumer source was not changed.
Fix: pnpm exec auora browser install chromium
Then: pnpm exec auora check
Run: nacre-01 · Report: .auora/runs/nacre-01/report.json
Docs: /docs/troubleshooting#env-browser-missing
```

### Pass 1. Getting started

- One homepage command and one Quickstart are canonical; README, Store, package README, and CLI snapshot-test the same transcript.
- The default path assumes an existing supported Next app. A separate “start from zero” path may call `create-next-app` but is not included in AUORA TTHW.
- `init` prints detected stack, files to create, browser state, and success next step; `--yes` selects documented recommended defaults.
- First render is a baseline check, not `pnpm dev` alone. Success output names the installed route, exact ref, report, duration, and next tutorial step.

### Pass 2. CLI design

- Public top-level commands: `init`, `browser install`, `add`, `check`, `explain`, `apply`; `--help` groups them by journey rather than subsystem.
- `@auora/cli` depends only on public contracts and `@auora/design-ci`; legacy compiler/learning/SDK commands move to an unpublished development binary.
- Every mutating command supports `--dry-run` where meaningful, prints planned paths, and is idempotent or explains why it cannot be.
- Human output is default in TTY; `--json` is deterministic and contains no spinner/control codes. Unknown flags suggest the nearest valid flag without executing it.

### Pass 3. Errors and debugging

- Stable error catalog documents exit, phase, safety, common causes, and exact recovery for every code.
- `auora check --preflight` reruns environment diagnostics without a full render.
- `--verbose` reveals sanitized adapter/build/browser logs; `auora explain <run-id> --support-bundle <path>` exports a source-free redacted bundle unless the user explicitly includes source.
- Interrupted transactions are detected on the next invocation before new work begins; the CLI offers only provably safe resume or rollback actions.

### Pass 4. Documentation and learning

Docs are task-oriented and versioned:

1. Quickstart
2. Nacre preservation tutorial
3. Concepts: intent, requested behavior, hard/soft rules, drift, inconclusive
4. CLI and side effects
5. Config, exact lock, and installed files
6. Reports, locators, explain, and guarded repair
7. CI integration and caching
8. Troubleshooting/error catalog
9. Security, privacy, originality, and trust
10. Contributing, candidate lifecycle, and release authority
11. Contract/reference documentation

Docs include search, code copy with feedback, real syntax highlighting, tested examples, version banners, prior-version links, “what changed” notes, and a visible supported-stack boundary. SDK/API/MCP/internal V1/V2 pages leave launch navigation and live under maintainer/internal documentation until productized.

### Pass 5. Upgrade and migration

- Exact CLI version is pinned. Config, lock, contract, report, skill, adapter, and browser revisions are independent.
- `auora init --migrate --dry-run` explains config/skill changes; `auora init --migrate` backs up and migrates explicitly.
- Artifact upgrades use `auora add <exact-new-ref> --dry-run` then `add`; no hidden `@stable` refresh.
- Breaking schema changes include migration docs, golden fixtures, deprecation window, and recovery. v0.1 stabilizes only primitives already proven by the launch study.

### Pass 6. Developer environment and tooling

- Published package metadata includes repository, homepage, bugs, engines, files, provenance, license, and tested package contents.
- Browser install is explicit, idempotent, evaluator-revision-pinned, cache-aware, and never silently elevates privileges. CI documents platform dependency setup separately.
- A clean external Next consumer test runs the exact docs on macOS and Ubuntu. Windows support is either tested or clearly unsupported—never inferred.
- CI annotations, JSON reports, deterministic fixtures, offline immutable cache behavior, and redacted support bundles work without an account.

### Pass 7. Community and ecosystem

- Rewrite CONTRIBUTING around Released/Lab and the new contract/evidence seams; remove V1 compatibility instructions from the first path.
- Update issue/PR templates to remove launch-deferred API/MCP assumptions and automatically request version, run ID, redacted report, environment, and privacy confirmation.
- Add a code of conduct, real private security contact, supported-version table, governance/release roles, and labeled good-first contribution fixtures before launch.
- Do not create Discord or a hosted community merely to appear mature; GitHub Issues/Discussions are enough until usage creates a real moderation need.

### Pass 8. Measurement and feedback

- No telemetry is required. Local reports record TTHW phase timings, check duration, false-positive feedback, proposal acceptance, rollback, and requested-behavior survival for the user to inspect.
- The launch study gathers consenting aggregate timings from five external design engineers; source and prompts never leave their machines by default.
- Docs feedback links include version/run metadata only after consent. Redacted support bundles disclose their manifest before export.
- Measure activation as complete baseline + changed check + explain + applied repair + final pass—not install, page view, or artifact count.

### What already exists

- The `auora` binary entry and a unit-testable `runCli` seam.
- JSON stdout/stderr separation and safely redacted generic errors.
- Signed-snapshot verification, exact source hashing, package tests, CI, Playwright, issue/PR templates, CONTRIBUTING, SECURITY, governance, and an existing `design-with-auora` skill.
- A substantial Store docs model and code renderer that can be rewritten instead of replaced wholesale.

These are leverage, not evidence that the public DX exists.

### Not in v0.1 DX scope

- npm/yarn/bun parity; pnpm only.
- React/Vite/Astro/Remix or multi-framework adapters; Next 16 App Router only.
- Firefox/WebKit evaluation beyond Store smoke unless evidence requires it.
- Hosted accounts, cloud reports, dashboards, telemetry service, billing, or teams.
- Public SDK/API/MCP onboarding, automatic agent spawning, IDE extensions, visual contract editor, or third-party registry publishing.
- Silent browser installation, silent contract changes, automatic source repair, or CI alias resolution.

### DX scorecard

| Dimension | Current | Planned | Delta |
|---|---:|---:|---:|
| Discovery and positioning | 2/10 | 9/10 | +7 |
| Install and first render | 1/10 | 8.5/10 | +7.5 |
| CLI ergonomics | 2/10 | 9/10 | +7 |
| Magical repair loop | 0/10 | 9/10 | +9 |
| Errors and recovery | 3/10 | 9/10 | +6 |
| Documentation | 4/10 | 9/10 | +5 |
| Upgrade/migration | 2/10 | 8/10 | +6 |
| Environment and CI | 2/10 | 8.5/10 | +6.5 |
| Community/contribution | 5/10 | 8.5/10 | +3.5 |
| Measurement/feedback | 3/10 | 8/10 | +5 |
| **Overall** | **2/10** | **8.8/10** | **+6.8** |
| **TTHW** | **Not achievable** | **<5 min baseline; <10 min complete loop** | **Blocking gap closed by plan** |

Scores above 8 are planned readiness, not measured product quality. A post-implementation DX review must time the exact transcript and may reduce claims.

### DX implementation checklist

- [ ] `@auora/cli` is published with provenance, exact package metadata, working help/version, and one pinned install command.
- [ ] Init/add/check/explain/apply/browser command side effects, idempotence, JSON, exit, and recovery are tested.
- [ ] Alias resolution writes the complete exact lock; CI verifies it frozen.
- [ ] Baseline and changed-check tutorial includes requested-behavior assertion.
- [ ] Proposal-only agent activation works through canonical skill plus generic brief without provider lock-in.
- [ ] Explicit browser install/preflight works on every claimed platform.
- [ ] README, Store, package README, CLI help, and CI example share a tested golden path.
- [ ] Error catalog and source-free support bundle cover every launch error branch.
- [ ] Config/artifact migration dry runs and recovery are documented.
- [ ] Five external developers meet the measured TTHW targets.

### DX implementation tasks

```jsonl
{"id":"DX0","task":"Freeze @auora/cli naming, journey command grammar, file policy, exit codes, and exact lock","depends_on":["E0"],"acceptance":"One public vocabulary and command contract is shared by CLI, docs, Store, skill, tests, and CI"}
{"id":"DX1","task":"Implement help, version, init, nonfatal preflight, explicit browser install, recommended defaults, and config migration","depends_on":["DX0","E4","E6"],"acceptance":"Fresh/existing/unsupported projects receive deterministic file plans and exact recovery without silent browser download or source writes"}
{"id":"DX2","task":"Implement add receipt, complete .auora/lock.json, committed skill bundle, ignore policy, and frozen CI validation","depends_on":["DX0","E2","E3","E6"],"acceptance":"Interactive alias resolves once; every subsequent local/CI run uses exact immutable versions and digests"}
{"id":"DX3","task":"Implement source-read-only check, explain repair brief, proposal-only agent handoff, atomic apply/recheck, and independent final check","depends_on":["E4","E5","E6","DX1","DX2"],"acceptance":"Baseline passes, declared edit fails for evidence-backed drift, requested behavior survives the guarded repair, and final evidence passes"}
{"id":"DX4","task":"Build stable error catalog, redacted logs/support bundle, interrupted-transaction recovery, and JSON/GitHub reporters","depends_on":["DX0","E5","E6"],"acceptance":"Every launch failure names cause, safety state, exact next command, run/report path, and stable machine code"}
{"id":"DX5","task":"Rewrite README, package docs, Store docs, CLI help, Quickstart, Nacre tutorial, concepts, CI, troubleshooting, security, and reference IA","depends_on":["DX1","DX2","DX3","DX4","E9"],"acceptance":"All code blocks run in clean consumer tests; deferred interfaces disappear from launch navigation; search/copy/version UX passes"}
{"id":"DX6","task":"Update contributor, issue, PR, security, governance, and version-support experience","depends_on":["DX4","E11"],"acceptance":"A contributor can run one bounded test in under twenty minutes and report defects without leaking source or private corpus data"}
{"id":"DX7","task":"Instrument local phase timing and run the consented five-developer onboarding study","depends_on":["DX5","E12"],"acceptance":"Measured browser-ready baseline is under five minutes and complete repair loop under ten, or public claims are reduced"}
```

### DX review completion summary

Current external onboarding is blocked, not merely inconvenient. Luna and Codex independently confirmed the missing workflow, browser, lock, agent, error, and documentation boundaries. Their one disagreement—whether Luna's first transcript was complete—was resolved by adding the passing baseline check and the explicit requested product behavior before drift evaluation.

Verdict: **hold the current implementation; go on this plan after E0/DX0 freeze.** Planned DX is 8.8/10 with zero unresolved decisions and a mandatory measured post-implementation review.

## Cross-Phase Themes

| Theme | Independent phases | High-confidence conclusion |
|---|---|---|
| Breadth was hiding the wedge | CEO, Design, Engineering, DX | Launch one exceptional exact-source product and one preservation loop; broad families remain honest Labs. |
| Proof must be generated, not narrated | CEO, Design, Engineering, DX | Homepage, artifact page, CLI, and docs consume immutable Nacre source/reports rather than proxies or written receipts. |
| Distribution is table stakes | CEO, Engineering, DX | Registry/CLI/MCP breadth does not differentiate AUORA; intent retention, explainability, and safe repair do. |
| Mutation authority must be narrow | Engineering, DX | Agents propose; the guarded apply engine validates, mutates, rechecks, and rolls back its own attempted repair. |
| Claim honesty is part of product quality | CEO, Design, Engineering, DX | Public lifecycle is Released/Lab; deferred SDK/API/MCP/Studio/pricing disappear from launch navigation; no self-improvement claim without measured output. |
| Requested behavior and design quality are separate | CEO, Design, Engineering, DX | A repair passes only when the new feature survives and protected intent recovers. |
| Originality comes from decisions, not imitation | CEO, Design, Engineering | Reference libraries inform abstract techniques only; Nacre's product job, hierarchy, states, and art direction create original expression. |
| First-run trust is the adoption bottleneck | Engineering, DX | Exact lock, explicit browser setup, stable errors, enumerated side effects, reproducible CI, and recovery are launch requirements. |

No cross-phase disagreement remains unresolved. The plan is intentionally narrower than the long-term AUORA vision.

<!-- AUTONOMOUS DECISION LOG -->
## Decision Audit Trail

| # | Phase | Decision | Classification | Principle | Rationale | Rejected |
|---:|---|---|---|---|---|---|
| 1 | Premise | Primary launch user is a senior design engineer using an agent in a real Next product. | Auto-decided | Completeness | This persona feels the preservation pain and can validate a local/CI workflow. | General template shopper first. |
| 2 | CEO | v0.1 wedge is Design CI: pin intent, change, detect, explain, repair, recheck. | User-approved challenge A | User evidence | A registry or skill alone cannot differentiate from current ecosystems. | Broad all-in-one library/platform launch. |
| 3 | CEO | Release one complete Nacre Control Plane product system. | User-approved challenge A | Scope reduction | One deep proof can earn trust; seven shallow flagships cannot. | Seven simultaneous flagship releases. |
| 4 | CEO | Keep existing components, sections, templates, mobile, motion, backgrounds, and kits as Labs. | Auto-decided | Reuse | Preserves work without implying production readiness. | Delete existing artifacts or market them as Released. |
| 5 | CEO | Defer public SDK, API, MCP, Studio, pricing, hosted services, and monetization. | Auto-decided | Simplicity | None is required to prove the wedge and each multiplies trust/DX scope. | Ship every interface at v0.1. |
| 6 | CEO | Keep exact-byte digest and signed-release foundations, but close evidence/public-record gaps before install. | Auto-decided | Reuse | Existing cryptographic work is leverage once the signed object is complete. | Remove trust system or trust current declarations. |
| 7 | Design | Canonical public routes are Home, Library, Nacre artifact, Framework, Docs, and GitHub. | Auto-decided | Simplicity | Every route supports the same proof and avoids dashboard sprawl. | Separate pages for every internal package/interface. |
| 8 | Design | Home order is proof, preservation story, trust, framework, artifact depth, Labs, docs/contribution. | Auto-decided | Completeness | The product claim is followed by evidence before taxonomy. | Gallery-first homepage. |
| 9 | Design | Nacre is a professional agent-control-plane product with real async, approval, offline, retry, and trace states. | Auto-decided | User value | It tests dense, stateful product design instead of decorative landing-page taste. | Abstract demo, orb, bento, or generic SaaS mock. |
| 10 | Design | Proof states are Original, Requested change, Drift detected, Repaired from immutable fixtures. | Auto-decided | Truthfulness | The site must show the actual preservation sequence. | Hand-authored before/after marketing frames. |
| 11 | Design | Proof tabs use manual activation; arrows move focus, Enter/Space activates. | Auto-decided | Accessibility | Removes ambiguous keyboard behavior and unexpected panel changes. | Automatic activation without specification. |
| 12 | Design | Public lifecycle is Released/Lab; run state, result, freshness, connectivity, and repair are orthogonal. | Auto-decided | Completeness | Prevents contradictory labels and misleading global “pass” states. | Preview/Verified/Passed as one mixed status. |
| 13 | Design | No custom font project in v0.1. | Auto-decided | Scope reduction | Typography quality comes from disciplined selection/system, not a risky font side quest. | Custom AUORA font before product proof. |
| 14 | Engineering | Add one `@auora/design-ci` package with strict internal modules; extract only after a second adapter. | Auto-decided | Simplicity | Prevents package sprawl while maintaining testable seams. | Four or more premature engine packages. |
| 15 | Engineering | Add independent versioned intent, rule, target, report, proposal, recheck, evidence, and approval schemas. | Auto-decided | Completeness | Current prose contracts cannot drive deterministic runtime evidence. | Stretch prose DesignGraph or gate schemas. |
| 16 | Engineering | Public record targets/routes and evidence/approval payloads are authenticated. | Auto-decided | Security | A signature over declarations is insufficient for install or release trust. | Rely on recomputable self-hashes and free-form producer names. |
| 17 | Engineering | Installed-role source set must equal delivery set and parity is computed from trusted bytes. | Auto-decided | Truthfulness | “Exact source” must cover every required runtime/style/asset file. | Caller-supplied parity digests or partial delivery. |
| 18 | Engineering | Preview uses a sandboxed uncredentialed origin and closed nonce-bound messages. | Auto-decided | Security | Same-origin executable artifact code can access parent data and is blocked by current headers. | Same-origin iframe. |
| 19 | Engineering | Installer uses canonical paths, symlink/containment checks, staging, journal, pre/postimage digests, and selective rollback. | Auto-decided | Security | Dirty projects and hostile manifests require transactional file authority. | Direct copy or broad Git reset. |
| 20 | Engineering | First adapter is Node 22, pnpm, React 19, Next 16 App Router, TypeScript, Chromium. | Auto-decided | Scope reduction | A narrow measured baseline is more credible than untested framework parity. | Multi-framework/package-manager/browser launch. |
| 21 | Engineering | The 56-pass loop evaluates generated, built, rendered output with hidden holdout and no promotion authority. | Auto-decided | Truthfulness | Current enum scoring is a protocol harness, not self-improving design. | Claim current loop trains or improves taste. |
| 22 | Engineering | Benchmark uses three treatments, three edits, five runs per cell, blinded review, behavior gate, and explicit thresholds. | Auto-decided | Measurability | Comparative claims require fixed budgets and reproducible evidence. | Anecdotal screenshots or internal-only ratings. |
| 23 | DX | Rename unpublished `@auora/taste-cli` to `@auora/cli`; keep `auora` binary. | Auto-decided | Simplicity | Public name communicates the product rather than subjective internal terminology. | Publish the legacy name then migrate. |
| 24 | DX | `check` is consumer-source-read-only and writes reports; `apply` alone mutates and rechecks transactionally. | Auto-decided | Safety | Verification and mutation need distinct verbs and authority. | Hide apply inside check or let the agent edit directly. |
| 25 | DX | Browser detection is nonfatal in init; installation is explicit, pinned, idempotent, and never silent/sudo. | Auto-decided | Accessibility | Hidden heavyweight downloads destroy trust and TTHW measurement. | Package-install browser download. |
| 26 | DX | `@stable` resolves once into committed exact `.auora/lock.json`; CI never re-resolves. | Auto-decided | Credibility | Local/CI proof must use the identical artifact and toolchain. | Floating alias in CI. |
| 27 | DX | Golden path includes a passing baseline and explicit requested-behavior change before the failing check. | Cross-model correction | Completeness | A fresh install has no drift and cannot demonstrate repair. | Add followed immediately by explain. |
| 28 | DX | Proposal-only project skill plus provider-neutral repair brief activates the user's chosen agent. | Auto-decided | Portability | AUORA must not spawn or privilege a model provider. | Automatic agent execution or provider-specific core. |
| 29 | DX | TTHW targets are <5 minutes browser-ready baseline and <10 minutes complete loop, measured separately from browser download. | Auto-decided | Measurability | Defines an honest competitive bar and removes timing ambiguity. | Unmeasured “instant” onboarding claim. |
| 30 | DX | Default telemetry is off; consenting studies and user-exported redacted reports measure DX. | Auto-decided | Privacy | Local-first trust matters more than passive analytics at launch. | Required hosted telemetry. |

## Deferred Roadmap and TODOS

These are intentionally outside v0.1 and are mirrored in `/Users/chase/AUORA/platform/TODOS.md`. They are reconsidered only after the complete Design CI proof has external repeat use.

- Additional Released components, sections, templates, mobile flows, motion systems, backgrounds, and agent kits.
- Public stable SDK, API, MCP, hosted report service, accounts, teams, billing, pricing, marketplace, and monetization.
- Vite/Astro/Remix/native/mobile adapters, npm/yarn/bun parity, and full Firefox/WebKit evaluator matrices.
- Third-party registries, community publishing, federation, signing delegation, moderation, and commerce.
- IDE extensions, visual contract editor, dashboard/studio, automatic agent activation, and hosted collaboration.
- Custom AUORA font and broader brand asset system.
- Passive-income strategy, enterprise licensing, and design-platform acquisition positioning after adoption evidence.
- Extraction of `@auora/design-ci` internal modules into public SDK/framework packages only after two real consumers prove the seams.

### Pre-gate completion status

| Review | Current implementation | Plan readiness | Unresolved |
|---|---:|---:|---:|
| CEO/Product | 3/10 breadth-led | 9/10 narrow wedge | 0 |
| Design | 3.5/10 | 8.9/10 | 0 |
| Engineering | No-go | 9/10 after architecture corrections | 0 |
| Developer experience | 2/10; TTHW blocked | 8.8/10; <5/<10 minute targets | 0 |

Required CEO, design, engineering, DX, dual-voice, test-plan, failure/rescue, not-in-scope, what-exists, dream-delta, cross-phase, and decision-audit outputs are present. Implementation evidence remains deliberately outstanding because this is the approval gate, not a production-readiness claim.

## GSTACK REVIEW REPORT

| Review | Trigger | Why | Runs | Status | Findings |
|---|---|---|---:|---|---|
| CEO Review | `/plan-ceo-review` | Scope and strategy | 1 | CLEAN | Scope reduced from a broad platform launch to one Nacre Design CI proof; 0 unresolved. |
| Codex Review | AutoPlan outside voices | Independent challenge | 4 phases | CLEAN | Confirmed the wedge and exposed trust, preview, repair, golden-path, and baseline-check gaps; all folded into the plan. |
| Engineering Review | `/plan-eng-review` | Architecture, security, tests | 1 | CLEAN | 20 findings incorporated; architecture freeze, contract, transaction, runtime, test, performance, and release boundaries specified. |
| Design Review | `/plan-design-review` | Product and interaction quality | 2 passes | CLEAN | 3.5/10 current to 8.9/10 plan readiness; canonical IA, Nacre art direction, proof interaction, and state model specified. |
| DX Review | `/plan-devex-review` | Developer experience | 1 | CLEAN | 2/10 and TTHW blocked to 8.8/10 plan readiness; exact install/check/explain/apply workflow and <5/<10 minute targets specified. |

- **CODEX:** Independent reviews found the current implementation is not launchable; the approved plan closes the gaps before public claims.
- **CROSS-MODEL:** Terra, Luna, and Codex agree on scope reduction, real rendered evidence, proposal-only agents, exact locking, separate guarded apply, and generated—not narrated—proof.
- **VERDICT:** CEO + DESIGN + ENGINEERING + DX CLEARED — approved by Chase for implementation on 2026-07-14.

NO UNRESOLVED DECISIONS

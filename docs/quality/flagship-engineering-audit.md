# AUORA Flagship Engineering and Release Audit

**Historical baseline notice:** This audit records an earlier 48-record V1 snapshot. The current generated V1 catalog contains 60 local records (44 Preview, 16 Lab), zero Ready records, and zero public installs. Its metadata is a legacy preview contract, not authenticated evidence. The twelve V2 artifacts created after this audit remain unreleased candidates with evidence `not-run`. Findings below remain useful as historical engineering requirements; none should be read as a current release claim.

**Audit date:** 2026-07-14  
**Scope at audit time:** 48 legacy V1 registry records, their storefront presentation, registry/API contracts, delivery paths, tests, provenance, and 12 component-family concepts.  
**Decision:** **Ready 0 · Preview 32 · Lab 16**

## Executive verdict

AUORA has a credible product vocabulary and all 48 catalog records point to real source files, but the catalog is not yet a trustworthy installable component library. No artifact currently satisfies a 10/10 release contract.

The release blockers are systemic rather than cosmetic:

1. **The installed artifact, the documented artifact, and the previewed artifact are not the same thing.** Twenty-eight React artifacts install shared pack files while product pages generate per-slug imports, and the storefront renders independent visual facsimiles instead of the shipped source.
2. **Publication authority is not enforced.** The 34 catalog-v2 artifacts are publicly installable even though their canonical provenance record says originality checks are not run, human approval is pending, and `publishable` is false.
3. **The public contract cannot resolve or verify an install.** It omits export names, canonical URLs, checksums, usage fixtures, dependency information, API/slot contracts, provenance references, and evidence digests.
4. **The tests do not exercise the code users receive.** Registry TSX is outside the registry TypeScript project; current source validation is syntax transpilation only. Storefront Axe and E2E checks run against preview mocks.
5. **Several promoted interaction claims are absent.** Command Menu lacks selection and keyboard operation; Confirm Dialog lacks modal focus behavior; File Drop lacks drop and rejection behavior; Presence can leave hidden descendants keyboard-focusable.

The correct product posture is to label all current work **Preview** or **Lab**, fix delivery truth first, and then earn Ready status through source-bound evidence.

## Highest-risk findings

### P0 — Install and usage instructions are broken

- Ten foundation components install `components/auora/foundation.tsx`, but the site suggests imports such as `@/components/auora/action-button` (`packages/registry/src/index.ts:453-464`, `apps/store/app/product/[slug]/page.tsx:18-24`). The same defect affects six sections, three templates, six motion artifacts, and three mobile artifacts: **28 React artifacts total**.
- The page guesses component export names from slugs. This produces additional mismatches such as `DocumentationPortal` versus the shipped `DocumentationTemplate`.
- Every JSX example renders `<Component />`, including artifacts with required props such as `SignalTable.rows`, `CommandMenu.actions`, and `ActionButton.children`.
- Quiet Grid, Dot Field, Horizon Lines, and Paper Noise advertise `/r/downloads/foundation-fields.css`, while the builder emits slug-named files. Runtime verification returned 404 for `foundation-fields.css` and 200 for `quiet-grid.css` (`packages/registry/src/build.ts:102-109`).

### P0 — The storefront tests and displays a second implementation

`ArtifactWorkbench` calls its canvas a live preview, but `ArtifactPreview.tsx` contains separate hand-built markup selected by slug. The actual registry component is never mounted. The preview CSS also applies `pointer-events: none` to its buttons and inputs (`apps/store/app/globals.css:178-180`), producing an inert visual sample whose keyboard behavior may still be confusing.

This invalidates claims that current screenshots, Axe scans, responsive checks, or interaction checks describe the installable artifact.

### P0 — Unapproved artifacts bypass quarantine

`content/originals/drafts/catalog-v2/provenance.json:5-27` describes 34 artifacts as preview work with text originality, rendered originality, and batch diversity not run; human approval is pending and publication is blocked. The registry builder exports them anyway, and every product page offers an install command. This conflicts with the documented policy that only approved public manifests are released.

### P1 — Component APIs are not library-grade

The current components generally do not accept a root ref, native DOM props, `className`, `style`, data attributes, or consumer ARIA attributes. Stateful components are largely internal-only rather than controlled/uncontrolled. Fixed IDs in Evidence Pulse, Command Menu, Confirm Dialog, several sections, and mobile flows collide when more than one instance is mounted.

### P1 — Release evidence is missing from the public surface

`PublicLibraryItem` exposes only descriptive metadata and a delivery path (`packages/registry/src/index.ts:36-49`). It has no evidence or provenance fields, and the tests explicitly reject provenance claims from serialized public metadata (`packages/registry/src/index.test.ts:72-75`). The workbench nevertheless states that provenance review is versioned with each artifact.

### P1 — API, SDK, and MCP discovery cannot resolve a consumer install

The API schema mirrors the same thin `ready | preview` metadata and has no Lab state, source digest, export symbol, canonical artifact URL, structured props, or release evidence. The SDK and MCP can list or inspect catalog metadata, but a client still has to guess how to install and import the artifact. That guess is exactly what produced the current storefront defects. Install resolution must live in the shared contract, and the API, SDK, MCP, CLI, and site must expose it without independent path or symbol derivation.

Adjacent product examples also need executable truth checks: the homepage's showcased request does not satisfy the implemented `DesignBrief` schema; the docs list an SDK export that `@auora/sdk` does not expose; and the MCP guide shows a `pnpm dlx` command for a package that is not currently published. These are documentation blockers even after the underlying components improve.

### P1 — Current automation proves syntax, not consumer correctness

- `packages/registry/tsconfig.json` includes only `src/**/*.ts`, excluding delivered component TSX.
- `packages/registry/src/index.test.ts:48-60` uses `ts.transpileModule`; this can catch syntax diagnostics but does not resolve React, typecheck JSX props, compile documented usage, or exercise runtime behavior.
- Current Playwright coverage uses Chromium desktop and Pixel 7 only, has no visual baselines, and interacts with preview mocks.
- There is no CI workflow, strict package-consumption test, source-level coverage threshold, or bundle budget.

## The AUORA 10/10 release standard

Ready is an evidence-backed release decision, not an editorial label. A component may be visually excellent and remain Preview if its install, contract, behavior, or provenance is unverified.

### 1. API ergonomics and composition

Every public React artifact must:

- export its props and public state types;
- accept a correctly typed root ref using the React 19 ref model;
- extend or deliberately wrap the relevant native element props, including `className`, `style`, `id`, data attributes, ARIA attributes, and native events;
- preserve native event objects in callbacks;
- expose stable, documented variants and sizes rather than ad hoc boolean combinations;
- provide explicit slots for icons, labels, descriptions, actions, and empty/error content where composition is expected;
- use `asChild` or a render-link slot only where element substitution can preserve semantics; complex widgets should prefer explicit compound parts over unrestricted polymorphism;
- have zero duplicate install targets unless the manifest declares a shared module and all generated imports resolve to it.

Primary reference: [React common DOM component props](https://react.dev/reference/react-dom/components/common) and [React 19 ref as a prop](https://react.dev/blog/2024/12/05/react-19).

### 2. Controlled and uncontrolled state

Interactive state must use consistent pairs:

- `value`, `defaultValue`, `onValueChange`; or
- `open`, `defaultOpen`, `onOpenChange`; or
- a documented domain model such as `sort`, `defaultSort`, `onSortChange`.

The mode must not silently switch after mount. Controlled updates, reset behavior, invalid initial values, removed options, async races, and callback count/order must be tested. Static display components are exempt from inventing state, but must remain composable.

Primary reference: [React controlled and uncontrolled inputs](https://react.dev/reference/react-dom/components/input).

### 3. Accessibility, keyboard, touch, and focus

For every canonical state:

- there are zero Axe violations and zero duplicate IDs;
- role, accessible name, state, value, and relationships are asserted explicitly rather than left to Axe alone;
- documented keyboard commands pass in Chromium, Firefox, and WebKit;
- modal widgets implement initial focus, containment, Escape policy, background isolation, and focus restoration;
- hidden content cannot retain keyboard focus;
- focus indicators remain visible in default, high-contrast, and forced-colors modes;
- content meaning never depends on color alone;
- primary touch controls are at least 44×44 CSS px; every other pointer target meets WCAG 2.2 minimum sizing and spacing;
- pointer and touch activation fire exactly once and have keyboard-equivalent paths.

Pattern references: [Tabs](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), [Dialog Modal](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/), and [WCAG 2.2 target size minimum](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum).

### 4. Motion and preference handling

- `prefers-reduced-motion` is reactive, not sampled once for the lifetime of the page.
- Under reduced motion, no nonessential animation or transition exceeds 10 ms and no content or state disappears.
- Exit motion has an explicit lifecycle; `aria-hidden` is not used as a substitute for removing focusability.
- Pointer-following visuals are throttled to at most one state update per animation frame.
- Every animation cleans up timers, observers, listeners, and animation frames.

Primary reference: [WCAG animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions).

### 5. Responsive and state coverage

Each artifact declares a fixture matrix appropriate to its contract. Required coverage includes default, hover, focus-visible, disabled, loading, empty, error, long content, repeated instance, high contrast, reduced motion, and narrow/wide layouts where applicable.

Required viewports are 320, 375, 768, 1024, and 1440 px. Page overflow may not exceed 1 px; intentional overflow must be contained in a named, keyboard-accessible scroller. The implementation must survive 200% and 400% zoom and content expansion without losing actions or information.

Primary reference: [WCAG reflow](https://www.w3.org/WAI/WCAG21/Understanding/reflow).

### 6. Bundle and runtime performance

- React and framework peers are externalized.
- A flagship entry is at most 6 KB gzip; the first 12 combined are at most 30 KB gzip. A change fails if it grows by both more than 5% and more than 500 bytes without an approved budget change.
- Canonical interactions complete at p95 ≤100 ms, CLS is ≤0.01, and no canonical interaction produces a main-thread task over 50 ms.
- Pointer-following and scroll effects may render at most once per animation frame.
- There are zero hydration warnings, unhandled errors, React warnings, or console errors.

Budget rationale: [Performance budgets 101](https://web.dev/articles/performance-budgets-101).

### 7. Installability and packaging

Each artifact manifest must include:

- `exportName`, exact source and target, canonical manifest/download URL, SHA-256 checksum, media type, runtime/client boundary, dependencies, peer compatibility, and license notice;
- a typed usage fixture containing every required prop;
- structured props, variants, slots, states, accessibility behavior, and compatibility;
- a provenance/evidence reference bound to the same source digest.

Each of the first 12 must install both alone and sequentially into clean React 19 + strict TypeScript + Tailwind fixtures. The exact storefront snippet must compile and the production fixture must build. Duplicate target overwrite, missing export, undocumented dependency, or guessed import path is a hard failure.

Registry compatibility should be validated against the official [shadcn registry item schema](https://ui.shadcn.com/docs/registry/registry-item-json) and [registry API contract](https://ui.shadcn.com/docs/registry/api-reference).

### 8. Provenance and originality

Ready requires a digest-bound release evidence set:

- source, manifest, docs, usage fixture, and rendered-fixture SHA-256 digests;
- creator/tool/input lineage and SPDX license information;
- text-originality report with candidate digest and corpus fingerprint;
- rendered visual comparison evidence;
- within-batch diversity evidence;
- tool version, timestamp, thresholds, and failure details;
- authorized human approval whose signed decision names the same digests.

Automation must fail closed. Missing, stale, mismatched, pending, or `not-run` evidence prohibits Ready. A human approval cannot be synthesized by automation; CI verifies that it exists and is bound to the current bytes.

### 9. Documentation and storefront truth

Documentation must be generated or checked from the contract that ships. Each artifact page must show:

- the exact installable artifact rendered with typed fixtures;
- a compiled install command and usage example;
- exported props/types, defaults, variants, slots, controlled/uncontrolled examples, and state matrix;
- real anatomy for that component, not a family-level generic description;
- keyboard, screen-reader, touch, responsive, reduced-motion, and forced-colors behavior;
- compatibility, bundle size, version, changelog, migration notes, license, provenance status, and evidence links.

No page may claim a behavior, export, package, command, provenance review, or Ready status that is not machine-verifiable.

## Maturity model

| Grade | Meaning | Public install? | Required evidence |
|---|---|---:|---|
| **Lab** | Research specimen, incomplete interaction, broken delivery, unsafe accessibility, or unverified workflow | No | Source may be visible; blockers and intended contract are explicit |
| **Preview** | Coherent source and plausible contract, but not fully verified or human-approved | Only in an explicitly experimental channel | Clean source parse, honest docs, no known P0 interaction hazard; missing gates are visible |
| **Ready** | Consumer-safe, installable, tested, documented, original, and approved | Yes | Every mandatory gate passes against digest-bound source and an authorized release approval exists |

Ready promotion is per artifact. A strong family, pack, or site score cannot compensate for a failing artifact.

## Existing 48-artifact audit

| Family | Artifact | Grade | Release rationale |
|---|---|---:|---|
| Components | Signal Table | Preview | Dedicated typed source and native table; needs controlled sort, `aria-sort`, runtime, empty/long-row, and responsive evidence. |
| Components | Brief Prism | Preview | Real tab semantics, unique IDs, and arrow navigation; needs controlled state, orientation-correct keys, Home/End, invalid-state recovery, and browser tests. |
| Components | Evidence Pulse | Preview | Real progress/checklist states; fixed heading/progress IDs collide, and update/edge-state behavior is untested. |
| Components | Action Button | Preview | Busy and native-disabled baseline exist; native props/ref, stable accessible name, `aria-busy`, variants, and compiled per-slug delivery do not. |
| Components | Command Menu | **Lab** | Filtering only; advertised active option, selection, Arrow/Home/End/Enter/Escape, dismissal, and focus behavior are absent. |
| Components | Data Table | Preview | Typed semantic table; no empty/loading/error behavior, cell renderers, controlled features, or overflow evidence. |
| Components | Confirm Dialog | **Lab** | Dialog role exists, but modal focus, Escape, restoration, portal/isolation, controlled open, and async states are absent. |
| Components | Event Timeline | Preview | Appropriate ordered-list and time semantics; empty, long-content, repeat-instance, and responsive cases are untested. |
| Components | File Drop | **Lab** | Native file input exists, but `accept` is not applied and drop, rejection, size, removal, multiple, disabled, and error behavior are absent. |
| Components | Navigation Rail | Preview | Named navigation and `aria-current` baseline; router composition, native props/ref, collapse/mobile behavior, focus, and target size unverified. |
| Components | Empty State | Preview | Small coherent semantic component; still lacks composable native contract, state fixtures, and source-bound evidence. |
| Components | Notice Stack | **Lab** | Live-region policy is indiscriminate, dismiss may be inert, and tone can rely on border color; focus-safe removal and timer behavior are absent. |
| Components | Field Group | **Lab** | Help/error copy is not programmatically bound to controls; valid, disabled, invalid, ref, and slot claims are incomplete. |
| Sections | Editorial Proof | Preview | Dedicated semantic section and responsive source order; static IDs make repeat use unsafe and rendered evidence is missing. |
| Sections | Decision Ledger | Preview | Clear ordered-list source and written states; repeat-instance, render, and originality evidence are absent. |
| Sections | Handoff Runway | Preview | Ordered stages and `aria-current` exist; no invariant or test guarantees exactly one current stage. |
| Sections | Product Hero | Preview | Coherent responsive static source; generic contract and shared six-section install bundle prevent verified standalone delivery. |
| Sections | Feature Rail | Preview | Semantic proof sequence matches its core purpose; long-content, responsive, and rendered evidence are absent. |
| Sections | Testimonial Statement | Preview | Correct figure/quote/attribution semantics; static and untested. |
| Sections | FAQ List | Preview | Native `details`/`summary` provides a strong baseline; long-content, keyboard, and responsive rendering are unverified. |
| Sections | Integration Band | Preview | Descriptive semantic list rather than logo-only content; shared delivery and responsive evidence are unresolved. |
| Sections | Closing Action | Preview | Coherent CTA with flexible action slot; no runtime, repeat-instance, or provenance evidence. |
| Templates | Release Observatory | Preview | Strong shell with landmarks, skip link, table, notes, and explicit statuses; exact-source E2E and install evidence are missing. |
| Templates | Field Notes Brief | **Lab** | Metadata promises descriptive source links, but its data model and render contain no links. |
| Templates | Developer Product | Preview | Real full-page template and semantic regions; desktop navigation disappears on mobile without replacement. |
| Templates | Documentation Portal | **Lab** | Search is inert, mobile docs navigation disappears, and outline links depend on unverified consumer IDs. |
| Templates | Product Launch | Preview | Real responsive narrative template; repeated action behavior and standalone delivery remain consumer-undefined. |
| Motion | Presence | **Lab** | `aria-hidden` and opacity do not prevent focusable descendants from receiving focus; no real exit/unmount lifecycle. |
| Motion | Text Reveal | Preview | Preserves a complete accessible label and reduced-motion style; hydration and preference-change behavior are untested. |
| Motion | Scroll Progress | Preview | Semantic progress, cleanup, passive scrolling, resize, and zero-scroll handling exist; browser/performance evidence is missing. |
| Motion | Number Ticker | Preview | RAF animation, cleanup, formatting, interruption, and reduced-motion branches exist; edge cases and source-bound visual tests are missing. |
| Motion | Stagger List | Preview | Native list, observer cleanup, and reduced-motion path exist; index keys, unavailable observer, and mutations are untested. |
| Motion | Focus Spotlight | Preview | Presentational effect leaves child semantics intact; pointer moves can cause render storms and contrast/performance are unverified. |
| Mobile | Pocket Evidence Flow | Preview | Real capture/review/save/failure/retry states and retained draft; fixed IDs, controlled state, touch, and focus behavior need evidence. |
| Mobile | Handoff Compass | Preview | Real validation, navigation, completion, and retained answers; fixed IDs and focus/announcement transitions are untested. |
| Mobile | Onboarding Flow | **Lab** | Screens request choices but provide no choice controls or saved values; transition motion lacks a reduced-motion path. |
| Mobile | Mobile Library Search | **Lab** | Search and selection work, but the visible Filters control is inert despite the filtering claim. |
| Mobile | Offline Queue Flow | Preview | Real offline/sync/failure/retry/completion behavior and retained queue; concurrency and touch evidence are missing. |
| Backgrounds | Signal Weave | Preview | Dedicated CSS, content-safe zone, responsive and reduced-motion treatment; claimed high-contrast variant is absent. |
| Backgrounds | Evidence Topography | Preview | Dedicated CSS, safe zone, responsive, reduced-motion, and forced-colors treatment; dark-mode and visual evidence remain thin. |
| Backgrounds | Quiet Grid | **Lab** | Source exists, but the advertised product-page download URL is nonexistent. |
| Backgrounds | Dot Field | **Lab** | Broken download URL and whole-pack installation instead of artifact-specific delivery. |
| Backgrounds | Horizon Lines | **Lab** | Broken download URL; no artifact-specific contrast or rendered evidence. |
| Backgrounds | Paper Noise | **Lab** | Reduced-motion CSS exists, but the advertised download is broken. |
| Agent kits | Brief to Evidence Agent | Preview | Detailed provider-neutral workflow and hard gates; no runner/schema validation, and `$schema` incorrectly implies the instance is a JSON Schema definition. |
| Agent kits | Artifact Review Agent | Preview | Strong review axes and honest evidence rules; no executable adapter or verified behavior. |
| Agent kits | Variant Critic Agent | **Lab** | Minimal workflow JSON without a versioned schema, validator, runner, or behavioral test. |
| Agent kits | Interface Repair Agent | **Lab** | Described workflow has no executable integration, verified output contract, or dedicated storefront preview. |

**Count check:** Components 8 Preview / 5 Lab; Sections 9 / 0; Templates 3 / 2; Motion 5 / 1; Mobile 3 / 2; Backgrounds 2 / 4; Agent kits 2 / 2. Total: **32 Preview / 16 Lab / 0 Ready**.

## First 12 flagship component contracts

The first component release train should follow registry order so that catalog, CLI, API, tests, and documentation share one deterministic set:

| # | Component | Required 10/10 contract and release test |
|---:|---|---|
| 1 | Signal Table | Export props; root ref/native props; readonly rows; renderable cells; `sort/defaultSort/onSortChange`; `aria-sort`; textual trend; loading/empty/error; stable keys; keyboard-accessible narrow scroller. Test asc/desc, repeated values, empty, long rows, and 320 px. |
| 2 | Brief Prism | `value/defaultValue/onValueChange`; disabled stages; activation mode; horizontal/vertical orientation; unique IDs; ref-backed roving tabs; Arrow/Home/End; controlled updates and removed-stage recovery. Test two instances and every APG key path. |
| 3 | Evidence Pulse | Unique IDs; root ref/native props; description/formatter slots; defined scoring policy; semantic progress; explicit blocked/missing text; polite live-update policy. Test zero, empty, all-ready, all-blocked, mixed, and two instances. |
| 4 | Action Button | Extend native button props; button ref; `onClick(event)`; variants/sizes; icon slots; optional `asChild`; stable accessible name; `aria-busy`; disabled/loading form behavior. Test single activation across mouse, keyboard, and touch. |
| 5 | Command Menu | Compound dialog + combobox/listbox; controlled open/query/value; trigger/item refs; grouped and disabled actions; `onSelect`; Arrow/Home/End/Enter/Escape; focus trap and restoration; empty/loading; typeahead and virtualization compatibility. |
| 6 | Data Table | Column definitions with header/cell renderers; row-key resolver; root/table refs; caption; loading/empty/error; optional controlled sort and selection; responsive scroller. Test long cells, empty data, large data, and semantic relationships. |
| 7 | Confirm Dialog | `open/defaultOpen/onOpenChange`; trigger composition; cancel/confirm callbacks; async pending/error; optional `alertdialog`; unique title/description IDs; initial focus, Tab cycle, Escape/outside policy, inert background, portal, and opener focus restoration. |
| 8 | Event Timeline | Ordered-list semantics; machine `dateTime` plus display value; root ref/native props; label, marker, metadata, and action slots; empty state; decorative connector hidden. Test chronological order, long content, invalid/missing dates, and mobile reflow. |
| 9 | File Drop | Real `accept`, `multiple`, max count/size, disabled, capture, and input props; root/input refs; controlled file metadata; `onFilesChange`, `onReject`, remove; drag lifecycle; keyboard browse; same-file reselection; visible errors. |
| 10 | Navigation Rail | Nav ref/native props; current item by ID or href; router-neutral link slot; external/disabled/badge/icon states; explicit mobile/collapsed contract; `aria-current`; visible focus and 44 px primary targets. |
| 11 | Empty State | Root ref/native props; unique heading relationship; configurable semantic root/heading level; icon, description, primary/secondary actions; compact/full variants; informational, filtered-empty, error, and permission-denied fixtures. |
| 12 | Notice Stack | Controlled collection; no dismiss control for non-dismissible items; typed dismissal reason/event; one deliberate live-region policy; `alert` only for urgent errors; textual tone labels; pausable timeouts; focus-safe removal; reduced-motion entry/exit. |

Implementation order inside this train should be: **delivery contract → exact-source preview lab → Action/Button primitives → Brief Prism/Signal Table → Command Menu/Confirm Dialog/File Drop → remaining display and notification patterns**. Command Menu and Confirm Dialog must not be patched incrementally into Ready; they need explicit state and focus contracts first.

## Automated gate architecture

### Source-of-truth layout

```text
apps/registry-lab/
  app/specimens/[slug]/page.tsx        # mounts exact registry source

packages/registry/items/<slug>/
  index.tsx                            # one canonical public entry
  fixture.tsx                          # typed canonical and edge states
  contract.ts                          # exports, props, states, a11y behavior

tests/flagships/
  manifest.ts                          # the deterministic first-12 set
  contracts/*.test.ts
  unit/*.test.tsx
  browser/interaction.spec.ts
  browser/a11y.spec.ts
  browser/responsive.spec.ts
  browser/reduced-motion.spec.ts
  browser/forced-colors.spec.ts
  browser/visual.spec.ts
  install/*.test.ts
  bundle/*.test.ts
  docs/*.test.ts

scripts/gates/
  verify-registry-drift.mjs
  verify-install.mjs
  verify-packages.mjs
  verify-provenance.mjs
  verify-docs.mjs

content/releases/<slug>/
  release.json
  provenance.json
  text-originality.json
  visual-originality.json
  approval.json
```

The registry lab and storefront must consume the same component and typed fixture. There must be no second preview implementation.

### Gate sequence and hard thresholds

| Gate | Automation | Pass threshold |
|---|---|---|
| G0 Registry integrity | Build to temp, schema-check, byte-compare generated outputs, verify export/target ownership | Zero schema errors; zero unexplained drift; every manifest export exists; no silent target overwrite |
| G1 Strict type/API | Strict TypeScript, type assertions, SSR and hydration compile, documented usage compile | Zero diagnostics with `skipLibCheck:false`; every native/ref/controlled contract passes |
| G2 Unit/state | Vitest + Testing Library + user-event against shipped source | ≥95% lines/statements/functions, ≥90% branches; 100% documented states exercised |
| G3 Interaction | Playwright Chromium/Firefox/WebKit desktop and mobile | 100% documented keyboard/touch/pointer paths; zero React/console/hydration errors |
| G4 Accessibility | Axe plus semantic, focus, live-region, forced-colors, zoom, and target-size assertions | Zero Axe violations; zero duplicate IDs; every role/name/value/focus assertion passes |
| G5 Responsive/visual | Locator screenshots at 320/375/768/1024/1440 in canonical states | Overflow ≤1 px; missing baseline fails; `maxDiffPixelRatio ≤0.001`, threshold 0.15 |
| G6 Motion | Reduced-motion browser contexts and lifecycle instrumentation | Nonessential motion ≤10 ms; zero hidden-focusable descendants; zero leaked listeners/RAF/observers |
| G7 Bundle/performance | Per-entry esbuild analysis and browser traces | ≤6 KB gzip/entry, ≤30 KB first-12; p95 interaction ≤100 ms; CLS ≤0.01; no >50 ms task |
| G8 Install/package | Clean React 19 strict fixtures, individual and sequential installs, production build, tarball audit | 12/12 installs compile/build; `publint` and Are The Types Wrong have zero errors; no private/test/workspace leakage |
| G9 Docs/truth | Execute commands/snippets and compare site content to manifest | 12/12 pages, exports, props, states, install, a11y, responsive, and maturity claims verified |
| G10 Originality/provenance | Text, rendered visual, batch diversity, license, digest, and approval verification | Current AUORA originality rubric passes; every evidence file matches current digests; approval is present and authorized |
| G11 Release decision | Fail-closed aggregator | Score ≥80/100, originality ≥16/20, no dimension <14/20, zero blockers, and all mandatory gates green |

Suggested originality thresholds follow the current AUORA rubric: containment `<0.16`, Jaccard `<0.12`, aggregate coverage `<0.45`, rendered visual similarity `≤0.25`, and duplicate structural signature `≤2`. Threshold changes require a versioned policy decision, not an artifact-local exception.

### Commands

```bash
pnpm registry:verify
pnpm test:types
pnpm test:unit:coverage
pnpm test:components
pnpm test:a11y
pnpm test:keyboard
pnpm test:touch
pnpm test:motion
pnpm test:responsive
pnpm test:visual
pnpm test:bundle
pnpm test:install
pnpm test:packages
pnpm test:docs
pnpm test:provenance
pnpm check:flagships
pnpm check:release
```

`registry:verify` should build into a temporary directory and compare against both `packages/registry/generated` and `apps/store/public/r` without mutating tracked files. `test:install` should use a pinned local registry/CLI and compile the exact snippet shown by the website.

### CI topology

- **Pull request:** registry drift, strict types, unit coverage, Chromium interactions, Axe, responsive checks, docs truth, and one-at-a-time install smoke.
- **Main:** Firefox/WebKit, all-12 sequential install, visual regression, forced colors, bundle/runtime budgets, and packed-tarball consumption.
- **Release:** full provenance/originality suite, clean production E2E with server reuse disabled, package audits, license assembly, and digest-bound human approval.

Ready status must be computed from the release evidence set and written only by the release workflow. The storefront, API, SDK, MCP, and CLI should read the same decision rather than restating maturity independently.

## Required remediation order

1. **Stop misleading installs:** make unapproved Lab items non-installable; repair direct-download addressing and generated usage immediately.
2. **Create one artifact contract:** add explicit export, URL, target, fixture, checksum, dependency, license, and evidence fields; add `lab` to the schema.
3. **Split or explicitly model shared modules:** prefer one public entry file per artifact; if packs remain, make shared ownership and imports explicit and test sequential installation.
4. **Mount shipped source:** replace `ArtifactPreview` facsimiles with the registry lab fixtures, then move Axe, interaction, responsive, and visual tests onto those routes.
5. **Rebuild the first 12 APIs:** implement the contracts above, starting with primitives and the modal/combobox focus model.
6. **Bind evidence to bytes:** include candidate/corpus/tool digests and timestamps; make the builder refuse missing or stale approval.
7. **Generate truthful docs:** derive props, snippets, states, compatibility, and evidence links from executable contracts.
8. **Promote individually:** Preview first; Ready only after all automated gates and a human release decision pass.

## Final release recommendation

AUORA should present the current catalog as an **open research preview**, not as a production-ready installable library. The design language is strong enough to justify a flagship reset, but trust will come from one invariant:

> What users see, what they install, what the docs describe, and what the tests certify must be the exact same digest-bound artifact.

Until that invariant is enforced, no artifact should be labeled Ready.

# Nacre art direction and interface system

## Product frame

### Audience

The primary buyer is an AI engineering lead deciding whether long-running agent work can move quickly without obscuring evidence or bypassing human consequence checks.

The secondary user is the on-call engineer who must understand a failed or paused run, determine what evidence remains trustworthy, and choose whether to retry, reject, or escalate.

### Job and primary action

Visitor job: determine whether Nacre keeps the reason, evidence, and human decision attached to a run from start to consequence.

Primary page action: `Inspect sample run` scrolls to and focuses the live `NAC-0421` specimen.

Secondary page action: `Read the method` moves to the evidence-method section. The final action is `Open documentation`; it is not equal in emphasis to the primary action above the fold.

### Desired emotional sequence

1. **Composure:** the product appears disciplined enough for consequential work.
2. **Comprehension:** the visitor can follow one run without decoding a dashboard.
3. **Tension:** the run reaches a boundary where automation must stop.
4. **Agency:** approval, rejection, retry, and offline recovery remain explicit.
5. **Trust:** evidence and provenance remain attached through completion.

## Visual thesis

Nacre feels like governed momentum: a matte mineral field is organized around an offset evidence spine, and every state transition leaves a visible causal trace before a human gate can open.

Pattern system:

- **Composition:** offset spine with split tempo. The trace loom is the spine; explanation and evidence alternate around it in unequal columns.
- **Primary geometry:** hairline frames and ruled bands.
- **Counter-shape:** a rectangular gate bracket crosses the trace only at an approval boundary.
- **Material:** matte mineral surfaces with a single warm-bone evidence leaf. No blur or simulated glass.
- **Background:** quiet contrast field; detail falls away behind reading text.
- **Image role:** evidence and narrative sequence only. No atmosphere imagery is required.
- **Signature behavior:** the trace advances one causal segment when a run changes state, then stops at the gate until the user acts.

Task-specific decisions that make the system Nacre rather than a generic dark interface:

1. The prompt, plan, tool activity, evidence, and approval share one unbroken trace rather than separate dashboard panels.
2. An approval gate physically interrupts the trace; approval opens the gate but does not visually equal completion.
3. Offline evidence changes edge treatment and freshness language, not just status color.
4. Retry appends a linked attempt to the failed stage rather than erasing the failure.
5. Warm bone is reserved for inspectable evidence documents, never used as a decorative card color.

## Typography

Nacre uses licensed open fonts only; no custom lettering or generated type asset is permitted.

| Role | Family | Weight | Size/leading | Rules |
|---|---|---:|---|---|
| Display | Archivo Variable | 540–650 | `clamp(2.75rem, 5vw, 5.5rem)` / `0.98` | Tight but never condensed below legibility; maximum 11 words in the launch headline |
| Section heading | Archivo Variable | 540–620 | `clamp(1.75rem, 3vw, 3.25rem)` / `1.06` | Maximum measure `18ch` |
| Reading | Archivo Variable | 400–470 | `16–19px` / `1.55–1.65` | Maximum measure `66ch` |
| UI | Archivo Variable | 480–600 | `13–15px` / `1.35–1.45` | Sentence case; no tracked all caps |
| Evidence/ID | IBM Plex Mono | 400–500 | `11–13px` / `1.5` | IDs may wrap at safe delimiters; never force page overflow |

Self-host variable WOFF2 files with `font-display: swap`. Fallbacks are `Arial, ui-sans-serif, system-ui, sans-serif` and `ui-monospace, SFMono-Regular, Consolas, monospace`. The fallback state is a required fixture, not an acceptable source of layout shift.

## Color and material tokens

Nacre tokens live inside the artifact boundary and must not reuse AUORA token names.

| Token | Value | Role |
|---|---:|---|
| `--nacre-ink-950` | `#0B0E0D` | Canvas |
| `--nacre-ink-900` | `#111614` | Primary matte surface |
| `--nacre-ink-850` | `#171E1B` | Raised functional surface |
| `--nacre-ink-800` | `#1D2723` | Selected/pressed region |
| `--nacre-line` | `#2C3732` | Structural trace and rules |
| `--nacre-line-strong` | `#48564F` | Active or focused boundary |
| `--nacre-bone-100` | `#F1EBDD` | Primary text and evidence leaf |
| `--nacre-bone-200` | `#D8D0C1` | Secondary light text |
| `--nacre-muted` | `#A7ADA6` | Supporting dark-surface text |
| `--nacre-ink-on-bone` | `#141816` | Text on evidence leaf |
| `--nacre-verdigris` | `#71C8AA` | Active trace and confirmed approval |
| `--nacre-amber` | `#E3B45F` | Awaiting attention, offline freshness, retry |
| `--nacre-coral` | `#E8897E` | Failure, rejection, expired approval |
| `--nacre-blue` | `#91B9D7` | Informational or paused state |
| `--nacre-focus` | `#F1EBDD` | Focus ring on dark surfaces |

Color constraints:

- Primary actions use bone fill with ink text, not verdigris fill.
- Verdigris occupies no more than the active trace, status node, and confirmed text/icon in one viewport.
- Amber and coral never appear without explicit text and a non-color symbol.
- Bone evidence leaves use ink text; they may not host light text or translucent overlays.
- Every token pairing must pass automated contrast checks and manual forced-colors review before release.

Material behavior:

- Surfaces are opaque and matte.
- Depth is communicated by rule density, inset position, and at most two shadow tokens: `0 12px 36px rgb(0 0 0 / 0.22)` for an opened evidence leaf and `0 4px 12px rgb(0 0 0 / 0.18)` for a user-controlled popover.
- Blur, backdrop-filter, glow, grain overlays, and luminous gradients are excluded.

## Spacing, grid, and geometry

- Base unit: `4px`; scale: `4, 8, 12, 16, 20, 24, 32, 48, 64, 88, 120`.
- Artifact maximum width: `1440px`.
- Gutters: `16px` at 320–389, `20px` at 390–767, `32px` at 768–1023, `48px` at 1024+.
- Columns: 4 at 320–767, 8 at 768–1023, 12 at 1024+.
- Body copy measure: `62ch`; evidence measure: `76ch`; hero copy measure: `11ch` display / `54ch` support.
- Rules are one physical pixel when possible.
- Radius tokens: `2px` trace nodes, `4px` controls, `6px` evidence leaves, `8px` the live specimen boundary. No pills except a compact state tag whose content never exceeds 18 characters.

At 1440px the trace axis sits at the boundary between columns 5 and 6, not at the page center. Narrative text occupies columns 1–4; the live specimen and evidence occupy columns 6–12. Alternating sections may move supporting copy to columns 8–12, but the trace axis remains stable.

## Trace loom anatomy

The trace loom is one ordered semantic list with visible connective rules. It is not a canvas-only diagram.

Each `TraceStage` contains:

- Sequence number and plain-language state.
- Stage name and one-sentence purpose.
- Timestamp and attempt number.
- Tool or system actor, when applicable.
- Evidence count and freshness.
- Expand/collapse control.
- Optional evidence leaf.
- Optional retry branch linked back to the failed stage.

The connecting rule begins at the first stage baseline and ends at the last recorded stage. It may be visually interrupted only by an `ApprovalGate` or terminal failure. Skipped stages remain visible with a reason. Loading reserves the final measured rail width and node positions so the page does not reflow when evidence arrives.

Approval uses a bracket spanning the rail and content region. `Approved` opens the bracket and advances to the next stage; `Completed` adds a terminal end mark later in the trace. These states may never share the same icon, label, or animation.

## Responsive transformations

### 320–389px

- Navigation is a 44px menu control followed by a full-height sheet; anchor order matches DOM order.
- Hero order is eyebrow, headline, support, actions, sample label, live specimen.
- The trace line sits `12px` inside the content edge; stage content begins `28px` after it.
- Evidence leaves become inline disclosures below their stage. No detached side panel.
- The approval bracket spans the trace and content width, with Approve and Reject stacked as full-width 44px controls.
- Run metadata wraps into a ruled two-column definition list; IDs scroll only within their value cell.
- The cross-run approval queue, when present, follows the current run summary and precedes trace details.

### 390–767px

- The same single-column reading order remains; actions may share a row when each retains 44px height and readable labels.
- Trace stages use a two-column internal grid for metadata and action only; evidence remains below.

### 768–1023px

- Use an 8-column grid: explanation uses columns 1–3, trace/specimen uses columns 4–8.
- The trace stays continuous through section transitions.
- Evidence may open beside stage details only when each pane remains at least `320px`; otherwise it opens below.
- Approval actions share one row with destructive separation and visible labels.

### 1024–1439px

- Use a 12-column split: copy columns 1–5, specimen columns 6–12.
- The approval queue is a ruled band within the specimen, never a third floating plane.
- Sticky behavior is limited to the run summary and only while the complete trace remains keyboard reachable.

### 1440px and wider

- Content caps at `1440px`; extra viewport space remains quiet canvas.
- Copy uses columns 1–4 and specimen 6–12, preserving the offset trace.
- Do not add columns, side utilities, decorative data, or larger type merely to fill width.

Acceptance widths are 320, 390, 768, 1024, and 1440px, plus 200% text zoom, 400% browser zoom, and fallback-font load.

## Motion system

| Behavior | Trigger | Property | Duration/easing | Interruption | Reduced motion |
|---|---|---|---|---|---|
| Trace advance | Recorded stage becomes active | Rule scale along one segment; node fill | `220–300ms`, ease-out | Snap to latest committed stage | Immediate line/node replacement |
| Evidence reveal | User opens evidence | Height/opacity with content present before animation | `160–220ms`, ease-out | Reverse from current value | Immediate disclosure |
| Approval gate | Explicit approve/reject completion | Bracket translation `≤8px`, state text replacement | `180–240ms`, ease-in-out | Finish current state, then accept next event | Immediate state replacement |
| Retry append | Retry begins | New attempt branch reveal | `180–260ms`, ease-out | Preserve both attempts | Immediate branch insertion |
| Control response | Press, selection, focus | Background/border only | `80–140ms`, ease-out | Follow input | Immediate |

Nothing moves continuously. No scroll-linked animation is required. Essential explanation never depends on motion, and state announcements occur once through a polite live region after the visible text updates.

## Accessibility contract

- Use semantic header, nav, main, sections, ordered lists, definition lists, and footer.
- Trace stages are list items; their visible order equals DOM and screen-reader order.
- Expandable evidence uses a button with `aria-expanded` and `aria-controls`.
- The approval gate is a labeled region. Approval and rejection require explicit buttons; rejection opens a reason field and confirmation, while approval shows the exact consequence before confirmation.
- Destructive and consequential actions never trigger on first keypress when confirmation is required.
- Focus indicators are at least 2 CSS pixels with a visible offset on both ink and bone surfaces.
- Status uses text plus a distinct node shape: active diamond, awaiting gate bracket, approved open bracket, failed cross, completed terminal bar.
- Offline, stale, and retry states are announced without repeatedly reading the full trace.
- Touch targets are at least `44×44px`.
- No hover-only evidence. Pointer hover may preview a relation only when focus provides the same behavior.
- Forced colors preserve borders, focus, state text, and approval/completion distinction.

## Component inventory

| Component | Responsibility | Required states/data | Boundary rule |
|---|---|---|---|
| `NacreShell` | Artifact landmarks, font/tokens, content width | viewport, motion preference | Contains no AUORA controls |
| `AnchorNav` | Product/method/evidence/docs anchors | open/closed, current section | One mobile sheet; no dashboard rail |
| `HeroIntro` | Promise, support, actions, sample labeling | copy fixture | Never competes with more than one primary action |
| `RunSpecimen` | Stateful sample run and summary | run, connection, freshness | One major frame, not nested cards |
| `RunSummary` | ID, task, owner role, state, evidence count | short/long/unbroken values | Definition list; wraps safely |
| `TraceLoom` | Ordered stages and connective rail | stages, active stage, attempts | Semantic ordered list |
| `TraceStage` | One causal stage | status, actor, time, evidence | Stable `data-auora-node` required |
| `EvidenceLeaf` | Inspectable evidence content | loading, present, stale, unavailable | Bone surface reserved for evidence |
| `ApprovalGate` | Consequence summary and approve/reject flow | awaiting, submitting, approved, rejected, expired, denied | Approval never equals completion |
| `ApprovalQueue` | Cross-run requested feature | loading, empty, populated, error | Ruled band in repaired frame; no floating panel |
| `ConnectionNotice` | Online/offline/reconnecting state | freshness, last sync | Does not obscure trace |
| `RetryBranch` | Failed attempt and linked retry | failed, retrying, succeeded, final | Never erases prior attempt |
| `StateControl` | Demo-only state selection inside Nacre | every named fixture state | Clearly labeled `Sample state` |
| `MethodScenario` | Explain evidence/human-control method | fixed scenario content | Uses trace vocabulary, not feature cards |
| `ProvenanceLedger` | Sample evidence origins and timestamps | present/stale/unavailable | Table/list; no invented trust score |
| `DocumentationCTA` | Final continuation | primary docs link, secondary source link | Continues trace ending; no pricing |

Do not introduce generic `DashboardCard`, `MetricCard`, `BentoGrid`, `GlowBackground`, `Orb`, or `Marquee` components.

## Asset and provenance policy

The launch artifact requires no photographic, stock, logo-wall, testimonial, or decorative generated imagery.

- The trace, brackets, nodes, diagrams, and state symbols are code-native HTML/CSS/SVG generated from fixture data.
- Do not add a third-party icon package for v0.1. Prefer text actions and the documented project-authored state symbols.
- Archivo and IBM Plex Mono font files require their upstream SIL Open Font License files beside the self-hosted assets. Record upstream release URL, version, retrieval date, file digest, subset operation, and reviewer.
- Sample evidence is authored for Nacre and labeled `Sample run`; it contains no real company, person, credential, endpoint, or customer data.
- Generated media is excluded by default. If later approved, its manifest must record tool/model, generation date, human-authored prompt, edit history, license/terms, output digest, and human originality review. Private reference material may not appear in the prompt or manifest.
- Every asset manifest entry includes `id`, `path`, `kind`, `origin`, `license`, `sourceVersion`, `digest`, `transform`, `sampleLabelRequired`, `reviewer`, and `reviewedAt`.
- Missing license, digest, or reviewer blocks Released status; placeholder booleans do not satisfy provenance.

## Visual acceptance checks

- At first desktop viewport the headline remains primary, one action is highest emphasis, and the live run is visible without pushing below the fold.
- A viewer can trace prompt → plan → tools → evidence → approval without relying on color or animation.
- Approval and completion remain distinct in static grayscale and forced colors.
- The warm-bone surface appears only as evidence, never as arbitrary decoration.
- The trace remains continuous across every breakpoint; retries append and approvals interrupt it according to state.
- No page-level overflow occurs with the hostile fixtures, fallback fonts, or 200% text zoom.
- All named components expose their required states through deterministic fixture data.
- The rendered artifact contains no generic dashboard, bento, orb, glass, glow, grid-background, marquee, or fake-social-proof treatment.

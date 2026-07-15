import type { ArtifactFamily, EvidenceKind } from "@auora/catalog-contracts";

export type ProductLaunchPresetId = "developer-tool" | "ai-workspace" | "mobile-product";
export type ProductLaunchSlotId = "hero" | "proof" | "mechanism" | "recovery" | "cta";
export type ProductLaunchViewport = "narrow" | "medium" | "wide";
export type ProductLaunchMotionRole = "orient" | "explain" | "pace" | "respond";

export interface ProductLaunchArtifactRequest {
  key: string;
  family: ArtifactFamily;
  capability: string;
  required: boolean;
  selectionRule: string;
}

export interface ProductLaunchMotionContract {
  role: ProductLaunchMotionRole;
  trigger: string;
  property: string;
  durationMs: number;
  easing: string;
  interruption: string;
  reducedMotion: string;
}

export interface ProductLaunchSlot {
  id: ProductLaunchSlotId;
  semanticElement: "section" | "aside";
  narrativeJob: string;
  contentBindings: readonly string[];
  composition: {
    pattern: string;
    container: string;
    contrastZone: string;
    entryEdge: string;
    exitEdge: string;
  };
  artifactRequests: readonly ProductLaunchArtifactRequest[];
  motion: ProductLaunchMotionContract;
  evidenceKinds: readonly EvidenceKind[];
}

export interface ProductLaunchResponsiveOrder {
  viewport: ProductLaunchViewport;
  minimumWidthPx: number;
  orderedSlots: readonly ProductLaunchSlotId[];
  columns: number;
  behavior: string;
}

export interface ProductLaunchEvidenceObligation {
  kind: EvidenceKind;
  stage: "candidate" | "release";
  obligation: string;
}

export interface ProductLaunchCollectionDefinition {
  schemaVersion: "2.0";
  id: "product-launch";
  family: "collections";
  status: "draft";
  publishable: false;
  providerNeutral: true;
  assetPolicy: "no-external-assets";
  thesis: string;
  primaryAction: string;
  techniqueFamilies: readonly string[];
  taskSpecificDecisions: readonly string[];
  slots: readonly ProductLaunchSlot[];
  responsiveOrder: readonly ProductLaunchResponsiveOrder[];
  motionSequence: readonly ProductLaunchSlotId[];
  evidenceObligations: readonly ProductLaunchEvidenceObligation[];
}

export const productLaunchCollection = {
  schemaVersion: "2.0",
  id: "product-launch",
  family: "collections",
  status: "draft",
  publishable: false,
  providerNeutral: true,
  assetPolicy: "no-external-assets",
  thesis: "A quiet product argument advances through bounded evidence, then makes recovery visible before asking for commitment.",
  primaryAction: "Begin the product's primary workflow",
  techniqueFamilies: ["boundary-signal", "evidence-relay", "context-handoff", "recovery-memory"],
  taskSpecificDecisions: [
    "The proof region follows the promise immediately so the opening claim never stands alone.",
    "The recovery region is part of the persuasion sequence instead of being hidden in support copy.",
    "Every viewport preserves one semantic reading order while only the visual placement changes.",
    "The final action repeats the hero verb and carries forward the last verified context.",
  ],
  slots: [
    {
      id: "hero",
      semanticElement: "section",
      narrativeJob: "State one product outcome and expose one primary action without competing feature inventory.",
      contentBindings: ["hero.eyebrow", "hero.title", "hero.summary", "hero.primaryAction", "hero.secondaryAction"],
      composition: {
        pattern: "centered-monolith-with-evidence-edge",
        container: "Full-width framed field with a protected reading measure and one cropped product-state edge.",
        contrastZone: "The title and actions occupy a detail-free field with stable text contrast.",
        entryEdge: "A quiet top rule establishes the collection boundary without a decorative entrance.",
        exitEdge: "The lower witness rail names the proof categories continued by the next region.",
      },
      artifactRequests: [
        { key: "hero-section", family: "sections", capability: "opening-value", required: true, selectionRule: "Resolve an original section with one dominant action and a bounded evidence edge." },
        { key: "hero-field", family: "backgrounds", capability: "protected-reading-zone", required: true, selectionRule: "Resolve a quiet field that evacuates detail behind text and controls." },
        { key: "hero-action", family: "components", capability: "stateful-primary-action", required: true, selectionRule: "Resolve an action that communicates pending, success, and recoverable error states." },
        { key: "hero-orientation", family: "motion", capability: "context-orientation", required: false, selectionRule: "Resolve motion only when it explains the handoff from promise to product state." },
      ],
      motion: {
        role: "orient",
        trigger: "The collection becomes ready after content and fonts settle.",
        property: "Reveal the witness rail and product-state edge without moving the primary text block.",
        durationMs: 360,
        easing: "decelerated",
        interruption: "Finish at the nearest readable state when scrolling, focusing, or activating an action.",
        reducedMotion: "Render the complete hero and witness rail in their final positions.",
      },
      evidenceKinds: ["accessibility", "responsive", "reduced-motion", "performance", "originality-visual"],
    },
    {
      id: "proof",
      semanticElement: "section",
      narrativeJob: "Bind each product promise to an inspectable capability or evidence requirement.",
      contentBindings: ["proof.heading", "proof.items"],
      composition: {
        pattern: "modular-runway-with-inset-ledger",
        container: "An ordered evidence ledger whose labels remain adjacent to their explanations.",
        contrastZone: "Evidence text uses the primary reading surface; accent color is reserved for state.",
        entryEdge: "The hero witness rail becomes the proof ledger's first rule.",
        exitEdge: "The final record extends into the mechanism spine to preserve narrative continuity.",
      },
      artifactRequests: [
        { key: "proof-section", family: "sections", capability: "proof-results", required: true, selectionRule: "Resolve an original proof layout that keeps evidence adjacent to each claim." },
        { key: "proof-record", family: "components", capability: "evidence-record", required: true, selectionRule: "Resolve a semantic record that supports labels, explanations, and evidence-needed state." },
        { key: "proof-transition", family: "motion", capability: "evidence-reveal", required: false, selectionRule: "Resolve motion only when it clarifies which record is currently being read." },
      ],
      motion: {
        role: "explain",
        trigger: "A proof record receives focus or crosses the reading threshold.",
        property: "Move one bounded state marker to the active record while the records remain stationary.",
        durationMs: 220,
        easing: "standard",
        interruption: "Retarget the marker immediately when focus or reading position changes.",
        reducedMotion: "Use a static border and text label to identify the active record.",
      },
      evidenceKinds: ["schema", "accessibility", "responsive", "originality-text", "provenance"],
    },
    {
      id: "mechanism",
      semanticElement: "section",
      narrativeJob: "Show the smallest credible sequence from input to useful outcome.",
      contentBindings: ["mechanism.heading", "mechanism.steps"],
      composition: {
        pattern: "offset-spine-with-context-handoffs",
        container: "An ordered process spine with one compact input, decision, and outcome region.",
        contrastZone: "The active step gains edge contrast; inactive steps retain readable body copy.",
        entryEdge: "The proof ledger's last rule becomes the mechanism spine.",
        exitEdge: "The spine terminates in a retained-context marker used by recovery.",
      },
      artifactRequests: [
        { key: "mechanism-section", family: "sections", capability: "mechanism-process", required: true, selectionRule: "Resolve an original ordered process that remains understandable without animation." },
        { key: "mechanism-step", family: "components", capability: "context-handoff", required: true, selectionRule: "Resolve a step primitive that names input, decision, and retained context." },
        { key: "mechanism-pace", family: "motion", capability: "narrative-pace", required: false, selectionRule: "Resolve a pacing behavior that never changes semantic or keyboard order." },
      ],
      motion: {
        role: "pace",
        trigger: "A mechanism step receives focus or becomes the nearest readable step.",
        property: "Transfer the retained-context marker between adjacent steps.",
        durationMs: 280,
        easing: "standard",
        interruption: "Cancel the previous transfer and continue from the marker's current position.",
        reducedMotion: "Show all handoff markers and number the sequence explicitly.",
      },
      evidenceKinds: ["interaction", "accessibility", "responsive", "reduced-motion", "performance"],
    },
    {
      id: "recovery",
      semanticElement: "aside",
      narrativeJob: "Explain what remains safe when the primary workflow is interrupted and how work resumes.",
      contentBindings: ["recovery.heading", "recovery.scenario", "recovery.retainedContext", "recovery.action"],
      composition: {
        pattern: "framed-field-with-recovery-memory",
        container: "A compact aside attached to the mechanism endpoint rather than a detached reassurance card.",
        contrastZone: "Status, retained context, and recovery action remain legible without color dependence.",
        entryEdge: "The mechanism's retained-context marker enters the recovery frame.",
        exitEdge: "A single rule points toward the final action after the recovery path is understood.",
      },
      artifactRequests: [
        { key: "recovery-section", family: "sections", capability: "continuity-recovery", required: true, selectionRule: "Resolve an original recovery block that identifies retained context and next action." },
        { key: "recovery-action", family: "components", capability: "recoverable-action", required: true, selectionRule: "Resolve an action with pending, success, error, and retry behavior." },
        { key: "recovery-response", family: "motion", capability: "interruption-recovery", required: false, selectionRule: "Resolve motion only when it confirms context retention or restoration." },
      ],
      motion: {
        role: "respond",
        trigger: "The recovery action is activated or its state changes.",
        property: "Confirm retained context in text, then update the bounded state marker.",
        durationMs: 140,
        easing: "responsive",
        interruption: "Prevent duplicate activation while preserving a visible retry path.",
        reducedMotion: "Update text and state marker without translation, scale, or looping effects.",
      },
      evidenceKinds: ["interaction", "accessibility", "reduced-motion", "unit", "security"],
    },
    {
      id: "cta",
      semanticElement: "section",
      narrativeJob: "Repeat the primary action after the promise, proof, mechanism, and recovery model are complete.",
      contentBindings: ["cta.heading", "cta.summary", "cta.primaryAction", "cta.assurance"],
      composition: {
        pattern: "split-tempo-commitment-band",
        container: "A full-width closing band with a restrained reading column and one action boundary.",
        contrastZone: "The action sits on the quietest surface in the collection with no competing links.",
        entryEdge: "The recovery rule enters as the action boundary's witness mark.",
        exitEdge: "The final border closes the collection without an infinite marquee or ornamental footer effect.",
      },
      artifactRequests: [
        { key: "cta-section", family: "sections", capability: "conversion-closure", required: true, selectionRule: "Resolve an original closing section with one action and one evidence-bound assurance." },
        { key: "cta-action", family: "components", capability: "stateful-primary-action", required: true, selectionRule: "Resolve the same action behavior used in the hero without duplicating implementation." },
        { key: "cta-field", family: "backgrounds", capability: "quiet-contrast-field", required: false, selectionRule: "Resolve a static field only when it improves closure and text contrast." },
      ],
      motion: {
        role: "respond",
        trigger: "The primary action receives hover, focus, press, pending, success, or error state.",
        property: "Acknowledge state through a bounded edge signal and adjacent status text.",
        durationMs: 140,
        easing: "responsive",
        interruption: "Input state always overrides ambient presentation and pending blocks duplicate activation.",
        reducedMotion: "Preserve state text and border changes while removing edge travel.",
      },
      evidenceKinds: ["interaction", "accessibility", "exact-source", "consumer-compile", "human-approval"],
    },
  ],
  responsiveOrder: [
    {
      viewport: "narrow",
      minimumWidthPx: 0,
      orderedSlots: ["hero", "proof", "mechanism", "recovery", "cta"],
      columns: 1,
      behavior: "Use one semantic column, keep actions at least 44 pixels high, and place recovery directly after the mechanism it protects.",
    },
    {
      viewport: "medium",
      minimumWidthPx: 768,
      orderedSlots: ["hero", "proof", "mechanism", "recovery", "cta"],
      columns: 8,
      behavior: "Let proof records span paired columns while mechanism steps remain an ordered row with no horizontal scrolling.",
    },
    {
      viewport: "wide",
      minimumWidthPx: 1200,
      orderedSlots: ["hero", "proof", "mechanism", "recovery", "cta"],
      columns: 12,
      behavior: "Offset visual regions across twelve columns while preserving the same DOM, heading, focus, and screen-reader order.",
    },
  ],
  motionSequence: ["hero", "proof", "mechanism", "recovery", "cta"],
  evidenceObligations: [
    { kind: "schema", stage: "candidate", obligation: "Validate collection, fixture, parameter, responsive, and content binding data before rendering." },
    { kind: "typecheck", stage: "candidate", obligation: "Compile the composition data with strict TypeScript settings and no unchecked value casts." },
    { kind: "unit", stage: "candidate", obligation: "Test preset resolution, unique slot identifiers, content bindings, and recovery-state behavior." },
    { kind: "interaction", stage: "candidate", obligation: "Verify primary actions, focus changes, interruption, pending state, and retry behavior." },
    { kind: "accessibility", stage: "candidate", obligation: "Verify landmarks, headings, reading order, keyboard use, state announcements, and contrast." },
    { kind: "responsive", stage: "candidate", obligation: "Capture narrow, medium, and wide layouts and prove that semantic order is unchanged." },
    { kind: "reduced-motion", stage: "candidate", obligation: "Render and inspect the explicit static alternative for every motion contract." },
    { kind: "performance", stage: "candidate", obligation: "Measure the resolved collection and confirm that optional effects remain lazy and bounded." },
    { kind: "originality-text", stage: "candidate", obligation: "Run the private numeric text-similarity check without persisting reference excerpts or paths." },
    { kind: "originality-visual", stage: "release", obligation: "Compare rendered evidence against the approved visual benchmark set before release." },
    { kind: "provenance", stage: "release", obligation: "Bind every resolved artifact and asset to verified authorship or rights evidence." },
    { kind: "license", stage: "release", obligation: "Confirm the collection contains only provider-neutral original data and permitted dependencies." },
    { kind: "exact-source", stage: "release", obligation: "Bind the rendered composition, displayed source, and delivered source to one digest." },
    { kind: "consumer-compile", stage: "release", obligation: "Install the resolved collection into clean supported consumer projects and compile each preset." },
    { kind: "security", stage: "release", obligation: "Scan resolved content, parameter values, paths, dependencies, and generated delivery payloads." },
    { kind: "sbom", stage: "release", obligation: "Produce a software bill of materials for the exact resolved delivery graph." },
    { kind: "human-approval", stage: "release", obligation: "Require a named reviewer to approve the rendered collection and its complete evidence bundle." },
  ],
} as const satisfies ProductLaunchCollectionDefinition;

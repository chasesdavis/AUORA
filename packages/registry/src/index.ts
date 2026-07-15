export const libraryFamilies = [
  "Components",
  "Sections",
  "Templates",
  "Motion",
  "Mobile",
  "Backgrounds",
  "Agent kits",
] as const;

export type LibraryFamily = (typeof libraryFamilies)[number];
export type RegistryItemType = "registry:component" | "registry:block";
export type RegistryFileType = "registry:component" | "registry:file";

export interface DeliveryFile {
  source: string;
  target: string;
  fileType: RegistryFileType;
  mediaType: "text/typescript-jsx" | "text/css" | "application/json";
  shared?: boolean;
}

export interface ShadcnDelivery {
  kind: "shadcn";
  registryType: RegistryItemType;
  dependencies: string[];
  files: DeliveryFile[];
}

export interface DirectDelivery {
  kind: "direct";
  files: DeliveryFile[];
}

export type PublicDelivery = ShadcnDelivery | DirectDelivery;

export interface PublicLibraryItem {
  slug: string;
  title: string;
  description: string;
  family: LibraryFamily;
  version: string;
  license: "MIT";
  maturity: "ready" | "preview" | "lab";
  tags: string[];
  docsPath: string;
  sourcePath: string;
  accessibilityNotes: string[];
  stateNotes: string[];
  delivery: PublicDelivery;
  exportName?: string;
  usage?: string;
  anatomy?: { root: string; parts: string[] };
  verification?: {
    previewIdentity: "exact-source" | "proxy";
    install: "verified" | "pending" | "blocked";
    accessibility: "verified" | "pending" | "blocked";
    provenance: "approved" | "pending-human-review" | "blocked";
    checks: string[];
  };
}

const tsxFile = (source: string, target: string): DeliveryFile => ({
  source,
  target,
  fileType: "registry:component",
  mediaType: "text/typescript-jsx",
});

const directFile = (
  source: string,
  target: string,
  mediaType: "text/css" | "application/json",
): DeliveryFile => ({ source, target, fileType: "registry:file", mediaType });

const sharedCssFile = (source: string, target: string): DeliveryFile => ({
  source,
  target,
  fileType: "registry:file",
  mediaType: "text/css",
  shared: true,
});

const shadcn = (
  registryType: RegistryItemType,
  source: string,
  target: string,
): ShadcnDelivery => ({
  kind: "shadcn",
  registryType,
  dependencies: [],
  files: [tsxFile(source, target)],
});

export const registryItems: PublicLibraryItem[] = [
  {
    slug: "signal-table",
    title: "Signal Table",
    description:
      "A dense evidence table with sortable signals, compact trends, and resilient row states.",
    family: "Components",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["React", "TypeScript", "Data display"],
    docsPath: "/product/signal-table",
    sourcePath: "packages/registry/components/signal-table.tsx",
    accessibilityNotes: [
      "Uses a native table, caption, row headers, and a named sort control.",
      "Trend values have a text alternative and status never relies on color alone.",
    ],
    stateNotes: ["Supports active, watch, and paused row states plus ascending and descending order."],
    delivery: shadcn(
      "registry:component",
      "components/signal-table.tsx",
      "components/auora/signal-table.tsx",
    ),
  },
  {
    slug: "brief-prism",
    title: "Brief Prism",
    description:
      "A compact inspector that turns Brief, Intent, Artifact, and Evidence into one navigable decision surface.",
    family: "Components",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["React", "Decision UI", "Tabs"],
    docsPath: "/product/brief-prism",
    sourcePath: "packages/registry/components/brief-prism.tsx",
    accessibilityNotes: [
      "Implements arrow-key tab navigation with associated tab panels.",
      "Stage status is written in text and focus remains visible.",
    ],
    stateNotes: ["Supports complete, current, and queued stages with a controlled initial stage."],
    delivery: shadcn(
      "registry:component",
      "components/brief-prism.tsx",
      "components/auora/brief-prism.tsx",
    ),
  },
  {
    slug: "evidence-pulse",
    title: "Evidence Pulse",
    description:
      "A release-confidence readout that pairs a measured score with the exact evidence still required.",
    family: "Components",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["React", "Status", "Release evidence"],
    docsPath: "/product/evidence-pulse",
    sourcePath: "packages/registry/components/evidence-pulse.tsx",
    accessibilityNotes: [
      "Uses a native progress element and a labeled evidence checklist.",
      "Ready, missing, and blocked states include visible text labels.",
    ],
    stateNotes: ["Represents ready, missing, and blocked evidence without hiding incomplete records."],
    delivery: shadcn(
      "registry:component",
      "components/evidence-pulse.tsx",
      "components/auora/evidence-pulse.tsx",
    ),
  },
  {
    slug: "editorial-proof",
    title: "Editorial Proof",
    description:
      "An evidence section that moves from human context to a measurable result without card-grid rhythm.",
    family: "Sections",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["React", "Responsive", "Editorial"],
    docsPath: "/product/editorial-proof",
    sourcePath: "packages/registry/components/editorial-proof.tsx",
    accessibilityNotes: [
      "Uses a labeled section, definition list, descriptive link, and semantic heading order.",
      "The layout preserves reading order when its columns collapse.",
    ],
    stateNotes: ["Static evidence state remains usable without JavaScript or motion."],
    delivery: shadcn(
      "registry:block",
      "components/editorial-proof.tsx",
      "components/auora/editorial-proof.tsx",
    ),
  },
  {
    slug: "decision-ledger",
    title: "Decision Ledger",
    description:
      "A ruled narrative section that binds each design decision to its reason, consequence, and evidence status.",
    family: "Sections",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["React", "Decision history", "Responsive"],
    docsPath: "/product/decision-ledger",
    sourcePath: "packages/registry/sections/decision-ledger.tsx",
    accessibilityNotes: [
      "Renders ledger entries as an ordered list with plain-language status.",
      "Decorative sequence marks are hidden from assistive technology.",
    ],
    stateNotes: ["Supports accepted, testing, and reconsider states for every decision."],
    delivery: shadcn(
      "registry:block",
      "sections/decision-ledger.tsx",
      "components/auora/decision-ledger.tsx",
    ),
  },
  {
    slug: "handoff-runway",
    title: "Handoff Runway",
    description:
      "A section-level release runway that makes Brief → Intent → Artifact → Evidence progress explicit.",
    family: "Sections",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["React", "Workflow", "Release status"],
    docsPath: "/product/handoff-runway",
    sourcePath: "packages/registry/sections/handoff-runway.tsx",
    accessibilityNotes: [
      "Uses an ordered list and exposes the current step with aria-current.",
      "Status labels remain readable when the horizontal runway wraps.",
    ],
    stateNotes: ["Each stage can be complete, current, or queued; one recovery note may remain visible."],
    delivery: shadcn(
      "registry:block",
      "sections/handoff-runway.tsx",
      "components/auora/handoff-runway.tsx",
    ),
  },
  {
    slug: "release-observatory",
    title: "Release Observatory",
    description:
      "A complete application shell for reviewing an artifact beside its brief, constraints, and evidence trail.",
    family: "Templates",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["React", "Application shell", "Evaluation"],
    docsPath: "/product/release-observatory",
    sourcePath: "packages/registry/templates/release-observatory.tsx",
    accessibilityNotes: [
      "Provides named navigation, main, complementary, and status regions.",
      "Dense evidence lists collapse into semantic document order at narrow widths.",
    ],
    stateNotes: ["Includes ready, attention, and not-run evidence states without inventing missing scores."],
    delivery: shadcn(
      "registry:block",
      "templates/release-observatory.tsx",
      "components/auora/release-observatory.tsx",
    ),
  },
  {
    slug: "field-notes-brief",
    title: "Field Notes Brief",
    description:
      "A research-project template that turns observations into a bounded brief and a traceable release plan.",
    family: "Templates",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["React", "Research", "Project brief"],
    docsPath: "/product/field-notes-brief",
    sourcePath: "packages/registry/templates/field-notes-brief.tsx",
    accessibilityNotes: [
      "Uses a logical heading tree and descriptive source links.",
      "The source register remains a list rather than a visually encoded diagram.",
    ],
    stateNotes: ["Supports captured, unresolved, and verified source entries plus a documented next action."],
    delivery: shadcn(
      "registry:block",
      "templates/field-notes-brief.tsx",
      "components/auora/field-notes-brief.tsx",
    ),
  },
  {
    slug: "pocket-evidence-flow",
    title: "Pocket Evidence Flow",
    description:
      "A compact mobile capture flow that preserves a local observation through review, sync failure, and recovery.",
    family: "Mobile",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["React", "Mobile flow", "Offline recovery"],
    docsPath: "/product/pocket-evidence-flow",
    sourcePath: "packages/registry/mobile/pocket-evidence-flow.tsx",
    accessibilityNotes: [
      "Keeps a visible heading and status message on every screen.",
      "Back and primary actions are named buttons with forty-four-pixel minimum targets.",
    ],
    stateNotes: ["Implements capture, review, syncing, failure, and recovered states while retaining the draft."],
    delivery: shadcn(
      "registry:block",
      "mobile/pocket-evidence-flow.tsx",
      "components/auora/pocket-evidence-flow.tsx",
    ),
  },
  {
    slug: "handoff-compass",
    title: "Handoff Compass",
    description:
      "A mobile handoff sequence that asks for one decision at a time and keeps unresolved constraints in view.",
    family: "Mobile",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["React", "Mobile flow", "Handoff"],
    docsPath: "/product/handoff-compass",
    sourcePath: "packages/registry/mobile/handoff-compass.tsx",
    accessibilityNotes: [
      "Uses a named progress indicator and a fieldset for each decision.",
      "Validation is announced in a live status region and focus is never moved unexpectedly.",
    ],
    stateNotes: ["Supports deciding, validation error, saved, and final handoff states."],
    delivery: shadcn(
      "registry:block",
      "mobile/handoff-compass.tsx",
      "components/auora/handoff-compass.tsx",
    ),
  },
  {
    slug: "signal-weave",
    title: "Signal Weave",
    description:
      "A content-safe CSS atmosphere where measured signal bands cross a quiet editorial field.",
    family: "Backgrounds",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["CSS", "Background", "Reduced motion"],
    docsPath: "/product/signal-weave",
    sourcePath: "packages/registry/backgrounds/signal-weave.css",
    accessibilityNotes: [
      "Leaves the center-left reading zone quiet and never carries semantic information.",
      "Stops all atmospheric movement under prefers-reduced-motion.",
    ],
    stateNotes: ["Provides still, animated, and high-contrast class variants."],
    delivery: {
      kind: "direct",
      files: [directFile("backgrounds/signal-weave.css", "styles/auora/signal-weave.css", "text/css")],
    },
  },
  {
    slug: "evidence-topography",
    title: "Evidence Topography",
    description:
      "A CSS contour field that concentrates detail at the edges and reserves a stable proof-reading zone.",
    family: "Backgrounds",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["CSS", "Background", "Content safe"],
    docsPath: "/product/evidence-topography",
    sourcePath: "packages/registry/backgrounds/evidence-topography.css",
    accessibilityNotes: [
      "Maintains a predictable low-detail content zone and supports forced-colors fallback.",
      "Animation is optional and disabled for reduced motion.",
    ],
    stateNotes: ["Provides light, dark, animated, and reduced-motion behavior."],
    delivery: {
      kind: "direct",
      files: [
        directFile(
          "backgrounds/evidence-topography.css",
          "styles/auora/evidence-topography.css",
          "text/css",
        ),
      ],
    },
  },
  {
    slug: "brief-to-evidence-agent",
    title: "Brief to Evidence Agent",
    description:
      "A machine-readable agent workflow that converts a bounded brief into an artifact and an honest evidence ledger.",
    family: "Agent kits",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["JSON", "Agent workflow", "Evidence"],
    docsPath: "/product/brief-to-evidence-agent",
    sourcePath: "packages/registry/agent-kits/brief-to-evidence-agent.json",
    accessibilityNotes: [
      "Requires generated interfaces to name semantic structure, keyboard behavior, and reduced motion.",
    ],
    stateNotes: ["Models draft, evaluated, blocked, and ready handoff states without overstating verification."],
    delivery: {
      kind: "direct",
      files: [
        directFile(
          "agent-kits/brief-to-evidence-agent.json",
          "agents/auora/brief-to-evidence-agent.json",
          "application/json",
        ),
      ],
    },
  },
  {
    slug: "artifact-review-agent",
    title: "Artifact Review Agent",
    description:
      "A machine-readable review loop that diagnoses one weak axis, requests repair, and records unresolved evidence.",
    family: "Agent kits",
    version: "1.0.0",
    license: "MIT",
    maturity: "ready",
    tags: ["JSON", "Agent workflow", "Quality review"],
    docsPath: "/product/artifact-review-agent",
    sourcePath: "packages/registry/agent-kits/artifact-review-agent.json",
    accessibilityNotes: [
      "Treats accessibility and input resilience as hard gates rather than optional score bonuses.",
    ],
    stateNotes: ["Models inspect, diagnose, repair, verify, and blocked review states with a three-pass limit."],
    delivery: {
      kind: "direct",
      files: [
        directFile(
          "agent-kits/artifact-review-agent.json",
          "agents/auora/artifact-review-agent.json",
          "application/json",
        ),
      ],
    },
  },
];

function shadcnPackItem({
  slug,
  title,
  description,
  family,
  tags,
  source,
  target,
  registryType = "registry:component",
  accessibility,
  states,
}: {
  slug: string;
  title: string;
  description: string;
  family: LibraryFamily;
  tags: string[];
  source: string;
  target: string;
  registryType?: RegistryItemType;
  accessibility: string;
  states: string;
}): PublicLibraryItem {
  return {
    slug,
    title,
    description,
    family,
    version: "1.0.0",
    license: "MIT",
    maturity: "preview",
    tags,
    docsPath: `/product/${slug}`,
    sourcePath: `packages/registry/${source}`,
    accessibilityNotes: [accessibility, "Uses visible focus and preserves a semantic reading order at narrow widths."],
    stateNotes: [states],
    delivery: shadcn(registryType, source, target),
  };
}

const foundationSource = "components/foundation.tsx";
const foundationTarget = "components/auora/foundation.tsx";
const sectionSource = "sections/launch-sections.tsx";
const sectionTarget = "components/auora/launch-sections.tsx";
const templateSource = "templates/product-templates.tsx";
const templateTarget = "components/auora/product-templates.tsx";
const motionSource = "motion/motion-primitives.tsx";
const motionTarget = "components/auora/motion-primitives.tsx";
const mobileSource = "mobile/mobile-flows.tsx";
const mobileTarget = "components/auora/mobile-flows.tsx";

registryItems.push(
  shadcnPackItem({ slug: "action-button", title: "Action button", description: "A direct action control with busy, disabled, hover, and focus behavior that does not shift its label.", family: "Components", tags: ["React", "Actions", "Forms"], source: foundationSource, target: foundationTarget, accessibility: "Announces working state in text and keeps disabled behavior native.", states: "Supports default, hover, focus-visible, busy, and disabled states." }),
  shadcnPackItem({ slug: "command-menu", title: "Command menu", description: "A keyboard-first command surface for searching actions and navigating product workflows.", family: "Components", tags: ["React", "Navigation", "Keyboard"], source: foundationSource, target: foundationTarget, accessibility: "Uses a named dialog, labeled search field, buttons, and written keyboard guidance.", states: "Supports query, active item, empty result, selection, and dismissal states." }),
  shadcnPackItem({ slug: "data-table", title: "Data table", description: "A resilient tabular surface with a caption, row headers, horizontal overflow, and stable hover feedback.", family: "Components", tags: ["React", "Data display", "Table"], source: foundationSource, target: foundationTarget, accessibility: "Uses native table semantics, a caption, column headers, and row headers.", states: "Supports populated, empty, hover, and narrow overflow behavior." }),
  shadcnPackItem({ slug: "confirm-dialog", title: "Confirm dialog", description: "A focused confirmation surface that preserves context and exposes a clear cancel path.", family: "Components", tags: ["React", "Overlay", "Dialog"], source: foundationSource, target: foundationTarget, accessibility: "Uses dialog naming and description relationships with native buttons.", states: "Supports open, cancel, confirm, and closed states." }),
  shadcnPackItem({ slug: "event-timeline", title: "Event timeline", description: "A chronological activity list that remains readable without relying on its connecting line.", family: "Components", tags: ["React", "Data display", "Timeline"], source: foundationSource, target: foundationTarget, accessibility: "Renders events as an ordered list with real time elements and decorative markers hidden.", states: "Supports dense and sparse histories with a stable document order." }),
  shadcnPackItem({ slug: "file-drop", title: "File drop", description: "A file-input surface with a complete selected state and a native keyboard-accessible control.", family: "Components", tags: ["React", "Forms", "Upload"], source: foundationSource, target: foundationTarget, accessibility: "Keeps a native file input and a visible label instead of simulating upload with a div.", states: "Supports idle, focus, selected, and ready-to-upload states." }),
  shadcnPackItem({ slug: "navigation-rail", title: "Navigation rail", description: "A compact vertical navigation model with explicit current-page state and flexible icon slots.", family: "Components", tags: ["React", "Navigation", "Layout"], source: foundationSource, target: foundationTarget, accessibility: "Uses a named navigation region and aria-current for the active destination.", states: "Supports default, hover, focus-visible, and current-page states." }),
  shadcnPackItem({ slug: "empty-state", title: "Empty state", description: "A quiet recovery surface that explains what is missing and leaves room for one next action.", family: "Components", tags: ["React", "Feedback", "Empty"], source: foundationSource, target: foundationTarget, accessibility: "Uses a labeled section and does not make its decorative mark part of the message.", states: "Supports informational, filtered-empty, and actionable variants." }),
  shadcnPackItem({ slug: "notice-stack", title: "Notice stack", description: "A dismissible status stack with plain-language tone and compact secondary detail.", family: "Components", tags: ["React", "Feedback", "Notifications"], source: foundationSource, target: foundationTarget, accessibility: "Uses status regions and descriptive dismiss labels; tone never relies on color alone.", states: "Supports neutral, success, warning, error, and dismissed states." }),
  shadcnPackItem({ slug: "field-group", title: "Field group", description: "A semantic form group that keeps its label, help, validation, and input content together.", family: "Components", tags: ["React", "Forms", "Validation"], source: foundationSource, target: foundationTarget, accessibility: "Uses fieldset and legend semantics with alert behavior for validation failures.", states: "Supports help, error, valid, disabled, and nested-control states." }),

  shadcnPackItem({ slug: "product-hero", title: "Product hero", description: "A split-tempo product opening that pairs one clear promise with a large implementation-ready preview.", family: "Sections", tags: ["React", "Hero", "Product"], source: sectionSource, target: sectionTarget, registryType: "registry:block", accessibility: "Keeps one heading, direct actions, and a reading order that survives column collapse.", states: "Supports single or dual actions and preview content of variable height." }),
  shadcnPackItem({ slug: "feature-rail", title: "Feature rail", description: "A ruled capability sequence that connects every product claim to an observable proof point.", family: "Sections", tags: ["React", "Features", "Evidence"], source: sectionSource, target: sectionTarget, registryType: "registry:block", accessibility: "Uses an ordered list and keeps the proof adjacent in the semantic sequence.", states: "Supports short and long lists without changing its reading model." }),
  shadcnPackItem({ slug: "testimonial-statement", title: "Testimonial statement", description: "A single high-emphasis quotation with restrained attribution and optional supporting context.", family: "Sections", tags: ["React", "Testimonial", "Editorial"], source: sectionSource, target: sectionTarget, registryType: "registry:block", accessibility: "Uses figure, blockquote, and figcaption elements with plain attribution.", states: "Static content remains complete without motion or client JavaScript." }),
  shadcnPackItem({ slug: "faq-list", title: "FAQ list", description: "A native disclosure section for answering objections without introducing a custom accordion runtime.", family: "Sections", tags: ["React", "FAQ", "Disclosure"], source: sectionSource, target: sectionTarget, registryType: "registry:block", accessibility: "Uses native details and summary elements with visible keyboard focus.", states: "Supports open, closed, focus, and long-answer states." }),
  shadcnPackItem({ slug: "integration-band", title: "Integration band", description: "A compact compatibility section that explains what each integration contributes instead of showing logos alone.", family: "Sections", tags: ["React", "Integrations", "Compatibility"], source: sectionSource, target: sectionTarget, registryType: "registry:block", accessibility: "Uses a heading and descriptive list so brand marks are never the only content.", states: "Supports two to eight integrations across narrow and wide layouts." }),
  shadcnPackItem({ slug: "closing-action", title: "Closing action", description: "A decisive final section with one outcome, one action, and space for a practical qualification.", family: "Sections", tags: ["React", "CTA", "Conversion"], source: sectionSource, target: sectionTarget, registryType: "registry:block", accessibility: "Keeps the section heading, description, action, and qualification in document order.", states: "Supports link or button actions and optional completion notes." }),

  shadcnPackItem({ slug: "developer-product", title: "Developer product", description: "A complete developer-tool landing template with product preview, code proof, resources, and contribution path.", family: "Templates", tags: ["React", "Developer tool", "Landing page"], source: templateSource, target: templateTarget, registryType: "registry:block", accessibility: "Uses named navigation, main content, headings, links, and a logical mobile collapse.", states: "Supports variable preview, code, navigation, and resource content." }),
  shadcnPackItem({ slug: "documentation-portal", title: "Documentation portal", description: "A three-column documentation template with search, chapter navigation, readable content, and page outline.", family: "Templates", tags: ["React", "Documentation", "Content"], source: templateSource, target: templateTarget, registryType: "registry:block", accessibility: "Uses named documentation navigation, skip destination, and semantic article content.", states: "Supports active chapter, search, long content, and responsive sidebar collapse." }),
  shadcnPackItem({ slug: "product-launch", title: "Product launch", description: "A complete launch template with a focused first viewport, proof, media, and varied narrative sections.", family: "Templates", tags: ["React", "Marketing", "Launch"], source: templateSource, target: templateTarget, registryType: "registry:block", accessibility: "Keeps narrative and media in a stable reading order with one primary action.", states: "Supports flexible proof and narrative sections without repeated card grids." }),

  shadcnPackItem({ slug: "presence", title: "Presence", description: "A compact show-and-hide transition that preserves semantic content and disables movement for reduced motion.", family: "Motion", tags: ["React", "Motion", "State"], source: motionSource, target: motionTarget, accessibility: "Marks hidden content unavailable while keeping the transition purely presentational.", states: "Supports entering, present, exiting, hidden, and reduced-motion states." }),
  shadcnPackItem({ slug: "text-reveal", title: "Text reveal", description: "A staggered text entrance with an intact accessible label and a static reduced-motion result.", family: "Motion", tags: ["React", "Motion", "Typography"], source: motionSource, target: motionTarget, accessibility: "Exposes one complete accessible label while hiding animated characters from assistive technology.", states: "Supports initial, revealed, delayed, and reduced-motion states." }),
  shadcnPackItem({ slug: "scroll-progress", title: "Scroll progress", description: "A document progress indicator driven by passive scroll and resize events.", family: "Motion", tags: ["React", "Motion", "Scroll"], source: motionSource, target: motionTarget, accessibility: "Uses progressbar semantics with current, minimum, and maximum values.", states: "Supports top, intermediate, complete, resize, and zero-scroll states." }),
  shadcnPackItem({ slug: "number-ticker", title: "Number ticker", description: "A requestAnimationFrame number transition with a stable accessible final value.", family: "Motion", tags: ["React", "Motion", "Data"], source: motionSource, target: motionTarget, accessibility: "Labels the animated value with its final formatted result.", states: "Supports increasing, decreasing, formatter, interruption, and reduced-motion states." }),
  shadcnPackItem({ slug: "stagger-list", title: "Stagger list", description: "An intersection-driven list entrance that reveals existing semantic list items without changing their order.", family: "Motion", tags: ["React", "Motion", "List"], source: motionSource, target: motionTarget, accessibility: "Keeps a native list in the document and limits animation to presentation.", states: "Supports before-view, entering, visible, disconnected, and reduced-motion states." }),
  shadcnPackItem({ slug: "focus-spotlight", title: "Focus spotlight", description: "A restrained pointer-responsive light field for emphasizing one bounded interactive specimen.", family: "Motion", tags: ["React", "Motion", "Pointer"], source: motionSource, target: motionTarget, accessibility: "Does not carry content or change keyboard behavior; children remain fully semantic.", states: "Supports pointer response, static keyboard use, and no-information-loss fallback." }),

  shadcnPackItem({ slug: "onboarding-flow", title: "Onboarding flow", description: "A three-step mobile setup flow that explains each decision and exposes progress without trapping the user.", family: "Mobile", tags: ["React", "Mobile flow", "Onboarding"], source: mobileSource, target: mobileTarget, registryType: "registry:block", accessibility: "Uses a named section, real progress text, headings, and forty-four-pixel actions.", states: "Supports first, intermediate, back, complete, and reduced-motion states." }),
  shadcnPackItem({ slug: "mobile-library-search", title: "Mobile library search", description: "A touch-first artifact search flow with filtering, selection, and a complete empty result.", family: "Mobile", tags: ["React", "Mobile flow", "Search"], source: mobileSource, target: mobileTarget, registryType: "registry:block", accessibility: "Uses a labeled search input, real buttons, pressed state, and semantic results list.", states: "Supports query, result, selection, filtered-empty, and cleared states." }),
  shadcnPackItem({ slug: "offline-queue-flow", title: "Offline queue flow", description: "A mobile recovery flow that keeps local changes visible through retry, failure, and success.", family: "Mobile", tags: ["React", "Mobile flow", "Offline"], source: mobileSource, target: mobileTarget, registryType: "registry:block", accessibility: "Announces sync state changes and never removes queued context on failure.", states: "Supports offline, syncing, retry error, preserved queue, and complete states." }),

  {
    slug: "quiet-grid", title: "Quiet grid", description: "A low-contrast CSS grid with a protected central reading field and edge fade.", family: "Backgrounds", version: "1.0.0", license: "MIT", maturity: "preview", tags: ["CSS", "Background", "Grid"], docsPath: "/product/quiet-grid", sourcePath: "packages/registry/backgrounds/foundation-fields.css", accessibilityNotes: ["Keeps detail outside the primary reading zone and carries no semantic information."], stateNotes: ["Supports custom field color, forced colors, and static rendering."], delivery: { kind: "direct", files: [directFile("backgrounds/foundation-fields.css", "styles/auora/foundation-fields.css", "text/css")] },
  },
  {
    slug: "dot-field", title: "Dot field", description: "A restrained dot texture with a soft low-detail content zone in the middle of the canvas.", family: "Backgrounds", version: "1.0.0", license: "MIT", maturity: "preview", tags: ["CSS", "Background", "Texture"], docsPath: "/product/dot-field", sourcePath: "packages/registry/backgrounds/foundation-fields.css", accessibilityNotes: ["Preserves a quiet content region and removes texture under forced-colors mode."], stateNotes: ["Supports light and dark field colors without motion."], delivery: { kind: "direct", files: [directFile("backgrounds/foundation-fields.css", "styles/auora/foundation-fields.css", "text/css")] },
  },
  {
    slug: "horizon-lines", title: "Horizon lines", description: "A perspective line field that reserves the upper canvas for readable content.", family: "Backgrounds", version: "1.0.0", license: "MIT", maturity: "preview", tags: ["CSS", "Background", "Perspective"], docsPath: "/product/horizon-lines", sourcePath: "packages/registry/backgrounds/foundation-fields.css", accessibilityNotes: ["Confines detail below the content horizon and removes it in forced-colors mode."], stateNotes: ["Uses a static treatment with configurable field color."], delivery: { kind: "direct", files: [directFile("backgrounds/foundation-fields.css", "styles/auora/foundation-fields.css", "text/css")] },
  },
  {
    slug: "paper-noise", title: "Paper noise", description: "A quiet paper-like CSS texture with a slow light pass and complete reduced-motion fallback.", family: "Backgrounds", version: "1.0.0", license: "MIT", maturity: "preview", tags: ["CSS", "Background", "Material"], docsPath: "/product/paper-noise", sourcePath: "packages/registry/backgrounds/foundation-fields.css", accessibilityNotes: ["Keeps contrast predictable and stops the light pass for reduced motion."], stateNotes: ["Supports animated, reduced-motion, and forced-colors behavior."], delivery: { kind: "direct", files: [directFile("backgrounds/foundation-fields.css", "styles/auora/foundation-fields.css", "text/css")] },
  },
  {
    slug: "variant-critic-agent", title: "Variant critic agent", description: "A machine-readable pairwise review workflow that preserves evidence across multiple design dimensions.", family: "Agent kits", version: "1.0.0", license: "MIT", maturity: "preview", tags: ["JSON", "Agent workflow", "Comparison"], docsPath: "/product/variant-critic-agent", sourcePath: "packages/registry/agent-kits/variant-critic-agent.json", accessibilityNotes: ["Treats accessibility and rendered evidence as hard gates in every comparison."], stateNotes: ["Models validate, inspect, compare, recommend, and blocked states."], delivery: { kind: "direct", files: [directFile("agent-kits/variant-critic-agent.json", "agents/auora/variant-critic-agent.json", "application/json")] },
  },
  {
    slug: "interface-repair-agent", title: "Interface repair agent", description: "A focused repair workflow that changes one design axis and verifies every affected contract.", family: "Agent kits", version: "1.0.0", license: "MIT", maturity: "preview", tags: ["JSON", "Agent workflow", "Repair"], docsPath: "/product/interface-repair-agent", sourcePath: "packages/registry/agent-kits/interface-repair-agent.json", accessibilityNotes: ["Requires keyboard, responsive, and regression evidence before a repair can pass."], stateNotes: ["Models scope, repair, verification, record, and unresolved states."], delivery: { kind: "direct", files: [directFile("agent-kits/interface-repair-agent.json", "agents/auora/interface-repair-agent.json", "application/json")] },
  },
);

const auditedLabSlugs = new Set([
  "command-menu",
  "confirm-dialog",
  "file-drop",
  "notice-stack",
  "field-group",
  "field-notes-brief",
  "documentation-portal",
  "presence",
  "onboarding-flow",
  "mobile-library-search",
  "quiet-grid",
  "dot-field",
  "horizon-lines",
  "paper-noise",
  "variant-critic-agent",
  "interface-repair-agent",
]);

for (const item of registryItems) {
  item.maturity = auditedLabSlugs.has(item.slug) ? "lab" : "preview";
}

function flagshipItem({
  slug,
  title,
  description,
  family,
  exportName,
  tags,
  accessibility,
  states,
  parts,
  usage,
}: {
  slug: string;
  title: string;
  description: string;
  family: LibraryFamily;
  exportName: string;
  tags: string[];
  accessibility: string[];
  states: string[];
  parts: string[];
  usage: string;
}): PublicLibraryItem {
  const componentSource = `components/flagship/${slug}.tsx`;
  return {
    slug,
    title,
    description,
    family,
    version: "0.9.0",
    license: "MIT",
    maturity: "preview",
    tags: ["Flagship", ...tags],
    docsPath: `/product/${slug}`,
    sourcePath: `packages/registry/${componentSource}`,
    accessibilityNotes: accessibility,
    stateNotes: states,
    exportName,
    usage,
    anatomy: { root: exportName, parts },
    verification: {
      previewIdentity: "exact-source",
      install: "pending",
      accessibility: "pending",
      provenance: "pending-human-review",
      checks: ["Dedicated preview entry", "Non-colliding local target", "Clean local extraction compile", "Exact-source storefront fixture", "Reduced-motion fallback", "V2 release authorization pending"],
    },
    delivery: {
      kind: "shadcn",
      registryType: family === "Components" ? "registry:component" : "registry:block",
      dependencies: [],
      files: [
        tsxFile(componentSource, `components/auora/${slug}.tsx`),
        sharedCssFile("components/flagship/flagship.module.css", "components/auora/flagship.module.css"),
      ],
    },
  };
}

registryItems.push(
  flagshipItem({
    slug: "state-morph-action",
    title: "State Morph Action",
    description: "A spatially stable action that makes progress, outcome, and recovery legible without decorative spectacle.",
    family: "Components",
    exportName: "StateMorphAction",
    tags: ["React", "Actions", "Progress"],
    accessibility: ["Preserves a stable accessible label, exposes busy state, and uses native button behavior.", "A text receipt announces the outcome without relying on perimeter motion."],
    states: ["Idle, busy determinate, success, warning, error, disabled, and reduced-motion states.", "Progress remains bounded from zero to one hundred and the control does not shift surrounding layout."],
    parts: ["Action root", "State label", "Optional icon", "Perimeter progress", "Outcome receipt"],
    usage: `import { StateMorphAction } from "@/components/auora/state-morph-action";\n\nexport function Example() {\n  return <StateMorphAction status="busy" progress={64}>Prepare release</StateMorphAction>;\n}`,
  }),
  flagshipItem({
    slug: "validation-relay",
    title: "Validation Relay",
    description: "A field contract that keeps local, dependent, remote, and recovery checks in one understandable sequence.",
    family: "Components",
    exportName: "ValidationRelay",
    tags: ["React", "Forms", "Validation"],
    accessibility: ["Uses a native labeled input with described error text and a written validation sequence.", "Checking, passed, waiting, and failed states never depend on color alone."],
    states: ["Empty, focused, local invalid, dependency blocked, checking, valid, conflict, offline, and disabled states.", "Validation announcements remain adjacent to the field that owns them."],
    parts: ["Label", "Native input", "Relay stages", "State marker", "Recovery message"],
    usage: `import { ValidationRelay } from "@/components/auora/validation-relay";\n\nconst stages = [{ id: "format", label: "Format", state: "passed" as const }];\nexport function Example() {\n  return <ValidationRelay label="Workspace handle" stages={stages} />;\n}`,
  }),
  flagshipItem({
    slug: "decision-dialog",
    title: "Decision Dialog",
    description: "A consequence-first confirmation surface that preserves context, supports failure, and returns focus safely.",
    family: "Components",
    exportName: "DecisionDialog",
    tags: ["React", "Dialog", "Consequence"],
    accessibility: ["Uses the native modal dialog top layer, labeled title and description, Escape handling, and trigger focus restoration.", "High-consequence dismissal requires an explicit action; async failures remain in the dialog."],
    states: ["Closed, open, low-to-high consequence, pending, failed, completed, canceled, and reduced-motion states.", "Controlled and uncontrolled open state share the same interaction contract."],
    parts: ["Trigger", "Modal surface", "Consequence signal", "Impact ledger", "Cancel action", "Confirm action", "Failure receipt"],
    usage: `import { DecisionDialog } from "@/components/auora/decision-dialog";\n\nexport function Example() {\n  return <DecisionDialog trigger="Archive release" title="Archive this release?" description="The public URL will stop resolving." consequences={[{ label: "Recovery", value: "Available for 30 days" }]} />;\n}`,
  }),
  flagshipItem({
    slug: "intent-command",
    title: "Intent Command",
    description: "A keyboard-first command surface that explains why each action is available, recommended, or blocked.",
    family: "Components",
    exportName: "IntentCommand",
    tags: ["React", "Command", "Keyboard"],
    accessibility: ["Implements dialog, combobox, listbox, active-descendant, Arrow, Home, End, Enter, Escape, and focus-return behavior.", "Unavailable results remain discoverable and include a written reason."],
    states: ["Closed, querying, grouped, active, empty, unavailable, selected, and reduced-motion states.", "Command or Control K opens the same exact-source dialog shown in the preview."],
    parts: ["Trigger", "Dialog", "Search combobox", "Reason line", "Result groups", "Active option", "Shortcut"],
    usage: `import { IntentCommand } from "@/components/auora/intent-command";\n\nconst actions = [{ id: "release", label: "Prepare release", description: "Run verified gates" }];\nexport function Example() {\n  return <IntentCommand actions={actions} />;\n}`,
  }),
  flagshipItem({
    slug: "recovery-notice-queue",
    title: "Recovery Notice Queue",
    description: "A feedback queue that distinguishes transient confirmation, undo, retry, and durable work.",
    family: "Components",
    exportName: "RecoveryNoticeQueue",
    tags: ["React", "Feedback", "Recovery"],
    accessibility: ["Uses status for routine events and alert only for retryable failures.", "Dismiss and recovery controls retain descriptive names and remain keyboard reachable."],
    states: ["Queued, visible, grouped, undo, retry, durable, dismissed, and reduced-motion states.", "Persistence is expressed through structure and language rather than position or color alone."],
    parts: ["Queue", "Persistence marker", "Notice copy", "Recovery action", "Dismiss action", "Time receipt"],
    usage: `import { RecoveryNoticeQueue } from "@/components/auora/recovery-notice-queue";\n\nconst notices = [{ id: "1", title: "Draft preserved", detail: "Retry when the connection returns.", kind: "retry" as const }];\nexport function Example() { return <RecoveryNoticeQueue notices={notices} />; }`,
  }),
  flagshipItem({
    slug: "recovery-dropzone",
    title: "Recovery Dropzone",
    description: "A file queue that preserves validation, transfer, processing, failure, and recovery as distinct states.",
    family: "Components",
    exportName: "RecoveryDropzone",
    tags: ["React", "Upload", "Recovery"],
    accessibility: ["Keeps a native file input and keyboard label while adding pointer drag-and-drop.", "Every file retains a textual state, named progress value, and independent recovery actions."],
    states: ["Idle, dragging, rejected, queued, uploading, paused, processing, failed, complete, retry, and remove states.", "Type, size, and count validation are applied to the actual selected files."],
    parts: ["Native file input", "Drop target", "File recovery record", "Progress meter", "Retry", "Pause", "Remove"],
    usage: `import { RecoveryDropzone } from "@/components/auora/recovery-dropzone";\n\nexport function Example() {\n  return <RecoveryDropzone onFilesAdded={(files) => console.log(files)} />;\n}`,
  }),
  flagshipItem({
    slug: "evidence-table",
    title: "Evidence Table",
    description: "A dense record surface that keeps status, freshness, constraints, selection, and decisions inspectable.",
    family: "Components",
    exportName: "EvidenceTable",
    tags: ["React", "Data", "Selection"],
    accessibility: ["Uses native table semantics, caption, row headers, aria-sort, labeled selection, and a named overflow region.", "Status always includes visible text and filter-empty context is explicit."],
    states: ["Populated, sorting, filtering, selected, no matches, stale, blocked, and narrow-overflow states.", "Controlled or uncontrolled row selection remains stable while filtering."],
    parts: ["Filter toolbar", "Scroll region", "Caption", "Sortable headers", "Row selection", "Evidence state", "Empty filter result"],
    usage: `import { EvidenceTable } from "@/components/auora/evidence-table";\n\nconst records = [{ id: "r1", name: "Contrast audit", owner: "Mina", status: "ready" as const, freshness: "Today", unresolved: 0, decision: "Approved" }];\nexport function Example() { return <EvidenceTable records={records} />; }`,
  }),
  flagshipItem({
    slug: "adaptive-navigation-rail",
    title: "Adaptive Navigation Rail",
    description: "A context-preserving navigation rail with explicit current, compact, unavailable, and task states.",
    family: "Components",
    exportName: "AdaptiveNavigationRail",
    tags: ["React", "Navigation", "Responsive"],
    accessibility: ["Uses a named navigation region, native links, aria-current, descriptive disabled reasons, and forty-four-pixel destinations.", "Compact mode preserves link titles and the current destination marker."],
    states: ["Expanded, compact, current, badge, unavailable, long-label, and reduced-motion states.", "Current destination and compact preference support controlled and uncontrolled use."],
    parts: ["Brand", "Collapse control", "Destination groups", "Destination", "Current marker", "Context detail", "Badge"],
    usage: `import { AdaptiveNavigationRail } from "@/components/auora/adaptive-navigation-rail";\n\nconst destinations = [{ id: "library", label: "Library", href: "/library" }];\nexport function Example() { return <AdaptiveNavigationRail destinations={destinations} />; }`,
  }),
  flagshipItem({
    slug: "presence-ledger",
    title: "Presence Ledger",
    description: "An interruptible presence primitive whose mounted, entering, present, and exiting lifecycle is visible and auditable.",
    family: "Motion",
    exportName: "PresenceLedger",
    tags: ["React", "Motion", "Lifecycle"],
    accessibility: ["Unmounted content leaves the focus order and reduced motion resolves immediately to the semantic state.", "Lifecycle output supplements rather than replaces the mounted content."],
    states: ["Unmounted, mounting, entering, present, exiting, interrupted, and reduced-motion states.", "Rapid direction changes clear prior timers before starting the next lifecycle."],
    parts: ["Presence root", "Mounted object", "Lifecycle ledger", "Phase event"],
    usage: `import { PresenceLedger } from "@/components/auora/presence-ledger";\n\nexport function Example({ open }: { open: boolean }) {\n  return <PresenceLedger present={open}><strong>Evidence attached</strong></PresenceLedger>;\n}`,
  }),
  flagshipItem({
    slug: "narrative-progress-rail",
    title: "Narrative Progress Rail",
    description: "A chapter-aware reading rail that maps scroll position to claims, completed evidence, and what comes next.",
    family: "Motion",
    exportName: "NarrativeProgressRail",
    tags: ["React", "Scroll", "Narrative"],
    accessibility: ["Uses real chapter anchors, a keyboard-scrollable content region, and named progress semantics.", "Reduced motion disables smooth scrolling without removing chapter navigation."],
    states: ["Before, active, completed, backtracking, resized, short-document, focus-jump, and reduced-motion states.", "Resize observation keeps chapter progress synchronized with dynamic content."],
    parts: ["Chapter navigation", "Progress track", "Current claim", "Scrollable narrative", "Semantic chapter", "Progressbar"],
    usage: `import { NarrativeProgressRail } from "@/components/auora/narrative-progress-rail";\n\nconst chapters = [{ id: "intent", label: "Intent", title: "Make recovery visible", body: "Keep incomplete work in context." }];\nexport function Example() { return <NarrativeProgressRail chapters={chapters} />; }`,
  }),
  flagshipItem({
    slug: "focus-field",
    title: "Focus Field",
    description: "A bounded pointer field with a stable keyboard and touch fallback that never carries essential information.",
    family: "Backgrounds",
    exportName: "FocusField",
    tags: ["React", "Pointer", "Content safe"],
    accessibility: ["The effect is presentational, keyboard focus receives a stable equivalent, and forced colors removes the field.", "Pointer handlers preserve consumer callbacks and touch does not depend on hover."],
    states: ["Pointer outside, pointer inside, focus-visible, touch, disabled, forced-colors, and reduced-motion states.", "Radius and location are bounded to the specimen rather than the page cursor."],
    parts: ["Bounded field", "Pointer coordinate", "Content-safe layer", "Keyboard fallback"],
    usage: `import { FocusField } from "@/components/auora/focus-field";\n\nexport function Example() { return <FocusField><h3>Evidence stays readable.</h3></FocusField>; }`,
  }),
  flagshipItem({
    slug: "contrast-field",
    title: "Contrast Field",
    description: "A deterministic atmospheric field with a declared reading zone, energy budget, and static renderer tier.",
    family: "Backgrounds",
    exportName: "ContrastField",
    tags: ["React", "Background", "Content safe"],
    accessibility: ["A dark content-safe mask protects the selected reading zone and forced colors removes decoration.", "Reduced motion and the CSS tier produce a complete static frame."],
    states: ["Static or layered tier, low-to-high energy, left/center/right safe zones, reduced-motion, and forced-colors states.", "The background does not carry semantic content and accepts real overlay content as children."],
    parts: ["Base plane", "Deterministic field", "Content-safe mask", "Energy control", "Overlay content"],
    usage: `import { ContrastField } from "@/components/auora/contrast-field";\n\nexport function Example() { return <ContrastField energy="low"><h3>Readable by contract.</h3></ContrastField>; }`,
  }),
);

function cloneDelivery(delivery: PublicDelivery): PublicDelivery {
  if (delivery.kind === "direct") {
    return { kind: "direct", files: delivery.files.map((file) => ({ ...file })) };
  }
  return {
    kind: "shadcn",
    registryType: delivery.registryType,
    dependencies: [...delivery.dependencies],
    files: delivery.files.map((file) => ({ ...file })),
  };
}

function cloneItem(item: PublicLibraryItem): PublicLibraryItem {
  return {
    ...item,
    tags: [...item.tags],
    accessibilityNotes: [...item.accessibilityNotes],
    stateNotes: [...item.stateNotes],
    ...(item.anatomy ? { anatomy: { root: item.anatomy.root, parts: [...item.anatomy.parts] } } : {}),
    ...(item.verification ? { verification: { ...item.verification, checks: [...item.verification.checks] } } : {}),
    delivery: cloneDelivery(item.delivery),
  };
}

export function listPublicItems(): PublicLibraryItem[] {
  return registryItems.map(cloneItem);
}

export function getPublicItem(slug: string): PublicLibraryItem | undefined {
  const item = registryItems.find((candidate) => candidate.slug === slug);
  return item ? cloneItem(item) : undefined;
}

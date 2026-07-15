import { REQUIRED_VERIFIED_EVIDENCE_KINDS } from "../src/index.js";

export const digest = (character = "a") => `sha256:${character.repeat(64)}`;
export const ref = { namespace: "auora", slug: "signal-field", version: "1.2.3" } as const;
export const timestamp = "2026-07-14T12:00:00.000Z";
const intentPlaneKinds = ["product", "content", "visual", "interaction", "accessibility", "responsive", "motion", "performance", "originality"] as const;

export const designBrief = {
  schemaVersion: "2.0",
  id: "signal-brief",
  family: "collections",
  kind: "specimen-collection",
  name: "Signal collection",
  objective: "Present a coherent collection of exact-source interface specimens.",
  audience: ["design engineers"],
  primaryAction: "Inspect specimen",
  contentRequirements: ["Show exact-source evidence"],
  constraints: ["Keep private references outside the release"],
  targetPlatforms: ["web"],
  assetPolicy: "no-external-assets",
} as const;

export const designGraph = {
  schemaVersion: "2.0",
  id: "signal-design",
  briefId: "signal-brief",
  deterministicSeed: "signal-seed",
  intentPlanes: intentPlaneKinds.map((kind, index) => ({
    id: kind,
    kind,
    priority: 100 - index,
    intent: `${kind} decisions remain explicit in the source-bound design graph.`,
    rationale: `The ${kind} plane must remain inspectable through compilation and release.`,
    acceptance: [`The ${kind} intent has a digest-bound acceptance result.`],
  })),
  composition: {
    nodes: [{ id: "root", role: "specimen", order: 0, layout: { mode: "flow", container: "bounded specimen surface" }, responsiveBehavior: "Preserve the complete reading order at every supported width." }],
    edges: [],
    readingOrder: ["root"],
  },
  behavior: {
    initialStateId: "default",
    states: [{ id: "default", kind: "default", description: "The inspectable specimen is available.", retainedContext: [], availableActions: ["Inspect source"] }],
    transitions: [],
  },
  surface: {
    colors: [{ token: "foreground", value: "#ffffff", role: "Primary readable foreground" }],
    typography: [{ token: "body", familyRole: "body", scale: "Fluid readable text scale" }],
    spacing: [{ token: "space-1", valueRem: 1 }],
    radii: [],
    material: "Opaque neutral surface",
    contrastRules: ["Maintain WCAG AA text contrast."],
  },
  accessibilityRequirements: ["Keep every action keyboard operable."],
  responsiveRequirements: ["Preserve content without horizontal overflow."],
  performanceRequirements: ["Avoid unnecessary work outside the viewport."],
  originalityHooks: ["Bind every visible preview to its source digest.", "Expose evidence without copying a reference catalog."],
  acceptanceCriteria: ["The source compiles in a clean consumer.", "The preview uses the entry source.", "Release evidence remains digest bound."],
} as const;

export const parameters = {
  schemaVersion: "2.0",
  controls: [{ id: "energy", path: "effect.energy", label: "Energy", affects: ["effect"], control: "number", defaultValue: 0.5, min: 0, max: 1, step: 0.1, unit: "unitless" }],
  presets: [{ id: "quiet", label: "Quiet", description: "A restrained energy preset.", values: { energy: 0.25 } }],
} as const;

export const artifact = {
  schemaVersion: "2.0",
  ref,
  family: "collections",
  kind: "specimen-collection",
  platform: "react",
  title: "Signal Field",
  description: "An exact-source specimen used only to exercise the V2 contract.",
  tags: ["exact-source"],
  designGraphId: designGraph.id,
  sourceDigest: digest("a"),
  sourceFiles: [
    { path: "source.tsx", digest: digest("b"), mediaType: "text/typescript-jsx", role: "entry" },
    { path: "fixture.ts", digest: digest("c"), mediaType: "text/typescript", role: "fixture" },
    { path: "prompt.md", digest: digest("d"), mediaType: "text/markdown", role: "docs" },
  ],
  entryPath: "source.tsx",
  exportName: "SignalField",
  properties: [{ name: "energy", kind: "number", required: false, description: "Controls the bounded visual energy." }],
  parameters,
  fixtures: [{ id: "default", title: "Default", description: "Default source-bound fixture.", path: "fixture.ts", digest: digest("c") }],
  supportedStates: ["default"],
  anatomy: { root: "SignalField", parts: ["Content layer"] },
  preview: { exactSource: true, entryPath: "source.tsx", defaultFixtureId: "default" },
} as const;

export const compatibility = {
  runtime: "react",
  react: { supported: "^18.3.0 || ^19.0.0", tested: ["18.3.1", "19.2.0"] },
  typescript: { supported: ">=5.7.0 <6.0.0", tested: ["5.9.3"] },
  next: { supported: ">=15.0.0 <17.0.0", tested: ["16.2.10"] },
  node: ">=22.0.0",
  browsers: [{ name: "chromium", minimumVersion: "120" }],
  rendering: { ssr: "supported", hydration: "supported", clientBoundary: true },
  styling: "css-modules",
  requiredPackages: [],
  requiredCapabilities: ["css"],
} as const;

export const delivery = {
  schemaVersion: "2.0",
  sourceDigest: digest("a"),
  files: [{ path: "source.tsx", digest: digest("b"), bytes: 128, mediaType: "text/typescript-jsx", role: "entry" }],
  variants: [{ id: "shadcn", kind: "shadcn", manifestPath: "/r/v2/auora/signal-field/1.2.3.json", registryType: "registry:component" }],
} as const;

export const passedGateReport = {
  schemaVersion: "2.0",
  id: "candidate-gates",
  candidateRef: ref,
  sourceDigest: digest("a"),
  gateVersion: "1.0.0",
  evaluatedAt: timestamp,
  gates: [{ id: "contract", status: "passed", blocking: true, message: "The candidate contract passed validation.", evidenceIds: ["schema"] }],
  overall: "passed",
  blockingGateIds: [],
  recommendation: "eligible-for-human-review",
  humanApprovalRequired: true,
} as const;

export function evidenceBundle(complete: boolean) {
  const kinds = complete ? REQUIRED_VERIFIED_EVIDENCE_KINDS : ["schema"] as const;
  return {
    schemaVersion: "2.0",
    id: complete ? "complete-evidence" : "partial-evidence",
    artifactRef: ref,
    sourceDigest: digest("a"),
    createdAt: timestamp,
    complete,
    items: kinds.map((kind) => ({
      id: kind,
      kind,
      artifactRef: ref,
      sourceDigest: digest("a"),
      evidenceDigest: digest("e"),
      outcome: "passed",
      summary: `${kind} evidence passed the candidate contract.`,
      producedAt: timestamp,
      producer: { name: "AUORA test harness", version: "1.0.0" },
      environment: {},
    })),
  };
}

export function candidateRelease(complete = false) {
  return {
    schemaVersion: "2.0",
    ref,
    sourceDigest: digest("a"),
    createdAt: timestamp,
    artifact,
    design: designGraph,
    prompt: { path: "prompt.md", digest: digest("d"), compilerVersion: "1.0.0" },
    delivery,
    compatibility,
    evidence: evidenceBundle(complete),
    gateReport: passedGateReport,
    license: { spdx: "MIT", copyrightHolder: "AUORA contributors", sourceOwned: true, assetRightsComplete: true },
    changelog: ["Initial contract-only test revision."],
    status: "candidate",
  } as const;
}

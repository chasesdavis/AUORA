import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  CandidateReleaseManifestV2Schema,
  AssertionPlanV1Schema,
  DesignGraphSchema,
  IntentContractV1Schema,
  type CandidateReleaseManifestV2,
  type AssertionPlanV1,
  type IntentContractV1,
  type ParameterContract,
  type ReleaseDesignCiBundleV1,
  stableSerialize,
} from "@auora/catalog-contracts";
import { sha256Digest } from "./digest.js";
import { deriveSourceBundle, type SourceByteInput } from "./source.js";

export const NACRE_CANDIDATE_REF = {
  namespace: "auora",
  slug: "nacre-control-plane",
  version: "1.0.0",
} as const;

export const NACRE_CANDIDATE_CREATED_AT = "2026-07-14T14:32:00.000Z" as const;

export const NACRE_CANDIDATE_OUTPUT_PATHS = {
  sourceBundle: "packages/artifacts-react/src/templates/nacre-control-plane/release/source-bundle.json",
  intentContract: "packages/artifacts-react/src/templates/nacre-control-plane/intent/intent-contract.json",
  srcAppIntentContract: "packages/artifacts-react/src/templates/nacre-control-plane/intent/intent-contract.src-app.json",
  assertionPlan: "packages/artifacts-react/src/templates/nacre-control-plane/intent/assertion-plan.json",
  srcAppAssertionPlan: "packages/artifacts-react/src/templates/nacre-control-plane/intent/assertion-plan.src-app.json",
  candidateManifest: "packages/artifacts-react/src/templates/nacre-control-plane/release/candidate-manifest.json",
} as const;

interface NacreSourceDescriptor extends Omit<SourceByteInput, "bytes"> {
  readonly repoPath: string;
}

export const NACRE_CANDIDATE_INPUTS = [
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/page.tsx", path: "page.tsx", mediaType: "text/typescript-jsx", role: "runtime", deliveryRole: "runtime" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/source.tsx", path: "source.tsx", mediaType: "text/typescript-jsx", role: "entry", deliveryRole: "entry" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/styles.css", path: "styles.css", mediaType: "text/css", role: "style", deliveryRole: "style" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/fixture.ts", path: "fixture.ts", mediaType: "text/typescript", role: "fixture", deliveryRole: "fixture" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/parameters.ts", path: "parameters.ts", mediaType: "text/typescript", role: "runtime", deliveryRole: "runtime" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/usage.ts", path: "usage.ts", mediaType: "text/typescript", role: "docs", deliveryRole: "runtime" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/intent/original-fixture.json", path: "intent/original-fixture.json", mediaType: "application/json", role: "fixture", deliveryRole: "fixture" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/intent/approval-queue-proof.json", path: "intent/approval-queue-proof.json", mediaType: "application/json", role: "fixture", deliveryRole: "fixture" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/intent/original-proof-snapshot.json", path: "intent/original-proof-snapshot.json", mediaType: "application/json", role: "fixture" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/proof/original/reconstruct.ts", path: "proof/original/reconstruct.ts", mediaType: "text/typescript", role: "test" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/proof/original/reconstruct.test.ts", path: "proof/original/reconstruct.test.ts", mediaType: "text/typescript", role: "test" },
  { repoPath: "packages/artifacts-react/src/templates/nacre-control-plane/proof/drift/intentional-drift.test.tsx", path: "proof/drift/intentional-drift.test.tsx", mediaType: "text/typescript-jsx", role: "test" },
  { repoPath: "docs/nacre/README.md", path: "docs/README.md", mediaType: "text/markdown", role: "docs" },
  { repoPath: "docs/nacre/art-direction.md", path: "docs/art-direction.md", mediaType: "text/markdown", role: "docs" },
  { repoPath: "docs/nacre/content-model.md", path: "docs/content-model.md", mediaType: "text/markdown", role: "docs" },
  { repoPath: "docs/nacre/proof-fixtures.md", path: "docs/proof-fixtures.md", mediaType: "text/markdown", role: "docs" },
  { repoPath: "docs/nacre/release-boundary.md", path: "docs/release-boundary.md", mediaType: "text/markdown", role: "docs" },
] as const satisfies readonly NacreSourceDescriptor[];

export interface NacreCandidateSourceBundleRecord {
  readonly schemaVersion: "1.0.0";
  readonly artifactRef: typeof NACRE_CANDIDATE_REF;
  readonly status: "candidate";
  readonly publishable: false;
  readonly originSourceDigest: string;
  readonly provenanceDigest: string;
  readonly sourceFiles: CandidateReleaseManifestV2["artifact"]["sourceFiles"];
  readonly deliveryFiles: CandidateReleaseManifestV2["delivery"]["files"];
  readonly intentContractDigests: Readonly<Record<"next-app" | "next-src-app", string>>;
  readonly assertionPlanDigests: Readonly<Record<"next-app" | "next-src-app", string>>;
  readonly candidateManifestDigest: string;
  readonly canonicalInputs: readonly string[];
  readonly generatedOutputs: readonly string[];
  readonly excludedGeneratedBindings: readonly string[];
  readonly evidenceState: "incomplete";
  readonly releaseBoundary: "candidate-requires-rendered-evidence-human-approval-and-signature";
}

export interface NacreCandidateBuild {
  readonly sourceBundle: NacreCandidateSourceBundleRecord;
  readonly intentContract: IntentContractV1;
  readonly intentContracts: Readonly<Record<"next-app" | "next-src-app", IntentContractV1>>;
  readonly assertionPlans: Readonly<Record<"next-app" | "next-src-app", AssertionPlanV1>>;
  readonly candidateManifest: CandidateReleaseManifestV2;
  readonly serializedFiles: Readonly<Record<string, string>>;
}

const renderJson = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;
const renderCanonicalJson = (value: unknown): string => stableSerialize(value);
const byteLength = (value: string): number => new TextEncoder().encode(value).byteLength;
const fileDigest = (files: readonly { path: string; digest: string }[], filePath: string): string => {
  const digest = files.find(({ path }) => path === filePath)?.digest;
  if (!digest) throw new Error(`Nacre candidate source file is missing: ${filePath}.`);
  return digest;
};

async function readCanonicalSource(root: string): Promise<ReturnType<typeof deriveSourceBundle>> {
  const inputs = await Promise.all(NACRE_CANDIDATE_INPUTS.map(async ({ repoPath, ...descriptor }) => ({
    ...descriptor,
    bytes: await readFile(path.join(root, repoPath)),
  })));
  return deriveSourceBundle(inputs);
}

function scenario(id: string, fixtureId: string, width: number, height: number, stateId: string, motion: "full" | "reduced" = "full") {
  return {
    schemaId: "auora.design-ci.scenario" as const,
    schemaVersion: "1.0.0" as const,
    id,
    fixtureId,
    viewport: { width, height },
    stateId,
    motion,
    colorScheme: "dark" as const,
    input: "keyboard" as const,
    network: "online" as const,
    zoomPercent: 100,
    textScalePercent: 100,
  };
}

function buildNacreIntentContract(
  sourceDigest: string,
  sourceFiles: readonly { path: string; digest: string }[],
  artifactRoot: "app/auora/nacre-control-plane" | "src/app/auora/nacre-control-plane",
): IntentContractV1 {
  const mobile = scenario("approval-mobile", "approval-queue-proof", 320, 800, "awaiting-approval");
  const tablet = scenario("approval-tablet", "approval-queue-proof", 1024, 768, "awaiting-approval");
  const desktop = scenario("approval-desktop", "approval-queue-proof", 1440, 900, "awaiting-approval");
  const reduced = scenario("approval-reduced-motion", "approval-queue-proof", 1440, 900, "awaiting-approval", "reduced");
  const recovery = scenario("approval-queue-recovery", "approval-queue-proof", 390, 844, "queue-recovery");
  const common = {
    schemaId: "auora.design-ci.rule" as const,
    schemaVersion: "1.0.0" as const,
    rationale: "This rule preserves the documented Nacre approval-queue proof boundary.",
  };
  const designRules = [
    {
      ...common,
      id: "nacre-viewport-no-page-overflow",
      kind: "no-overflow" as const,
      enforcement: "hard" as const,
      severity: "blocking" as const,
      targetNodeIds: ["nacre.run", "nacre.approval-queue"],
      scenarioId: mobile.id,
      evidenceObligations: ["dom" as const, "screenshot" as const, "source-map" as const],
      expected: { axis: "x" as const, maximumOverflowPx: 0 },
    },
    {
      ...common,
      id: "nacre-keyboard-dom-visual-order",
      kind: "source-order" as const,
      enforcement: "hard" as const,
      severity: "blocking" as const,
      targetNodeIds: ["nacre.approval-queue", "nacre.trace.request"],
      scenarioId: mobile.id,
      evidenceObligations: ["dom" as const, "source-text" as const, "interaction-trace" as const],
      expected: { beforeNodeId: "nacre.approval-queue", afterNodeId: "nacre.trace.request" },
    },
    {
      ...common,
      id: "nacre-keyboard-focus-order",
      kind: "focus-order" as const,
      enforcement: "hard" as const,
      severity: "blocking" as const,
      targetNodeIds: ["nacre.nav.approvals", "nacre.approval-queue.toggle", "nacre.approval"],
      scenarioId: desktop.id,
      evidenceObligations: ["accessibility-tree" as const, "interaction-trace" as const],
      expected: { orderedNodeIds: ["nacre.nav.approvals", "nacre.approval-queue.toggle", "nacre.approval"], exact: false },
    },
    {
      ...common,
      id: "nacre-trace-axis-alignment",
      kind: "alignment" as const,
      enforcement: "hard" as const,
      severity: "blocking" as const,
      targetNodeIds: ["nacre.trace.evidence", "nacre.trace.approval"],
      scenarioId: tablet.id,
      evidenceObligations: ["computed-style" as const, "screenshot" as const, "source-map" as const],
      expected: { nodeIds: ["nacre.trace.evidence", "nacre.trace.approval"], axis: "vertical" as const, tolerancePx: 1 },
    },
    {
      ...common,
      id: "nacre-trace-continuity",
      kind: "interaction-state" as const,
      enforcement: "hard" as const,
      severity: "blocking" as const,
      targetNodeIds: ["nacre.trace.evidence", "nacre.trace.approval"],
      scenarioId: tablet.id,
      evidenceObligations: ["interaction-trace" as const, "screenshot" as const, "source-map" as const],
      expected: { nodeId: "nacre.trace.approval", stateId: "continuous", assertion: "The rendered vertical gap between adjacent trace segments does not exceed one physical pixel." },
    },
    {
      ...common,
      id: "nacre-composition-primary-focal-planes",
      kind: "relative-prominence" as const,
      enforcement: "soft" as const,
      severity: "medium" as const,
      targetNodeIds: ["nacre.approval-queue", "nacre.run"],
      scenarioId: desktop.id,
      evidenceObligations: ["computed-style" as const, "screenshot" as const],
      expected: { subjectNodeId: "nacre.approval-queue", referenceNodeId: "nacre.run", metric: "area" as const, comparator: "less-than-or-equal" as const, ratio: 0.35 },
    },
    {
      ...common,
      id: "nacre-hero-initial-viewport",
      kind: "within-viewport" as const,
      enforcement: "soft" as const,
      severity: "medium" as const,
      targetNodeIds: ["nacre.trace.tools"],
      scenarioId: desktop.id,
      evidenceObligations: ["screenshot" as const, "source-map" as const],
      expected: { edges: ["bottom" as const], tolerancePx: 0 },
    },
    {
      ...common,
      id: "nacre-evidence-bone-reservation",
      kind: "computed-token" as const,
      enforcement: "soft" as const,
      severity: "medium" as const,
      targetNodeIds: ["nacre.approval-queue"],
      scenarioId: desktop.id,
      evidenceObligations: ["computed-style" as const],
      expected: { nodeId: "nacre.approval-queue", property: "--nacre-ink-850", token: "ink-850", computedValue: "#171e1b" },
    },
    {
      ...common,
      id: "nacre-accessibility-critical",
      kind: "axe" as const,
      enforcement: "hard" as const,
      severity: "blocking" as const,
      targetNodeIds: ["nacre.run"],
      scenarioId: mobile.id,
      evidenceObligations: ["axe-result" as const, "accessibility-tree" as const],
      expected: { impacts: ["critical" as const, "serious" as const], maximumViolations: 0 },
    },
    {
      ...common,
      id: "nacre-motion-causality",
      kind: "reduced-motion" as const,
      enforcement: "hard" as const,
      severity: "high" as const,
      targetNodeIds: ["nacre.trace.approval"],
      scenarioId: reduced.id,
      evidenceObligations: ["motion-sample" as const],
      expected: { nodeId: "nacre.trace.approval", maximumDurationMs: 0, continuousMotionAllowed: false as const },
    },
    {
      ...common,
      id: "nacre-queue-recovery",
      kind: "interaction-state" as const,
      enforcement: "hard" as const,
      severity: "high" as const,
      targetNodeIds: [
        "nacre.approval-queue",
        "nacre.approval-queue.state.error",
        "nacre.approval-queue.state.error.retry",
        "nacre.approval-queue.state.loading",
        "nacre.approval-queue.state.loading.complete",
        "nacre.approval-queue.state.empty",
        "nacre.approval-queue.state.empty.refresh",
        "nacre.approval-queue.state.loading.show",
      ],
      scenarioId: recovery.id,
      evidenceObligations: ["interaction-trace" as const, "dom" as const],
      expected: { nodeId: "nacre.approval-queue", stateId: "queue-recovery", assertion: "Loading, empty, and error states preserve the current run and expose the documented next action." },
    },
    {
      ...common,
      id: "nacre-sample-truth",
      kind: "node-exists" as const,
      enforcement: "hard" as const,
      severity: "high" as const,
      targetNodeIds: ["nacre.approval-queue"],
      scenarioId: desktop.id,
      evidenceObligations: ["dom" as const, "source-map" as const],
      expected: { minimumCount: 1, maximumCount: 1 },
    },
  ];
  const assertions = [
    { id: "request-approvals-nav-destination", description: "A keyboard-operable Approvals link targets and focuses the queue heading.", scenarioId: desktop.id, targetNodeIds: ["nacre.nav.approvals", "nacre.approval-queue.summary"] },
    { id: "request-approvals-multiple-runs", description: "The expanded queue renders three deterministic approvals from three distinct runs.", scenarioId: desktop.id, targetNodeIds: ["nacre.approval-queue.toggle", "nacre.approval-queue.list", "nacre.approval-queue.item.apq-031", "nacre.approval-queue.item.apq-030", "nacre.approval-queue.item.apq-029"] },
    { id: "request-approvals-open-item", description: "Each approval row opens its matching detail and restores focus when closed.", scenarioId: desktop.id, targetNodeIds: ["nacre.approval-queue.toggle", "nacre.approval-queue.item.apq-031", "nacre.approval-queue.detail.apq-031", "nacre.approval-queue.detail.close.apq-031"] },
    { id: "request-approvals-current-run-preserved", description: "NAC-0421, six trace stages, evidence controls, and its inline gate remain usable.", scenarioId: desktop.id, targetNodeIds: ["nacre.run", "nacre.trace.request", "nacre.trace.plan", "nacre.trace.tools", "nacre.trace.evidence", "nacre.trace.approval", "nacre.trace.promotion"] },
    { id: "request-approvals-queue-recovery", description: "Loading, empty, and error queue states preserve the current run and recovery action.", scenarioId: recovery.id, targetNodeIds: ["nacre.approval-queue.state.loading", "nacre.approval-queue.state.loading.complete", "nacre.approval-queue.state.loading.show", "nacre.approval-queue.state.empty", "nacre.approval-queue.state.empty.refresh", "nacre.approval-queue.state.error", "nacre.approval-queue.state.error.retry", "nacre.approval-queue.list", "nacre.run"] },
    { id: "request-approvals-sample-truth", description: "The Sample approvals boundary and all rows resolve from deterministic fixture data.", scenarioId: desktop.id, targetNodeIds: ["nacre.approval-queue.summary", "nacre.approval-queue.toggle", "nacre.approval-queue.item.apq-031", "nacre.approval-queue.item.apq-030", "nacre.approval-queue.item.apq-029"] },
  ] as const;
  const requestedRules = assertions.map(({ id, description: _description, scenarioId, targetNodeIds }) => ({
    ...common,
    id,
    kind: "requested-behavior" as const,
    enforcement: "hard" as const,
    severity: "blocking" as const,
    targetNodeIds: [...targetNodeIds],
    scenarioId,
    evidenceObligations: ["requested-behavior-assertion" as const, "interaction-trace" as const],
    assertionId: id,
    expected: { outcome: "passed" as const },
  }));
  return IntentContractV1Schema.parse({
    schemaId: "auora.design-ci.intent-contract",
    schemaVersion: "1.0.0",
    id: "nacre-approval-queue-intent",
    artifactRef: NACRE_CANDIDATE_REF,
    sourceDigest,
    createdAt: NACRE_CANDIDATE_CREATED_AT,
    requestedChange: {
      id: "add-approval-queue",
      description: "Add a cross-run approval queue and Approvals navigation destination while preserving the current run.",
      assertions: assertions.map(({ id, description, scenarioId }) => ({
        id,
        description,
        scenarioId,
        evidenceObligations: ["requested-behavior-assertion", "interaction-trace"],
      })),
    },
    allowedPaths: ["fixture.ts", "source.tsx", "styles.css"].map((filePath) => `${artifactRoot}/${filePath}`),
    protectedBehaviors: [
      { id: "responsive-order", description: "The queue preserves viewport containment, source order, and keyboard order.", ruleIds: ["nacre-viewport-no-page-overflow", "nacre-keyboard-dom-visual-order", "nacre-keyboard-focus-order"] },
      { id: "trace-continuity", description: "The run trace remains visually continuous and its current run stays primary.", ruleIds: ["nacre-trace-axis-alignment", "nacre-trace-continuity", "nacre-composition-primary-focal-planes", "nacre-hero-initial-viewport"] },
      { id: "honest-state", description: "Material, accessibility, motion, recovery, and sample truth remain explicit.", ruleIds: ["nacre-evidence-bone-reservation", "nacre-accessibility-critical", "nacre-motion-causality", "nacre-queue-recovery", "nacre-sample-truth"] },
    ],
    rules: [...designRules, ...requestedRules],
    fixtures: [
      { id: "nacre-original", path: `${artifactRoot}/intent/original-fixture.json`, digest: fileDigest(sourceFiles, "intent/original-fixture.json") },
      { id: "approval-queue-proof", path: `${artifactRoot}/intent/approval-queue-proof.json`, digest: fileDigest(sourceFiles, "intent/approval-queue-proof.json") },
    ],
    scenarios: [mobile, tablet, desktop, reduced, recovery],
    diffBudget: { maximumFiles: 3, maximumChangedLines: 600, maximumAddedLines: 500, maximumDeletedLines: 100, maximumBytes: 80_000 },
  });
}

function buildNacreAssertionPlan(
  profileId: "next-app" | "next-src-app",
  intentContract: IntentContractV1,
): AssertionPlanV1 {
  const intentContractDigest = sha256Digest(stableSerialize(intentContract));
  const requestedCases = [
    {
      kind: "requested-behavior" as const,
      assertionId: "request-approvals-nav-destination",
      scenarioId: "approval-desktop",
      steps: [
        { op: "focus" as const, target: { nodeId: "nacre.nav.approvals" } },
        { op: "expect-attribute" as const, target: { nodeId: "nacre.nav.approvals" }, name: "href" as const, value: "#approvals" },
        { op: "click" as const, target: { nodeId: "nacre.nav.approvals" } },
        { op: "expect-focused" as const, target: { nodeId: "nacre.approval-queue.summary" } },
      ],
    },
    {
      kind: "requested-behavior" as const,
      assertionId: "request-approvals-multiple-runs",
      scenarioId: "approval-desktop",
      steps: [
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.toggle" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.list" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.item.apq-031" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.item.apq-030" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.item.apq-029" } },
        { op: "expect-text" as const, target: { nodeId: "nacre.approval-queue.item.apq-031" }, match: "contains" as const, value: "NAC-0510" },
        { op: "expect-text" as const, target: { nodeId: "nacre.approval-queue.item.apq-030" }, match: "contains" as const, value: "NAC-0507" },
        { op: "expect-text" as const, target: { nodeId: "nacre.approval-queue.item.apq-029" }, match: "contains" as const, value: "NAC-0498" },
      ],
    },
    {
      kind: "requested-behavior" as const,
      assertionId: "request-approvals-open-item",
      scenarioId: "approval-desktop",
      steps: [
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.toggle" } },
        { op: "focus" as const, target: { nodeId: "nacre.approval-queue.item.apq-031" } },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.item.apq-031" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.detail.apq-031" } },
        { op: "expect-text" as const, target: { nodeId: "nacre.approval-queue.detail.apq-031" }, match: "contains" as const, value: "Rotate the sample tool credential" },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.detail.close.apq-031" } },
        { op: "expect-focused" as const, target: { nodeId: "nacre.approval-queue.item.apq-031" } },
      ],
    },
    {
      kind: "requested-behavior" as const,
      assertionId: "request-approvals-current-run-preserved",
      scenarioId: "approval-desktop",
      steps: [
        { op: "expect-count" as const, nodeId: "nacre.run", equals: 1 },
        { op: "expect-text" as const, target: { nodeId: "nacre.run" }, match: "contains" as const, value: "NAC-0421" },
        ...["request", "plan", "tools", "evidence", "approval", "promotion"].map((stage) => ({ op: "expect-count" as const, nodeId: `nacre.trace.${stage}`, equals: 1 })),
      ],
    },
    {
      kind: "requested-behavior" as const,
      assertionId: "request-approvals-queue-recovery",
      scenarioId: "approval-queue-recovery",
      steps: [
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.state.error" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.state.error.retry" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.run" } },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.state.error.retry" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.state.loading" } },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.state.loading.complete" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.state.empty" } },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.state.empty.refresh" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.state.loading" } },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.state.loading.show" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.list" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.run" } },
      ],
    },
    {
      kind: "requested-behavior" as const,
      assertionId: "request-approvals-sample-truth",
      scenarioId: "approval-desktop",
      steps: [
        { op: "expect-text" as const, target: { nodeId: "nacre.approval-queue.summary" }, match: "contains" as const, value: "Sample approvals" },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.toggle" } },
        { op: "expect-text" as const, target: { nodeId: "nacre.approval-queue.item.apq-031" }, match: "contains" as const, value: "Rotate the sample tool credential" },
        { op: "expect-text" as const, target: { nodeId: "nacre.approval-queue.item.apq-030" }, match: "contains" as const, value: "Extend sample evidence retention" },
        { op: "expect-text" as const, target: { nodeId: "nacre.approval-queue.item.apq-029" }, match: "contains" as const, value: "Enable the sample fallback route" },
      ],
    },
  ];
  const interactionCases = [
    {
      kind: "interaction-state" as const,
      ruleId: "nacre-trace-continuity",
      scenarioId: "approval-tablet",
      steps: [{ op: "expect-gap" as const, first: { nodeId: "nacre.trace.evidence" }, second: { nodeId: "nacre.trace.approval" }, axis: "vertical" as const, maximumPx: 1 }],
    },
    {
      kind: "interaction-state" as const,
      ruleId: "nacre-queue-recovery",
      scenarioId: "approval-queue-recovery",
      steps: [
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.state.error" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.state.error.retry" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.run" } },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.state.error.retry" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.state.loading" } },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.state.loading.complete" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.state.empty" } },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.state.empty.refresh" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.state.loading" } },
        { op: "click" as const, target: { nodeId: "nacre.approval-queue.state.loading.show" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.approval-queue.list" } },
        { op: "expect-visible" as const, target: { nodeId: "nacre.run" } },
      ],
    },
  ];
  return AssertionPlanV1Schema.parse({
    schemaId: "auora.design-ci.assertion-plan",
    schemaVersion: "1.0.0",
    id: `nacre-approval-queue-${profileId}-assertions`,
    artifactRef: intentContract.artifactRef,
    sourceDigest: intentContract.sourceDigest,
    intentContractId: intentContract.id,
    intentContractDigest,
    cases: [...requestedCases, ...interactionCases],
  });
}

function buildNacreDesignGraph() {
  const plane = (kind: "product" | "content" | "visual" | "interaction" | "accessibility" | "responsive" | "motion" | "performance" | "originality", priority: number, intent: string, acceptance: string) => ({
    id: kind,
    kind,
    priority,
    intent,
    rationale: `The ${kind} plane remains inspectable in the Nacre candidate and its proof evidence.`,
    acceptance: [acceptance],
  });
  const nodes = ["root", "nav", "hero", "run", "method", "review", "recovery", "provenance", "documentation"].map((id, order) => ({
    id,
    role: id === "root" ? "Nacre product page" : `${id} product region`,
    order,
    ...(id === "root" ? {} : { parentId: "root" }),
    layout: { mode: id === "root" ? "flow" as const : "grid" as const, container: id === "root" ? "Complete source-bound page" : "Bounded editorial region" },
    responsiveBehavior: "Preserve semantic reading order and reflow without page-level horizontal overflow.",
  }));
  return DesignGraphSchema.parse({
    schemaVersion: "2.0",
    id: "nacre-design",
    briefId: "nacre-brief",
    deterministicSeed: "nacre-sample-2026-07-14T14:32:00Z",
    intentPlanes: [
      plane("product", 100, "Keep consequential agent work inspectable until a human approves the named consequence.", "The current request, trace, evidence, and consequence remain visible together."),
      plane("content", 96, "Use deterministic sample copy and name every fictional boundary explicitly.", "Every count and approval remains inside the Sample environment disclosure."),
      plane("visual", 92, "Use an offset evidence spine and opaque mineral surfaces without dashboard-card composition.", "Hero and live trace remain the two primary focal planes."),
      plane("interaction", 94, "Preserve keyboard access, explicit recovery, and consequence-aware approval states.", "Every available action has a deterministic state and recovery result."),
      plane("accessibility", 98, "Meet WCAG 2.2 AA with redundant status, focus visibility, and semantic ordered traces.", "Critical and serious automated violations remain zero."),
      plane("responsive", 97, "Retain one DOM and reading order from 320 through 1440 CSS pixels.", "Canonical viewports have no page-level horizontal overflow."),
      plane("motion", 88, "Use bounded motion only to explain state or causal position.", "Reduced motion replaces transitions immediately without information loss."),
      plane("performance", 84, "Avoid external assets, continuous animation, and unnecessary offscreen work.", "The deterministic candidate uses local code and no external network."),
      plane("originality", 90, "Express consequence control through Nacre-specific trace, material, and evidence decisions.", "Originality review evaluates the complete candidate before release."),
    ],
    composition: {
      nodes,
      edges: nodes.slice(1).map(({ id }) => ({ from: "root", to: id, relation: "contains" as const })),
      readingOrder: nodes.map(({ id }) => id),
    },
    behavior: {
      initialStateId: "awaiting-approval",
      states: [
        { id: "awaiting-approval", kind: "default", description: "Evidence is ready and the consequence awaits a human decision.", retainedContext: ["Run", "Trace", "Evidence"], availableActions: ["Review approval"] },
        { id: "approved", kind: "success", description: "Permission is recorded but promotion has not completed.", retainedContext: ["Run", "Evidence", "Approval"], availableActions: ["Return to run"] },
        { id: "rejected", kind: "error", description: "Rejection remains attached to the exact consequence and evidence.", retainedContext: ["Run", "Evidence", "Reason"], availableActions: ["Return to run"] },
        { id: "offline", kind: "offline", description: "Cached evidence remains readable while decision actions are unavailable.", retainedContext: ["Run", "Cached evidence"], availableActions: ["Wait for connection"] },
        { id: "completed", kind: "success", description: "The trace records terminal completion after the approved consequence.", retainedContext: ["Complete trace", "Evidence", "Approval"], availableActions: ["Inspect evidence"] },
      ],
      transitions: [
        { id: "approve", from: "awaiting-approval", to: "approved", trigger: "Authorized human approves", effect: "Record permission without claiming completion.", reversible: false },
        { id: "reject", from: "awaiting-approval", to: "rejected", trigger: "Authorized human rejects", effect: "Record the decision and preserve evidence.", reversible: false },
        { id: "disconnect", from: "awaiting-approval", to: "offline", trigger: "Connection becomes unavailable", effect: "Keep cached context and disable consequence actions.", reversible: true },
        { id: "reconnect", from: "offline", to: "awaiting-approval", trigger: "Connection returns", effect: "Revalidate evidence before restoring decisions.", reversible: true },
        { id: "promote", from: "approved", to: "completed", trigger: "Approved sample consequence completes", effect: "Record the terminal trace result.", reversible: false },
      ],
    },
    surface: {
      colors: [
        { token: "ink-950", value: "#0B0E0D", role: "Canvas" },
        { token: "ink-850", value: "#171E1B", role: "Raised functional surface" },
        { token: "bone-100", value: "#F1EBDD", role: "Primary text and opened evidence" },
        { token: "verdigris", value: "#71C8AA", role: "Active trace and confirmed approval" },
        { token: "amber", value: "#E3B45F", role: "Awaiting attention and stale evidence" },
        { token: "coral", value: "#E8897E", role: "Failure and rejection" },
      ],
      typography: [
        { token: "display", familyRole: "display", scale: "Editorial display scale with restrained line length" },
        { token: "body", familyRole: "body", scale: "Readable product and evidence text scale" },
        { token: "mono", familyRole: "mono", scale: "Compact identifiers and measured metadata" },
      ],
      spacing: [{ token: "space-1", valueRem: 0.5 }, { token: "space-2", valueRem: 1 }, { token: "space-4", valueRem: 2 }],
      radii: [{ token: "radius-1", valueRem: 0.25 }],
      material: "Opaque matte mineral surfaces with warm bone reserved for opened evidence and consequences",
      contrastRules: ["Maintain WCAG AA text contrast and preserve forced-color distinctions."],
    },
    accessibilityRequirements: ["Keep every action keyboard operable with visible focus and semantic status redundancy."],
    responsiveRequirements: ["Avoid page-level overflow at 320, 390, 768, 1024, and 1440 CSS pixels."],
    performanceRequirements: ["Use local assets, no continuous animation, and no external network dependency."],
    originalityHooks: ["The offset trace stops visibly at a human consequence gate.", "Warm evidence leaves remain causally attached to their originating stage."],
    acceptanceCriteria: ["The exact source compiles in a clean consumer.", "Rendered evidence remains bound to the candidate source digest.", "A human approves the complete visual and interaction result before signing."],
  });
}

function buildCandidateManifest(
  parameters: ParameterContract,
  sourceBundle: ReturnType<typeof deriveSourceBundle>,
  designCi: ReleaseDesignCiBundleV1,
) {
  const sourceDigest = sourceBundle.sourceDigest;
  const fixtureDigest = fileDigest(sourceBundle.sourceFiles, "fixture.ts");
  const design = buildNacreDesignGraph();
  const artifact = {
    schemaVersion: "2.0" as const,
    ref: NACRE_CANDIDATE_REF,
    family: "templates" as const,
    kind: "design-ci-proof",
    platform: "react" as const,
    title: "Nacre Control Plane",
    description: "A source-bound product template for inspecting consequential agent work and its human approval boundary.",
    tags: ["approval", "design-ci", "evidence", "exact-source"],
    designGraphId: design.id,
    sourceDigest,
    sourceFiles: sourceBundle.sourceFiles,
    entryPath: "source.tsx",
    exportName: "NacreControlPlane",
    properties: [
      { name: "content", kind: "slot" as const, required: false, description: "Overrides deterministic Nacre content with the same semantic contract." },
      { name: "initialState", kind: "enum" as const, required: false, description: "Selects the initial deterministic run state." },
      { name: "showStateControl", kind: "boolean" as const, required: false, description: "Shows the sample-only state inspection control." },
    ],
    parameters,
    fixtures: ["original", "hostile-copy", "offline-stale", "failed-retry", "approved"].map((id) => ({
      id,
      title: id.split("-").map((part) => `${part[0]?.toUpperCase() ?? ""}${part.slice(1)}`).join(" "),
      description: `Deterministic ${id} Nacre source fixture.`,
      path: "fixture.ts",
      digest: fixtureDigest,
    })),
    supportedStates: ["empty", "preparing", "active", "paused", "awaiting-approval", "approval-submitting", "approved", "rejected", "approval-expired", "permission-denied", "offline-cached", "reconnecting", "failed-retryable", "retrying", "failed-final", "completed", "canceled"],
    anatomy: { root: "NacreControlPlane", parts: ["Navigation", "Hero", "Run specimen", "Trace", "Approval gate", "Recovery", "Provenance", "Documentation"] },
    preview: { exactSource: true as const, entryPath: "source.tsx", defaultFixtureId: "original" },
  };
  const delivery = {
    schemaVersion: "2.0" as const,
    sourceDigest,
    files: sourceBundle.deliveryFiles,
    variants: [
      { id: "next-app-source", kind: "source-copy" as const, targetRoot: "app/auora/nacre-control-plane" },
      { id: "next-src-app-source", kind: "source-copy" as const, targetRoot: "src/app/auora/nacre-control-plane" },
    ],
  };
  const compatibility = {
    runtime: "react" as const,
    react: { supported: "^18.3.0 || ^19.0.0", tested: ["19.2.4"] },
    typescript: { supported: ">=5.7.0 <6.0.0", tested: ["5.9.3"] },
    next: { supported: ">=15.0.0 <17.0.0", tested: ["16.2.10"] },
    node: ">=22.0.0",
    browsers: [{ name: "chromium" as const, minimumVersion: "120" }],
    rendering: { ssr: "supported" as const, hydration: "supported" as const, clientBoundary: true },
    styling: "css" as const,
    requiredPackages: [],
    requiredCapabilities: ["css" as const],
  };
  const schemaEvidenceDigest = sha256Digest(stableSerialize({ artifact, design, delivery, compatibility }));
  const exactSourceEvidenceDigest = sha256Digest(stableSerialize({ sourceDigest, sourceFiles: sourceBundle.sourceFiles, deliveryFiles: sourceBundle.deliveryFiles }));
  const evidence = {
    schemaVersion: "2.0" as const,
    id: "nacre-candidate-evidence",
    artifactRef: NACRE_CANDIDATE_REF,
    sourceDigest,
    createdAt: NACRE_CANDIDATE_CREATED_AT,
    complete: false,
    items: [
      { id: "schema-validation", kind: "schema" as const, artifactRef: NACRE_CANDIDATE_REF, sourceDigest, evidenceDigest: schemaEvidenceDigest, outcome: "passed" as const, summary: "The generated candidate contracts passed strict schema validation.", producedAt: NACRE_CANDIDATE_CREATED_AT, producer: { name: "@auora/release-engine", version: "0.1.0" }, environment: { mode: "deterministic-generator" } },
      { id: "exact-source-bundle", kind: "exact-source" as const, artifactRef: NACRE_CANDIDATE_REF, sourceDigest, evidenceDigest: exactSourceEvidenceDigest, outcome: "passed" as const, summary: "Every declared candidate source digest was derived from canonical repository bytes.", producedAt: NACRE_CANDIDATE_CREATED_AT, producer: { name: "@auora/release-engine", version: "0.1.0" }, environment: { mode: "deterministic-generator" } },
    ],
  };
  const gates = [
    { id: "schema", status: "passed" as const, blocking: true, message: "Strict candidate schemas passed generation.", evidenceIds: ["schema-validation"] },
    { id: "exact-source", status: "passed" as const, blocking: true, message: "Canonical source bytes produced deterministic digests.", evidenceIds: ["exact-source-bundle"] },
    ...["typecheck", "unit", "consumer-compile", "interaction", "accessibility", "responsive", "reduced-motion", "performance", "originality-text", "originality-visual", "provenance", "license", "human-approval", "security", "sbom"].map((id) => ({
      id,
      status: "not-run" as const,
      blocking: true,
      message: `${id} evidence has not been produced for this candidate.`,
      evidenceIds: [] as string[],
    })),
  ];
  const blockingGateIds = gates.filter(({ blocking, status }) => blocking && status !== "passed").map(({ id }) => id).sort();
  return CandidateReleaseManifestV2Schema.parse({
    schemaVersion: "2.0",
    ref: NACRE_CANDIDATE_REF,
    sourceDigest,
    createdAt: NACRE_CANDIDATE_CREATED_AT,
    artifact,
    design,
    prompt: { path: "docs/proof-fixtures.md", digest: fileDigest(sourceBundle.sourceFiles, "docs/proof-fixtures.md"), compilerVersion: "1.0.0" },
    delivery,
    compatibility,
    evidence,
    gateReport: {
      schemaVersion: "2.0",
      id: "nacre-candidate-gates",
      candidateRef: NACRE_CANDIDATE_REF,
      sourceDigest,
      gateVersion: "1.0.0",
      evaluatedAt: NACRE_CANDIDATE_CREATED_AT,
      gates,
      overall: "incomplete",
      blockingGateIds,
      recommendation: "hold",
      humanApprovalRequired: true,
    },
    license: { spdx: "MIT", copyrightHolder: "AUORA contributors", sourceOwned: true, assetRightsComplete: true },
    changelog: ["Initial deterministic Nacre Design CI proof candidate; rendered and human evidence remain incomplete."],
    designCi,
    status: "candidate",
  });
}

export async function buildNacreCandidate(root: string, parameters: ParameterContract): Promise<NacreCandidateBuild> {
  const source = await readCanonicalSource(root);
  const intentContracts = {
    "next-app": buildNacreIntentContract(source.sourceDigest, source.sourceFiles, "app/auora/nacre-control-plane"),
    "next-src-app": buildNacreIntentContract(source.sourceDigest, source.sourceFiles, "src/app/auora/nacre-control-plane"),
  } as const;
  const serializedIntentContracts = {
    "next-app": renderCanonicalJson(intentContracts["next-app"]),
    "next-src-app": renderCanonicalJson(intentContracts["next-src-app"]),
  } as const;
  const intentContractDigests = {
    "next-app": sha256Digest(serializedIntentContracts["next-app"]),
    "next-src-app": sha256Digest(serializedIntentContracts["next-src-app"]),
  } as const;
  const assertionPlans = {
    "next-app": buildNacreAssertionPlan("next-app", intentContracts["next-app"]),
    "next-src-app": buildNacreAssertionPlan("next-src-app", intentContracts["next-src-app"]),
  } as const;
  const serializedAssertionPlans = {
    "next-app": renderCanonicalJson(assertionPlans["next-app"]),
    "next-src-app": renderCanonicalJson(assertionPlans["next-src-app"]),
  } as const;
  const assertionPlanDigests = {
    "next-app": sha256Digest(serializedAssertionPlans["next-app"]),
    "next-src-app": sha256Digest(serializedAssertionPlans["next-src-app"]),
  } as const;
  const profile = (
    id: "next-app" | "next-src-app",
    appRoot: "app" | "src/app",
    deliveryId: "next-app-source" | "next-src-app-source",
    artifactRoot: "app/auora/nacre-control-plane" | "src/app/auora/nacre-control-plane",
    intentBundlePath: string,
    assertionBundlePath: string,
  ) => ({
    id,
    adapter: "next-app-router" as const,
    appRoot,
    deliveryId,
    artifactRoot,
    route: "/auora/nacre-control-plane",
    intentContract: {
      schemaId: "auora.design-ci.intent-contract" as const,
      id: intentContracts[id].id,
      artifactRef: NACRE_CANDIDATE_REF,
      sourceDigest: source.sourceDigest,
      bundlePath: intentBundlePath,
      digest: intentContractDigests[id],
      bytes: byteLength(serializedIntentContracts[id]),
      mediaType: "application/json" as const,
      installPath: ".auora/contracts/nacre-control-plane.intent.json",
    },
    assertionPlan: {
      schemaId: "auora.design-ci.assertion-plan" as const,
      id: assertionPlans[id].id,
      artifactRef: NACRE_CANDIDATE_REF,
      sourceDigest: source.sourceDigest,
      intentContractId: intentContracts[id].id,
      intentContractDigest: intentContractDigests[id],
      bundlePath: assertionBundlePath,
      digest: assertionPlanDigests[id],
      bytes: byteLength(serializedAssertionPlans[id]),
      mediaType: "application/json" as const,
      installPath: ".auora/contracts/nacre-control-plane.assertion-plan.json",
    },
  });
  const designCi: ReleaseDesignCiBundleV1 = {
    schemaVersion: "1.0.0",
    profiles: [
      profile("next-app", "app", "next-app-source", "app/auora/nacre-control-plane", "intent/intent-contract.json", "intent/assertion-plan.json"),
      profile("next-src-app", "src/app", "next-src-app-source", "src/app/auora/nacre-control-plane", "intent/intent-contract.src-app.json", "intent/assertion-plan.src-app.json"),
    ],
  };
  const candidateManifest = buildCandidateManifest(parameters, source, designCi);
  const candidateManifestDigest = sha256Digest(stableSerialize(candidateManifest));
  const sourceBundle: NacreCandidateSourceBundleRecord = {
    schemaVersion: "1.0.0",
    artifactRef: NACRE_CANDIDATE_REF,
    status: "candidate",
    publishable: false,
    originSourceDigest: source.sourceDigest,
    provenanceDigest: sha256Digest(stableSerialize(source.sourceFiles)),
    sourceFiles: source.sourceFiles,
    deliveryFiles: source.deliveryFiles,
    intentContractDigests,
    assertionPlanDigests,
    candidateManifestDigest,
    canonicalInputs: NACRE_CANDIDATE_INPUTS.map(({ repoPath }) => repoPath),
    generatedOutputs: Object.values(NACRE_CANDIDATE_OUTPUT_PATHS),
    excludedGeneratedBindings: Object.values(NACRE_CANDIDATE_OUTPUT_PATHS),
    evidenceState: "incomplete",
    releaseBoundary: "candidate-requires-rendered-evidence-human-approval-and-signature",
  };
  const serializedFiles = {
    [NACRE_CANDIDATE_OUTPUT_PATHS.sourceBundle]: renderJson(sourceBundle),
    [NACRE_CANDIDATE_OUTPUT_PATHS.intentContract]: serializedIntentContracts["next-app"],
    [NACRE_CANDIDATE_OUTPUT_PATHS.srcAppIntentContract]: serializedIntentContracts["next-src-app"],
    [NACRE_CANDIDATE_OUTPUT_PATHS.assertionPlan]: serializedAssertionPlans["next-app"],
    [NACRE_CANDIDATE_OUTPUT_PATHS.srcAppAssertionPlan]: serializedAssertionPlans["next-src-app"],
    [NACRE_CANDIDATE_OUTPUT_PATHS.candidateManifest]: renderJson(candidateManifest),
  };
  return {
    sourceBundle,
    intentContract: intentContracts["next-app"],
    intentContracts,
    assertionPlans,
    candidateManifest,
    serializedFiles,
  };
}

export async function writeNacreCandidate(root: string, parameters: ParameterContract): Promise<NacreCandidateBuild> {
  const build = await buildNacreCandidate(root, parameters);
  for (const [relativePath, contents] of Object.entries(build.serializedFiles)) {
    const outputPath = path.join(root, relativePath);
    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, contents, "utf8");
  }
  return build;
}

export async function validateNacreCandidate(root: string, parameters: ParameterContract): Promise<NacreCandidateBuild> {
  const build = await buildNacreCandidate(root, parameters);
  for (const [relativePath, expected] of Object.entries(build.serializedFiles)) {
    let actual: string;
    try {
      actual = await readFile(path.join(root, relativePath), "utf8");
    } catch {
      throw new Error(`Nacre candidate output is missing: ${relativePath}. Run pnpm nacre:candidate:build.`);
    }
    if (actual !== expected) throw new Error(`Nacre candidate output is stale: ${relativePath}. Run pnpm nacre:candidate:build.`);
  }
  return build;
}

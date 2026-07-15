import { z } from "zod";
import {
  ArtifactRefSchema,
  ExactSemverSchema,
  IsoDateTimeSchema,
  NonEmptyTextSchema,
  PublicPathSchema,
  RelativePathSchema,
  Sha256DigestSchema,
  SlugSchema,
  artifactRefsEqual,
} from "./primitives.js";

export const INTENT_CONTRACT_V1_SCHEMA_ID = "auora.design-ci.intent-contract" as const;
export const INTENT_CONTRACT_V1_SCHEMA_VERSION = "1.0.0" as const;
export const RULE_V1_SCHEMA_ID = "auora.design-ci.rule" as const;
export const RULE_V1_SCHEMA_VERSION = "1.0.0" as const;
export const SCENARIO_V1_SCHEMA_ID = "auora.design-ci.scenario" as const;
export const SCENARIO_V1_SCHEMA_VERSION = "1.0.0" as const;
export const ISSUE_TARGET_V1_SCHEMA_ID = "auora.design-ci.issue-target" as const;
export const ISSUE_TARGET_V1_SCHEMA_VERSION = "1.0.0" as const;
export const CHECK_REPORT_V1_SCHEMA_ID = "auora.design-ci.check-report" as const;
export const CHECK_REPORT_V1_SCHEMA_VERSION = "1.0.0" as const;
export const PATCH_PROPOSAL_V1_SCHEMA_ID = "auora.design-ci.patch-proposal" as const;
export const PATCH_PROPOSAL_V1_SCHEMA_VERSION = "1.0.0" as const;
export const RECHECK_DELTA_V1_SCHEMA_ID = "auora.design-ci.recheck-delta" as const;
export const RECHECK_DELTA_V1_SCHEMA_VERSION = "1.0.0" as const;
export const EVIDENCE_ATTESTATION_V1_SCHEMA_ID = "auora.design-ci.evidence-attestation" as const;
export const EVIDENCE_ATTESTATION_V1_SCHEMA_VERSION = "1.0.0" as const;
export const HUMAN_APPROVAL_V1_SCHEMA_ID = "auora.design-ci.human-approval" as const;
export const HUMAN_APPROVAL_V1_SCHEMA_VERSION = "1.0.0" as const;
export const DESIGN_CI_ERROR_V1_SCHEMA_ID = "auora.design-ci.error" as const;
export const DESIGN_CI_ERROR_V1_SCHEMA_VERSION = "1.0.0" as const;
export const ASSERTION_PLAN_V1_SCHEMA_ID = "auora.design-ci.assertion-plan" as const;
export const ASSERTION_PLAN_V1_SCHEMA_VERSION = "1.0.0" as const;
export const RELEASE_DESIGN_CI_BUNDLE_V1_SCHEMA_VERSION = "1.0.0" as const;

/** Convenience only; public families use the independently exported versions above. */
export const DESIGN_CI_SCHEMA_VERSION = "1.0.0" as const;

export const CheckResultV1Schema = z.enum([
  "passed",
  "failed",
  "inconclusive",
  "stale",
  "environment-error",
]);

export const RequestedBehaviorResultV1Schema = z.enum([
  "passed",
  "failed",
  "inconclusive",
  "stale",
  "environment-error",
]);

export const RuleResultV1Schema = z.enum([
  "passed",
  "failed",
  "aligned",
  "drift",
  "inconclusive",
  "stale",
  "environment-error",
]);

export const RecheckResultV1Schema = z.enum([
  "accepted",
  "rejected",
  "inconclusive",
  "stale",
  "environment-error",
]);

export const RequestedBehaviorSurvivalV1Schema = z.enum([
  "preserved",
  "regressed",
  "inconclusive",
  "stale",
  "environment-error",
]);

export const DesignCiErrorCodeV1Schema = z.enum([
  "contract-invalid",
  "environment-unavailable",
  "source-stale",
  "evidence-stale",
  "target-unresolved",
  "patch-stale",
  "budget-exceeded",
  "requested-behavior-regressed",
  "recheck-regressed",
  "approval-invalid",
  "internal-error",
]);

export const DesignCiPhaseV1Schema = z.enum([
  "init",
  "resolve",
  "install",
  "check",
  "explain",
  "propose",
  "apply",
  "recheck",
  "approve",
]);

export const MutationOutcomeV1Schema = z.enum([
  "none",
  "staged",
  "applied",
  "rolled-back",
  "recovery-required",
]);

export const RuleEnforcementV1Schema = z.enum(["hard", "soft"]);
export const RuleSeverityV1Schema = z.enum(["blocking", "high", "medium", "low"]);

const AssertionNodeIdSchema = z.string().min(1).max(120).regex(/^[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/u);
const AssertionTargetV1Schema = z.strictObject({
  nodeId: AssertionNodeIdSchema,
  occurrence: z.number().int().min(0).max(31).optional(),
});
const AssertionKeyV1Schema = z.enum(["Enter", "Space", "Escape", "Tab", "Shift+Tab", "ArrowUp", "ArrowDown", "Home", "End"]);
const AssertionAttributeV1Schema = z.enum(["href", "aria-expanded", "aria-controls", "aria-label", "data-auora-value", "data-auora-state"]);
const AssertionStepV1Schema = z.discriminatedUnion("op", [
  z.strictObject({ op: z.literal("focus"), target: AssertionTargetV1Schema }),
  z.strictObject({ op: z.literal("click"), target: AssertionTargetV1Schema }),
  z.strictObject({ op: z.literal("press"), target: AssertionTargetV1Schema, key: AssertionKeyV1Schema }),
  z.strictObject({ op: z.literal("expect-count"), nodeId: AssertionNodeIdSchema, equals: z.number().int().min(0).max(64) }),
  z.strictObject({ op: z.literal("expect-visible"), target: AssertionTargetV1Schema }),
  z.strictObject({ op: z.literal("expect-focused"), target: AssertionTargetV1Schema }),
  z.strictObject({ op: z.literal("expect-text"), target: AssertionTargetV1Schema, match: z.enum(["equals", "contains"]), value: z.string().min(1).max(240) }),
  z.strictObject({ op: z.literal("expect-attribute"), target: AssertionTargetV1Schema, name: AssertionAttributeV1Schema, value: z.string().max(240) }),
  z.strictObject({ op: z.literal("expect-attribute-values"), nodeId: AssertionNodeIdSchema, name: z.literal("data-auora-value"), values: z.array(z.string().min(1).max(120)).min(1).max(32).superRefine((values, context) => {
    if (new Set(values).size !== values.length) context.addIssue({ code: "custom", message: "Expected attribute values must be unique." });
  }) }),
  z.strictObject({ op: z.literal("expect-url-hash"), value: z.string().min(1).max(120).regex(/^#[A-Za-z][A-Za-z0-9._:-]*$/u) }),
  z.strictObject({ op: z.literal("expect-gap"), first: AssertionTargetV1Schema, second: AssertionTargetV1Schema, axis: z.enum(["horizontal", "vertical"]), maximumPx: z.number().nonnegative().max(100) }),
]);

const AssertionCaseV1Schema = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("requested-behavior"),
    assertionId: SlugSchema,
    scenarioId: SlugSchema,
    steps: z.array(AssertionStepV1Schema).min(1).max(48),
  }),
  z.strictObject({
    kind: z.literal("interaction-state"),
    ruleId: SlugSchema,
    scenarioId: SlugSchema,
    steps: z.array(AssertionStepV1Schema).min(1).max(48),
  }),
]);

export const AssertionPlanV1Schema = z.strictObject({
  schemaId: z.literal(ASSERTION_PLAN_V1_SCHEMA_ID),
  schemaVersion: z.literal(ASSERTION_PLAN_V1_SCHEMA_VERSION),
  id: SlugSchema,
  artifactRef: ArtifactRefSchema,
  sourceDigest: Sha256DigestSchema,
  intentContractId: SlugSchema,
  intentContractDigest: Sha256DigestSchema,
  cases: z.array(AssertionCaseV1Schema).min(1).max(128),
}).superRefine((plan, context) => {
  const identities = plan.cases.map((item) => item.kind === "requested-behavior" ? `assertion:${item.assertionId}` : `rule:${item.ruleId}`);
  if (new Set(identities).size !== identities.length) context.addIssue({ code: "custom", path: ["cases"], message: "Assertion-plan bindings must be unique." });
});

const ReleaseDesignCiSidecarCommonV1Shape = {
  bundlePath: RelativePathSchema,
  digest: Sha256DigestSchema,
  bytes: z.number().int().positive(),
  mediaType: z.literal("application/json"),
  installPath: RelativePathSchema,
  id: SlugSchema,
  artifactRef: ArtifactRefSchema,
  sourceDigest: Sha256DigestSchema,
} as const;

export const ReleaseDesignCiIntentSidecarV1Schema = z.strictObject({
  ...ReleaseDesignCiSidecarCommonV1Shape,
  schemaId: z.literal(INTENT_CONTRACT_V1_SCHEMA_ID),
});

export const ReleaseDesignCiAssertionPlanSidecarV1Schema = z.strictObject({
  ...ReleaseDesignCiSidecarCommonV1Shape,
  schemaId: z.literal(ASSERTION_PLAN_V1_SCHEMA_ID),
  intentContractId: SlugSchema,
  intentContractDigest: Sha256DigestSchema,
});

export const ReleaseDesignCiProfileV1Schema = z.strictObject({
  id: SlugSchema,
  adapter: z.literal("next-app-router"),
  appRoot: z.enum(["app", "src/app"]),
  deliveryId: SlugSchema,
  artifactRoot: RelativePathSchema,
  route: PublicPathSchema,
  intentContract: ReleaseDesignCiIntentSidecarV1Schema,
  assertionPlan: ReleaseDesignCiAssertionPlanSidecarV1Schema,
}).superRefine((profile, context) => {
  if (!profile.artifactRoot.startsWith(`${profile.appRoot}/`)) context.addIssue({ code: "custom", path: ["artifactRoot"], message: "The artifact root must live below the profile app root." });
  if (profile.artifactRoot !== `${profile.appRoot}${profile.route}`) context.addIssue({ code: "custom", path: ["artifactRoot"], message: "The artifact root must be the exact app-root-relative route destination." });
  if (profile.intentContract.installPath === profile.assertionPlan.installPath) context.addIssue({ code: "custom", path: ["assertionPlan", "installPath"], message: "Intent and assertion-plan install paths must differ." });
  for (const [sidecarName, sidecar] of [["intentContract", profile.intentContract], ["assertionPlan", profile.assertionPlan]] as const) {
    if (!sidecar.bundlePath.endsWith(".json")) context.addIssue({ code: "custom", path: [sidecarName, "bundlePath"], message: "A Design CI sidecar bundle path must identify a JSON document." });
    if (!sidecar.installPath.startsWith(".auora/contracts/") || !sidecar.installPath.endsWith(".json")) context.addIssue({ code: "custom", path: [sidecarName, "installPath"], message: "A Design CI sidecar must install as JSON below .auora/contracts." });
  }
  if (!artifactRefsEqual(profile.intentContract.artifactRef, profile.assertionPlan.artifactRef) || profile.intentContract.sourceDigest !== profile.assertionPlan.sourceDigest) {
    context.addIssue({ code: "custom", path: ["assertionPlan"], message: "Intent and assertion-plan descriptors must bind the same artifact origin." });
  }
  if (profile.assertionPlan.intentContractId !== profile.intentContract.id || profile.assertionPlan.intentContractDigest !== profile.intentContract.digest) {
    context.addIssue({ code: "custom", path: ["assertionPlan"], message: "The assertion-plan descriptor must bind the exact intent descriptor." });
  }
});

export const ReleaseDesignCiBundleV1Schema = z.strictObject({
  schemaVersion: z.literal(RELEASE_DESIGN_CI_BUNDLE_V1_SCHEMA_VERSION),
  profiles: z.array(ReleaseDesignCiProfileV1Schema).min(1).max(8),
}).superRefine((bundle, context) => {
  const ids = bundle.profiles.map(({ id }) => id);
  if (new Set(ids).size !== ids.length) context.addIssue({ code: "custom", path: ["profiles"], message: "Design CI profile ids must be unique." });
  const bundlePaths = bundle.profiles.flatMap(({ intentContract, assertionPlan }) => [intentContract.bundlePath, assertionPlan.bundlePath]);
  if (new Set(bundlePaths).size !== bundlePaths.length) context.addIssue({ code: "custom", path: ["profiles"], message: "Design CI sidecar bundle paths must be unique." });
});

export const RuleKindV1Schema = z.enum([
  "node-exists",
  "source-order",
  "no-overflow",
  "within-viewport",
  "relative-prominence",
  "alignment",
  "text-measure",
  "computed-token",
  "axe",
  "focus-order",
  "interaction-state",
  "reduced-motion",
  "requested-behavior",
]);

export const DesignRuleKindV1Schema = z.enum([
  "node-exists",
  "source-order",
  "no-overflow",
  "within-viewport",
  "relative-prominence",
  "alignment",
  "text-measure",
  "computed-token",
  "axe",
  "focus-order",
  "interaction-state",
  "reduced-motion",
]);

export const EvidenceObligationV1Schema = z.enum([
  "dom",
  "computed-style",
  "screenshot",
  "accessibility-tree",
  "axe-result",
  "interaction-trace",
  "source-map",
  "source-text",
  "motion-sample",
  "requested-behavior-assertion",
]);

export const EvidenceTypeV1Schema = z.enum([
  "dom-snapshot",
  "computed-style",
  "screenshot",
  "accessibility-tree",
  "axe-result",
  "interaction-trace",
  "source-map",
  "source-text",
  "motion-sample",
  "requested-behavior-assertion",
  "consumer-build",
]);

const AuoraNodeIdSchema = z.string().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9._:-]*$/u);
const UniqueSlugArraySchema = z.array(SlugSchema).superRefine((values, context) => {
  if (new Set(values).size !== values.length) context.addIssue({ code: "custom", message: "Values must be unique." });
});
const UniqueNodeArraySchema = z.array(AuoraNodeIdSchema).superRefine((values, context) => {
  if (new Set(values).size !== values.length) context.addIssue({ code: "custom", message: "Node ids must be unique." });
});

const SchemaIdentity = <Id extends string, Version extends string>(schemaId: Id, schemaVersion: Version) => ({
  schemaId: z.literal(schemaId),
  schemaVersion: z.literal(schemaVersion),
});

export const ViewportV1Schema = z.strictObject({
  width: z.number().int().min(200).max(7680),
  height: z.number().int().min(200).max(4320),
});

export const ScenarioV1Schema = z.strictObject({
  ...SchemaIdentity(SCENARIO_V1_SCHEMA_ID, SCENARIO_V1_SCHEMA_VERSION),
  id: SlugSchema,
  fixtureId: SlugSchema,
  viewport: ViewportV1Schema,
  stateId: SlugSchema,
  motion: z.enum(["full", "reduced"]),
  colorScheme: z.enum(["light", "dark", "system"]),
  input: z.enum(["keyboard", "pointer", "touch"]),
  network: z.enum(["online", "offline"]),
  zoomPercent: z.number().int().min(50).max(400),
  textScalePercent: z.number().int().min(100).max(200),
});

const commonRuleShape = {
  ...SchemaIdentity(RULE_V1_SCHEMA_ID, RULE_V1_SCHEMA_VERSION),
  id: SlugSchema,
  enforcement: RuleEnforcementV1Schema,
  severity: RuleSeverityV1Schema,
  targetNodeIds: UniqueNodeArraySchema.min(1),
  scenarioId: SlugSchema,
  evidenceObligations: z.array(EvidenceObligationV1Schema).min(1).superRefine((values, context) => {
    if (new Set(values).size !== values.length) context.addIssue({ code: "custom", message: "Evidence obligations must be unique." });
  }),
  rationale: z.string().trim().min(12),
} as const;

const NodeExistsRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("node-exists"),
  expected: z.strictObject({ minimumCount: z.number().int().min(1), maximumCount: z.number().int().min(1).optional() }),
});

const SourceOrderRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("source-order"),
  expected: z.strictObject({ beforeNodeId: AuoraNodeIdSchema, afterNodeId: AuoraNodeIdSchema }),
});

const NoOverflowRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("no-overflow"),
  expected: z.strictObject({ axis: z.enum(["x", "y", "both"]), maximumOverflowPx: z.number().nonnegative().max(64) }),
});

const WithinViewportRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("within-viewport"),
  expected: z.strictObject({
    edges: z.array(z.enum(["top", "right", "bottom", "left"])).min(1).superRefine((values, context) => {
      if (new Set(values).size !== values.length) context.addIssue({ code: "custom", message: "Viewport edges must be unique." });
    }),
    tolerancePx: z.number().nonnegative().max(64),
  }),
});

const RelativeProminenceRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("relative-prominence"),
  expected: z.strictObject({
    subjectNodeId: AuoraNodeIdSchema,
    referenceNodeId: AuoraNodeIdSchema,
    metric: z.enum(["font-size", "area", "contrast"]),
    comparator: z.enum(["greater-than-or-equal", "less-than-or-equal"]),
    ratio: z.number().positive().max(100),
  }),
});

const AlignmentRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("alignment"),
  expected: z.strictObject({
    nodeIds: UniqueNodeArraySchema.min(2),
    axis: z.enum(["horizontal", "vertical", "baseline"]),
    tolerancePx: z.number().nonnegative().max(64),
  }),
});

const TextMeasureRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("text-measure"),
  expected: z.strictObject({ nodeId: AuoraNodeIdSchema, minimumCh: z.number().positive().max(200), maximumCh: z.number().positive().max(200) }),
});

const ComputedTokenRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("computed-token"),
  expected: z.strictObject({
    nodeId: AuoraNodeIdSchema,
    property: z.string().min(1).max(128).regex(/^--?[a-z][a-z0-9-]*$/u),
    token: SlugSchema,
    computedValue: NonEmptyTextSchema,
  }),
});

const AxeRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("axe"),
  expected: z.strictObject({
    impacts: z.array(z.enum(["critical", "serious", "moderate", "minor"])).min(1).superRefine((values, context) => {
      if (new Set(values).size !== values.length) context.addIssue({ code: "custom", message: "Axe impacts must be unique." });
    }),
    maximumViolations: z.number().int().nonnegative(),
  }),
});

const FocusOrderRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("focus-order"),
  expected: z.strictObject({ orderedNodeIds: UniqueNodeArraySchema.min(1), exact: z.boolean() }),
});

const InteractionStateRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("interaction-state"),
  expected: z.strictObject({ nodeId: AuoraNodeIdSchema, stateId: SlugSchema, assertion: z.string().trim().min(8) }),
});

const ReducedMotionRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("reduced-motion"),
  expected: z.strictObject({ nodeId: AuoraNodeIdSchema, maximumDurationMs: z.number().int().nonnegative().max(10_000), continuousMotionAllowed: z.literal(false) }),
});

const RequestedBehaviorRuleV1Schema = z.strictObject({
  ...commonRuleShape,
  kind: z.literal("requested-behavior"),
  assertionId: SlugSchema,
  expected: z.strictObject({ outcome: z.literal("passed") }),
});

export const RuleV1Schema = z.discriminatedUnion("kind", [
  NodeExistsRuleV1Schema,
  SourceOrderRuleV1Schema,
  NoOverflowRuleV1Schema,
  WithinViewportRuleV1Schema,
  RelativeProminenceRuleV1Schema,
  AlignmentRuleV1Schema,
  TextMeasureRuleV1Schema,
  ComputedTokenRuleV1Schema,
  AxeRuleV1Schema,
  FocusOrderRuleV1Schema,
  InteractionStateRuleV1Schema,
  ReducedMotionRuleV1Schema,
  RequestedBehaviorRuleV1Schema,
]).superRefine((rule, context) => {
  const targets = new Set(rule.targetNodeIds);
  if (rule.enforcement === "hard" && !["blocking", "high"].includes(rule.severity)) {
    context.addIssue({ code: "custom", path: ["severity"], message: "Hard rules must use blocking or high severity." });
  }
  if (rule.kind === "node-exists" && rule.expected.maximumCount !== undefined && rule.expected.maximumCount < rule.expected.minimumCount) {
    context.addIssue({ code: "custom", path: ["expected", "maximumCount"], message: "Maximum count may not be lower than minimum count." });
  }
  if (rule.kind === "source-order") {
    if (rule.expected.beforeNodeId === rule.expected.afterNodeId) context.addIssue({ code: "custom", path: ["expected"], message: "Source-order nodes must differ." });
    if (!targets.has(rule.expected.beforeNodeId) || !targets.has(rule.expected.afterNodeId)) context.addIssue({ code: "custom", path: ["targetNodeIds"], message: "Source-order nodes must be declared targets." });
  }
  if (rule.kind === "relative-prominence") {
    if (rule.expected.subjectNodeId === rule.expected.referenceNodeId) context.addIssue({ code: "custom", path: ["expected"], message: "Prominence subject and reference nodes must differ." });
    if (!targets.has(rule.expected.subjectNodeId) || !targets.has(rule.expected.referenceNodeId)) context.addIssue({ code: "custom", path: ["targetNodeIds"], message: "Prominence nodes must be declared targets." });
  }
  if (rule.kind === "alignment" && rule.expected.nodeIds.some((nodeId) => !targets.has(nodeId))) {
    context.addIssue({ code: "custom", path: ["targetNodeIds"], message: "Alignment nodes must be declared targets." });
  }
  if (rule.kind === "text-measure") {
    if (rule.expected.minimumCh > rule.expected.maximumCh) context.addIssue({ code: "custom", path: ["expected"], message: "Minimum text measure may not exceed maximum text measure." });
    if (!targets.has(rule.expected.nodeId)) context.addIssue({ code: "custom", path: ["targetNodeIds"], message: "Text node must be a declared target." });
  }
  if (rule.kind === "computed-token" || rule.kind === "interaction-state" || rule.kind === "reduced-motion") {
    const nodeId = rule.expected.nodeId;
    if (!targets.has(nodeId)) context.addIssue({ code: "custom", path: ["targetNodeIds"], message: "Expected node must be a declared target." });
  }
  if (rule.kind === "focus-order" && rule.expected.orderedNodeIds.some((nodeId) => !targets.has(nodeId))) {
    context.addIssue({ code: "custom", path: ["targetNodeIds"], message: "Focus-order nodes must be declared targets." });
  }
  if (rule.kind === "requested-behavior") {
    if (rule.enforcement !== "hard" || rule.severity !== "blocking") context.addIssue({ code: "custom", path: ["enforcement"], message: "Requested behavior is always a blocking hard rule." });
    if (!rule.evidenceObligations.includes("requested-behavior-assertion")) context.addIssue({ code: "custom", path: ["evidenceObligations"], message: "Requested behavior requires assertion evidence." });
  } else if (rule.evidenceObligations.includes("requested-behavior-assertion")) {
    context.addIssue({ code: "custom", path: ["evidenceObligations"], message: "Design rules may not claim requested-behavior assertion evidence." });
  }
});

export const DiffBudgetV1Schema = z.strictObject({
  maximumFiles: z.number().int().min(1).max(100),
  maximumChangedLines: z.number().int().min(1).max(20_000),
  maximumAddedLines: z.number().int().nonnegative().max(20_000),
  maximumDeletedLines: z.number().int().nonnegative().max(20_000),
  maximumBytes: z.number().int().min(1).max(10_000_000),
}).superRefine((budget, context) => {
  if (budget.maximumAddedLines > budget.maximumChangedLines) context.addIssue({ code: "custom", path: ["maximumAddedLines"], message: "Added-line budget may not exceed changed-line budget." });
  if (budget.maximumDeletedLines > budget.maximumChangedLines) context.addIssue({ code: "custom", path: ["maximumDeletedLines"], message: "Deleted-line budget may not exceed changed-line budget." });
});

const FixtureV1Schema = z.strictObject({
  id: SlugSchema,
  path: RelativePathSchema,
  digest: Sha256DigestSchema,
});

const RequestedBehaviorAssertionV1Schema = z.strictObject({
  id: SlugSchema,
  description: z.string().trim().min(12),
  scenarioId: SlugSchema,
  evidenceObligations: z.array(EvidenceObligationV1Schema).min(1),
});

const ProtectedBehaviorV1Schema = z.strictObject({
  id: SlugSchema,
  description: z.string().trim().min(12),
  ruleIds: UniqueSlugArraySchema.min(1),
});

export const IntentContractV1Schema = z.strictObject({
  ...SchemaIdentity(INTENT_CONTRACT_V1_SCHEMA_ID, INTENT_CONTRACT_V1_SCHEMA_VERSION),
  id: SlugSchema,
  artifactRef: ArtifactRefSchema,
  sourceDigest: Sha256DigestSchema,
  createdAt: IsoDateTimeSchema,
  requestedChange: z.strictObject({
    id: SlugSchema,
    description: z.string().trim().min(12),
    assertions: z.array(RequestedBehaviorAssertionV1Schema).min(1),
  }),
  allowedPaths: z.array(RelativePathSchema).min(1).superRefine((paths, context) => {
    if (new Set(paths).size !== paths.length) context.addIssue({ code: "custom", message: "Allowed paths must be unique." });
  }),
  protectedBehaviors: z.array(ProtectedBehaviorV1Schema).min(1),
  rules: z.array(RuleV1Schema).min(1),
  fixtures: z.array(FixtureV1Schema).min(1),
  scenarios: z.array(ScenarioV1Schema).min(1),
  diffBudget: DiffBudgetV1Schema,
}).superRefine((contract, context) => {
  const ruleById = new Map(contract.rules.map((rule) => [rule.id, rule]));
  const fixtureIds = new Set(contract.fixtures.map(({ id }) => id));
  const scenarioIds = new Set(contract.scenarios.map(({ id }) => id));
  const assertionIds = contract.requestedChange.assertions.map(({ id }) => id);
  const requestedRules = contract.rules.filter((rule) => rule.kind === "requested-behavior");

  for (const [path, values] of [
    [["rules"], contract.rules.map(({ id }) => id)],
    [["fixtures"], contract.fixtures.map(({ id }) => id)],
    [["scenarios"], contract.scenarios.map(({ id }) => id)],
    [["requestedChange", "assertions"], assertionIds],
    [["protectedBehaviors"], contract.protectedBehaviors.map(({ id }) => id)],
  ] as const) {
    if (new Set(values).size !== values.length) context.addIssue({ code: "custom", path: [...path], message: "Ids must be unique within this collection." });
  }

  for (const [index, scenario] of contract.scenarios.entries()) {
    if (!fixtureIds.has(scenario.fixtureId)) context.addIssue({ code: "custom", path: ["scenarios", index, "fixtureId"], message: "Scenario fixture must exist in the contract." });
  }
  for (const [index, rule] of contract.rules.entries()) {
    if (!scenarioIds.has(rule.scenarioId)) context.addIssue({ code: "custom", path: ["rules", index, "scenarioId"], message: "Rule scenario must exist in the contract." });
  }
  for (const [index, assertion] of contract.requestedChange.assertions.entries()) {
    if (!scenarioIds.has(assertion.scenarioId)) context.addIssue({ code: "custom", path: ["requestedChange", "assertions", index, "scenarioId"], message: "Requested-behavior scenario must exist in the contract." });
    if (!assertion.evidenceObligations.includes("requested-behavior-assertion")) context.addIssue({ code: "custom", path: ["requestedChange", "assertions", index, "evidenceObligations"], message: "Requested behavior requires assertion evidence." });
    const matches = requestedRules.filter((rule) => rule.assertionId === assertion.id);
    if (matches.length !== 1) context.addIssue({ code: "custom", path: ["requestedChange", "assertions", index], message: "Every requested assertion requires exactly one requested-behavior rule." });
    if (matches[0] && matches[0].scenarioId !== assertion.scenarioId) context.addIssue({ code: "custom", path: ["requestedChange", "assertions", index, "scenarioId"], message: "Requested assertion and rule must use the same scenario." });
  }
  for (const [index, rule] of requestedRules.entries()) {
    if (!assertionIds.includes(rule.assertionId)) context.addIssue({ code: "custom", path: ["rules", index, "assertionId"], message: "Requested-behavior rule must reference a declared assertion." });
  }
  for (const [index, behavior] of contract.protectedBehaviors.entries()) {
    for (const ruleId of behavior.ruleIds) {
      const rule = ruleById.get(ruleId);
      if (!rule) context.addIssue({ code: "custom", path: ["protectedBehaviors", index, "ruleIds"], message: "Protected behavior must reference existing rules." });
      else if (rule.kind === "requested-behavior") context.addIssue({ code: "custom", path: ["protectedBehaviors", index, "ruleIds"], message: "Requested behavior must remain separate from protected design behavior." });
    }
  }
});

export const SourceRangeV1Schema = z.strictObject({
  path: RelativePathSchema,
  start: z.strictObject({ line: z.number().int().min(1), column: z.number().int().min(1) }),
  end: z.strictObject({ line: z.number().int().min(1), column: z.number().int().min(1) }),
}).superRefine((range, context) => {
  if (range.end.line < range.start.line || (range.end.line === range.start.line && range.end.column < range.start.column)) {
    context.addIssue({ code: "custom", path: ["end"], message: "Source range end may not precede its start." });
  }
});

export const BoundsV1Schema = z.strictObject({
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().nonnegative().finite(),
  height: z.number().nonnegative().finite(),
});

const LocatorProvenanceV1Schema = z.strictObject({
  strategy: z.literal("data-auora-node"),
  attribute: z.literal("data-auora-node"),
  value: AuoraNodeIdSchema,
  producer: z.strictObject({ name: NonEmptyTextSchema, version: ExactSemverSchema }),
  observedAt: IsoDateTimeSchema,
  frameDigest: Sha256DigestSchema,
  sourceDigest: Sha256DigestSchema,
  screenshotDigest: Sha256DigestSchema,
});

const issueTargetCommonShape = {
  ...SchemaIdentity(ISSUE_TARGET_V1_SCHEMA_ID, ISSUE_TARGET_V1_SCHEMA_VERSION),
  frameId: SlugSchema,
  nodeId: AuoraNodeIdSchema,
  locator: LocatorProvenanceV1Schema,
  coordinateSpace: z.enum(["viewport", "document", "frame"]),
  viewport: ViewportV1Schema,
  scroll: z.strictObject({ x: z.number().nonnegative().finite(), y: z.number().nonnegative().finite() }),
  devicePixelRatio: z.number().positive().max(8),
  zoomPercent: z.number().int().min(50).max(400),
  frameDigest: Sha256DigestSchema,
  sourceDigest: Sha256DigestSchema,
  screenshotDigest: Sha256DigestSchema,
} as const;

const ResolvedIssueTargetV1Schema = z.strictObject({
  ...issueTargetCommonShape,
  resolution: z.literal("resolved"),
  source: SourceRangeV1Schema,
  bounds: BoundsV1Schema,
});

const StaleIssueTargetV1Schema = z.strictObject({
  ...issueTargetCommonShape,
  resolution: z.literal("stale"),
  staleReasons: z.array(z.enum(["frame", "source", "screenshot", "node"])).min(1),
  lastKnownSource: SourceRangeV1Schema.optional(),
  lastKnownBounds: BoundsV1Schema.optional(),
});

const UnresolvedIssueTargetV1Schema = z.strictObject({
  ...issueTargetCommonShape,
  resolution: z.literal("unresolved"),
  reason: z.enum(["node-missing", "source-map-missing", "frame-unavailable", "ambiguous"]),
});

export const IssueTargetV1Schema = z.discriminatedUnion("resolution", [
  ResolvedIssueTargetV1Schema,
  StaleIssueTargetV1Schema,
  UnresolvedIssueTargetV1Schema,
]).superRefine((target, context) => {
  if (target.locator.value !== target.nodeId) context.addIssue({ code: "custom", path: ["locator", "value"], message: "Locator value must match the issue node id." });
  for (const key of ["frameDigest", "sourceDigest", "screenshotDigest"] as const) {
    if (target.locator[key] !== target[key]) context.addIssue({ code: "custom", path: ["locator", key], message: `Locator ${key} must match the target binding.` });
  }
  if (target.resolution === "stale" && new Set(target.staleReasons).size !== target.staleReasons.length) {
    context.addIssue({ code: "custom", path: ["staleReasons"], message: "Stale reasons must be unique." });
  }
});

export const EnvironmentV1Schema = z.strictObject({
  nodeVersion: ExactSemverSchema,
  operatingSystem: NonEmptyTextSchema,
  architecture: NonEmptyTextSchema,
  browser: z.strictObject({ name: z.literal("chromium"), version: ExactSemverSchema, revision: NonEmptyTextSchema }),
  adapter: z.strictObject({ name: NonEmptyTextSchema, version: ExactSemverSchema }),
  locale: NonEmptyTextSchema,
  timezone: NonEmptyTextSchema,
  externalNetworkBlocked: z.boolean(),
  mode: z.enum(["production", "development"]),
});

const FreshnessV1Schema = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("fresh"), checkedAt: IsoDateTimeSchema }),
  z.strictObject({ status: z.literal("stale"), checkedAt: IsoDateTimeSchema, reasons: z.array(NonEmptyTextSchema).min(1) }),
]);

const ProbeProvenanceV1Schema = z.strictObject({
  producer: z.strictObject({ name: NonEmptyTextSchema, version: ExactSemverSchema }),
  adapter: z.strictObject({ name: NonEmptyTextSchema, version: ExactSemverSchema }),
  scenarioIds: UniqueSlugArraySchema.min(1),
  startedAt: IsoDateTimeSchema,
  completedAt: IsoDateTimeSchema,
  durationMs: z.number().int().nonnegative(),
}).superRefine((probe, context) => {
  if (Date.parse(probe.completedAt) < Date.parse(probe.startedAt)) context.addIssue({ code: "custom", path: ["completedAt"], message: "Probe completion may not precede its start." });
});

const ObservationV1Schema = z.strictObject({
  summary: NonEmptyTextSchema,
  value: z.json(),
});

const DesignRuleCheckV1Schema = z.strictObject({
  ruleId: SlugSchema,
  ruleKind: DesignRuleKindV1Schema,
  enforcement: RuleEnforcementV1Schema,
  severity: RuleSeverityV1Schema,
  scenarioId: SlugSchema,
  result: RuleResultV1Schema,
  expected: ObservationV1Schema,
  actual: ObservationV1Schema,
  evidenceAttestationIds: UniqueSlugArraySchema.min(1),
  target: IssueTargetV1Schema.optional(),
  message: z.string().trim().min(8),
}).superRefine((result, context) => {
  const allowed = result.enforcement === "hard"
    ? new Set(["passed", "failed", "inconclusive", "stale", "environment-error"])
    : new Set(["aligned", "drift", "inconclusive", "stale", "environment-error"]);
  if (!allowed.has(result.result)) context.addIssue({ code: "custom", path: ["result"], message: `${result.enforcement} rule result uses an invalid outcome.` });
  if ((result.result === "failed" || result.result === "drift") && !result.target) context.addIssue({ code: "custom", path: ["target"], message: "Failures and drift require an issue target." });
  if (result.result === "stale" && result.target?.resolution !== "stale") context.addIssue({ code: "custom", path: ["target"], message: "A stale result requires a stale target." });
});

const RequestedBehaviorCheckV1Schema = z.strictObject({
  assertionId: SlugSchema,
  ruleId: SlugSchema,
  scenarioId: SlugSchema,
  result: RequestedBehaviorResultV1Schema,
  expected: ObservationV1Schema,
  actual: ObservationV1Schema,
  evidenceAttestationIds: UniqueSlugArraySchema.min(1),
  target: IssueTargetV1Schema.optional(),
  message: z.string().trim().min(8),
}).superRefine((result, context) => {
  if (result.result === "failed" && !result.target) context.addIssue({ code: "custom", path: ["target"], message: "Failed requested behavior requires an issue target." });
  if (result.result === "stale" && result.target?.resolution !== "stale") context.addIssue({ code: "custom", path: ["target"], message: "Stale requested behavior requires a stale target." });
});

function deriveCheckResult(report: {
  freshness: z.infer<typeof FreshnessV1Schema>;
  designResults: readonly z.infer<typeof DesignRuleCheckV1Schema>[];
  requestedBehaviorResults: readonly z.infer<typeof RequestedBehaviorCheckV1Schema>[];
}): z.infer<typeof CheckResultV1Schema> {
  const results = [...report.designResults.map(({ result }) => result), ...report.requestedBehaviorResults.map(({ result }) => result)];
  if (report.freshness.status === "stale" || results.includes("stale")) return "stale";
  if (results.includes("environment-error")) return "environment-error";
  if (results.some((result) => result === "failed" || result === "drift")) return "failed";
  if (results.includes("inconclusive")) return "inconclusive";
  return "passed";
}

export const CheckReportV1Schema = z.strictObject({
  ...SchemaIdentity(CHECK_REPORT_V1_SCHEMA_ID, CHECK_REPORT_V1_SCHEMA_VERSION),
  runId: SlugSchema,
  intentContractId: SlugSchema,
  intentContractDigest: Sha256DigestSchema,
  artifactRef: ArtifactRefSchema,
  sourceDigest: Sha256DigestSchema,
  startedAt: IsoDateTimeSchema,
  completedAt: IsoDateTimeSchema,
  environment: EnvironmentV1Schema,
  freshness: FreshnessV1Schema,
  result: CheckResultV1Schema,
  designResults: z.array(DesignRuleCheckV1Schema).min(1),
  requestedBehaviorResults: z.array(RequestedBehaviorCheckV1Schema).min(1),
  probe: ProbeProvenanceV1Schema,
}).superRefine((report, context) => {
  if (Date.parse(report.completedAt) < Date.parse(report.startedAt)) context.addIssue({ code: "custom", path: ["completedAt"], message: "Check completion may not precede its start." });
  if (report.result !== deriveCheckResult(report)) context.addIssue({ code: "custom", path: ["result"], message: `Check result must be ${deriveCheckResult(report)}.` });
  const designRuleIds = report.designResults.map(({ ruleId }) => ruleId);
  const requestRuleIds = report.requestedBehaviorResults.map(({ ruleId }) => ruleId);
  if (new Set(designRuleIds).size !== designRuleIds.length) context.addIssue({ code: "custom", path: ["designResults"], message: "Design rule results must be unique." });
  if (new Set(requestRuleIds).size !== requestRuleIds.length) context.addIssue({ code: "custom", path: ["requestedBehaviorResults"], message: "Requested-behavior rule results must be unique." });
  if (designRuleIds.some((id) => requestRuleIds.includes(id))) context.addIssue({ code: "custom", path: ["requestedBehaviorResults"], message: "Requested behavior and design drift must use separate rule results." });
  const probeScenarios = new Set(report.probe.scenarioIds);
  for (const [index, result] of [...report.designResults, ...report.requestedBehaviorResults].entries()) {
    if (!probeScenarios.has(result.scenarioId)) context.addIssue({ code: "custom", path: ["probe", "scenarioIds"], message: `Result ${index} references an unprobed scenario.` });
  }
});

const PatchEditV1Schema = z.strictObject({
  path: RelativePathSchema,
  role: z.enum(["source", "requested-behavior", "intent-contract"]),
  preimageDigest: Sha256DigestSchema,
  postimageDigest: Sha256DigestSchema,
  unifiedDiff: z.string().min(12),
  changedLines: z.number().int().min(1),
  addedLines: z.number().int().nonnegative(),
  deletedLines: z.number().int().nonnegative(),
  changedBytes: z.number().int().min(1),
}).superRefine((edit, context) => {
  if (edit.preimageDigest === edit.postimageDigest) context.addIssue({ code: "custom", path: ["postimageDigest"], message: "Patch preimage and postimage digests must differ." });
  if (edit.changedLines !== edit.addedLines + edit.deletedLines) context.addIssue({ code: "custom", path: ["changedLines"], message: "Changed lines must equal added plus deleted lines." });
});

const ChangeDeclarationV1Schema = z.discriminatedUnion("declared", [
  z.strictObject({ declared: z.literal(false) }),
  z.strictObject({ declared: z.literal(true), rationale: z.string().trim().min(12), humanApprovalRequired: z.literal(true) }),
]);

export const PatchProposalV1Schema = z.strictObject({
  ...SchemaIdentity(PATCH_PROPOSAL_V1_SCHEMA_ID, PATCH_PROPOSAL_V1_SCHEMA_VERSION),
  id: SlugSchema,
  baseRunId: SlugSchema,
  artifactRef: ArtifactRefSchema,
  intentContractId: SlugSchema,
  intentContractDigest: Sha256DigestSchema,
  baseSourceDigest: Sha256DigestSchema,
  createdAt: IsoDateTimeSchema,
  allowedPaths: z.array(RelativePathSchema).min(1).superRefine((paths, context) => {
    if (new Set(paths).size !== paths.length) context.addIssue({ code: "custom", message: "Allowed paths must be unique." });
  }),
  budget: DiffBudgetV1Schema,
  edits: z.array(PatchEditV1Schema).min(1),
  rationale: z.string().trim().min(12),
  affectedRuleIds: UniqueSlugArraySchema.min(1),
  intentContractChange: ChangeDeclarationV1Schema,
  requestedBehaviorChange: ChangeDeclarationV1Schema,
}).superRefine((proposal, context) => {
  const allowedPaths = new Set(proposal.allowedPaths);
  const editPaths = proposal.edits.map(({ path }) => path);
  if (new Set(editPaths).size !== editPaths.length) context.addIssue({ code: "custom", path: ["edits"], message: "A proposal may edit each path at most once." });
  for (const [index, edit] of proposal.edits.entries()) {
    if (!allowedPaths.has(edit.path)) context.addIssue({ code: "custom", path: ["edits", index, "path"], message: "Patch edit path must be explicitly allowed." });
  }
  const totals = proposal.edits.reduce((sum, edit) => ({
    changed: sum.changed + edit.changedLines,
    added: sum.added + edit.addedLines,
    deleted: sum.deleted + edit.deletedLines,
    bytes: sum.bytes + edit.changedBytes,
  }), { changed: 0, added: 0, deleted: 0, bytes: 0 });
  if (proposal.edits.length > proposal.budget.maximumFiles) context.addIssue({ code: "custom", path: ["budget", "maximumFiles"], message: "Patch exceeds its file budget." });
  if (totals.changed > proposal.budget.maximumChangedLines) context.addIssue({ code: "custom", path: ["budget", "maximumChangedLines"], message: "Patch exceeds its changed-line budget." });
  if (totals.added > proposal.budget.maximumAddedLines) context.addIssue({ code: "custom", path: ["budget", "maximumAddedLines"], message: "Patch exceeds its added-line budget." });
  if (totals.deleted > proposal.budget.maximumDeletedLines) context.addIssue({ code: "custom", path: ["budget", "maximumDeletedLines"], message: "Patch exceeds its deleted-line budget." });
  if (totals.bytes > proposal.budget.maximumBytes) context.addIssue({ code: "custom", path: ["budget", "maximumBytes"], message: "Patch exceeds its byte budget." });
  const hasIntentContractEdit = proposal.edits.some(({ role }) => role === "intent-contract");
  const hasRequestedBehaviorEdit = proposal.edits.some(({ role }) => role === "requested-behavior");
  if (hasIntentContractEdit !== proposal.intentContractChange.declared) context.addIssue({ code: "custom", path: ["intentContractChange"], message: "Intent-contract edits require an exact change declaration." });
  if (hasRequestedBehaviorEdit !== proposal.requestedBehaviorChange.declared) context.addIssue({ code: "custom", path: ["requestedBehaviorChange"], message: "Requested-behavior edits require a separate exact change declaration." });
});

const RequestedBehaviorDeltaV1Schema = z.strictObject({
  assertionId: SlugSchema,
  before: z.literal("passed"),
  after: RequestedBehaviorResultV1Schema,
  survival: RequestedBehaviorSurvivalV1Schema,
}).superRefine((delta, context) => {
  const expected = delta.after === "passed"
    ? "preserved"
    : delta.after === "failed"
      ? "regressed"
      : delta.after;
  if (delta.survival !== expected) context.addIssue({ code: "custom", path: ["survival"], message: `Requested-behavior survival must be ${expected}.` });
});

function deriveRequestedBehaviorSurvival(deltas: readonly z.infer<typeof RequestedBehaviorDeltaV1Schema>[]): z.infer<typeof RequestedBehaviorSurvivalV1Schema> {
  const results = deltas.map(({ survival }) => survival);
  if (results.includes("stale")) return "stale";
  if (results.includes("environment-error")) return "environment-error";
  if (results.includes("regressed")) return "regressed";
  if (results.includes("inconclusive")) return "inconclusive";
  return "preserved";
}

function deriveRecheckResult(delta: {
  regressedRuleIds: readonly string[];
  inconclusiveRuleIds: readonly string[];
  environmentErrorRuleIds: readonly string[];
  requestedBehaviorSurvival: z.infer<typeof RequestedBehaviorSurvivalV1Schema>;
}): z.infer<typeof RecheckResultV1Schema> {
  if (delta.requestedBehaviorSurvival === "stale") return "stale";
  if (delta.requestedBehaviorSurvival === "environment-error" || delta.environmentErrorRuleIds.length > 0) return "environment-error";
  if (delta.requestedBehaviorSurvival === "regressed" || delta.regressedRuleIds.length > 0) return "rejected";
  if (delta.requestedBehaviorSurvival === "inconclusive" || delta.inconclusiveRuleIds.length > 0) return "inconclusive";
  return "accepted";
}

export const RecheckDeltaV1Schema = z.strictObject({
  ...SchemaIdentity(RECHECK_DELTA_V1_SCHEMA_ID, RECHECK_DELTA_V1_SCHEMA_VERSION),
  id: SlugSchema,
  proposalId: SlugSchema,
  artifactRef: ArtifactRefSchema,
  intentContractDigest: Sha256DigestSchema,
  beforeReportId: SlugSchema,
  afterReportId: SlugSchema,
  beforeSourceDigest: Sha256DigestSchema,
  afterSourceDigest: Sha256DigestSchema,
  repairedRuleIds: UniqueSlugArraySchema,
  unchangedRuleIds: UniqueSlugArraySchema,
  regressedRuleIds: UniqueSlugArraySchema,
  inconclusiveRuleIds: UniqueSlugArraySchema,
  environmentErrorRuleIds: UniqueSlugArraySchema,
  requestedBehavior: z.array(RequestedBehaviorDeltaV1Schema).min(1),
  requestedBehaviorSurvival: RequestedBehaviorSurvivalV1Schema,
  result: RecheckResultV1Schema,
}).superRefine((delta, context) => {
  if (delta.beforeReportId === delta.afterReportId) context.addIssue({ code: "custom", path: ["afterReportId"], message: "Before and after report ids must differ." });
  if (delta.beforeSourceDigest === delta.afterSourceDigest) context.addIssue({ code: "custom", path: ["afterSourceDigest"], message: "A rechecked patch must bind to a changed source digest." });
  const groups = [delta.repairedRuleIds, delta.unchangedRuleIds, delta.regressedRuleIds, delta.inconclusiveRuleIds, delta.environmentErrorRuleIds];
  const allRuleIds = groups.flat();
  if (new Set(allRuleIds).size !== allRuleIds.length) context.addIssue({ code: "custom", path: ["repairedRuleIds"], message: "Rule delta sets must be disjoint." });
  const assertionIds = delta.requestedBehavior.map(({ assertionId }) => assertionId);
  if (new Set(assertionIds).size !== assertionIds.length) context.addIssue({ code: "custom", path: ["requestedBehavior"], message: "Requested-behavior deltas must be unique." });
  const expectedSurvival = deriveRequestedBehaviorSurvival(delta.requestedBehavior);
  if (delta.requestedBehaviorSurvival !== expectedSurvival) context.addIssue({ code: "custom", path: ["requestedBehaviorSurvival"], message: `Requested-behavior survival must be ${expectedSurvival}.` });
  const expectedResult = deriveRecheckResult(delta);
  if (delta.result !== expectedResult) context.addIssue({ code: "custom", path: ["result"], message: `Recheck result must be ${expectedResult}.` });
});

const FileEvidenceRetrievalV1Schema = z.strictObject({ kind: z.literal("file"), address: RelativePathSchema });
const HttpsEvidenceRetrievalV1Schema = z.strictObject({ kind: z.literal("https"), address: z.string().url().refine((value) => value.startsWith("https://"), "Evidence URL must use HTTPS.") });

const SignatureIdentityV1Schema = z.strictObject({
  kind: z.literal("signature"),
  algorithm: z.literal("ed25519"),
  keyId: SlugSchema,
  value: z.string().length(86).regex(/^[A-Za-z0-9_-]+$/u),
});

const CiIdentityV1Schema = z.strictObject({
  kind: z.literal("ci"),
  provider: NonEmptyTextSchema,
  repository: NonEmptyTextSchema,
  workflow: NonEmptyTextSchema,
  runId: NonEmptyTextSchema,
  commitDigest: Sha256DigestSchema,
});

export const EvidenceAttestationV1Schema = z.strictObject({
  ...SchemaIdentity(EVIDENCE_ATTESTATION_V1_SCHEMA_ID, EVIDENCE_ATTESTATION_V1_SCHEMA_VERSION),
  id: SlugSchema,
  evidenceType: EvidenceTypeV1Schema,
  payloadDigest: Sha256DigestSchema,
  retrieval: z.discriminatedUnion("kind", [FileEvidenceRetrievalV1Schema, HttpsEvidenceRetrievalV1Schema]),
  producer: z.strictObject({ name: NonEmptyTextSchema, version: ExactSemverSchema }),
  artifactRef: ArtifactRefSchema,
  sourceDigest: Sha256DigestSchema,
  intentContractId: SlugSchema,
  intentContractDigest: Sha256DigestSchema,
  ruleIds: UniqueSlugArraySchema,
  requestedBehaviorAssertionIds: UniqueSlugArraySchema,
  producedAt: IsoDateTimeSchema,
  expiresAt: IsoDateTimeSchema.optional(),
  environment: EnvironmentV1Schema,
  identity: z.discriminatedUnion("kind", [SignatureIdentityV1Schema, CiIdentityV1Schema]),
}).superRefine((attestation, context) => {
  if (attestation.ruleIds.length === 0 && attestation.requestedBehaviorAssertionIds.length === 0) context.addIssue({ code: "custom", path: ["ruleIds"], message: "Evidence must bind to at least one rule or requested-behavior assertion." });
  if (attestation.expiresAt && Date.parse(attestation.expiresAt) <= Date.parse(attestation.producedAt)) context.addIssue({ code: "custom", path: ["expiresAt"], message: "Evidence expiry must follow production time." });
  if (attestation.evidenceType === "requested-behavior-assertion" && attestation.requestedBehaviorAssertionIds.length === 0) context.addIssue({ code: "custom", path: ["requestedBehaviorAssertionIds"], message: "Requested-behavior evidence must bind to an assertion." });
  if (attestation.evidenceType !== "requested-behavior-assertion" && attestation.requestedBehaviorAssertionIds.length > 0) context.addIssue({ code: "custom", path: ["requestedBehaviorAssertionIds"], message: "Design evidence may not claim requested-behavior assertions." });
});

export const HumanApprovalV1Schema = z.strictObject({
  ...SchemaIdentity(HUMAN_APPROVAL_V1_SCHEMA_ID, HUMAN_APPROVAL_V1_SCHEMA_VERSION),
  id: SlugSchema,
  principal: z.strictObject({ id: NonEmptyTextSchema, displayName: NonEmptyTextSchema }),
  role: z.enum(["owner", "maintainer", "reviewer"]),
  artifactRef: ArtifactRefSchema,
  sourceDigest: Sha256DigestSchema,
  intentContractId: SlugSchema,
  intentContractDigest: Sha256DigestSchema,
  subject: z.strictObject({
    kind: z.enum(["release", "patch", "contract-change"]),
    id: SlugSchema,
    digest: Sha256DigestSchema,
  }),
  decision: z.enum(["approved", "rejected"]),
  signedAt: IsoDateTimeSchema,
  expiresAt: IsoDateTimeSchema.optional(),
  revokedAt: IsoDateTimeSchema.optional(),
  unresolvedRisks: z.array(z.string().trim().min(8)),
  evidenceAttestations: z.array(EvidenceAttestationV1Schema),
  approvalPayloadDigest: Sha256DigestSchema,
  signature: SignatureIdentityV1Schema,
}).superRefine((approval, context) => {
  if (approval.expiresAt && Date.parse(approval.expiresAt) <= Date.parse(approval.signedAt)) context.addIssue({ code: "custom", path: ["expiresAt"], message: "Approval expiry must follow signing time." });
  if (approval.revokedAt && Date.parse(approval.revokedAt) < Date.parse(approval.signedAt)) context.addIssue({ code: "custom", path: ["revokedAt"], message: "Approval revocation may not precede signing." });
  if (approval.decision === "approved" && approval.evidenceAttestations.length === 0) context.addIssue({ code: "custom", path: ["evidenceAttestations"], message: "Approval requires bound evidence." });
  const evidenceIds = approval.evidenceAttestations.map(({ id }) => id);
  if (new Set(evidenceIds).size !== evidenceIds.length) context.addIssue({ code: "custom", path: ["evidenceAttestations"], message: "Approval evidence attestations must be unique." });
  for (const [index, evidence] of approval.evidenceAttestations.entries()) {
    if (!artifactRefsEqual(evidence.artifactRef, approval.artifactRef)) context.addIssue({ code: "custom", path: ["evidenceAttestations", index, "artifactRef"], message: "Approval evidence must bind to the approved artifact." });
    if (evidence.sourceDigest !== approval.sourceDigest) context.addIssue({ code: "custom", path: ["evidenceAttestations", index, "sourceDigest"], message: "Approval evidence must bind to the approved source." });
    if (evidence.intentContractId !== approval.intentContractId || evidence.intentContractDigest !== approval.intentContractDigest) context.addIssue({ code: "custom", path: ["evidenceAttestations", index, "intentContractDigest"], message: "Approval evidence must bind to the approved intent contract." });
    if (Date.parse(evidence.producedAt) > Date.parse(approval.signedAt)) context.addIssue({ code: "custom", path: ["evidenceAttestations", index, "producedAt"], message: "Approval may not bind evidence produced after signing." });
  }
});

export const DesignCiErrorV1Schema = z.strictObject({
  ...SchemaIdentity(DESIGN_CI_ERROR_V1_SCHEMA_ID, DESIGN_CI_ERROR_V1_SCHEMA_VERSION),
  code: DesignCiErrorCodeV1Schema,
  phase: DesignCiPhaseV1Schema,
  message: NonEmptyTextSchema,
  runId: SlugSchema.optional(),
  path: RelativePathSchema.optional(),
  mutationOutcome: MutationOutcomeV1Schema,
  retryable: z.boolean(),
  nextCommand: NonEmptyTextSchema.optional(),
  details: z.record(z.string().min(1).max(80), z.string().max(500)).default({}),
});

export type CheckResultV1 = z.infer<typeof CheckResultV1Schema>;
export type RequestedBehaviorResultV1 = z.infer<typeof RequestedBehaviorResultV1Schema>;
export type RuleResultV1 = z.infer<typeof RuleResultV1Schema>;
export type RecheckResultV1 = z.infer<typeof RecheckResultV1Schema>;
export type RequestedBehaviorSurvivalV1 = z.infer<typeof RequestedBehaviorSurvivalV1Schema>;
export type DesignCiErrorCodeV1 = z.infer<typeof DesignCiErrorCodeV1Schema>;
export type RuleKindV1 = z.infer<typeof RuleKindV1Schema>;
export type AssertionPlanV1 = z.infer<typeof AssertionPlanV1Schema>;
export type AssertionPlanStepV1 = z.infer<typeof AssertionStepV1Schema>;
export type ReleaseDesignCiIntentSidecarV1 = z.infer<typeof ReleaseDesignCiIntentSidecarV1Schema>;
export type ReleaseDesignCiAssertionPlanSidecarV1 = z.infer<typeof ReleaseDesignCiAssertionPlanSidecarV1Schema>;
export type ReleaseDesignCiProfileV1 = z.infer<typeof ReleaseDesignCiProfileV1Schema>;
export type ReleaseDesignCiBundleV1 = z.infer<typeof ReleaseDesignCiBundleV1Schema>;
export type DesignRuleKindV1 = z.infer<typeof DesignRuleKindV1Schema>;
export type RuleV1 = z.infer<typeof RuleV1Schema>;
export type ScenarioV1 = z.infer<typeof ScenarioV1Schema>;
export type IntentContractV1 = z.infer<typeof IntentContractV1Schema>;
export type IssueTargetV1 = z.infer<typeof IssueTargetV1Schema>;
export type CheckReportV1 = z.infer<typeof CheckReportV1Schema>;
export type PatchProposalV1 = z.infer<typeof PatchProposalV1Schema>;
export type RecheckDeltaV1 = z.infer<typeof RecheckDeltaV1Schema>;
export type EvidenceAttestationV1 = z.infer<typeof EvidenceAttestationV1Schema>;
export type HumanApprovalV1 = z.infer<typeof HumanApprovalV1Schema>;
export type DesignCiErrorV1 = z.infer<typeof DesignCiErrorV1Schema>;

import { describe, expect, it } from "vitest";
import {
  DESIGN_CI_SCHEMA_VERSION,
  INTENT_CONTRACT_V1_SCHEMA_ID,
  ISSUE_TARGET_V1_SCHEMA_ID,
  RULE_V1_SCHEMA_ID,
  SCENARIO_V1_SCHEMA_ID,
  type IssueTargetV1,
} from "@auora/catalog-contracts";
import { evaluateIntentContractV1, type EvaluateIntentContractV1Input, type NodeObservationV1, type ScenarioObservationV1 } from "../src/evaluate.js";

const digest = (character: string) => `sha256:${character.repeat(64)}`;
const sourceDigest = digest("a");
const ref = { namespace: "auora", slug: "nacre-control-plane", version: "0.1.0" } as const;
const startedAt = "2026-07-14T12:00:00.000Z";
const completedAt = "2026-07-14T12:00:01.000Z";

const scenario = {
  schemaId: SCENARIO_V1_SCHEMA_ID,
  schemaVersion: DESIGN_CI_SCHEMA_VERSION,
  id: "reduced-desktop",
  fixtureId: "default",
  viewport: { width: 1440, height: 900 },
  stateId: "active",
  motion: "reduced",
  colorScheme: "dark",
  input: "keyboard",
  network: "online",
  zoomPercent: 100,
  textScalePercent: 100,
} as const;

const ruleBase = {
  schemaId: RULE_V1_SCHEMA_ID,
  schemaVersion: DESIGN_CI_SCHEMA_VERSION,
  enforcement: "hard",
  severity: "blocking",
  scenarioId: scenario.id,
  evidenceObligations: ["dom"],
  rationale: "This deterministic rule protects a declared interface decision.",
} as const;

const rules = [
  { ...ruleBase, id: "node", kind: "node-exists", targetNodeIds: ["hero"], expected: { minimumCount: 1, maximumCount: 1 } },
  { ...ruleBase, id: "order", kind: "source-order", targetNodeIds: ["a", "b"], expected: { beforeNodeId: "a", afterNodeId: "b" } },
  { ...ruleBase, id: "overflow", kind: "no-overflow", targetNodeIds: ["panel"], expected: { axis: "both", maximumOverflowPx: 0 } },
  { ...ruleBase, id: "viewport", kind: "within-viewport", targetNodeIds: ["panel"], expected: { edges: ["top", "right", "bottom", "left"], tolerancePx: 0 } },
  { ...ruleBase, id: "prominence", kind: "relative-prominence", enforcement: "soft", severity: "medium", targetNodeIds: ["subject", "reference"], expected: { subjectNodeId: "subject", referenceNodeId: "reference", metric: "font-size", comparator: "greater-than-or-equal", ratio: 2 } },
  { ...ruleBase, id: "alignment", kind: "alignment", targetNodeIds: ["a", "b"], expected: { nodeIds: ["a", "b"], axis: "horizontal", tolerancePx: 1 } },
  { ...ruleBase, id: "measure", kind: "text-measure", targetNodeIds: ["copy"], expected: { nodeId: "copy", minimumCh: 45, maximumCh: 70 } },
  { ...ruleBase, id: "token", kind: "computed-token", targetNodeIds: ["token-node"], expected: { nodeId: "token-node", property: "--foreground", token: "foreground", computedValue: "#ffffff" } },
  { ...ruleBase, id: "axe", kind: "axe", targetNodeIds: ["main"], evidenceObligations: ["axe-result"], expected: { impacts: ["critical", "serious"], maximumViolations: 0 } },
  { ...ruleBase, id: "focus", kind: "focus-order", targetNodeIds: ["a", "b"], expected: { orderedNodeIds: ["a", "b"], exact: true } },
  { ...ruleBase, id: "interaction", kind: "interaction-state", targetNodeIds: ["button"], evidenceObligations: ["interaction-trace"], expected: { nodeId: "button", stateId: "active", assertion: "The button reaches its active state after keyboard input." } },
  { ...ruleBase, id: "motion", kind: "reduced-motion", targetNodeIds: ["motion-node"], evidenceObligations: ["motion-sample"], expected: { nodeId: "motion-node", maximumDurationMs: 100, continuousMotionAllowed: false } },
  { ...ruleBase, id: "requested", kind: "requested-behavior", targetNodeIds: ["queue"], evidenceObligations: ["requested-behavior-assertion"], assertionId: "queue-works", expected: { outcome: "passed" } },
] as const;

const contract = {
  schemaId: INTENT_CONTRACT_V1_SCHEMA_ID,
  schemaVersion: DESIGN_CI_SCHEMA_VERSION,
  id: "nacre-intent",
  artifactRef: ref,
  sourceDigest,
  createdAt: startedAt,
  requestedChange: {
    id: "approval-queue",
    description: "Add the approval queue while preserving the established design intent.",
    assertions: [{
      id: "queue-works",
      description: "The first pending request can be approved with the keyboard.",
      scenarioId: scenario.id,
      evidenceObligations: ["requested-behavior-assertion"],
    }],
  },
  allowedPaths: ["app/page.tsx"],
  protectedBehaviors: [{ id: "design-intent", description: "All declared design rules remain independently inspectable.", ruleIds: rules.filter(({ kind }) => kind !== "requested-behavior").map(({ id }) => id) }],
  rules,
  fixtures: [{ id: "default", path: "fixtures/default.json", digest: digest("b") }],
  scenarios: [scenario],
  diffBudget: { maximumFiles: 1, maximumChangedLines: 50, maximumAddedLines: 40, maximumDeletedLines: 10, maximumBytes: 10_000 },
} as const;

const node = (overrides: Partial<NodeObservationV1> = {}): NodeObservationV1 => ({
  rect: { x: 20, y: 20, width: 200, height: 40 },
  overflowPx: { x: 0, y: 0 },
  computedStyles: {},
  computedTokens: {},
  ...overrides,
});

const targetFor = (nodeId: string, boundSourceDigest = sourceDigest): IssueTargetV1 => ({
  schemaId: ISSUE_TARGET_V1_SCHEMA_ID,
  schemaVersion: DESIGN_CI_SCHEMA_VERSION,
  frameId: "preview",
  nodeId,
  locator: {
    strategy: "data-auora-node",
    attribute: "data-auora-node",
    value: nodeId,
    producer: { name: "@auora/next-adapter", version: "0.1.0" },
    observedAt: completedAt,
    frameDigest: digest("c"),
    sourceDigest: boundSourceDigest,
    screenshotDigest: digest("d"),
  },
  coordinateSpace: "viewport",
  viewport: scenario.viewport,
  scroll: { x: 0, y: 0 },
  devicePixelRatio: 2,
  zoomPercent: 100,
  frameDigest: digest("c"),
  sourceDigest: boundSourceDigest,
  screenshotDigest: digest("d"),
  resolution: "resolved",
  source: { path: "app/page.tsx", start: { line: 1, column: 1 }, end: { line: 2, column: 1 } },
  bounds: { x: 20, y: 20, width: 200, height: 40 },
});

const designRules = rules.filter(({ kind }) => kind !== "requested-behavior");

const passingObservation = (boundSourceDigest = sourceDigest): ScenarioObservationV1 => ({
  scenarioId: scenario.id,
  sourceDigest: boundSourceDigest,
  status: "observed",
  scenario: {
    fixtureId: scenario.fixtureId,
    viewport: scenario.viewport,
    stateId: scenario.stateId,
    motion: scenario.motion,
    colorScheme: scenario.colorScheme,
    input: scenario.input,
    network: scenario.network,
    zoomPercent: scenario.zoomPercent,
    textScalePercent: scenario.textScalePercent,
  },
  nodes: {
    hero: [node()],
    a: [node({ baselineY: 50 })],
    b: [node({ rect: { x: 260, y: 20, width: 200, height: 40 }, baselineY: 50 })],
    panel: [node({ rect: { x: 20, y: 100, width: 500, height: 400 } })],
    subject: [node({ computedStyles: { "font-size": "24px" } })],
    reference: [node({ computedStyles: { "font-size": "12px" } })],
    copy: [node({ textMeasureCh: 60 })],
    "token-node": [node({ computedStyles: { "--foreground": "#ffffff" }, computedTokens: { "--foreground": "foreground" } })],
    main: [node()],
    button: [node()],
    "motion-node": [node({ motionDurationMs: 50 })],
    queue: [node()],
  },
  sourceOrder: ["a", "b"],
  accessibilityViolationCounts: { critical: 0, serious: 0, moderate: 0, minor: 0 },
  focusSequence: ["a", "b"],
  interactionAssertions: { "button:active": { passed: true, summary: "The active state was observed." } },
  requestedBehaviorAssertions: { "queue-works": { result: "passed", summary: "The queue approval completed." } },
  evidenceAttestationIdsByRuleId: Object.fromEntries(designRules.map(({ id }) => [id, [`e-${id}`]])),
  evidenceAttestationIdsByRequestedBehaviorAssertionId: { "queue-works": ["e-requested"] },
  targetsByRuleId: Object.fromEntries(designRules.map((rule) => [rule.id, targetFor(rule.targetNodeIds[0], boundSourceDigest)])),
  targetsByRequestedBehaviorAssertionId: { "queue-works": targetFor("queue", boundSourceDigest) },
});

const inputFor = (observations: readonly ScenarioObservationV1[] = [passingObservation()]): EvaluateIntentContractV1Input => ({
  contract,
  intentContractDigest: digest("e"),
  runId: "run-1",
  sourceDigest,
  startedAt,
  completedAt,
  environment: {
    nodeVersion: "22.0.0",
    operatingSystem: "darwin",
    architecture: "arm64",
    browser: { name: "chromium", version: "140.0.0", revision: "r140" },
    adapter: { name: "@auora/next-adapter", version: "0.1.0" },
    locale: "en-US",
    timezone: "UTC",
    externalNetworkBlocked: true,
    mode: "production",
  },
  probe: {
    producer: { name: "@auora/design-ci", version: "0.1.0" },
    adapter: { name: "@auora/next-adapter", version: "0.1.0" },
    durationMs: 1_000,
  },
  observations,
  coverageEvidenceAttestationId: "coverage",
});

describe("evaluateIntentContractV1", () => {
  it("evaluates all 13 closed rule kinds with deterministic ordering", () => {
    const report = evaluateIntentContractV1(inputFor());
    expect(report.result).toBe("passed");
    expect(report.designResults).toHaveLength(12);
    expect(report.requestedBehaviorResults).toHaveLength(1);
    expect(report.designResults.map(({ ruleKind }) => ruleKind).sort()).toEqual([
      "alignment",
      "axe",
      "computed-token",
      "focus-order",
      "interaction-state",
      "no-overflow",
      "node-exists",
      "reduced-motion",
      "relative-prominence",
      "source-order",
      "text-measure",
      "within-viewport",
    ]);
    expect(report.designResults.find(({ ruleId }) => ruleId === "prominence")?.result).toBe("aligned");
    expect(report.designResults.filter(({ ruleId }) => ruleId !== "prominence").every(({ result }) => result === "passed")).toBe(true);
    expect(report.requestedBehaviorResults.at(0)?.result).toBe("passed");
    expect(report.probe.scenarioIds).toEqual([scenario.id]);
    expect(report.startedAt).toBe(startedAt);
    expect(report.completedAt).toBe(completedAt);
  });

  it("uses hard failure and soft drift semantics without conflating them", () => {
    const observation = passingObservation();
    const changed: ScenarioObservationV1 = {
      ...observation,
      nodes: {
        ...observation.nodes,
        hero: [],
        subject: [node({ computedStyles: { "font-size": "8px" } })],
      },
    };
    const report = evaluateIntentContractV1(inputFor([changed]));
    expect(report.result).toBe("failed");
    expect(report.designResults.find(({ ruleId }) => ruleId === "node")?.result).toBe("failed");
    expect(report.designResults.find(({ ruleId }) => ruleId === "prominence")?.result).toBe("drift");
  });

  it("keeps requested-behavior failures separate from passing design evidence", () => {
    const observation = passingObservation();
    const changed: ScenarioObservationV1 = {
      ...observation,
      requestedBehaviorAssertions: { "queue-works": { result: "failed", summary: "The queue action did not complete." } },
    };
    const report = evaluateIntentContractV1(inputFor([changed]));
    expect(report.result).toBe("failed");
    expect(report.designResults.every(({ result }) => result === "passed" || result === "aligned")).toBe(true);
    expect(report.requestedBehaviorResults.at(0)?.result).toBe("failed");
    expect(report.designResults.some(({ ruleId }) => ruleId === "requested")).toBe(false);
  });

  it("reports stale source evidence without coercing it into drift", () => {
    const observation = passingObservation();
    const stale: ScenarioObservationV1 = { ...observation, sourceDigest: digest("f"), status: "stale", statusMessage: "Source changed after capture." };
    const report = evaluateIntentContractV1(inputFor([stale]));
    expect(report.freshness.status).toBe("stale");
    expect(report.result).toBe("stale");
    expect(report.designResults.every(({ result }) => result === "stale")).toBe(true);
    expect(report.designResults.every(({ target }) => target?.resolution === "stale")).toBe(true);
    expect(report.requestedBehaviorResults.at(0)?.result).toBe("stale");
  });

  it("treats stale target provenance as stale evidence", () => {
    const observation = passingObservation();
    const changed: ScenarioObservationV1 = {
      ...observation,
      targetsByRuleId: { ...observation.targetsByRuleId, node: targetFor("hero", digest("f")) },
    };
    const report = evaluateIntentContractV1(inputFor([changed]));
    expect(report.freshness.status).toBe("stale");
    expect(report.result).toBe("stale");
    expect(report.designResults.find(({ ruleId }) => ruleId === "node")?.result).toBe("stale");
  });

  it("reports environment failures and scenario mismatches distinctly", () => {
    const observation = passingObservation();
    const unavailable: ScenarioObservationV1 = { ...observation, status: "environment-error", statusMessage: "Chromium was unavailable." };
    expect(evaluateIntentContractV1(inputFor([unavailable])).result).toBe("environment-error");

    const wrongViewport: ScenarioObservationV1 = { ...observation, scenario: { ...observation.scenario, viewport: { width: 1024, height: 768 } } };
    const mismatch = evaluateIntentContractV1(inputFor([wrongViewport]));
    expect(mismatch.result).toBe("environment-error");
    expect(mismatch.designResults.every(({ result }) => result === "environment-error")).toBe(true);
  });

  it("derives inconclusive for missing observations, measurements, and evidence", () => {
    const missingScenario = evaluateIntentContractV1(inputFor([]));
    expect(missingScenario.result).toBe("inconclusive");
    expect(missingScenario.designResults.every(({ result }) => result === "inconclusive")).toBe(true);
    expect(missingScenario.requestedBehaviorResults.at(0)?.result).toBe("inconclusive");

    const observation = passingObservation();
    const missingMeasure: ScenarioObservationV1 = {
      ...observation,
      nodes: { ...observation.nodes, copy: [node()] },
    };
    const measureReport = evaluateIntentContractV1(inputFor([missingMeasure]));
    expect(measureReport.result).toBe("inconclusive");
    expect(measureReport.designResults.find(({ ruleId }) => ruleId === "measure")?.result).toBe("inconclusive");

    const missingEvidence: ScenarioObservationV1 = {
      ...observation,
      evidenceAttestationIdsByRuleId: { ...observation.evidenceAttestationIdsByRuleId, node: [] },
    };
    const evidenceReport = evaluateIntentContractV1(inputFor([missingEvidence]));
    expect(evidenceReport.result).toBe("inconclusive");
    expect(evidenceReport.designResults.find(({ ruleId }) => ruleId === "node")?.evidenceAttestationIds).toEqual(["coverage"]);
  });

  it("keeps a later source snapshot fresh when all observations and targets bind to it", () => {
    const currentSourceDigest = digest("f");
    const input = { ...inputFor(), sourceDigest: currentSourceDigest };
    const observation = passingObservation(currentSourceDigest);
    const report = evaluateIntentContractV1({ ...input, observations: [observation] });
    expect(contract.sourceDigest).toBe(sourceDigest);
    expect(report.sourceDigest).toBe(currentSourceDigest);
    expect(report.freshness.status).toBe("fresh");
    expect(report.result).toBe("passed");
  });

  it("rejects invalid contracts, duplicate observations, and unknown scenarios", () => {
    expect(() => evaluateIntentContractV1({ ...inputFor(), contract: { ...contract, unknown: true } })).toThrow();
    const observation = passingObservation();
    expect(() => evaluateIntentContractV1(inputFor([observation, observation]))).toThrow("unique scenario ids");
    expect(() => evaluateIntentContractV1(inputFor([{ ...observation, scenarioId: "unknown" }]))).toThrow("Unknown scenario observation");
  });
});

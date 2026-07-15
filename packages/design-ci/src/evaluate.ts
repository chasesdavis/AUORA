import {
  CheckReportV1Schema,
  IntentContractV1Schema,
  type CheckReportV1,
  type IntentContractV1,
  type IssueTargetV1,
  type RuleV1,
} from "@auora/catalog-contracts";

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
type DesignRule = Exclude<RuleV1, { kind: "requested-behavior" }>;
type RequestedBehaviorRule = Extract<RuleV1, { kind: "requested-behavior" }>;
type DesignResult = CheckReportV1["designResults"][number];
type RequestedBehaviorResult = CheckReportV1["requestedBehaviorResults"][number];

export interface RectObservationV1 {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface NodeObservationV1 {
  readonly rect: RectObservationV1;
  readonly overflowPx: { readonly x: number; readonly y: number };
  readonly computedStyles: Readonly<Record<string, string>>;
  readonly computedTokens: Readonly<Record<string, string>>;
  readonly contrastRatio?: number;
  readonly baselineY?: number;
  readonly textMeasureCh?: number;
  readonly motionDurationMs?: number;
}

export interface InteractionAssertionObservationV1 {
  readonly passed: boolean;
  readonly summary: string;
}

export interface RequestedBehaviorAssertionObservationV1 {
  readonly result: "passed" | "failed" | "inconclusive";
  readonly summary: string;
}

export interface ObservedScenarioConfigurationV1 {
  readonly fixtureId: string;
  readonly viewport: { readonly width: number; readonly height: number };
  readonly stateId: string;
  readonly motion: "full" | "reduced";
  readonly colorScheme: "light" | "dark" | "system";
  readonly input: "keyboard" | "pointer" | "touch";
  readonly network: "online" | "offline";
  readonly zoomPercent: number;
  readonly textScalePercent: number;
}

export interface ScenarioObservationV1 {
  readonly scenarioId: string;
  readonly sourceDigest: string;
  readonly status: "observed" | "stale" | "environment-error";
  readonly statusMessage?: string;
  readonly scenario: ObservedScenarioConfigurationV1;
  readonly nodes: Readonly<Record<string, readonly NodeObservationV1[]>>;
  readonly sourceOrder: readonly string[];
  readonly accessibilityViolationCounts: Readonly<Record<"critical" | "serious" | "moderate" | "minor", number>>;
  readonly focusSequence: readonly string[];
  readonly interactionAssertions: Readonly<Record<string, InteractionAssertionObservationV1>>;
  readonly requestedBehaviorAssertions: Readonly<Record<string, RequestedBehaviorAssertionObservationV1>>;
  readonly evidenceAttestationIdsByRuleId: Readonly<Record<string, readonly string[]>>;
  readonly evidenceAttestationIdsByRequestedBehaviorAssertionId: Readonly<Record<string, readonly string[]>>;
  readonly targetsByRuleId: Readonly<Record<string, IssueTargetV1>>;
  readonly targetsByRequestedBehaviorAssertionId: Readonly<Record<string, IssueTargetV1>>;
}

export interface EvaluateIntentContractV1Input {
  readonly contract: unknown;
  readonly intentContractDigest: string;
  readonly runId: string;
  readonly sourceDigest: string;
  readonly startedAt: string;
  readonly completedAt: string;
  readonly environment: CheckReportV1["environment"];
  readonly probe: {
    readonly producer: { readonly name: string; readonly version: string };
    readonly adapter: { readonly name: string; readonly version: string };
    readonly durationMs: number;
  };
  readonly observations: readonly ScenarioObservationV1[];
  readonly coverageEvidenceAttestationId: string;
}

interface RuleEvaluation {
  readonly matched: boolean | null;
  readonly expectedSummary: string;
  readonly expectedValue: unknown;
  readonly actualSummary: string;
  readonly actualValue: unknown;
}

const json = (value: unknown): JsonValue => value as JsonValue;
const valuesEqual = (left: readonly string[], right: readonly string[]): boolean => left.length === right.length && left.every((value, index) => value === right[index]);
const isSubsequence = (expected: readonly string[], actual: readonly string[]): boolean => {
  let expectedIndex = 0;
  for (const value of actual) if (value === expected[expectedIndex]) expectedIndex += 1;
  return expectedIndex === expected.length;
};

function scenarioMatches(contractScenario: IntentContractV1["scenarios"][number], observation: ScenarioObservationV1): boolean {
  const actual = observation.scenario;
  return actual.fixtureId === contractScenario.fixtureId
    && actual.viewport.width === contractScenario.viewport.width
    && actual.viewport.height === contractScenario.viewport.height
    && actual.stateId === contractScenario.stateId
    && actual.motion === contractScenario.motion
    && actual.colorScheme === contractScenario.colorScheme
    && actual.input === contractScenario.input
    && actual.network === contractScenario.network
    && actual.zoomPercent === contractScenario.zoomPercent
    && actual.textScalePercent === contractScenario.textScalePercent;
}

function oneNode(observation: ScenarioObservationV1, nodeId: string): NodeObservationV1 | undefined {
  const nodes = observation.nodes[nodeId] ?? [];
  return nodes.length === 1 ? nodes[0] : undefined;
}

function parseCssNumber(value: string | undefined): number | undefined {
  if (value === undefined) return undefined;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function evaluateDesignRule(rule: DesignRule, scenario: IntentContractV1["scenarios"][number], observation: ScenarioObservationV1): RuleEvaluation {
  switch (rule.kind) {
    case "node-exists": {
      const count = rule.targetNodeIds.reduce((sum, nodeId) => sum + (observation.nodes[nodeId]?.length ?? 0), 0);
      const maximum = rule.expected.maximumCount ?? Number.POSITIVE_INFINITY;
      return {
        matched: count >= rule.expected.minimumCount && count <= maximum,
        expectedSummary: `Expected ${rule.expected.minimumCount}-${Number.isFinite(maximum) ? maximum : "unbounded"} matching nodes.`,
        expectedValue: json(rule.expected),
        actualSummary: `Observed ${count} matching nodes.`,
        actualValue: count,
      };
    }
    case "source-order": {
      const before = observation.sourceOrder.indexOf(rule.expected.beforeNodeId);
      const after = observation.sourceOrder.indexOf(rule.expected.afterNodeId);
      return {
        matched: before < 0 || after < 0 ? null : before < after,
        expectedSummary: `${rule.expected.beforeNodeId} precedes ${rule.expected.afterNodeId}.`,
        expectedValue: json(rule.expected),
        actualSummary: before < 0 || after < 0 ? "One or both source-order nodes were not observed." : `Observed indexes ${before} and ${after}.`,
        actualValue: { before, after },
      };
    }
    case "no-overflow": {
      const nodes = rule.targetNodeIds.map((nodeId) => oneNode(observation, nodeId));
      if (nodes.some((node) => node === undefined)) return missingNodeEvaluation(rule.expected, "Overflow could not be measured for every target node.");
      const overflow = nodes.map((node) => node!.overflowPx);
      const matched = overflow.every(({ x, y }) => {
        if (rule.expected.axis === "x") return x <= rule.expected.maximumOverflowPx;
        if (rule.expected.axis === "y") return y <= rule.expected.maximumOverflowPx;
        return x <= rule.expected.maximumOverflowPx && y <= rule.expected.maximumOverflowPx;
      });
      return {
        matched,
        expectedSummary: `Overflow remains within ${rule.expected.maximumOverflowPx}px on ${rule.expected.axis}.`,
        expectedValue: json(rule.expected),
        actualSummary: "Measured target overflow in CSS pixels.",
        actualValue: overflow,
      };
    }
    case "within-viewport": {
      const nodes = rule.targetNodeIds.map((nodeId) => oneNode(observation, nodeId));
      if (nodes.some((node) => node === undefined)) return missingNodeEvaluation(rule.expected, "Viewport bounds could not be measured for every target node.");
      const { width, height } = scenario.viewport;
      const { tolerancePx, edges } = rule.expected;
      const matched = nodes.every((node) => {
        const rect = node!.rect;
        return (!edges.includes("top") || rect.y >= -tolerancePx)
          && (!edges.includes("left") || rect.x >= -tolerancePx)
          && (!edges.includes("right") || rect.x + rect.width <= width + tolerancePx)
          && (!edges.includes("bottom") || rect.y + rect.height <= height + tolerancePx);
      });
      return {
        matched,
        expectedSummary: `Targets remain within ${edges.join(", ")} viewport edges.`,
        expectedValue: json(rule.expected),
        actualSummary: "Measured target rectangles against the real viewport.",
        actualValue: nodes.map((node) => node!.rect),
      };
    }
    case "relative-prominence": {
      const subject = oneNode(observation, rule.expected.subjectNodeId);
      const reference = oneNode(observation, rule.expected.referenceNodeId);
      if (!subject || !reference) return missingNodeEvaluation(rule.expected, "Prominence nodes were not uniquely observed.");
      const metric = (node: NodeObservationV1): number | undefined => {
        if (rule.expected.metric === "font-size") return parseCssNumber(node.computedStyles["font-size"]);
        if (rule.expected.metric === "area") return node.rect.width * node.rect.height;
        return node.contrastRatio;
      };
      const subjectValue = metric(subject);
      const referenceValue = metric(reference);
      if (subjectValue === undefined || referenceValue === undefined || referenceValue === 0) return missingNodeEvaluation(rule.expected, "Prominence metric was unavailable or had a zero reference.");
      const ratio = subjectValue / referenceValue;
      const matched = rule.expected.comparator === "greater-than-or-equal" ? ratio >= rule.expected.ratio : ratio <= rule.expected.ratio;
      return {
        matched,
        expectedSummary: `Prominence ratio is ${rule.expected.comparator} ${rule.expected.ratio}.`,
        expectedValue: json(rule.expected),
        actualSummary: `Observed ${rule.expected.metric} ratio ${ratio}.`,
        actualValue: { subject: subjectValue, reference: referenceValue, ratio },
      };
    }
    case "alignment": {
      const nodes = rule.expected.nodeIds.map((nodeId) => oneNode(observation, nodeId));
      if (nodes.some((node) => node === undefined)) return missingNodeEvaluation(rule.expected, "Alignment nodes were not uniquely observed.");
      const coordinates = nodes.map((node) => {
        if (rule.expected.axis === "horizontal") return node!.rect.y + node!.rect.height / 2;
        if (rule.expected.axis === "vertical") return node!.rect.x + node!.rect.width / 2;
        return node!.baselineY;
      });
      if (coordinates.some((coordinate) => coordinate === undefined)) return missingNodeEvaluation(rule.expected, "Baseline coordinates were unavailable.");
      const numeric = coordinates as number[];
      const spread = Math.max(...numeric) - Math.min(...numeric);
      return {
        matched: spread <= rule.expected.tolerancePx,
        expectedSummary: `${rule.expected.axis} alignment remains within ${rule.expected.tolerancePx}px.`,
        expectedValue: json(rule.expected),
        actualSummary: `Observed alignment spread ${spread}px.`,
        actualValue: numeric,
      };
    }
    case "text-measure": {
      const node = oneNode(observation, rule.expected.nodeId);
      const measure = node?.textMeasureCh;
      return {
        matched: measure === undefined ? null : measure >= rule.expected.minimumCh && measure <= rule.expected.maximumCh,
        expectedSummary: `Text measure remains between ${rule.expected.minimumCh}ch and ${rule.expected.maximumCh}ch.`,
        expectedValue: json(rule.expected),
        actualSummary: measure === undefined ? "Text measure was unavailable." : `Observed ${measure}ch.`,
        actualValue: measure ?? null,
      };
    }
    case "computed-token": {
      const node = oneNode(observation, rule.expected.nodeId);
      const actualToken = node?.computedTokens[rule.expected.property];
      const actualValue = node?.computedStyles[rule.expected.property];
      return {
        matched: !node || actualToken === undefined || actualValue === undefined ? null : actualToken === rule.expected.token && actualValue === rule.expected.computedValue,
        expectedSummary: `${rule.expected.property} resolves from ${rule.expected.token} to ${rule.expected.computedValue}.`,
        expectedValue: json(rule.expected),
        actualSummary: !node ? "Token target was not uniquely observed." : "Observed computed token provenance and value.",
        actualValue: { token: actualToken ?? null, computedValue: actualValue ?? null },
      };
    }
    case "axe": {
      const counts = rule.expected.impacts.map((impact) => observation.accessibilityViolationCounts[impact]);
      const total = counts.reduce((sum, count) => sum + count, 0);
      return {
        matched: total <= rule.expected.maximumViolations,
        expectedSummary: `Selected axe impacts contain at most ${rule.expected.maximumViolations} violations.`,
        expectedValue: json(rule.expected),
        actualSummary: `Observed ${total} selected axe violations.`,
        actualValue: Object.fromEntries(rule.expected.impacts.map((impact) => [impact, observation.accessibilityViolationCounts[impact]])),
      };
    }
    case "focus-order": {
      const filtered = observation.focusSequence.filter((nodeId) => rule.targetNodeIds.includes(nodeId));
      const matched = rule.expected.exact ? valuesEqual(rule.expected.orderedNodeIds, filtered) : isSubsequence(rule.expected.orderedNodeIds, observation.focusSequence);
      return {
        matched,
        expectedSummary: `Focus order ${rule.expected.exact ? "exactly matches" : "contains"} the declared sequence.`,
        expectedValue: json(rule.expected),
        actualSummary: "Observed keyboard focus sequence.",
        actualValue: [...observation.focusSequence],
      };
    }
    case "interaction-state": {
      const key = `${rule.expected.nodeId}:${rule.expected.stateId}`;
      const assertion = observation.interactionAssertions[key];
      return {
        matched: assertion?.passed ?? null,
        expectedSummary: rule.expected.assertion,
        expectedValue: json(rule.expected),
        actualSummary: assertion?.summary ?? "Interaction assertion was not observed.",
        actualValue: assertion?.passed ?? null,
      };
    }
    case "reduced-motion": {
      const node = oneNode(observation, rule.expected.nodeId);
      const duration = node?.motionDurationMs;
      const matched = scenario.motion !== "reduced" || duration === undefined
        ? null
        : duration <= rule.expected.maximumDurationMs && rule.expected.continuousMotionAllowed === false;
      return {
        matched,
        expectedSummary: `Reduced-motion duration is at most ${rule.expected.maximumDurationMs}ms with no continuous motion.`,
        expectedValue: json(rule.expected),
        actualSummary: scenario.motion !== "reduced" ? "The bound scenario did not emulate reduced motion." : duration === undefined ? "Motion duration was unavailable." : `Observed ${duration}ms.`,
        actualValue: duration ?? null,
      };
    }
  }
}

function missingNodeEvaluation(expected: unknown, summary: string): RuleEvaluation {
  return {
    matched: null,
    expectedSummary: "Declared node evidence is available.",
    expectedValue: json(expected),
    actualSummary: summary,
    actualValue: null,
  };
}

function staleTarget(target: IssueTargetV1 | undefined, reasons: readonly ("frame" | "source" | "screenshot" | "node")[]): IssueTargetV1 | undefined {
  if (!target) return undefined;
  const common = {
    schemaId: target.schemaId,
    schemaVersion: target.schemaVersion,
    frameId: target.frameId,
    nodeId: target.nodeId,
    locator: target.locator,
    coordinateSpace: target.coordinateSpace,
    viewport: target.viewport,
    scroll: target.scroll,
    devicePixelRatio: target.devicePixelRatio,
    zoomPercent: target.zoomPercent,
    frameDigest: target.frameDigest,
    sourceDigest: target.sourceDigest,
    screenshotDigest: target.screenshotDigest,
  } as const;
  if (target.resolution === "stale") return target;
  if (target.resolution === "resolved") {
    return { ...common, resolution: "stale", staleReasons: [...new Set(reasons)], lastKnownSource: target.source, lastKnownBounds: target.bounds };
  }
  return { ...common, resolution: "stale", staleReasons: [...new Set(reasons)] };
}

function observationState(
  observation: ScenarioObservationV1 | undefined,
  scenario: IntentContractV1["scenarios"][number],
  expectedSourceDigest: string,
): "ready" | "missing" | "stale" | "environment-error" {
  if (!observation) return "missing";
  if (observation.status === "environment-error" || !scenarioMatches(scenario, observation)) return "environment-error";
  if (observation.status === "stale" || observation.sourceDigest !== expectedSourceDigest) return "stale";
  return "ready";
}

function evidenceIds(ids: readonly string[] | undefined, fallback: string): string[] {
  return ids && ids.length > 0 ? [...new Set(ids)].sort() : [fallback];
}

function designResult(
  rule: DesignRule,
  scenario: IntentContractV1["scenarios"][number],
  observation: ScenarioObservationV1 | undefined,
  input: EvaluateIntentContractV1Input,
): DesignResult {
  const rawTarget = observation?.targetsByRuleId[rule.id];
  const target = rawTarget && rule.targetNodeIds.includes(rawTarget.nodeId) ? rawTarget : undefined;
  const baseState = observationState(observation, scenario, input.sourceDigest);
  const state = baseState === "ready"
    && rawTarget
    && (rawTarget.sourceDigest !== input.sourceDigest || rawTarget.resolution === "stale")
    ? "stale"
    : baseState;
  const suppliedEvidence = observation?.evidenceAttestationIdsByRuleId[rule.id];
  const common = {
    ruleId: rule.id,
    ruleKind: rule.kind,
    enforcement: rule.enforcement,
    severity: rule.severity,
    scenarioId: rule.scenarioId,
    evidenceAttestationIds: evidenceIds(suppliedEvidence, input.coverageEvidenceAttestationId),
  } as const;
  if (state === "missing") return {
    ...common,
    result: "inconclusive",
    expected: { summary: "A scenario observation is available.", value: rule.scenarioId },
    actual: { summary: "No observation was supplied for this scenario.", value: null },
    message: "The rule is inconclusive because scenario evidence is missing.",
  };
  if (state === "environment-error") return {
    ...common,
    result: "environment-error",
    expected: { summary: "The observed scenario matches the declared environment.", value: json(scenario) },
    actual: { summary: observation!.statusMessage ?? "The observation environment did not match the scenario.", value: json(observation!.scenario) },
    message: "The rule could not run in the declared environment.",
  };
  if (state === "stale") {
    const targetValue = staleTarget(target, ["source"]);
    if (!targetValue) return {
      ...common,
      result: "inconclusive",
      expected: { summary: "Fresh source-bound evidence is available.", value: input.sourceDigest },
      actual: { summary: observation!.statusMessage ?? "The observation is stale and has no target provenance.", value: observation!.sourceDigest },
      message: "The rule is inconclusive until stale evidence is rerun.",
    };
    return {
      ...common,
      result: "stale",
      expected: { summary: "Evidence matches the checked source digest.", value: input.sourceDigest },
      actual: { summary: observation!.statusMessage ?? "The observation source digest is stale.", value: observation!.sourceDigest },
      target: targetValue,
      message: "The rule evidence is stale and cannot establish design drift.",
    };
  }
  const evaluation = evaluateDesignRule(rule, scenario, observation!);
  const evidenceComplete = suppliedEvidence !== undefined && suppliedEvidence.length > 0;
  let result: DesignResult["result"] = evaluation.matched === null || !evidenceComplete
    ? "inconclusive"
    : evaluation.matched
      ? rule.enforcement === "hard" ? "passed" : "aligned"
      : rule.enforcement === "hard" ? "failed" : "drift";
  if ((result === "failed" || result === "drift") && target?.resolution !== "resolved") result = "inconclusive";
  return {
    ...common,
    result,
    expected: { summary: evaluation.expectedSummary, value: json(evaluation.expectedValue) },
    actual: { summary: evaluation.actualSummary, value: json(evaluation.actualValue) },
    ...(target ? { target } : {}),
    message: !evidenceComplete
      ? "The rule is inconclusive because evidence attestations are missing."
      : evaluation.matched === null
        ? "The rule is inconclusive because required observations are missing."
        : result === "inconclusive"
          ? "The rule detected drift but lacks a resolved issue target."
          : result === "passed" || result === "aligned"
            ? "The observed implementation satisfies the declared rule."
            : "The observed implementation violates the declared rule.",
  };
}

function requestedBehaviorResult(
  rule: RequestedBehaviorRule,
  scenario: IntentContractV1["scenarios"][number],
  observation: ScenarioObservationV1 | undefined,
  input: EvaluateIntentContractV1Input,
): RequestedBehaviorResult {
  const rawTarget = observation?.targetsByRequestedBehaviorAssertionId[rule.assertionId];
  const target = rawTarget && rule.targetNodeIds.includes(rawTarget.nodeId) ? rawTarget : undefined;
  const baseState = observationState(observation, scenario, input.sourceDigest);
  const state = baseState === "ready"
    && rawTarget
    && (rawTarget.sourceDigest !== input.sourceDigest || rawTarget.resolution === "stale")
    ? "stale"
    : baseState;
  const suppliedEvidence = observation?.evidenceAttestationIdsByRequestedBehaviorAssertionId[rule.assertionId];
  const common = {
    assertionId: rule.assertionId,
    ruleId: rule.id,
    scenarioId: rule.scenarioId,
    evidenceAttestationIds: evidenceIds(suppliedEvidence, input.coverageEvidenceAttestationId),
  } as const;
  if (state === "missing") return {
    ...common,
    result: "inconclusive",
    expected: { summary: "Requested-behavior observation is available.", value: "passed" },
    actual: { summary: "No observation was supplied for this scenario.", value: null },
    message: "Requested behavior is inconclusive because scenario evidence is missing.",
  };
  if (state === "environment-error") return {
    ...common,
    result: "environment-error",
    expected: { summary: "The requested behavior runs in the declared scenario.", value: json(scenario) },
    actual: { summary: observation!.statusMessage ?? "The observation environment did not match the scenario.", value: json(observation!.scenario) },
    message: "Requested behavior could not run in the declared environment.",
  };
  if (state === "stale") {
    const targetValue = staleTarget(target, ["source"]);
    if (!targetValue) return {
      ...common,
      result: "inconclusive",
      expected: { summary: "Fresh requested-behavior evidence is available.", value: input.sourceDigest },
      actual: { summary: observation!.statusMessage ?? "The observation is stale and has no target provenance.", value: observation!.sourceDigest },
      message: "Requested behavior is inconclusive until stale evidence is rerun.",
    };
    return {
      ...common,
      result: "stale",
      expected: { summary: "Requested-behavior evidence matches the source digest.", value: input.sourceDigest },
      actual: { summary: observation!.statusMessage ?? "The requested-behavior observation is stale.", value: observation!.sourceDigest },
      target: targetValue,
      message: "Requested-behavior evidence is stale and cannot be treated as failure.",
    };
  }
  const assertion = observation!.requestedBehaviorAssertions[rule.assertionId];
  const evidenceComplete = suppliedEvidence !== undefined && suppliedEvidence.length > 0;
  let result: RequestedBehaviorResult["result"] = !assertion || !evidenceComplete ? "inconclusive" : assertion.result;
  if (result === "failed" && target?.resolution !== "resolved") result = "inconclusive";
  return {
    ...common,
    result,
    expected: { summary: "The requested behavior passes independently of design rules.", value: "passed" },
    actual: { summary: assertion?.summary ?? "Requested-behavior assertion was not observed.", value: assertion?.result ?? null },
    ...(target ? { target } : {}),
    message: !evidenceComplete
      ? "Requested behavior is inconclusive because evidence attestations are missing."
      : !assertion
        ? "Requested behavior is inconclusive because the assertion was not observed."
        : result === "inconclusive" && assertion.result === "failed"
          ? "Requested behavior failed but lacks a resolved issue target."
          : result === "passed"
            ? "The requested behavior passed independently."
            : result === "failed"
              ? "The requested behavior failed independently."
              : "The requested behavior remains inconclusive.",
  };
}

function deriveOverallResult(
  freshness: CheckReportV1["freshness"],
  designResults: readonly DesignResult[],
  requestedResults: readonly RequestedBehaviorResult[],
): CheckReportV1["result"] {
  const results = [...designResults.map(({ result }) => result), ...requestedResults.map(({ result }) => result)];
  if (freshness.status === "stale" || results.includes("stale")) return "stale";
  if (results.includes("environment-error")) return "environment-error";
  if (results.some((result) => result === "failed" || result === "drift")) return "failed";
  if (results.includes("inconclusive")) return "inconclusive";
  return "passed";
}

export function evaluateIntentContractV1(input: EvaluateIntentContractV1Input): CheckReportV1 {
  const contract = IntentContractV1Schema.parse(input.contract);
  const contractScenarioIds = new Set(contract.scenarios.map(({ id }) => id));
  const observationIds = input.observations.map(({ scenarioId }) => scenarioId);
  if (new Set(observationIds).size !== observationIds.length) throw new TypeError("Scenario observations must use unique scenario ids.");
  const unknownObservation = input.observations.find(({ scenarioId }) => !contractScenarioIds.has(scenarioId));
  if (unknownObservation) throw new TypeError(`Unknown scenario observation: ${unknownObservation.scenarioId}.`);

  const observations = new Map(input.observations.map((observation) => [observation.scenarioId, observation]));
  const scenarios = new Map(contract.scenarios.map((scenario) => [scenario.id, scenario]));
  const rules = [...contract.rules].sort((left, right) => left.id < right.id ? -1 : left.id > right.id ? 1 : 0);
  const designResults = rules
    .filter((rule): rule is DesignRule => rule.kind !== "requested-behavior")
    .map((rule) => designResult(rule, scenarios.get(rule.scenarioId)!, observations.get(rule.scenarioId), input));
  const requestedBehaviorResults = rules
    .filter((rule): rule is RequestedBehaviorRule => rule.kind === "requested-behavior")
    .map((rule) => requestedBehaviorResult(rule, scenarios.get(rule.scenarioId)!, observations.get(rule.scenarioId), input));

  // IntentContractV1.sourceDigest is the immutable origin snapshot against
  // which the intent was authored. A later source snapshot remains fresh when
  // every observation and target is bound to that current input.sourceDigest.
  const freshnessReasons = [
    ...input.observations
      .filter((observation) => observation.status === "stale" || observation.sourceDigest !== input.sourceDigest)
      .map((observation) => `Scenario ${observation.scenarioId} has stale source evidence.`),
    ...input.observations.flatMap((observation) => [
      ...Object.values(observation.targetsByRuleId),
      ...Object.values(observation.targetsByRequestedBehaviorAssertionId),
    ]).filter((target) => target.sourceDigest !== input.sourceDigest || target.resolution === "stale")
      .map((target) => `Target ${target.nodeId} has stale source evidence.`),
  ].sort();
  const freshness: CheckReportV1["freshness"] = freshnessReasons.length === 0
    ? { status: "fresh", checkedAt: input.completedAt }
    : { status: "stale", checkedAt: input.completedAt, reasons: freshnessReasons };
  const scenarioIds = [...new Set(contract.rules.map(({ scenarioId }) => scenarioId))].sort();
  const report = {
    schemaId: "auora.design-ci.check-report",
    schemaVersion: "1.0.0",
    runId: input.runId,
    intentContractId: contract.id,
    intentContractDigest: input.intentContractDigest,
    artifactRef: contract.artifactRef,
    sourceDigest: input.sourceDigest,
    startedAt: input.startedAt,
    completedAt: input.completedAt,
    environment: input.environment,
    freshness,
    result: deriveOverallResult(freshness, designResults, requestedBehaviorResults),
    designResults,
    requestedBehaviorResults,
    probe: {
      producer: input.probe.producer,
      adapter: input.probe.adapter,
      scenarioIds,
      startedAt: input.startedAt,
      completedAt: input.completedAt,
      durationMs: input.probe.durationMs,
    },
  };
  return CheckReportV1Schema.parse(report);
}

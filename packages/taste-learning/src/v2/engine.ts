import { V2_DEV_CASES, V2_DEV_CASE_SET, V2_HOLDOUT_CASES, V2_HOLDOUT_CASE_SET } from "./cases.js";
import { digestV2 } from "./digest.js";
import {
  DESIGN_GRAPH_PARAMETER_VALUES,
  DesignGraphV2Schema,
  EvaluatorPolicyV2Schema,
  LearningOptionsV2Schema,
  changedParameterAxesV2,
} from "./schema.js";
import {
  DESIGN_GRAPH_AXES,
  V2_ENGINE_VERSION,
  type CandidateDecisionV2,
  type DevelopmentScoreV2,
  type DesignGraphAxis,
  type DesignGraphParametersV2,
  type DesignGraphV2,
  type EvaluationCaseV2,
  type EvaluatorPolicyExperimentV2,
  type EvaluatorPolicyV2,
  type EvidenceReferenceV2,
  type GeneratorMutationV2,
  type GraphScoreV2,
  type HoldoutScoreV2,
  type LearningAuthorityV2,
  type LearningReportV2,
  type PassLedgerEntryV2,
  type PostRunHoldoutAuditV2,
} from "./types.js";

export const V2_AUTHORITY: LearningAuthorityV2 = Object.freeze({
  maximumDecision: "recommend-human-review",
  canRecommendHumanReview: true,
  canSign: false,
  canPublish: false,
  canInstall: false,
  canModifySkills: false,
  canReadPrivateCorpus: false,
});

export const DEFAULT_EVALUATOR_POLICY_V2: EvaluatorPolicyV2 = Object.freeze({
  schemaVersion: "2.0",
  policyId: "auora-evaluator-v2-baseline",
  minDevelopmentGain: 0.2,
  maxHoldoutRegression: 0,
  minimumCaseScore: 60,
});

const graphNodes = Object.freeze([
  { id: "intent", role: "input" },
  { id: "composition", role: "generator" },
  { id: "behavior", role: "constraint" },
  { id: "evidence", role: "evaluation" },
  { id: "delivery", role: "output" },
] as const);

const graphEdges = Object.freeze([
  { from: "intent", to: "composition", relation: "constrains" },
  { from: "composition", to: "behavior", relation: "produces" },
  { from: "behavior", to: "evidence", relation: "measures" },
  { from: "evidence", to: "delivery", relation: "references" },
] as const);

export function initialDesignGraphV2(): DesignGraphV2 {
  return {
    schemaVersion: "2.0",
    graphId: "auora-design-graph-v2",
    revision: 0,
    parameters: {
      composition: "framed-field",
      density: "balanced",
      motion: "respond",
      contrast: "protected-zone",
      recovery: "retained-context",
      evidence: "inline-trace",
      responsive: "stack-preserve-order",
    },
    nodes: graphNodes,
    edges: graphEdges,
  };
}

function nextValueForAxis<Axis extends DesignGraphAxis>(
  axis: Axis,
  before: DesignGraphParametersV2[Axis],
  pass: number,
  devDigest: `sha256:${string}`,
): DesignGraphParametersV2[Axis] {
  const values = DESIGN_GRAPH_PARAMETER_VALUES[axis] as unknown as readonly DesignGraphParametersV2[Axis][];
  const seed = Number.parseInt(devDigest.slice(7, 15), 16);
  let index = (seed + pass + Math.floor((pass - 1) / DESIGN_GRAPH_AXES.length)) % values.length;
  if (values[index] === before) index = (index + 1) % values.length;
  return values[index]!;
}

export function deriveGeneratorMutationV2(
  pass: number,
  graphInput: DesignGraphV2,
  devCases: readonly EvaluationCaseV2[] = V2_DEV_CASES,
): GeneratorMutationV2 {
  if (!Number.isInteger(pass) || pass < 1) throw new Error("pass must be a positive integer");
  if (devCases.length === 0 || devCases.some(({ split }) => split !== "dev") || digestV2(devCases) !== V2_DEV_CASE_SET.reference.digest) {
    throw new Error("generator derivation accepts the fixed development case set only");
  }
  const graph = DesignGraphV2Schema.parse(graphInput);
  const axis = DESIGN_GRAPH_AXES[(pass - 1) % DESIGN_GRAPH_AXES.length]!;
  const before = graph.parameters[axis];
  const after = nextValueForAxis(axis, before, pass, digestV2(devCases));
  return {
    experiment: "generator",
    axis,
    before,
    after,
    hypothesis: `Changing only the ${axis} axis may improve fixed development-case fit.`,
  };
}

export function applyGeneratorMutationV2(graphInput: DesignGraphV2, mutation: GeneratorMutationV2): DesignGraphV2 {
  const graph = DesignGraphV2Schema.parse(graphInput);
  if (mutation.experiment !== "generator" || !DESIGN_GRAPH_AXES.includes(mutation.axis)) throw new Error("unsupported generator mutation");
  const allowed = DESIGN_GRAPH_PARAMETER_VALUES[mutation.axis] as readonly string[];
  if (graph.parameters[mutation.axis] !== mutation.before) throw new Error("mutation before value does not match graph");
  if (!allowed.includes(mutation.after) || mutation.before === mutation.after) throw new Error("mutation must change one axis to an allowed value");
  const candidate: DesignGraphV2 = {
    ...graph,
    revision: graph.revision + 1,
    parameters: { ...graph.parameters, [mutation.axis]: mutation.after } as DesignGraphParametersV2,
  };
  const parsed = DesignGraphV2Schema.parse(candidate);
  const changed = changedParameterAxesV2(graph, parsed);
  if (changed.length !== 1 || changed[0] !== mutation.axis) throw new Error("candidate must change exactly one declared axis");
  return parsed;
}

function graphReference(graph: DesignGraphV2): EvidenceReferenceV2 {
  return {
    kind: "exact-source",
    locator: `design-graph:${graph.graphId}@${graph.revision}`,
    digest: digestV2(graph),
    state: "recorded",
  };
}

function average(scores: readonly number[]): number {
  return scores.length === 0 ? 0 : Number((scores.reduce((sum, score) => sum + score, 0) / scores.length).toFixed(3));
}

function caseScore(graph: DesignGraphV2, evaluationCase: EvaluationCaseV2, minimumCaseScore: number) {
  const preferences = Object.entries(evaluationCase.preferences) as Array<[DesignGraphAxis, string]>;
  const raw = preferences.reduce((score, [axis, expected]) => score + (graph.parameters[axis] === expected ? 7 : -2), 70);
  const score = Math.max(0, Math.min(100, raw));
  const supportedEvidence = new Set(["exact-source", "state", "responsive", "reduced-motion", "recovery"]);
  const hardGatesPass = score >= minimumCaseScore && evaluationCase.requiredEvidence.every((item) => supportedEvidence.has(item));
  return { caseId: evaluationCase.id, split: evaluationCase.split, score, hardGatesPass } as const;
}

function scoreDesignGraphWithCasesV2(
  graphInput: DesignGraphV2,
  cases: readonly EvaluationCaseV2[],
  policyInput: EvaluatorPolicyV2 = DEFAULT_EVALUATOR_POLICY_V2,
): GraphScoreV2 {
  const graph = DesignGraphV2Schema.parse(graphInput);
  const policy = EvaluatorPolicyV2Schema.parse(policyInput);
  const scores = cases.map((item) => caseScore(graph, item, policy.minimumCaseScore));
  const development = average(scores.filter(({ split }) => split === "dev").map(({ score }) => score));
  const holdout = average(scores.filter(({ split }) => split === "holdout").map(({ score }) => score));
  const evidencePayload = { graphDigest: digestV2(graph), policyDigest: digestV2(policy), scores };
  return {
    development,
    holdout,
    overall: average(scores.map(({ score }) => score)),
    hardGatesPass: scores.every(({ hardGatesPass }) => hardGatesPass),
    cases: scores,
    evidence: {
      kind: "evaluation",
      locator: `evaluation:design-graph@${graph.revision}`,
      digest: digestV2(evidencePayload),
      state: "recorded",
    },
  };
}

export function scoreDesignGraphV2(
  graphInput: DesignGraphV2,
  policyInput: EvaluatorPolicyV2 = DEFAULT_EVALUATOR_POLICY_V2,
): GraphScoreV2 {
  return scoreDesignGraphWithCasesV2(graphInput, [...V2_DEV_CASES, ...V2_HOLDOUT_CASES], policyInput);
}

function scoreDevelopmentGraphV2(
  graphInput: DesignGraphV2,
  policyInput: EvaluatorPolicyV2,
): DevelopmentScoreV2 {
  const graph = DesignGraphV2Schema.parse(graphInput);
  const policy = EvaluatorPolicyV2Schema.parse(policyInput);
  const cases = V2_DEV_CASES.map((item) => caseScore(graph, item, policy.minimumCaseScore)) as DevelopmentScoreV2["cases"];
  const evidencePayload = { graphDigest: digestV2(graph), policyDigest: digestV2(policy), split: "dev", cases };
  return {
    development: average(cases.map(({ score }) => score)),
    hardGatesPass: cases.every(({ hardGatesPass }) => hardGatesPass),
    cases,
    evidence: {
      kind: "evaluation",
      locator: `evaluation:development@${graph.revision}`,
      digest: digestV2(evidencePayload),
      state: "recorded",
    },
  };
}

function scoreHoldoutGraphV2(
  graphInput: DesignGraphV2,
  casesInput: readonly EvaluationCaseV2[],
  policyInput: EvaluatorPolicyV2,
): HoldoutScoreV2 {
  if (casesInput.length === 0 || casesInput.some(({ split }) => split !== "holdout")) throw new Error("post-run audit accepts holdout cases only");
  const graph = DesignGraphV2Schema.parse(graphInput);
  const policy = EvaluatorPolicyV2Schema.parse(policyInput);
  const cases = casesInput.map((item) => caseScore(graph, item, policy.minimumCaseScore)) as HoldoutScoreV2["cases"];
  const evidencePayload = { graphDigest: digestV2(graph), policyDigest: digestV2(policy), split: "holdout", cases };
  return {
    holdout: average(cases.map(({ score }) => score)),
    hardGatesPass: cases.every(({ hardGatesPass }) => hardGatesPass),
    cases,
    evidence: {
      kind: "evaluation",
      locator: `evaluation:post-run-audit@${graph.revision}`,
      digest: digestV2(evidencePayload),
      state: "recorded",
    },
  };
}

export function decideCandidateV2(
  champion: DesignGraphV2,
  candidate: DesignGraphV2,
  championScore: DevelopmentScoreV2,
  candidateScore: DevelopmentScoreV2,
  policyInput: EvaluatorPolicyV2 = DEFAULT_EVALUATOR_POLICY_V2,
): CandidateDecisionV2 {
  const policy = EvaluatorPolicyV2Schema.parse(policyInput);
  if (changedParameterAxesV2(champion, candidate).length !== 1) return { accepted: false, reason: "reject-axis-invariant" };
  if (!candidateScore.hardGatesPass) return { accepted: false, reason: "reject-hard-gate" };
  const developmentDelta = candidateScore.development - championScore.development;
  if (developmentDelta < 0) return { accepted: false, reason: "reject-development-regression" };
  if (developmentDelta < policy.minDevelopmentGain) return { accepted: false, reason: "reject-no-development-gain" };
  return { accepted: true, reason: "accept-development-gain" };
}

function cloneCaseSet(split: "dev" | "holdout") {
  const source = split === "dev" ? V2_DEV_CASE_SET : V2_HOLDOUT_CASE_SET;
  return { split: source.split, caseIds: [...source.caseIds], reference: { ...source.reference } };
}

function auditCaseSet(cases: readonly EvaluationCaseV2[]) {
  const digest = digestV2(cases);
  if (digest === V2_HOLDOUT_CASE_SET.reference.digest) return cloneCaseSet("holdout");
  return {
    split: "holdout" as const,
    caseIds: cases.map(({ id }) => id),
    reference: {
      kind: "exact-source" as const,
      locator: "internal:post-run-holdout-case-set",
      digest,
      state: "recorded" as const,
    },
  };
}

function runPostRunHoldoutAuditV2(
  initialGraph: DesignGraphV2,
  finalGraph: DesignGraphV2,
  holdoutCases: readonly EvaluationCaseV2[],
  evaluatorPolicy: EvaluatorPolicyV2,
): PostRunHoldoutAuditV2 {
  const initialScore = scoreHoldoutGraphV2(initialGraph, holdoutCases, evaluatorPolicy);
  const finalScore = scoreHoldoutGraphV2(finalGraph, holdoutCases, evaluatorPolicy);
  const delta = Number((finalScore.holdout - initialScore.holdout).toFixed(3));
  const regression = Number(Math.max(0, -delta).toFixed(3));
  const hardGatesPass = initialScore.hardGatesPass && finalScore.hardGatesPass;
  const passed = hardGatesPass && regression <= evaluatorPolicy.maxHoldoutRegression;
  const reason = !hardGatesPass
    ? "fail-holdout-hard-gate"
    : passed
      ? "pass-holdout-protected"
      : "fail-holdout-regression";
  const initialGraphReference = graphReference(initialGraph);
  const finalGraphReference = graphReference(finalGraph);
  return {
    phase: "post-run-holdout-audit",
    evaluationsPerformed: { initialChampion: 1, finalChampion: 1 },
    caseSet: auditCaseSet(holdoutCases),
    initialGraphReference,
    finalGraphReference,
    initialScore,
    finalScore,
    delta,
    regression,
    allowedRegression: evaluatorPolicy.maxHoldoutRegression,
    passed,
    reason,
    references: [initialGraphReference, finalGraphReference, initialScore.evidence, finalScore.evidence],
  };
}

export function runLearningV2(optionsInput?: unknown): LearningReportV2 {
  return runLearningV2Internal(optionsInput, V2_HOLDOUT_CASES);
}

/** @internal Not exported by the package subpath. Allows isolation tests to replace only the terminal audit set. */
export function runLearningV2Internal(optionsInput: unknown, holdoutAuditCases: readonly EvaluationCaseV2[]): LearningReportV2 {
  const options = LearningOptionsV2Schema.parse(optionsInput);
  const evaluatorPolicy = EvaluatorPolicyV2Schema.parse(DEFAULT_EVALUATOR_POLICY_V2);
  const initialGraph = DesignGraphV2Schema.parse(initialDesignGraphV2());
  let champion = initialGraph;
  let championScore = scoreDevelopmentGraphV2(champion, evaluatorPolicy);
  let acceptedCandidates = 0;
  const ledger: PassLedgerEntryV2[] = [];

  for (let index = 0; index < options.passes; index += 1) {
    const pass = index + 1;
    const before = champion;
    const scoreBefore = championScore;
    const mutation = deriveGeneratorMutationV2(pass, before, V2_DEV_CASES);
    const candidate = applyGeneratorMutationV2(before, mutation);
    const candidateScore = scoreDevelopmentGraphV2(candidate, evaluatorPolicy);
    const decision = decideCandidateV2(before, candidate, scoreBefore, candidateScore, evaluatorPolicy);
    if (decision.accepted) {
      champion = candidate;
      championScore = candidateScore;
      acceptedCandidates += 1;
    }
    const changedAxes = changedParameterAxesV2(before, candidate);
    ledger.push({
      pass,
      experiment: "generator",
      derivationCaseIds: V2_DEV_CASES.map(({ id }) => id),
      mutation,
      invariant: { exactlyOneAxisChanged: changedAxes.length === 1 && changedAxes[0] === mutation.axis, changedAxes },
      championBeforeDigest: digestV2(before),
      candidateDigest: digestV2(candidate),
      championAfterDigest: digestV2(champion),
      scoreBefore,
      candidateScore,
      accepted: decision.accepted,
      acceptanceReason: decision.reason,
      references: [graphReference(before), graphReference(candidate), scoreBefore.evidence, candidateScore.evidence],
    });
  }

  const postRunHoldoutAudit = runPostRunHoldoutAuditV2(initialGraph, champion, holdoutAuditCases, evaluatorPolicy);
  const recommendHumanReview = acceptedCandidates > 0 && championScore.hardGatesPass && postRunHoldoutAudit.passed;
  const recommendation = {
    status: recommendHumanReview ? "recommend-candidate-for-human-review" : "do-not-recommend",
    reason: recommendHumanReview
      ? "Development gates passed and the terminal holdout audit passed; human review remains required."
      : !postRunHoldoutAudit.passed
        ? "The terminal holdout audit failed, so the candidate is not recommended."
      : "The deterministic experiment did not produce a candidate that meets the review-recommendation threshold.",
    graphReference: graphReference(champion),
  } as const;
  const withoutDigest = {
    schemaVersion: "2.0" as const,
    engineVersion: V2_ENGINE_VERSION,
    experiment: "generator" as const,
    authority: V2_AUTHORITY,
    dataBoundary: "fixed-case-sets-only" as const,
    requestedPasses: options.passes,
    completedPasses: ledger.length,
    caseSets: { development: cloneCaseSet("dev"), holdout: cloneCaseSet("holdout") },
    evaluatorPolicy,
    evaluatorPolicyDigest: digestV2(evaluatorPolicy),
    initialGraph,
    championGraph: champion,
    championScore,
    acceptedCandidates,
    ledger,
    postRunHoldoutAudit,
    recommendation,
  };
  return { ...withoutDigest, runDigest: digestV2(withoutDigest) };
}

export function runEvaluatorPolicyExperimentV2(candidatePolicyInput: unknown): EvaluatorPolicyExperimentV2 {
  const candidatePolicy = EvaluatorPolicyV2Schema.parse(candidatePolicyInput);
  const graph = DesignGraphV2Schema.parse(initialDesignGraphV2());
  const graphDigest = digestV2(graph);
  const baselineScore = scoreDesignGraphWithCasesV2(graph, [...V2_DEV_CASES, ...V2_HOLDOUT_CASES], DEFAULT_EVALUATOR_POLICY_V2);
  const candidateScore = scoreDesignGraphWithCasesV2(graph, [...V2_DEV_CASES, ...V2_HOLDOUT_CASES], candidatePolicy);
  const candidateIsStricter = candidatePolicy.minimumCaseScore >= DEFAULT_EVALUATOR_POLICY_V2.minimumCaseScore
    && candidatePolicy.maxHoldoutRegression <= DEFAULT_EVALUATOR_POLICY_V2.maxHoldoutRegression;
  const recommend = candidateIsStricter && candidateScore.hardGatesPass;
  return {
    schemaVersion: "2.0",
    experiment: "evaluator-policy",
    authority: V2_AUTHORITY,
    generatorChanged: false,
    graphDigestBefore: graphDigest,
    graphDigestAfter: graphDigest,
    baselinePolicyDigest: digestV2(DEFAULT_EVALUATOR_POLICY_V2),
    candidatePolicyDigest: digestV2(candidatePolicy),
    baselineScore,
    candidateScore,
    recommendation: recommend ? "recommend-policy-for-human-review" : "retain-baseline-policy",
    reason: recommend
      ? "The evaluator-only change is at least as strict and leaves the fixed graph above every hard gate; human review remains required."
      : "The evaluator-only change is not demonstrably stricter with protected hard gates.",
  };
}

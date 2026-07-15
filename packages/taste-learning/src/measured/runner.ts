import {
  MEASURED_AXES,
  MEASURED_LOOP_PASSES,
  MEASURED_LOOP_SCHEMA,
  type BlindedScore,
  type MeasuredAdapter,
  type MeasuredCandidate,
  type MeasuredCase,
  type MeasuredEvidence,
  type MeasuredLearningReport,
} from "./types.js";

const PASS_AXIS = [
  ...Array.from({ length: 8 }, () => "hierarchy" as const),
  ...Array.from({ length: 8 }, () => "composition-responsive" as const),
  ...Array.from({ length: 8 }, () => "states-recovery" as const),
  ...Array.from({ length: 8 }, () => "interaction-motion" as const),
  ...Array.from({ length: 8 }, () => "tokens-contrast-effects" as const),
  ...Array.from({ length: 8 }, () => "accessibility-performance" as const),
  ...Array.from({ length: 6 }, () => "source-doc-parity" as const),
] as const;

function assertDigest(value: string, label: string): asserts value is `sha256:${string}` {
  if (!/^sha256:[a-f0-9]{64}$/u.test(value)) throw new Error(`${label} must be a SHA-256 digest.`);
}

function validateCandidate(candidate: MeasuredCandidate): void {
  if (!candidate.id || !candidate.sourceLocator || !MEASURED_AXES.includes(candidate.changedAxis)) throw new Error("Adapter returned an invalid measured candidate.");
  assertDigest(candidate.sourceDigest, "candidate.sourceDigest");
  assertDigest(candidate.promptDigest, "candidate.promptDigest");
}

function scoreReviewer(score: BlindedScore): number {
  const dimensions = [score.purposeHierarchy, score.systemCoherence, score.resilience, score.implementationReadiness, score.originalitySpecificity];
  if (dimensions.some((value) => !Number.isFinite(value) || value < 0 || value > 20)) throw new Error("Blinded reviewer scores must be between 0 and 20.");
  return dimensions.reduce((total, value) => total + value, 0);
}

export function measuredEvidenceScore(evidence: MeasuredEvidence): number {
  const reviewerIds = evidence.reviewerScores.map(({ reviewerId }) => reviewerId);
  if (new Set(reviewerIds).size !== 3 || reviewerIds.some((id) => !id)) throw new Error("Measured evidence requires three distinct blinded reviewers.");
  const scores = evidence.reviewerScores.map(scoreReviewer).sort((left, right) => left - right);
  return scores[1] ?? 0;
}

function hardGatesPass(evidence: MeasuredEvidence): boolean {
  return evidence.build.passed
    && evidence.rendered.passed
    && evidence.designCi.result === "passed"
    && evidence.requestedBehaviorPassed
    && evidence.originality.verdict === "pass"
    && evidence.reviewerScores.every((score) => score.originalitySpecificity >= 16 && [
      score.purposeHierarchy,
      score.systemCoherence,
      score.resilience,
      score.implementationReadiness,
      score.originalitySpecificity,
    ].every((value) => value >= 14))
    && measuredEvidenceScore(evidence) >= 80;
}

function validateCases(cases: readonly MeasuredCase[]): { development: MeasuredCase[]; holdout: MeasuredCase[] } {
  if (cases.length < 8) throw new Error("Measured learning requires at least eight preregistered cases.");
  if (new Set(cases.map(({ id }) => id)).size !== cases.length) throw new Error("Measured case ids must be unique.");
  for (const item of cases) assertDigest(item.briefDigest, `case ${item.id}`);
  const development = cases.filter(({ split }) => split === "development");
  const holdout = cases.filter(({ split }) => split === "holdout");
  if (development.length < 6 || holdout.length < 2) throw new Error("Measured learning requires at least six development and two hidden holdout cases.");
  return { development, holdout };
}

export async function runMeasuredLearning(input: {
  initialCandidate: MeasuredCandidate;
  cases: readonly MeasuredCase[];
  adapter: MeasuredAdapter;
}): Promise<MeasuredLearningReport> {
  validateCandidate(input.initialCandidate);
  const { development, holdout } = validateCases(input.cases);
  const developmentCaseIds = development.map(({ id }) => id).sort();
  const holdoutCaseIds = holdout.map(({ id }) => id).sort();
  let champion = input.initialCandidate;
  let championEvidence = await input.adapter.evaluate({ candidate: champion, developmentCaseIds });
  let championScore = measuredEvidenceScore(championEvidence);
  let acceptedCandidates = 0;
  const ledger: MeasuredLearningReport["ledger"] = [];

  for (const [index, axis] of PASS_AXIS.entries()) {
    const pass = index + 1;
    const before = champion;
    const candidate = await input.adapter.generate({
      pass,
      axis,
      champion: before,
      developmentCaseIds,
      instruction: `Change only the ${axis} axis and mechanically dependent fields. Preserve passing decisions and all authority boundaries.`,
    });
    validateCandidate(candidate);
    const evidence = await input.adapter.evaluate({ candidate, developmentCaseIds });
    const score = measuredEvidenceScore(evidence);
    const axisValid = candidate.changedAxis === axis;
    const gatesPass = hardGatesPass(evidence);
    const improves = score > championScore;
    const accepted = axisValid && gatesPass && improves;
    const reason = !axisValid ? "axis-violation" : !gatesPass ? "hard-gate" : !improves ? "no-measured-gain" : "accepted";
    if (accepted) {
      champion = candidate;
      championEvidence = evidence;
      championScore = score;
      acceptedCandidates += 1;
    }
    ledger.push({
      pass,
      phase: "development-mutation",
      axis,
      championBeforeDigest: before.sourceDigest,
      candidateDigest: candidate.sourceDigest,
      championAfterDigest: champion.sourceDigest,
      evidence,
      accepted,
      reason,
      score,
    });
  }

  if (ledger.length !== 54) throw new Error("The preregistered measured schedule must contain 54 development mutations.");
  const initialHoldout = await input.adapter.auditHoldout({ candidate: input.initialCandidate, holdoutCaseIds, phase: "initial" });
  const finalHoldout = await input.adapter.auditHoldout({ candidate: champion, holdoutCaseIds, phase: "final" });
  const initialScore = measuredEvidenceScore(initialHoldout);
  const finalScore = measuredEvidenceScore(finalHoldout);
  const regression = Math.max(0, initialScore - finalScore);
  const holdoutPassed = hardGatesPass(initialHoldout) && hardGatesPass(finalHoldout) && regression === 0;
  const recommend = acceptedCandidates > 0 && hardGatesPass(championEvidence) && holdoutPassed;
  return {
    schemaVersion: MEASURED_LOOP_SCHEMA,
    status: recommend ? "recommend-human-review" : "do-not-recommend",
    authority: {
      canModifySkill: false,
      canPublish: false,
      canInstall: false,
      canSign: false,
      requiresChaseApproval: true,
    },
    requestedPasses: MEASURED_LOOP_PASSES,
    completedPasses: MEASURED_LOOP_PASSES,
    developmentCaseIds,
    holdoutCaseIds,
    initialCandidate: input.initialCandidate,
    championCandidate: champion,
    acceptedCandidates,
    ledger,
    holdoutAudit: { passes: [55, 56], initial: initialHoldout, final: finalHoldout, initialScore, finalScore, regression, passed: holdoutPassed },
    claim: "measured-adapter-evidence",
  };
}

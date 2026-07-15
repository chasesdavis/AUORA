export const MEASURED_LOOP_SCHEMA = "auora.measured-design-learning/1.0.0" as const;
export const MEASURED_LOOP_PASSES = 56 as const;

export const MEASURED_AXES = [
  "hierarchy",
  "composition-responsive",
  "states-recovery",
  "interaction-motion",
  "tokens-contrast-effects",
  "accessibility-performance",
  "source-doc-parity",
] as const;

export type MeasuredAxis = (typeof MEASURED_AXES)[number];

export interface MeasuredCase {
  id: string;
  split: "development" | "holdout";
  family: "component" | "section" | "landing-page" | "template" | "mobile" | "background";
  briefDigest: `sha256:${string}`;
}

export interface MeasuredCandidate {
  id: string;
  sourceDigest: `sha256:${string}`;
  promptDigest: `sha256:${string}`;
  sourceLocator: string;
  changedAxis: MeasuredAxis;
}

export interface BlindedScore {
  reviewerId: string;
  purposeHierarchy: number;
  systemCoherence: number;
  resilience: number;
  implementationReadiness: number;
  originalitySpecificity: number;
}

export interface MeasuredEvidence {
  build: { passed: boolean; digest: `sha256:${string}` };
  rendered: { passed: boolean; digest: `sha256:${string}` };
  designCi: { result: "passed" | "failed" | "inconclusive" | "environment-error"; reportDigest: `sha256:${string}` };
  requestedBehaviorPassed: boolean;
  originality: { verdict: "pass" | "review" | "fail"; digest: `sha256:${string}` };
  reviewerScores: readonly [BlindedScore, BlindedScore, BlindedScore];
}

export interface MeasuredAdapter {
  generate(input: {
    pass: number;
    axis: MeasuredAxis;
    champion: MeasuredCandidate;
    developmentCaseIds: readonly string[];
    instruction: string;
  }): Promise<MeasuredCandidate>;
  evaluate(input: { candidate: MeasuredCandidate; developmentCaseIds: readonly string[] }): Promise<MeasuredEvidence>;
  auditHoldout(input: { candidate: MeasuredCandidate; holdoutCaseIds: readonly string[]; phase: "initial" | "final" }): Promise<MeasuredEvidence>;
}

export interface MeasuredPass {
  pass: number;
  phase: "development-mutation";
  axis: MeasuredAxis;
  championBeforeDigest: `sha256:${string}`;
  candidateDigest: `sha256:${string}`;
  championAfterDigest: `sha256:${string}`;
  evidence: MeasuredEvidence;
  accepted: boolean;
  reason: "accepted" | "axis-violation" | "hard-gate" | "no-measured-gain";
  score: number;
}

export interface MeasuredLearningReport {
  schemaVersion: typeof MEASURED_LOOP_SCHEMA;
  status: "recommend-human-review" | "do-not-recommend";
  authority: {
    canModifySkill: false;
    canPublish: false;
    canInstall: false;
    canSign: false;
    requiresChaseApproval: true;
  };
  requestedPasses: typeof MEASURED_LOOP_PASSES;
  completedPasses: typeof MEASURED_LOOP_PASSES;
  developmentCaseIds: string[];
  holdoutCaseIds: string[];
  initialCandidate: MeasuredCandidate;
  championCandidate: MeasuredCandidate;
  acceptedCandidates: number;
  ledger: MeasuredPass[];
  holdoutAudit: {
    passes: [55, 56];
    initial: MeasuredEvidence;
    final: MeasuredEvidence;
    initialScore: number;
    finalScore: number;
    regression: number;
    passed: boolean;
  };
  claim: "measured-adapter-evidence";
}

export const V2_DEFAULT_PASSES = 56 as const;
export const V2_ENGINE_VERSION = "2.0.0-candidate" as const;

export const DESIGN_GRAPH_AXES = [
  "composition",
  "density",
  "motion",
  "contrast",
  "recovery",
  "evidence",
  "responsive",
] as const;

export type DesignGraphAxis = (typeof DESIGN_GRAPH_AXES)[number];
export type ArtifactKindV2 =
  | "component"
  | "section"
  | "motion"
  | "background"
  | "mobile"
  | "template"
  | "agent-kit"
  | "collection";

export interface DesignGraphParametersV2 {
  composition: "framed-field" | "split-tempo" | "editorial-cascade" | "modular-runway";
  density: "airy" | "balanced" | "compact";
  motion: "none" | "respond" | "explain" | "pace";
  contrast: "protected-zone" | "edge-biased" | "uniform-high";
  recovery: "retained-context" | "guided-retry" | "undo-window";
  evidence: "inline-trace" | "adjacent-ledger" | "progressive-disclosure";
  responsive: "stack-preserve-order" | "rail-to-strip" | "edge-reveal-scroll";
}

export interface DesignGraphNodeV2 {
  id: "intent" | "composition" | "behavior" | "evidence" | "delivery";
  role: "input" | "generator" | "constraint" | "evaluation" | "output";
}

export interface DesignGraphEdgeV2 {
  from: DesignGraphNodeV2["id"];
  to: DesignGraphNodeV2["id"];
  relation: "constrains" | "produces" | "measures" | "references";
}

export interface DesignGraphV2 {
  schemaVersion: "2.0";
  graphId: "auora-design-graph-v2";
  revision: number;
  parameters: DesignGraphParametersV2;
  nodes: readonly DesignGraphNodeV2[];
  edges: readonly DesignGraphEdgeV2[];
}

export interface EvaluationCaseV2 {
  id: string;
  split: "dev" | "holdout";
  artifact: ArtifactKindV2;
  objective: string;
  preferences: Readonly<Partial<DesignGraphParametersV2>>;
  requiredEvidence: readonly ("exact-source" | "state" | "responsive" | "reduced-motion" | "recovery")[];
}

export interface EvidenceReferenceV2 {
  kind: "exact-source" | "evaluation";
  locator: string;
  digest: `sha256:${string}`;
  state: "recorded";
}

export interface GeneratorMutationV2 {
  experiment: "generator";
  axis: DesignGraphAxis;
  before: DesignGraphParametersV2[DesignGraphAxis];
  after: DesignGraphParametersV2[DesignGraphAxis];
  hypothesis: string;
}

export interface EvaluatorPolicyV2 {
  schemaVersion: "2.0";
  policyId: string;
  minDevelopmentGain: number;
  maxHoldoutRegression: number;
  minimumCaseScore: number;
}

export interface CaseScoreV2 {
  caseId: string;
  split: "dev" | "holdout";
  score: number;
  hardGatesPass: boolean;
}

export interface GraphScoreV2 {
  development: number;
  holdout: number;
  overall: number;
  hardGatesPass: boolean;
  cases: readonly CaseScoreV2[];
  evidence: EvidenceReferenceV2;
}

export interface DevelopmentScoreV2 {
  development: number;
  hardGatesPass: boolean;
  cases: readonly (CaseScoreV2 & { split: "dev" })[];
  evidence: EvidenceReferenceV2;
}

export interface HoldoutScoreV2 {
  holdout: number;
  hardGatesPass: boolean;
  cases: readonly (CaseScoreV2 & { split: "holdout" })[];
  evidence: EvidenceReferenceV2;
}

export type CandidateAcceptanceReasonV2 =
  | "accept-development-gain"
  | "reject-axis-invariant"
  | "reject-hard-gate"
  | "reject-development-regression"
  | "reject-no-development-gain";

export interface CandidateDecisionV2 {
  accepted: boolean;
  reason: CandidateAcceptanceReasonV2;
}

export interface PassLedgerEntryV2 {
  pass: number;
  experiment: "generator";
  derivationCaseIds: readonly string[];
  mutation: GeneratorMutationV2;
  invariant: {
    exactlyOneAxisChanged: boolean;
    changedAxes: readonly DesignGraphAxis[];
  };
  championBeforeDigest: `sha256:${string}`;
  candidateDigest: `sha256:${string}`;
  championAfterDigest: `sha256:${string}`;
  scoreBefore: DevelopmentScoreV2;
  candidateScore: DevelopmentScoreV2;
  accepted: boolean;
  acceptanceReason: CandidateAcceptanceReasonV2;
  references: readonly EvidenceReferenceV2[];
}

export interface LearningAuthorityV2 {
  maximumDecision: "recommend-human-review";
  canRecommendHumanReview: true;
  canSign: false;
  canPublish: false;
  canInstall: false;
  canModifySkills: false;
  canReadPrivateCorpus: false;
}

export interface HumanReviewRecommendationV2 {
  status: "recommend-candidate-for-human-review" | "do-not-recommend";
  reason: string;
  graphReference: EvidenceReferenceV2;
}

export interface FixedCaseSetReferenceV2 {
  split: "dev" | "holdout";
  caseIds: readonly string[];
  reference: EvidenceReferenceV2;
}

export interface PostRunHoldoutAuditV2 {
  phase: "post-run-holdout-audit";
  evaluationsPerformed: {
    initialChampion: 1;
    finalChampion: 1;
  };
  caseSet: FixedCaseSetReferenceV2;
  initialGraphReference: EvidenceReferenceV2;
  finalGraphReference: EvidenceReferenceV2;
  initialScore: HoldoutScoreV2;
  finalScore: HoldoutScoreV2;
  delta: number;
  regression: number;
  allowedRegression: number;
  passed: boolean;
  reason: "pass-holdout-protected" | "fail-holdout-regression" | "fail-holdout-hard-gate";
  references: readonly EvidenceReferenceV2[];
}

export interface LearningReportV2 {
  schemaVersion: "2.0";
  engineVersion: typeof V2_ENGINE_VERSION;
  experiment: "generator";
  authority: LearningAuthorityV2;
  dataBoundary: "fixed-case-sets-only";
  requestedPasses: number;
  completedPasses: number;
  caseSets: {
    development: FixedCaseSetReferenceV2;
    holdout: FixedCaseSetReferenceV2;
  };
  evaluatorPolicy: EvaluatorPolicyV2;
  evaluatorPolicyDigest: `sha256:${string}`;
  initialGraph: DesignGraphV2;
  championGraph: DesignGraphV2;
  championScore: DevelopmentScoreV2;
  acceptedCandidates: number;
  ledger: readonly PassLedgerEntryV2[];
  postRunHoldoutAudit: PostRunHoldoutAuditV2;
  recommendation: HumanReviewRecommendationV2;
  runDigest: `sha256:${string}`;
}

export interface EvaluatorPolicyExperimentV2 {
  schemaVersion: "2.0";
  experiment: "evaluator-policy";
  authority: LearningAuthorityV2;
  generatorChanged: false;
  graphDigestBefore: `sha256:${string}`;
  graphDigestAfter: `sha256:${string}`;
  baselinePolicyDigest: `sha256:${string}`;
  candidatePolicyDigest: `sha256:${string}`;
  baselineScore: GraphScoreV2;
  candidateScore: GraphScoreV2;
  recommendation: "retain-baseline-policy" | "recommend-policy-for-human-review";
  reason: string;
}

export interface LearningOptionsV2 {
  passes: number;
}

export interface StrictSchemaV2<T> {
  parse(input: unknown): T;
  safeParse(input: unknown): { success: true; data: T } | { success: false; error: Error };
}

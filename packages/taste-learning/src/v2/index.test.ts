import { describe, expect, it } from "vitest";
import { runLearningV2Internal } from "./engine.js";
import {
  DEFAULT_EVALUATOR_POLICY_V2,
  DesignGraphV2Schema,
  LearningOptionsV2Schema,
  V2_AUTHORITY,
  V2_DEFAULT_PASSES,
  V2_DEV_CASES,
  V2_HOLDOUT_CASES,
  applyGeneratorMutationV2,
  decideCandidateV2,
  deriveGeneratorMutationV2,
  initialDesignGraphV2,
  runEvaluatorPolicyExperimentV2,
  runLearningV2,
} from "./index.js";
import type { EvaluationCaseV2 } from "./types.js";

describe("V2 deterministic learning engine", () => {
  it("runs the deterministic 56-pass default and emits identical reports", () => {
    const first = runLearningV2();
    const second = runLearningV2();

    expect(first).toEqual(second);
    expect(first.requestedPasses).toBe(V2_DEFAULT_PASSES);
    expect(first.completedPasses).toBe(56);
    expect(first.acceptedCandidates).toBeGreaterThan(0);
    expect(first.recommendation.status).toBe("recommend-candidate-for-human-review");
    expect(first.postRunHoldoutAudit.passed).toBe(true);
    expect(first.postRunHoldoutAudit.evaluationsPerformed).toEqual({ initialChampion: 1, finalChampion: 1 });
    expect(first.runDigest).toMatch(/^sha256:[a-f0-9]{64}$/);
    expect(first.ledger).toHaveLength(56);
  });

  it("changes exactly one declared parameter axis in every candidate pass", () => {
    const report = runLearningV2();

    for (const entry of report.ledger) {
      expect(entry.invariant.exactlyOneAxisChanged).toBe(true);
      expect(entry.invariant.changedAxes).toEqual([entry.mutation.axis]);
      expect(entry.championBeforeDigest).not.toBe(entry.candidateDigest);
      expect(entry.championAfterDigest).toBe(entry.accepted ? entry.candidateDigest : entry.championBeforeDigest);
      expect(entry.references.some(({ kind }) => kind === "exact-source")).toBe(true);
      expect(entry.references.some(({ kind }) => kind === "evaluation")).toBe(true);
      expect(entry.references.every(({ state, digest }) => state === "recorded" && /^sha256:[a-f0-9]{64}$/.test(digest))).toBe(true);
    }
  });

  it("keeps holdout cases out of generator derivation", () => {
    const graph = initialDesignGraphV2();
    expect(() => deriveGeneratorMutationV2(1, graph, [...V2_DEV_CASES, ...V2_HOLDOUT_CASES])).toThrow(/fixed development case set only/);

    const holdoutIds = new Set<string>(V2_HOLDOUT_CASES.map(({ id }) => id));
    const report = runLearningV2({ passes: 7 });
    expect(report.ledger.every(({ derivationCaseIds }) => derivationCaseIds.every((id) => !holdoutIds.has(id)))).toBe(true);
    expect(JSON.stringify(report.ledger).toLowerCase()).not.toContain("holdout");
    expect(report.caseSets.development.reference.digest).not.toBe(report.caseSets.holdout.reference.digest);
  });

  it("has no action authority beyond recommending human review", () => {
    const report = runLearningV2({ passes: 1 });

    expect(report.authority).toEqual(V2_AUTHORITY);
    expect(report.authority.maximumDecision).toBe("recommend-human-review");
    expect(report.authority.canSign).toBe(false);
    expect(report.authority.canPublish).toBe(false);
    expect(report.authority.canInstall).toBe(false);
    expect(report.authority.canModifySkills).toBe(false);
    expect(report.authority.canReadPrivateCorpus).toBe(false);
    expect(["recommend-candidate-for-human-review", "do-not-recommend"]).toContain(report.recommendation.status);
  });

  it("rejects a development regression without consulting holdout", () => {
    const report = runLearningV2({ passes: 1 });
    const champion = initialDesignGraphV2();
    const candidate = applyGeneratorMutationV2(champion, deriveGeneratorMutationV2(1, champion));
    const championScore = report.ledger[0]!.scoreBefore;
    const regressingCandidate = { ...report.ledger[0]!.candidateScore, development: championScore.development - 0.001, hardGatesPass: true };

    expect(decideCandidateV2(champion, candidate, championScore, regressingCandidate)).toEqual({
      accepted: false,
      reason: "reject-development-regression",
    });
  });

  it("changes terminal holdout results without changing mutations, acceptance, or champion", () => {
    const alternateHoldout: EvaluationCaseV2[] = V2_HOLDOUT_CASES.map((item) => ({
      ...item,
      preferences: { ...item.preferences, evidence: "inline-trace" },
      requiredEvidence: [...item.requiredEvidence],
    }));
    const baseline = runLearningV2Internal({ passes: 56 }, V2_HOLDOUT_CASES);
    const alternate = runLearningV2Internal({ passes: 56 }, alternateHoldout);

    expect(alternate.ledger).toEqual(baseline.ledger);
    expect(alternate.acceptedCandidates).toBe(baseline.acceptedCandidates);
    expect(alternate.championGraph).toEqual(baseline.championGraph);
    expect(alternate.championScore).toEqual(baseline.championScore);
    expect(baseline.postRunHoldoutAudit.passed).toBe(true);
    expect(alternate.postRunHoldoutAudit.passed).toBe(false);
    expect(alternate.postRunHoldoutAudit.reason).toBe("fail-holdout-regression");
    expect(alternate.recommendation.status).toBe("do-not-recommend");
  });

  it("separates evaluator-policy experiments from generator experiments", () => {
    const experiment = runEvaluatorPolicyExperimentV2({
      ...DEFAULT_EVALUATOR_POLICY_V2,
      policyId: "candidate-evaluator-policy",
      minimumCaseScore: 61,
    });

    expect(experiment.experiment).toBe("evaluator-policy");
    expect(experiment.generatorChanged).toBe(false);
    expect(experiment.graphDigestAfter).toBe(experiment.graphDigestBefore);
    expect(() => LearningOptionsV2Schema.parse({ passes: 56, evaluatorPolicy: DEFAULT_EVALUATOR_POLICY_V2 })).toThrow(/unknown or missing keys/);
  });

  it("rejects unknown graph fields and no-op mutations", () => {
    const graph = initialDesignGraphV2();
    expect(() => DesignGraphV2Schema.parse({ ...graph, untracked: true })).toThrow(/unknown or missing keys/);
    const mutation = deriveGeneratorMutationV2(1, graph);
    expect(() => applyGeneratorMutationV2(graph, { ...mutation, after: mutation.before })).toThrow(/must change one axis/);
  });
});

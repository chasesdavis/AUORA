import { describe, expect, it, vi } from "vitest";
import { runMeasuredLearning, type BlindedScore, type MeasuredAdapter, type MeasuredCandidate, type MeasuredCase, type MeasuredEvidence } from "./index.js";

const digest = (character: string) => `sha256:${character.repeat(64)}` as const;
const initial: MeasuredCandidate = { id: "baseline", sourceDigest: digest("a"), promptDigest: digest("b"), sourceLocator: "candidate:baseline", changedAxis: "hierarchy" };
const cases: MeasuredCase[] = Array.from({ length: 8 }, (_, index) => ({
  id: `case-${index}`,
  split: index < 6 ? "development" : "holdout",
  family: index % 2 ? "component" : "landing-page",
  briefDigest: digest(index % 2 ? "c" : "d"),
}));

function reviewer(id: string, score: number): BlindedScore {
  return { reviewerId: id, purposeHierarchy: score, systemCoherence: score, resilience: score, implementationReadiness: score, originalitySpecificity: score };
}

function evidence(score: number): MeasuredEvidence {
  return {
    build: { passed: true, digest: digest("e") },
    rendered: { passed: true, digest: digest("f") },
    designCi: { result: "passed", reportDigest: digest("1") },
    requestedBehaviorPassed: true,
    originality: { verdict: "pass", digest: digest("2") },
    reviewerScores: [reviewer("r1", score), reviewer("r2", score), reviewer("r3", score)],
  };
}

describe("measured 56-pass learning", () => {
  it("keeps holdouts sealed until two terminal audits and cannot self-promote", async () => {
    let counter = 0;
    const adapter: MeasuredAdapter = {
      generate: vi.fn(async ({ pass, axis }) => ({ id: `candidate-${pass}`, sourceDigest: digest(((pass % 9) + 1).toString()), promptDigest: digest("3"), sourceLocator: `candidate:${pass}`, changedAxis: axis })),
      evaluate: vi.fn(async () => evidence(Math.min(20, 16 + counter++ / 100))),
      auditHoldout: vi.fn(async () => evidence(17)),
    };
    const result = await runMeasuredLearning({ initialCandidate: initial, cases, adapter });
    expect(result.completedPasses).toBe(56);
    expect(result.ledger).toHaveLength(54);
    expect(adapter.generate).toHaveBeenCalledTimes(54);
    expect(adapter.auditHoldout).toHaveBeenNthCalledWith(1, expect.objectContaining({ phase: "initial", holdoutCaseIds: ["case-6", "case-7"] }));
    expect(adapter.auditHoldout).toHaveBeenNthCalledWith(2, expect.objectContaining({ phase: "final", holdoutCaseIds: ["case-6", "case-7"] }));
    expect(result.authority).toMatchObject({ canModifySkill: false, canPublish: false, canSign: false, requiresChaseApproval: true });
    expect(result.claim).toBe("measured-adapter-evidence");
  });

  it("rejects candidates when rendered or originality evidence fails", async () => {
    const failed = { ...evidence(17), rendered: { passed: false, digest: digest("f") }, originality: { verdict: "review" as const, digest: digest("2") } };
    const adapter: MeasuredAdapter = {
      async generate({ pass, axis }) { return { id: `candidate-${pass}`, sourceDigest: digest(((pass % 9) + 1).toString()), promptDigest: digest("3"), sourceLocator: `candidate:${pass}`, changedAxis: axis }; },
      async evaluate({ candidate }) { return candidate.id === "baseline" ? evidence(17) : failed; },
      async auditHoldout() { return evidence(17); },
    };
    const result = await runMeasuredLearning({ initialCandidate: initial, cases, adapter });
    expect(result.acceptedCandidates).toBe(0);
    expect(result.ledger.every(({ reason }) => reason === "hard-gate")).toBe(true);
    expect(result.status).toBe("do-not-recommend");
  });
});

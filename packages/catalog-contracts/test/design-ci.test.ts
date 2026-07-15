import { describe, expect, it } from "vitest";
import {
  AssertionPlanV1Schema,
  CheckReportV1Schema,
  CheckResultV1Schema,
  DesignCiErrorCodeV1Schema,
  DesignCiErrorV1Schema,
  EvidenceAttestationV1Schema,
  HumanApprovalV1Schema,
  IntentContractV1Schema,
  IssueTargetV1Schema,
  PatchProposalV1Schema,
  RecheckDeltaV1Schema,
  RuleKindV1Schema,
  RuleV1Schema,
  ScenarioV1Schema,
} from "../src/index.js";
import {
  acceptedRecheckDeltaV1,
  assertionPlanV1,
  designCiDesignRule,
  designCiDigest,
  designCiLaterTimestamp,
  designCiRef,
  designCiScenario,
  evidenceAttestationV1,
  humanApprovalV1,
  intentContractV1,
  passingCheckReportV1,
  patchProposalV1,
  resolvedIssueTargetV1,
  staleIssueTargetV1,
  unresolvedIssueTargetV1,
} from "./design-ci-fixtures.js";

const withUnknownField = <T extends object>(value: T) => ({ ...value, providerSpecificShortcut: true });

describe("Design CI V1 schema identities and strictness", () => {
  it("accepts independently versioned valid fixtures", () => {
    expect(ScenarioV1Schema.safeParse(designCiScenario).success).toBe(true);
    expect(RuleV1Schema.safeParse(designCiDesignRule).success).toBe(true);
    expect(IntentContractV1Schema.safeParse(intentContractV1).success).toBe(true);
    expect(AssertionPlanV1Schema.safeParse(assertionPlanV1).success).toBe(true);
    expect(IssueTargetV1Schema.safeParse(resolvedIssueTargetV1).success).toBe(true);
    expect(IssueTargetV1Schema.safeParse(staleIssueTargetV1).success).toBe(true);
    expect(IssueTargetV1Schema.safeParse(unresolvedIssueTargetV1).success).toBe(true);
    expect(CheckReportV1Schema.safeParse(passingCheckReportV1).success).toBe(true);
    expect(PatchProposalV1Schema.safeParse(patchProposalV1).success).toBe(true);
    expect(RecheckDeltaV1Schema.safeParse(acceptedRecheckDeltaV1).success).toBe(true);
    expect(EvidenceAttestationV1Schema.safeParse(evidenceAttestationV1).success).toBe(true);
    expect(HumanApprovalV1Schema.safeParse(humanApprovalV1).success).toBe(true);
  });

  it("rejects unknown fields on every public document", () => {
    const strictCases = [
      [ScenarioV1Schema, designCiScenario],
      [RuleV1Schema, designCiDesignRule],
      [IntentContractV1Schema, intentContractV1],
      [AssertionPlanV1Schema, assertionPlanV1],
      [IssueTargetV1Schema, resolvedIssueTargetV1],
      [CheckReportV1Schema, passingCheckReportV1],
      [PatchProposalV1Schema, patchProposalV1],
      [RecheckDeltaV1Schema, acceptedRecheckDeltaV1],
      [EvidenceAttestationV1Schema, evidenceAttestationV1],
      [HumanApprovalV1Schema, humanApprovalV1],
    ] as const;
    for (const [schema, fixture] of strictCases) expect(schema.safeParse(withUnknownField(fixture)).success).toBe(false);
  });

  it("keeps the rule and result vocabularies closed", () => {
    expect(RuleKindV1Schema.options).toHaveLength(13);
    expect(RuleKindV1Schema.safeParse("visual-vibes").success).toBe(false);
    expect(CheckResultV1Schema.safeParse("mostly-passed").success).toBe(false);
    expect(DesignCiErrorCodeV1Schema.safeParse("try-again-later").success).toBe(false);
  });
});

describe("AssertionPlanV1 closed interpreter contract", () => {
  it("rejects arbitrary selectors, script operations, duplicate bindings, and unsafe keys", () => {
    expect(AssertionPlanV1Schema.safeParse({
      ...assertionPlanV1,
      cases: [{ ...assertionPlanV1.cases[0], steps: [{ op: "eval", script: "fetch('https://example.com')" }] }],
    }).success).toBe(false);
    expect(AssertionPlanV1Schema.safeParse({ ...assertionPlanV1, cases: [assertionPlanV1.cases[0], assertionPlanV1.cases[0]] }).success).toBe(false);
    expect(AssertionPlanV1Schema.safeParse({
      ...assertionPlanV1,
      cases: [{ ...assertionPlanV1.cases[0], steps: [{ op: "press", target: { nodeId: "approval.queue" }, key: "Control+L" }] }],
    }).success).toBe(false);
  });
});

describe("IntentContractV1 contradictions", () => {
  it("binds fixtures, scenarios, requested assertions, and protected design rules", () => {
    expect(IntentContractV1Schema.safeParse({
      ...intentContractV1,
      scenarios: [{ ...designCiScenario, fixtureId: "missing" }],
    }).success).toBe(false);
    expect(IntentContractV1Schema.safeParse({
      ...intentContractV1,
      rules: [{ ...designCiDesignRule, scenarioId: "missing" }, intentContractV1.rules[1]],
    }).success).toBe(false);
    expect(IntentContractV1Schema.safeParse({
      ...intentContractV1,
      requestedChange: { ...intentContractV1.requestedChange, assertions: [{ ...intentContractV1.requestedChange.assertions[0], id: "missing-rule" }] },
    }).success).toBe(false);
    expect(IntentContractV1Schema.safeParse({
      ...intentContractV1,
      protectedBehaviors: [{ ...intentContractV1.protectedBehaviors[0], ruleIds: [intentContractV1.rules[1].id] }],
    }).success).toBe(false);
  });

  it("rejects duplicate ids and duplicate allowed paths", () => {
    expect(IntentContractV1Schema.safeParse({ ...intentContractV1, rules: [designCiDesignRule, designCiDesignRule, intentContractV1.rules[1]] }).success).toBe(false);
    expect(IntentContractV1Schema.safeParse({ ...intentContractV1, scenarios: [designCiScenario, designCiScenario] }).success).toBe(false);
    expect(IntentContractV1Schema.safeParse({ ...intentContractV1, allowedPaths: [intentContractV1.allowedPaths[0], intentContractV1.allowedPaths[0]] }).success).toBe(false);
  });

  it("rejects internally contradictory rules", () => {
    expect(RuleV1Schema.safeParse({ ...designCiDesignRule, expected: { minimumCount: 2, maximumCount: 1 } }).success).toBe(false);
    expect(RuleV1Schema.safeParse({ ...designCiDesignRule, enforcement: "hard", severity: "low" }).success).toBe(false);
    expect(RuleV1Schema.safeParse({ ...designCiDesignRule, evidenceObligations: ["requested-behavior-assertion"] }).success).toBe(false);
    expect(RuleV1Schema.safeParse({
      ...designCiDesignRule,
      kind: "source-order",
      targetNodeIds: ["hero.heading"],
      expected: { beforeNodeId: "hero.heading", afterNodeId: "hero.heading" },
    }).success).toBe(false);
  });
});

describe("CheckReportV1 states and requested-behavior separation", () => {
  it.each([
    ["passed", "passed", undefined],
    ["failed", "failed", resolvedIssueTargetV1],
    ["inconclusive", "inconclusive", undefined],
    ["environment-error", "environment-error", undefined],
  ] as const)("derives %s from a hard design result", (overall, result, target) => {
    const report = {
      ...passingCheckReportV1,
      result: overall,
      designResults: [{ ...passingCheckReportV1.designResults[0], result, ...(target ? { target } : {}) }],
    };
    expect(CheckReportV1Schema.safeParse(report).success).toBe(true);
  });

  it("keeps stale evidence distinct from design failure", () => {
    const report = {
      ...passingCheckReportV1,
      freshness: { status: "stale", checkedAt: designCiLaterTimestamp, reasons: ["The source digest changed after the probe."] },
      result: "stale",
      designResults: [{ ...passingCheckReportV1.designResults[0], result: "stale", target: staleIssueTargetV1 }],
    };
    expect(CheckReportV1Schema.safeParse(report).success).toBe(true);
    expect(CheckReportV1Schema.safeParse({ ...report, result: "failed" }).success).toBe(false);
  });

  it("keeps requested behavior in its own result channel", () => {
    const requestedFailure = {
      ...passingCheckReportV1,
      result: "failed",
      requestedBehaviorResults: [{ ...passingCheckReportV1.requestedBehaviorResults[0], result: "failed", target: resolvedIssueTargetV1 }],
    };
    expect(CheckReportV1Schema.safeParse(requestedFailure).success).toBe(true);
    expect(CheckReportV1Schema.safeParse({
      ...passingCheckReportV1,
      designResults: [{ ...passingCheckReportV1.designResults[0], ruleKind: "requested-behavior" }],
    }).success).toBe(false);
    expect(CheckReportV1Schema.safeParse({
      ...passingCheckReportV1,
      requestedBehaviorResults: [{ ...passingCheckReportV1.requestedBehaviorResults[0], ruleId: passingCheckReportV1.designResults[0].ruleId }],
    }).success).toBe(false);
  });

  it("rejects contradictory result declarations and invalid hard/soft outcomes", () => {
    expect(CheckReportV1Schema.safeParse({ ...passingCheckReportV1, result: "failed" }).success).toBe(false);
    expect(CheckReportV1Schema.safeParse({
      ...passingCheckReportV1,
      designResults: [{ ...passingCheckReportV1.designResults[0], enforcement: "hard", result: "aligned" }],
    }).success).toBe(false);
    expect(CheckReportV1Schema.safeParse({
      ...passingCheckReportV1,
      designResults: [{ ...passingCheckReportV1.designResults[0], result: "failed" }],
      result: "failed",
    }).success).toBe(false);
  });
});

describe("IssueTargetV1 locator provenance", () => {
  it("binds locator identity and all provenance digests", () => {
    expect(IssueTargetV1Schema.safeParse({
      ...resolvedIssueTargetV1,
      locator: { ...resolvedIssueTargetV1.locator, value: "other.node" },
    }).success).toBe(false);
    expect(IssueTargetV1Schema.safeParse({
      ...resolvedIssueTargetV1,
      locator: { ...resolvedIssueTargetV1.locator, sourceDigest: designCiDigest("9") },
    }).success).toBe(false);
    expect(IssueTargetV1Schema.safeParse({
      ...resolvedIssueTargetV1,
      source: { ...resolvedIssueTargetV1.source, end: { line: 19, column: 1 } },
    }).success).toBe(false);
  });

  it("does not let unresolved or stale targets masquerade as resolved bounds", () => {
    expect(IssueTargetV1Schema.safeParse({ ...unresolvedIssueTargetV1, bounds: resolvedIssueTargetV1.bounds }).success).toBe(false);
    expect(IssueTargetV1Schema.safeParse({ ...staleIssueTargetV1, staleReasons: [] }).success).toBe(false);
    const { bounds: _bounds, ...missingBounds } = resolvedIssueTargetV1;
    expect(IssueTargetV1Schema.safeParse(missingBounds).success).toBe(false);
  });
});

describe("PatchProposalV1 budgets and change boundaries", () => {
  it("accepts an in-scope, preimage-bound proposal", () => {
    expect(PatchProposalV1Schema.safeParse(patchProposalV1).success).toBe(true);
  });

  it("rejects every diff-budget dimension and contradictory line accounting", () => {
    const budgetCases = [
      { ...patchProposalV1.budget, maximumFiles: 1, maximumChangedLines: 11 },
      { ...patchProposalV1.budget, maximumFiles: 1, maximumAddedLines: 9 },
      { ...patchProposalV1.budget, maximumFiles: 1, maximumDeletedLines: 1 },
      { ...patchProposalV1.budget, maximumFiles: 1, maximumBytes: 919 },
    ];
    for (const budget of budgetCases) expect(PatchProposalV1Schema.safeParse({ ...patchProposalV1, budget }).success).toBe(false);
    expect(PatchProposalV1Schema.safeParse({
      ...patchProposalV1,
      edits: [{ ...patchProposalV1.edits[0], changedLines: 11 }],
    }).success).toBe(false);
    expect(PatchProposalV1Schema.safeParse({
      ...patchProposalV1,
      edits: [patchProposalV1.edits[0], { ...patchProposalV1.edits[0], path: "app/nacre/approval-queue.test.ts" }],
      budget: { ...patchProposalV1.budget, maximumFiles: 1 },
    }).success).toBe(false);
  });

  it("rejects forbidden paths, duplicate paths, and unchanged preimages", () => {
    expect(PatchProposalV1Schema.safeParse({ ...patchProposalV1, edits: [{ ...patchProposalV1.edits[0], path: "package.json" }] }).success).toBe(false);
    expect(PatchProposalV1Schema.safeParse({ ...patchProposalV1, edits: [patchProposalV1.edits[0], patchProposalV1.edits[0]] }).success).toBe(false);
    expect(PatchProposalV1Schema.safeParse({
      ...patchProposalV1,
      edits: [{ ...patchProposalV1.edits[0], postimageDigest: patchProposalV1.edits[0].preimageDigest }],
    }).success).toBe(false);
  });

  it("declares intent-contract and requested-behavior changes independently", () => {
    expect(PatchProposalV1Schema.safeParse({ ...patchProposalV1, intentContractChange: { declared: true, rationale: "Change the protected hierarchy contract.", humanApprovalRequired: true } }).success).toBe(false);
    expect(PatchProposalV1Schema.safeParse({
      ...patchProposalV1,
      edits: [{ ...patchProposalV1.edits[0], role: "requested-behavior" }],
    }).success).toBe(false);
    expect(PatchProposalV1Schema.safeParse({
      ...patchProposalV1,
      edits: [{ ...patchProposalV1.edits[0], role: "requested-behavior" }],
      requestedBehaviorChange: { declared: true, rationale: "Update the requested keyboard assertion intentionally.", humanApprovalRequired: true },
    }).success).toBe(true);
  });
});

describe("RecheckDeltaV1 outcome integrity", () => {
  it("accepts preserved requested behavior and repaired design rules", () => {
    expect(RecheckDeltaV1Schema.safeParse(acceptedRecheckDeltaV1).success).toBe(true);
  });

  it("derives rejection, inconclusive, environment, and stale states", () => {
    const cases = [
      { requestedBehavior: [{ assertionId: "approval-queue", before: "passed", after: "failed", survival: "regressed" }], requestedBehaviorSurvival: "regressed", result: "rejected" },
      { requestedBehavior: [{ assertionId: "approval-queue", before: "passed", after: "inconclusive", survival: "inconclusive" }], requestedBehaviorSurvival: "inconclusive", result: "inconclusive" },
      { requestedBehavior: [{ assertionId: "approval-queue", before: "passed", after: "environment-error", survival: "environment-error" }], requestedBehaviorSurvival: "environment-error", result: "environment-error" },
      { requestedBehavior: [{ assertionId: "approval-queue", before: "passed", after: "stale", survival: "stale" }], requestedBehaviorSurvival: "stale", result: "stale" },
    ] as const;
    for (const values of cases) expect(RecheckDeltaV1Schema.safeParse({ ...acceptedRecheckDeltaV1, ...values }).success).toBe(true);
  });

  it("rejects contradictory results and overlapping rule sets", () => {
    expect(RecheckDeltaV1Schema.safeParse({ ...acceptedRecheckDeltaV1, result: "rejected" }).success).toBe(false);
    expect(RecheckDeltaV1Schema.safeParse({ ...acceptedRecheckDeltaV1, unchangedRuleIds: [acceptedRecheckDeltaV1.repairedRuleIds[0]] }).success).toBe(false);
    expect(RecheckDeltaV1Schema.safeParse({ ...acceptedRecheckDeltaV1, afterSourceDigest: acceptedRecheckDeltaV1.beforeSourceDigest }).success).toBe(false);
  });
});

describe("EvidenceAttestationV1 and HumanApprovalV1 binding", () => {
  it("requires typed retrieval, producer identity, and nonempty binding", () => {
    expect(EvidenceAttestationV1Schema.safeParse(evidenceAttestationV1).success).toBe(true);
    expect(EvidenceAttestationV1Schema.safeParse({ ...evidenceAttestationV1, ruleIds: [] }).success).toBe(false);
    expect(EvidenceAttestationV1Schema.safeParse({ ...evidenceAttestationV1, retrieval: { kind: "https", address: "http://example.com/evidence" } }).success).toBe(false);
    expect(EvidenceAttestationV1Schema.safeParse({ ...evidenceAttestationV1, identity: { kind: "anonymous" } }).success).toBe(false);
  });

  it("keeps requested-behavior evidence separate from design evidence", () => {
    expect(EvidenceAttestationV1Schema.safeParse({
      ...evidenceAttestationV1,
      evidenceType: "requested-behavior-assertion",
      ruleIds: [],
      requestedBehaviorAssertionIds: ["approval-queue"],
    }).success).toBe(true);
    expect(EvidenceAttestationV1Schema.safeParse({ ...evidenceAttestationV1, requestedBehaviorAssertionIds: ["approval-queue"] }).success).toBe(false);
    expect(EvidenceAttestationV1Schema.safeParse({ ...evidenceAttestationV1, evidenceType: "requested-behavior-assertion" }).success).toBe(false);
  });

  it("binds approval to exact artifact, source, contract, and prior evidence", () => {
    expect(HumanApprovalV1Schema.safeParse(humanApprovalV1).success).toBe(true);
    expect(HumanApprovalV1Schema.safeParse({ ...humanApprovalV1, sourceDigest: designCiDigest("f") }).success).toBe(false);
    expect(HumanApprovalV1Schema.safeParse({ ...humanApprovalV1, intentContractDigest: designCiDigest("f") }).success).toBe(false);
    expect(HumanApprovalV1Schema.safeParse({
      ...humanApprovalV1,
      artifactRef: { ...designCiRef, version: "0.2.0" },
    }).success).toBe(false);
    expect(HumanApprovalV1Schema.safeParse({
      ...humanApprovalV1,
      evidenceAttestations: [{ ...evidenceAttestationV1, producedAt: "2026-07-14T12:03:00.000Z" }],
    }).success).toBe(false);
  });

  it("rejects approval without evidence and contradictory approval times", () => {
    expect(HumanApprovalV1Schema.safeParse({ ...humanApprovalV1, evidenceAttestations: [] }).success).toBe(false);
    expect(HumanApprovalV1Schema.safeParse({ ...humanApprovalV1, expiresAt: humanApprovalV1.signedAt }).success).toBe(false);
    expect(HumanApprovalV1Schema.safeParse({ ...humanApprovalV1, revokedAt: "2026-07-14T12:00:00.000Z" }).success).toBe(false);
  });
});

describe("DesignCiErrorV1", () => {
  it("provides a stable, strict, mutation-aware error envelope", () => {
    const error = {
      schemaId: "auora.design-ci.error",
      schemaVersion: "1.0.0",
      code: "budget-exceeded",
      phase: "apply",
      message: "The proposal exceeded the declared byte budget.",
      runId: "nacre-run-1",
      path: ".auora/proposals/nacre-proposal-1.json",
      mutationOutcome: "none",
      retryable: true,
      nextCommand: "pnpm exec auora explain nacre-run-1",
      details: { budget: "maximumBytes" },
    } as const;
    expect(DesignCiErrorV1Schema.safeParse(error).success).toBe(true);
    expect(DesignCiErrorV1Schema.safeParse(withUnknownField(error)).success).toBe(false);
  });
});

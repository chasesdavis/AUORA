import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  CheckReportV1Schema,
  IntentContractV1Schema,
  PatchProposalV1Schema,
  RecheckDeltaV1Schema,
  stableSerialize,
  type CheckReportV1,
  type IntentContractV1,
  type PatchProposalV1,
  type RequestedBehaviorResultV1,
  type RuleResultV1,
} from "@auora/catalog-contracts";
import { sha256Digest } from "@auora/release-engine";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  designCiDesignRule,
  designCiDigest,
  intentContractV1,
  passingCheckReportV1,
  patchProposalV1,
  resolvedIssueTargetV1,
} from "../../catalog-contracts/test/design-ci-fixtures.js";
import {
  evaluateIntentContractV1,
  type NodeObservationV1,
  type ScenarioObservationV1,
} from "../src/evaluate.js";
import { applySingleFileUnifiedDiff } from "../src/patch.js";
import { applyAndRecheck, type RecheckContext } from "../src/repair.js";

const roots: string[] = [];
const targetPath = "src/page.txt";
const beforeContents = "before\n";
const afterContents = "after\n";
const beforeSourceDigest = designCiDigest("b");
const afterSourceDigest = designCiDigest("c");

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { recursive: true, force: true })));
});

async function temporaryRoot(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "auora-repair-"));
  roots.push(root);
  await mkdir(path.join(root, "src"), { recursive: true });
  await writeFile(path.join(root, targetPath), beforeContents);
  return root;
}

function targetFor(sourceDigest: string, nodeId = "hero.heading") {
  return {
    ...structuredClone(resolvedIssueTargetV1),
    nodeId,
    sourceDigest,
    locator: {
      ...structuredClone(resolvedIssueTargetV1.locator),
      value: nodeId,
      sourceDigest,
    },
  };
}

function contractWithRules(secondRule = false): IntentContractV1 {
  const extraRule = {
    ...structuredClone(designCiDesignRule),
    id: "preserve-secondary",
    targetNodeIds: ["hero.secondary"],
    rationale: "The secondary landmark must remain present after the repair.",
  };
  return IntentContractV1Schema.parse({
    ...structuredClone(intentContractV1),
    allowedPaths: [targetPath],
    rules: secondRule ? [...structuredClone(intentContractV1.rules), extraRule] : structuredClone(intentContractV1.rules),
    protectedBehaviors: secondRule
      ? [{
          ...structuredClone(intentContractV1.protectedBehaviors[0]),
          ruleIds: [...intentContractV1.protectedBehaviors[0].ruleIds, extraRule.id],
        }]
      : structuredClone(intentContractV1.protectedBehaviors),
    diffBudget: {
      maximumFiles: 1,
      maximumChangedLines: 20,
      maximumAddedLines: 10,
      maximumDeletedLines: 10,
      maximumBytes: 10_000,
    },
  });
}

function designResultFor(
  rule: Exclude<IntentContractV1["rules"][number], { kind: "requested-behavior" }>,
  result: RuleResultV1,
  sourceDigest: string,
): CheckReportV1["designResults"][number] {
  const needsTarget = result === "failed" || result === "drift";
  return {
    ...structuredClone(passingCheckReportV1.designResults[0]),
    ruleId: rule.id,
    ruleKind: rule.kind,
    enforcement: rule.enforcement,
    severity: rule.severity,
    scenarioId: rule.scenarioId,
    result,
    expected: { summary: `Expected ${rule.id} to satisfy its contract.`, value: true },
    actual: { summary: `${rule.id} produced ${result}.`, value: result },
    evidenceAttestationIds: [`${rule.id}-evidence`],
    message: `${rule.id} produced a schema-valid design result.`,
    ...(needsTarget ? { target: targetFor(sourceDigest, rule.targetNodeIds[0]!) } : {}),
  };
}

function requestedResultFor(
  contract: IntentContractV1,
  result: RequestedBehaviorResultV1,
  sourceDigest: string,
): CheckReportV1["requestedBehaviorResults"][number] {
  const assertion = contract.requestedChange.assertions[0]!;
  const rule = contract.rules.find((candidate) => candidate.kind === "requested-behavior" && candidate.assertionId === assertion.id)!;
  return {
    ...structuredClone(passingCheckReportV1.requestedBehaviorResults[0]),
    assertionId: assertion.id,
    ruleId: rule.id,
    scenarioId: assertion.scenarioId,
    result,
    expected: { summary: "The requested behavior remains available.", value: true },
    actual: { summary: `The requested behavior produced ${result}.`, value: result },
    evidenceAttestationIds: [...passingCheckReportV1.requestedBehaviorResults[0].evidenceAttestationIds],
    message: `The requested behavior produced the ${result} result.`,
    ...(result === "failed" ? { target: targetFor(sourceDigest, "approval.queue") } : {}),
  };
}

function checkResult(
  freshness: CheckReportV1["freshness"],
  designResults: CheckReportV1["designResults"],
  requestedResults: CheckReportV1["requestedBehaviorResults"],
): CheckReportV1["result"] {
  const values = [...designResults.map(({ result }) => result), ...requestedResults.map(({ result }) => result)];
  if (freshness.status === "stale" || values.includes("stale")) return "stale";
  if (values.includes("environment-error")) return "environment-error";
  if (values.includes("failed") || values.includes("drift")) return "failed";
  if (values.includes("inconclusive")) return "inconclusive";
  return "passed";
}

function beforeReport(contract: IntentContractV1): CheckReportV1 {
  const designRules = contract.rules.filter((rule) => rule.kind !== "requested-behavior");
  const designResults = designRules.map((rule, index) => designResultFor(
    rule,
    index === 0 ? "failed" : rule.enforcement === "hard" ? "passed" : "aligned",
    beforeSourceDigest,
  ));
  const requestedBehaviorResults = [requestedResultFor(contract, "passed", beforeSourceDigest)];
  return CheckReportV1Schema.parse({
    ...structuredClone(passingCheckReportV1),
    runId: "before-run",
    intentContractId: contract.id,
    intentContractDigest: sha256Digest(stableSerialize(contract)),
    artifactRef: contract.artifactRef,
    sourceDigest: beforeSourceDigest,
    freshness: { status: "fresh", checkedAt: "2026-07-14T12:01:00.000Z" },
    result: "failed",
    designResults,
    requestedBehaviorResults,
  });
}

function afterReport(input: {
  contract: IntentContractV1;
  designOutcomes?: Record<string, RuleResultV1>;
  requestedOutcome?: RequestedBehaviorResultV1;
  freshness?: CheckReportV1["freshness"];
}): CheckReportV1 {
  const designRules = input.contract.rules.filter((rule) => rule.kind !== "requested-behavior");
  const designResults = designRules.map((rule) => designResultFor(
    rule,
    input.designOutcomes?.[rule.id] ?? (rule.enforcement === "hard" ? "passed" : "aligned"),
    afterSourceDigest,
  ));
  const requestedBehaviorResults = [requestedResultFor(
    input.contract,
    input.requestedOutcome ?? "passed",
    afterSourceDigest,
  )];
  const freshness = input.freshness ?? { status: "fresh" as const, checkedAt: "2026-07-14T12:03:00.000Z" };
  return CheckReportV1Schema.parse({
    ...structuredClone(passingCheckReportV1),
    runId: "after-run",
    intentContractId: input.contract.id,
    intentContractDigest: sha256Digest(stableSerialize(input.contract)),
    artifactRef: input.contract.artifactRef,
    sourceDigest: afterSourceDigest,
    startedAt: "2026-07-14T12:02:00.000Z",
    completedAt: "2026-07-14T12:03:00.000Z",
    freshness,
    result: checkResult(freshness, designResults, requestedBehaviorResults),
    designResults,
    requestedBehaviorResults,
    probe: {
      ...structuredClone(passingCheckReportV1.probe),
      startedAt: "2026-07-14T12:02:00.000Z",
      completedAt: "2026-07-14T12:03:00.000Z",
    },
  });
}

function proposalFor(
  contract: IntentContractV1,
  before: CheckReportV1,
  affectedRuleIds = [contract.rules.find((rule) => rule.kind !== "requested-behavior")!.id],
): PatchProposalV1 {
  const unifiedDiff = "--- a/src/page.txt\n+++ b/src/page.txt\n@@ -1 +1 @@\n-before\n+after\n";
  const application = applySingleFileUnifiedDiff({ path: targetPath, preimage: beforeContents, unifiedDiff });
  return PatchProposalV1Schema.parse({
    ...structuredClone(patchProposalV1),
    id: "repair-proposal",
    baseRunId: before.runId,
    artifactRef: contract.artifactRef,
    intentContractId: contract.id,
    intentContractDigest: sha256Digest(stableSerialize(contract)),
    baseSourceDigest: before.sourceDigest,
    allowedPaths: contract.allowedPaths,
    budget: contract.diffBudget,
    edits: [{
      path: targetPath,
      role: "source",
      preimageDigest: sha256Digest(beforeContents),
      postimageDigest: application.digest,
      unifiedDiff,
      changedLines: application.changedLines,
      addedLines: application.addedLines,
      deletedLines: application.deletedLines,
      changedBytes: application.changedBytes,
    }],
    affectedRuleIds,
    intentContractChange: { declared: false },
    requestedBehaviorChange: { declared: false },
  });
}

const observedNode = (): NodeObservationV1 => ({
  rect: { x: 20, y: 20, width: 240, height: 48 },
  overflowPx: { x: 0, y: 0 },
  computedStyles: {},
  computedTokens: {},
});

function evaluatorObservation(
  contract: IntentContractV1,
  sourceDigest: string,
  headingCount: number,
): ScenarioObservationV1 {
  const scenario = contract.scenarios[0]!;
  const designRule = contract.rules.find((rule) => rule.kind !== "requested-behavior")!;
  const assertion = contract.requestedChange.assertions[0]!;
  return {
    scenarioId: scenario.id,
    sourceDigest,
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
      "hero.heading": Array.from({ length: headingCount }, observedNode),
      "approval.queue": [observedNode()],
    },
    sourceOrder: [],
    accessibilityViolationCounts: { critical: 0, serious: 0, moderate: 0, minor: 0 },
    focusSequence: [],
    interactionAssertions: {},
    requestedBehaviorAssertions: {
      [assertion.id]: { result: "passed", summary: "The approval queue completed successfully." },
    },
    evidenceAttestationIdsByRuleId: { [designRule.id]: ["heading-evidence"] },
    evidenceAttestationIdsByRequestedBehaviorAssertionId: { [assertion.id]: ["approval-evidence"] },
    targetsByRuleId: { [designRule.id]: targetFor(sourceDigest, designRule.targetNodeIds[0]!) },
    targetsByRequestedBehaviorAssertionId: { [assertion.id]: targetFor(sourceDigest, "approval.queue") },
  };
}

function evaluatorReport(input: {
  contract: IntentContractV1;
  sourceDigest: string;
  runId: string;
  headingCount: number;
  startedAt: string;
  completedAt: string;
}): CheckReportV1 {
  return evaluateIntentContractV1({
    contract: input.contract,
    intentContractDigest: sha256Digest(stableSerialize(input.contract)),
    runId: input.runId,
    sourceDigest: input.sourceDigest,
    startedAt: input.startedAt,
    completedAt: input.completedAt,
    environment: structuredClone(passingCheckReportV1.environment),
    probe: {
      producer: structuredClone(passingCheckReportV1.probe.producer),
      adapter: structuredClone(passingCheckReportV1.probe.adapter),
      durationMs: 1_000,
    },
    observations: [evaluatorObservation(input.contract, input.sourceDigest, input.headingCount)],
    coverageEvidenceAttestationId: "evaluation-coverage",
  });
}

async function fixture(secondRule = false) {
  const root = await temporaryRoot();
  const contract = contractWithRules(secondRule);
  const before = beforeReport(contract);
  const proposal = proposalFor(contract, before);
  return { root, contract, before, proposal };
}

describe("apply and independent recheck", () => {
  it("accepts a fresh repair only after blocking drift is repaired and requested behavior survives", async () => {
    const setup = await fixture();
    const after = afterReport({ contract: setup.contract });
    const recheck = vi.fn(async ({ application }: RecheckContext) => {
      expect(application.transaction.status).toBe("committed");
      expect(await readFile(path.join(setup.root, targetPath), "utf8")).toBe(afterContents);
      return after;
    });

    const result = await applyAndRecheck({
      root: setup.root,
      beforeReport: setup.before,
      proposal: setup.proposal,
      intentContract: setup.contract,
      recheck,
    });

    expect(result.status).toBe("accepted");
    expect(result.delta).toMatchObject({
      repairedRuleIds: [designCiDesignRule.id],
      regressedRuleIds: [],
      requestedBehaviorSurvival: "preserved",
      result: "accepted",
    });
    expect(RecheckDeltaV1Schema.safeParse(result.delta).success).toBe(true);
    expect(await readFile(path.join(setup.root, targetPath), "utf8")).toBe(afterContents);
    expect(recheck).toHaveBeenCalledOnce();
  });

  it("accepts a real apply followed by evaluator evidence on the next source snapshot", async () => {
    const root = await temporaryRoot();
    const contract = contractWithRules();
    const before = evaluatorReport({
      contract,
      sourceDigest: beforeSourceDigest,
      runId: "evaluated-before",
      headingCount: 2,
      startedAt: "2026-07-14T12:04:00.000Z",
      completedAt: "2026-07-14T12:05:00.000Z",
    });
    const proposal = proposalFor(contract, before);
    const intentContractDigest = sha256Digest(stableSerialize(contract));

    expect(contract.sourceDigest).not.toBe(before.sourceDigest);
    expect(before).toMatchObject({ freshness: { status: "fresh" }, result: "failed" });
    const result = await applyAndRecheck({
      root,
      beforeReport: before,
      proposal,
      intentContract: contract,
      recheck: async () => {
        expect(await readFile(path.join(root, targetPath), "utf8")).toBe(afterContents);
        return evaluatorReport({
          contract,
          sourceDigest: afterSourceDigest,
          runId: "evaluated-after",
          headingCount: 1,
          startedAt: "2026-07-14T12:06:00.000Z",
          completedAt: "2026-07-14T12:07:00.000Z",
        });
      },
    });

    expect(result).toMatchObject({
      status: "accepted",
      afterReport: { sourceDigest: afterSourceDigest, freshness: { status: "fresh" }, result: "passed" },
      delta: { beforeSourceDigest, afterSourceDigest, result: "accepted" },
    });
    expect(result.delta?.intentContractDigest).toBe(intentContractDigest);
    expect(proposal.intentContractDigest).toBe(intentContractDigest);
    expect(await readFile(path.join(root, targetPath), "utf8")).toBe(afterContents);
  });

  it("rolls back when a previously passing requested behavior regresses", async () => {
    const setup = await fixture();
    const after = afterReport({ contract: setup.contract, requestedOutcome: "failed" });
    const result = await applyAndRecheck({
      root: setup.root,
      beforeReport: setup.before,
      proposal: setup.proposal,
      intentContract: setup.contract,
      recheck: async () => after,
    });

    expect(result).toMatchObject({
      status: "rejected",
      delta: { requestedBehaviorSurvival: "regressed", result: "rejected" },
      rollback: { status: "rolled-back" },
    });
    expect(RecheckDeltaV1Schema.safeParse(result.delta).success).toBe(true);
    expect(await readFile(path.join(setup.root, targetPath), "utf8")).toBe(beforeContents);
  });

  it("rolls back a design regression even when the original blocking drift was repaired", async () => {
    const setup = await fixture(true);
    const after = afterReport({
      contract: setup.contract,
      designOutcomes: {
        [designCiDesignRule.id]: "passed",
        "preserve-secondary": "failed",
      },
    });
    const result = await applyAndRecheck({
      root: setup.root,
      beforeReport: setup.before,
      proposal: setup.proposal,
      intentContract: setup.contract,
      recheck: async () => after,
    });

    expect(result).toMatchObject({
      status: "rejected",
      delta: {
        repairedRuleIds: [designCiDesignRule.id],
        regressedRuleIds: ["preserve-secondary"],
        result: "rejected",
      },
      rollback: { status: "rolled-back" },
    });
    expect(await readFile(path.join(setup.root, targetPath), "utf8")).toBe(beforeContents);
  });

  it("rolls back an inconclusive independent recheck", async () => {
    const setup = await fixture();
    const after = afterReport({
      contract: setup.contract,
      designOutcomes: { [designCiDesignRule.id]: "inconclusive" },
    });
    const result = await applyAndRecheck({
      root: setup.root,
      beforeReport: setup.before,
      proposal: setup.proposal,
      intentContract: setup.contract,
      recheck: async () => after,
    });

    expect(result).toMatchObject({
      status: "rejected",
      delta: { inconclusiveRuleIds: [designCiDesignRule.id], result: "inconclusive" },
      rollback: { status: "rolled-back" },
    });
    expect(await readFile(path.join(setup.root, targetPath), "utf8")).toBe(beforeContents);
  });

  it("rejects a stale before report before mutation or recheck", async () => {
    const setup = await fixture();
    const staleBefore = CheckReportV1Schema.parse({
      ...setup.before,
      freshness: {
        status: "stale",
        checkedAt: setup.before.completedAt,
        reasons: ["The source changed after the report was produced."],
      },
      result: "stale",
    });
    const recheck = vi.fn(async () => afterReport({ contract: setup.contract }));

    await expect(applyAndRecheck({
      root: setup.root,
      beforeReport: staleBefore,
      proposal: setup.proposal,
      intentContract: setup.contract,
      recheck,
    })).rejects.toMatchObject({ code: "INVALID_REPORT" });
    expect(recheck).not.toHaveBeenCalled();
    expect(await readFile(path.join(setup.root, targetPath), "utf8")).toBe(beforeContents);
  });

  it("propagates recovery-required when a concurrent edit replaces the committed postimage", async () => {
    const setup = await fixture();
    const after = afterReport({ contract: setup.contract, requestedOutcome: "failed" });

    await expect(applyAndRecheck({
      root: setup.root,
      beforeReport: setup.before,
      proposal: setup.proposal,
      intentContract: setup.contract,
      recheck: async () => {
        await writeFile(path.join(setup.root, targetPath), "concurrent user edit\n");
        return after;
      },
    })).rejects.toMatchObject({ code: "RECOVERY_REQUIRED" });
    expect(await readFile(path.join(setup.root, targetPath), "utf8")).toBe("concurrent user edit\n");
  });

  it("keeps dry-run side-effect free and never invokes the independent recheck", async () => {
    const setup = await fixture();
    const recheck = vi.fn(async () => afterReport({ contract: setup.contract }));
    const result = await applyAndRecheck({
      root: setup.root,
      beforeReport: setup.before,
      proposal: setup.proposal,
      intentContract: setup.contract,
      dryRun: true,
      recheck,
    });

    expect(result).toMatchObject({
      status: "dry-run",
      application: { transaction: { status: "dry-run", journalPath: null } },
      afterReport: null,
      delta: null,
      rollback: null,
    });
    expect(recheck).not.toHaveBeenCalled();
    expect(await readFile(path.join(setup.root, targetPath), "utf8")).toBe(beforeContents);
    await expect(readFile(path.join(setup.root, ".auora", "recovery", setup.proposal.id, "journal.json")))
      .rejects.toMatchObject({ code: "ENOENT" });
  });
});

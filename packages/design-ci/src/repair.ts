import {
  CheckReportV1Schema,
  IntentContractV1Schema,
  PatchProposalV1Schema,
  RECHECK_DELTA_V1_SCHEMA_ID,
  RECHECK_DELTA_V1_SCHEMA_VERSION,
  RecheckDeltaV1Schema,
  artifactRefsEqual,
  stableSerialize,
  type CheckReportV1,
  type IntentContractV1,
  type PatchProposalV1,
  type RecheckDeltaV1,
  type RequestedBehaviorSurvivalV1,
} from "@auora/catalog-contracts";
import { sha256Digest } from "@auora/release-engine";
import { DesignCiError } from "./errors.js";
import {
  commitPatchProposal,
  preparePatchProposal,
  type PatchProposalPlan,
  type PatchProposalResult,
} from "./patch.js";
import {
  rollbackCommittedFileTransaction,
  type FileTransactionResult,
} from "./transaction.js";

type DesignResult = CheckReportV1["designResults"][number];
type RequestedResult = CheckReportV1["requestedBehaviorResults"][number];

interface ReportCoverage {
  designByRuleId: Map<string, DesignResult>;
  requestedByAssertionId: Map<string, RequestedResult>;
}

export interface RecheckContext {
  root: string;
  beforeReport: CheckReportV1;
  proposal: PatchProposalV1;
  intentContract: IntentContractV1;
  intentContractDigest: string;
  application: PatchProposalResult;
}

export interface ApplyAndRecheckInput {
  root: string;
  beforeReport: unknown;
  proposal: unknown;
  intentContract: unknown;
  humanApproval?: boolean;
  transactionId?: string;
  dryRun?: boolean;
  recheck: (context: RecheckContext) => Promise<unknown>;
}

export interface DryRunRepairResult {
  status: "dry-run";
  application: PatchProposalResult;
  afterReport: null;
  delta: null;
  rollback: null;
}

export interface AcceptedRepairResult {
  status: "accepted";
  application: PatchProposalResult;
  afterReport: CheckReportV1;
  delta: RecheckDeltaV1;
  rollback: null;
}

export interface RejectedRepairResult {
  status: "rejected";
  application: PatchProposalResult;
  afterReport: CheckReportV1;
  delta: RecheckDeltaV1;
  rollback: FileTransactionResult;
}

export type ApplyAndRecheckResult = DryRunRepairResult | AcceptedRepairResult | RejectedRepairResult;

function invalidReport(message: string, details: Record<string, string> = {}): DesignCiError {
  return new DesignCiError("INVALID_REPORT", message, details);
}

function parseInputs(input: ApplyAndRecheckInput): {
  beforeReport: CheckReportV1;
  proposal: PatchProposalV1;
  intentContract: IntentContractV1;
} {
  const beforeResult = CheckReportV1Schema.safeParse(input.beforeReport);
  const proposalResult = PatchProposalV1Schema.safeParse(input.proposal);
  const contractResult = IntentContractV1Schema.safeParse(input.intentContract);
  if (!beforeResult.success || !proposalResult.success || !contractResult.success) {
    throw invalidReport("The before report, patch proposal, or intent contract does not satisfy its versioned schema.");
  }
  return {
    beforeReport: beforeResult.data,
    proposal: proposalResult.data,
    intentContract: contractResult.data,
  };
}

function exactSet(actual: readonly string[], expected: readonly string[]): boolean {
  if (actual.length !== expected.length) return false;
  const left = [...actual].sort();
  const right = [...expected].sort();
  return left.every((value, index) => value === right[index]);
}

function assertReportCoverage(
  report: CheckReportV1,
  intentContract: IntentContractV1,
  label: "before" | "after",
): ReportCoverage {
  const designRules = intentContract.rules.filter((rule) => rule.kind !== "requested-behavior");
  const requestedRules = intentContract.rules.filter((rule) => rule.kind === "requested-behavior");
  const designByRuleId = new Map(report.designResults.map((result) => [result.ruleId, result]));
  const requestedByAssertionId = new Map(report.requestedBehaviorResults.map((result) => [result.assertionId, result]));

  if (!exactSet([...designByRuleId.keys()], designRules.map(({ id }) => id))) {
    throw invalidReport(`The ${label} report does not cover exactly the contract's design rules.`, { runId: report.runId });
  }
  if (!exactSet(
    [...requestedByAssertionId.keys()],
    intentContract.requestedChange.assertions.map(({ id }) => id),
  )) {
    throw invalidReport(`The ${label} report does not cover exactly the contract's requested behaviors.`, { runId: report.runId });
  }

  for (const rule of designRules) {
    const result = designByRuleId.get(rule.id);
    if (
      !result
      || result.ruleKind !== rule.kind
      || result.enforcement !== rule.enforcement
      || result.severity !== rule.severity
      || result.scenarioId !== rule.scenarioId
    ) {
      throw invalidReport(`The ${label} report's design-rule metadata does not match the intent contract.`, {
        runId: report.runId,
        ruleId: rule.id,
      });
    }
  }

  const requestedRuleByAssertion = new Map(requestedRules.map((rule) => [rule.assertionId, rule]));
  for (const assertion of intentContract.requestedChange.assertions) {
    const result = requestedByAssertionId.get(assertion.id);
    const rule = requestedRuleByAssertion.get(assertion.id);
    if (!result || !rule || result.ruleId !== rule.id || result.scenarioId !== assertion.scenarioId) {
      throw invalidReport(`The ${label} report's requested-behavior metadata does not match the intent contract.`, {
        runId: report.runId,
        assertionId: assertion.id,
      });
    }
  }

  for (const result of [...report.designResults, ...report.requestedBehaviorResults]) {
    if (result.target?.resolution !== "stale" && result.target?.sourceDigest !== undefined && result.target.sourceDigest !== report.sourceDigest) {
      throw invalidReport(`The ${label} report contains a target bound to a different source.`, {
        runId: report.runId,
        sourceDigest: report.sourceDigest,
      });
    }
  }
  return { designByRuleId, requestedByAssertionId };
}

function validateBeforeBindings(input: {
  beforeReport: CheckReportV1;
  proposal: PatchProposalV1;
  intentContract: IntentContractV1;
}): { intentContractDigest: string; coverage: ReportCoverage; blockingDriftRuleIds: string[] } {
  const { beforeReport, proposal, intentContract } = input;
  const intentContractDigest = sha256Digest(stableSerialize(intentContract));
  if (
    beforeReport.intentContractId !== intentContract.id
    || beforeReport.intentContractDigest !== intentContractDigest
    || !artifactRefsEqual(beforeReport.artifactRef, intentContract.artifactRef)
    || proposal.baseRunId !== beforeReport.runId
    || proposal.baseSourceDigest !== beforeReport.sourceDigest
    || proposal.intentContractId !== intentContract.id
    || proposal.intentContractDigest !== intentContractDigest
    || !artifactRefsEqual(proposal.artifactRef, beforeReport.artifactRef)
  ) {
    throw invalidReport("The before report, proposal, contract, artifact, and source bindings do not agree.", {
      runId: beforeReport.runId,
      proposalId: proposal.id,
    });
  }
  // intentContract.sourceDigest is the contract's authoring origin. The
  // current repair snapshot is instead bound report -> proposal here and
  // observation/target -> report in assertReportCoverage.
  if (beforeReport.freshness.status !== "fresh" || beforeReport.result !== "failed") {
    throw invalidReport("A fresh failing before report is required before applying a repair.", { runId: beforeReport.runId });
  }
  if (beforeReport.requestedBehaviorResults.some(({ result }) => result !== "passed")) {
    throw invalidReport("Every requested behavior must pass in the before report.", { runId: beforeReport.runId });
  }

  const coverage = assertReportCoverage(beforeReport, intentContract, "before");
  const blockingDriftRuleIds = beforeReport.designResults
    .filter(({ result, severity }) => severity === "blocking" && (result === "failed" || result === "drift"))
    .map(({ ruleId }) => ruleId)
    .sort();
  if (blockingDriftRuleIds.length === 0) {
    throw invalidReport("The before report contains no blocking design drift to repair.", { runId: beforeReport.runId });
  }
  if (!proposal.affectedRuleIds.some((ruleId) => blockingDriftRuleIds.includes(ruleId))) {
    throw invalidReport("The proposal does not declare any blocking drift from the before report as affected.", {
      runId: beforeReport.runId,
      proposalId: proposal.id,
    });
  }
  return { intentContractDigest, coverage, blockingDriftRuleIds };
}

function validateAfterBindings(input: {
  afterReport: unknown;
  beforeReport: CheckReportV1;
  intentContract: IntentContractV1;
  intentContractDigest: string;
}): { afterReport: CheckReportV1; coverage: ReportCoverage } {
  const parsed = CheckReportV1Schema.safeParse(input.afterReport);
  if (!parsed.success) throw invalidReport("The independent recheck did not return a valid CheckReportV1.");
  const afterReport = parsed.data;
  if (
    afterReport.runId === input.beforeReport.runId
    || afterReport.sourceDigest === input.beforeReport.sourceDigest
    || afterReport.intentContractId !== input.intentContract.id
    || afterReport.intentContractDigest !== input.intentContractDigest
    || !artifactRefsEqual(afterReport.artifactRef, input.beforeReport.artifactRef)
  ) {
    throw invalidReport("The after report is not bound to the applied source, contract, and artifact.", {
      beforeRunId: input.beforeReport.runId,
      afterRunId: afterReport.runId,
    });
  }
  return {
    afterReport,
    coverage: assertReportCoverage(afterReport, input.intentContract, "after"),
  };
}

function isPassing(result: DesignResult["result"]): boolean {
  return result === "passed" || result === "aligned";
}

function isDrift(result: DesignResult["result"]): boolean {
  return result === "failed" || result === "drift";
}

function requestedSurvival(after: RequestedResult["result"]): RequestedBehaviorSurvivalV1 {
  if (after === "passed") return "preserved";
  if (after === "failed") return "regressed";
  return after;
}

function aggregateRequestedSurvival(
  values: readonly RequestedBehaviorSurvivalV1[],
): RequestedBehaviorSurvivalV1 {
  if (values.includes("stale")) return "stale";
  if (values.includes("environment-error")) return "environment-error";
  if (values.includes("regressed")) return "regressed";
  if (values.includes("inconclusive")) return "inconclusive";
  return "preserved";
}

function createRecheckDelta(input: {
  beforeReport: CheckReportV1;
  beforeCoverage: ReportCoverage;
  afterReport: CheckReportV1;
  afterCoverage: ReportCoverage;
  proposal: PatchProposalV1;
  intentContractDigest: string;
}): RecheckDeltaV1 {
  const repairedRuleIds: string[] = [];
  const unchangedRuleIds: string[] = [];
  const regressedRuleIds: string[] = [];
  const inconclusiveRuleIds: string[] = [];
  const environmentErrorRuleIds: string[] = [];
  const globalStale = input.afterReport.freshness.status === "stale";

  for (const ruleId of [...input.beforeCoverage.designByRuleId.keys()].sort()) {
    const before = input.beforeCoverage.designByRuleId.get(ruleId)!;
    const after = input.afterCoverage.designByRuleId.get(ruleId)!;
    if (globalStale || after.result === "inconclusive" || after.result === "stale") {
      inconclusiveRuleIds.push(ruleId);
    } else if (after.result === "environment-error") {
      environmentErrorRuleIds.push(ruleId);
    } else if (isDrift(before.result) && isPassing(after.result)) {
      repairedRuleIds.push(ruleId);
    } else if (!isDrift(before.result) && isDrift(after.result)) {
      regressedRuleIds.push(ruleId);
    } else {
      unchangedRuleIds.push(ruleId);
    }
  }

  const requestedBehavior = [...input.beforeCoverage.requestedByAssertionId.keys()]
    .sort()
    .map((assertionId) => {
      const after = input.afterCoverage.requestedByAssertionId.get(assertionId)!;
      return {
        assertionId,
        before: "passed" as const,
        after: after.result,
        survival: requestedSurvival(after.result),
      };
    });
  const requestedBehaviorSurvival = aggregateRequestedSurvival(requestedBehavior.map(({ survival }) => survival));
  const result = requestedBehaviorSurvival === "stale"
    ? "stale"
    : requestedBehaviorSurvival === "environment-error" || environmentErrorRuleIds.length > 0
      ? "environment-error"
      : requestedBehaviorSurvival === "regressed" || regressedRuleIds.length > 0
        ? "rejected"
        : requestedBehaviorSurvival === "inconclusive" || inconclusiveRuleIds.length > 0
          ? "inconclusive"
          : "accepted";
  const deltaDigest = sha256Digest(stableSerialize({
    proposalId: input.proposal.id,
    beforeReportId: input.beforeReport.runId,
    afterReportId: input.afterReport.runId,
    afterSourceDigest: input.afterReport.sourceDigest,
  })).slice("sha256:".length, "sha256:".length + 32);

  return RecheckDeltaV1Schema.parse({
    schemaId: RECHECK_DELTA_V1_SCHEMA_ID,
    schemaVersion: RECHECK_DELTA_V1_SCHEMA_VERSION,
    id: `delta-${deltaDigest}`,
    proposalId: input.proposal.id,
    artifactRef: input.proposal.artifactRef,
    intentContractDigest: input.intentContractDigest,
    beforeReportId: input.beforeReport.runId,
    afterReportId: input.afterReport.runId,
    beforeSourceDigest: input.beforeReport.sourceDigest,
    afterSourceDigest: input.afterReport.sourceDigest,
    repairedRuleIds,
    unchangedRuleIds,
    regressedRuleIds,
    inconclusiveRuleIds,
    environmentErrorRuleIds,
    requestedBehavior,
    requestedBehaviorSurvival,
    result,
  });
}

function isAccepted(delta: RecheckDeltaV1, blockingDriftRuleIds: readonly string[], afterReport: CheckReportV1): boolean {
  const repaired = new Set(delta.repairedRuleIds);
  return afterReport.freshness.status === "fresh"
    && delta.requestedBehaviorSurvival === "preserved"
    && delta.regressedRuleIds.length === 0
    && delta.inconclusiveRuleIds.length === 0
    && delta.environmentErrorRuleIds.length === 0
    && blockingDriftRuleIds.every((ruleId) => repaired.has(ruleId));
}

async function rollbackAndThrow(plan: PatchProposalPlan, reason: string, error: unknown): Promise<never> {
  await rollbackCommittedFileTransaction(plan.transaction, reason);
  throw error;
}

/** Applies a bound proposal, independently rechecks it, and restores rejected postimages exactly. */
export async function applyAndRecheck(input: ApplyAndRecheckInput): Promise<ApplyAndRecheckResult> {
  const parsed = parseInputs(input);
  const before = validateBeforeBindings(parsed);
  const plan = await preparePatchProposal({
    root: input.root,
    proposal: parsed.proposal,
    intentContract: parsed.intentContract,
    ...(input.transactionId === undefined ? {} : { transactionId: input.transactionId }),
    ...(input.humanApproval === undefined ? {} : { humanApproval: input.humanApproval }),
  });
  const application = await commitPatchProposal(plan, input.dryRun === true ? { dryRun: true } : {});
  if (input.dryRun) {
    return { status: "dry-run", application, afterReport: null, delta: null, rollback: null };
  }

  let afterUnknown: unknown;
  try {
    afterUnknown = await input.recheck({
      root: input.root,
      beforeReport: structuredClone(parsed.beforeReport),
      proposal: structuredClone(parsed.proposal),
      intentContract: structuredClone(parsed.intentContract),
      intentContractDigest: before.intentContractDigest,
      application: structuredClone(application),
    });
  } catch (error) {
    return rollbackAndThrow(plan, "The independent recheck failed before producing a report.", error);
  }

  let after: { afterReport: CheckReportV1; coverage: ReportCoverage };
  let delta: RecheckDeltaV1;
  try {
    after = validateAfterBindings({
      afterReport: afterUnknown,
      beforeReport: parsed.beforeReport,
      intentContract: parsed.intentContract,
      intentContractDigest: before.intentContractDigest,
    });
    delta = createRecheckDelta({
      beforeReport: parsed.beforeReport,
      beforeCoverage: before.coverage,
      afterReport: after.afterReport,
      afterCoverage: after.coverage,
      proposal: parsed.proposal,
      intentContractDigest: before.intentContractDigest,
    });
  } catch (error) {
    return rollbackAndThrow(plan, "The independent recheck report was invalid or not bound to this repair.", error);
  }

  if (isAccepted(delta, before.blockingDriftRuleIds, after.afterReport)) {
    return { status: "accepted", application, afterReport: after.afterReport, delta, rollback: null };
  }
  const rollback = await rollbackCommittedFileTransaction(
    plan.transaction,
    `Independent recheck outcome ${delta.result} did not satisfy repair acceptance criteria.`,
  );
  return { status: "rejected", application, afterReport: after.afterReport, delta, rollback };
}

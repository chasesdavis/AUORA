import {
  CheckReportV1Schema,
  IntentContractV1Schema,
  artifactRefsEqual,
  stableSerialize,
  type CheckReportV1,
  type IntentContractV1,
} from "@auora/catalog-contracts";
import { sha256Digest } from "@auora/release-engine";
import { DesignCiError } from "./errors.js";
import { commitFileTransaction, prepareFileTransaction, type FileTransactionResult } from "./transaction.js";

export const REPAIR_BRIEF_SCHEMA_ID = "auora.design-ci.repair-brief" as const;
export const REPAIR_BRIEF_SCHEMA_VERSION = "1.0.0" as const;

export interface RepairBriefV1 {
  schemaId: typeof REPAIR_BRIEF_SCHEMA_ID;
  schemaVersion: typeof REPAIR_BRIEF_SCHEMA_VERSION;
  runId: string;
  artifactRef: IntentContractV1["artifactRef"];
  sourceDigest: string;
  intentContract: { id: string; digest: string };
  requestedChange: { id: string; summary: string; assertions: Array<{ id: string; result: "passed" }> };
  authority: {
    mode: "proposal-only";
    output: "PatchProposalV1";
    sourceWritesAllowed: false;
    applyAllowed: false;
    contractWeakeningAllowed: false;
  };
  allowedPaths: string[];
  diffBudget: IntentContractV1["diffBudget"];
  issues: Array<{
    ruleId: string;
    ruleKind: string;
    enforcement: "hard" | "soft";
    severity: string;
    scenarioId: string;
    message: string;
    expected: string;
    actual: string;
    evidenceAttestationIds: string[];
    sourcePath?: string;
    nodeId?: string;
  }>;
  next: { proposalPath: string; applyCommand: string; independentCheckCommand: string };
}

function invalidReport(message: string, details: Record<string, string> = {}): DesignCiError {
  return new DesignCiError("INVALID_REPORT", message, details);
}

function safeSummary(value: string): string {
  return value
    .replace(/https?:\/\/\S+/giu, "[url redacted]")
    .replace(/(?:\/[A-Za-z0-9._-]+){3,}/gu, "[absolute path redacted]")
    .replace(/[\u0000-\u001f\u007f]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, 280);
}

export function validateRunBindings(input: { report: unknown; intent: unknown }): { report: CheckReportV1; intent: IntentContractV1; intentDigest: string } {
  let report: CheckReportV1;
  let intent: IntentContractV1;
  try {
    report = CheckReportV1Schema.parse(input.report);
    intent = IntentContractV1Schema.parse(input.intent);
  } catch {
    throw invalidReport("The check report or intent contract does not match its versioned schema.");
  }
  const intentDigest = sha256Digest(stableSerialize(intent));
  if (
    report.intentContractId !== intent.id ||
    report.intentContractDigest !== intentDigest ||
    !artifactRefsEqual(report.artifactRef, intent.artifactRef)
  ) {
    throw invalidReport("The check report is not bound to the supplied intent contract and source.", { runId: report.runId });
  }
  // intent.sourceDigest records the immutable authoring origin. Reports bind
  // their own current source snapshot; evaluator evidence establishes whether
  // that snapshot is fresh.
  const targets = [...report.designResults, ...report.requestedBehaviorResults]
    .flatMap(({ target }) => target === undefined ? [] : [target]);
  if (
    targets.some((target) => target.resolution !== "stale" && target.sourceDigest !== report.sourceDigest)
    || (report.freshness.status === "fresh" && targets.some(({ resolution }) => resolution === "stale"))
  ) {
    throw invalidReport("The check report contains target evidence that is not bound to its current source and freshness state.", {
      runId: report.runId,
    });
  }
  return { report, intent, intentDigest };
}

export async function writeCheckRun(input: {
  root: string;
  report: unknown;
  intent: unknown;
  dryRun?: boolean;
}): Promise<{ reportPath: string; transaction: FileTransactionResult }> {
  const { report } = validateRunBindings(input);
  const reportPath = `.auora/runs/${report.runId}/report.json`;
  const transaction = await prepareFileTransaction({
    id: `report-${report.runId}`,
    root: input.root,
    mutations: [{ path: reportPath, bytes: `${stableSerialize(report)}\n`, mode: 0o600 }],
  });
  return {
    reportPath,
    transaction: await commitFileTransaction(transaction, input.dryRun === undefined ? {} : { dryRun: input.dryRun }),
  };
}

export function createRepairBrief(input: { report: unknown; intent: unknown }): RepairBriefV1 {
  const { report, intent, intentDigest } = validateRunBindings(input);
  if (report.freshness.status !== "fresh" || report.result === "stale" || report.result === "environment-error") {
    throw invalidReport("A fresh completed check is required before proposing a repair.", { runId: report.runId });
  }
  if (report.requestedBehaviorResults.some(({ result }) => result !== "passed")) {
    throw invalidReport("Requested product behavior must pass independently before a design repair can be proposed.", { runId: report.runId });
  }
  const drift = report.designResults.filter(({ result }) => result === "failed" || result === "drift");
  if (drift.length === 0) {
    throw invalidReport("The check report contains no repairable design drift.", { runId: report.runId });
  }
  const proposalPath = `.auora/proposals/${report.runId}.json`;
  return {
    schemaId: REPAIR_BRIEF_SCHEMA_ID,
    schemaVersion: REPAIR_BRIEF_SCHEMA_VERSION,
    runId: report.runId,
    artifactRef: report.artifactRef,
    sourceDigest: report.sourceDigest,
    intentContract: { id: intent.id, digest: intentDigest },
    requestedChange: {
      id: intent.requestedChange.id,
      summary: safeSummary(intent.requestedChange.description),
      assertions: report.requestedBehaviorResults.map(({ assertionId }) => ({ id: assertionId, result: "passed" as const })),
    },
    authority: {
      mode: "proposal-only",
      output: "PatchProposalV1",
      sourceWritesAllowed: false,
      applyAllowed: false,
      contractWeakeningAllowed: false,
    },
    allowedPaths: [...intent.allowedPaths].sort(),
    diffBudget: intent.diffBudget,
    issues: drift
      .map((issue) => ({
        ruleId: issue.ruleId,
        ruleKind: issue.ruleKind,
        enforcement: issue.enforcement,
        severity: issue.severity,
        scenarioId: issue.scenarioId,
        message: safeSummary(issue.message),
        expected: safeSummary(issue.expected.summary),
        actual: safeSummary(issue.actual.summary),
        evidenceAttestationIds: [...issue.evidenceAttestationIds].sort(),
        ...(issue.target?.resolution === "resolved" ? { sourcePath: issue.target.source.path, nodeId: issue.target.nodeId } : {}),
      }))
      .sort((left, right) => left.ruleId.localeCompare(right.ruleId)),
    next: {
      proposalPath,
      applyCommand: `pnpm exec auora apply ${proposalPath}`,
      independentCheckCommand: "pnpm exec auora check",
    },
  };
}

export async function writeRepairBrief(input: {
  root: string;
  report: unknown;
  intent: unknown;
  dryRun?: boolean;
}): Promise<{ brief: RepairBriefV1; briefPath: string; transaction: FileTransactionResult }> {
  const brief = createRepairBrief(input);
  const briefPath = `.auora/runs/${brief.runId}/repair-brief.json`;
  const transaction = await prepareFileTransaction({
    id: `explain-${brief.runId}`,
    root: input.root,
    mutations: [{ path: briefPath, bytes: `${stableSerialize(brief)}\n`, mode: 0o600 }],
  });
  return {
    brief,
    briefPath,
    transaction: await commitFileTransaction(transaction, input.dryRun === undefined ? {} : { dryRun: input.dryRun }),
  };
}

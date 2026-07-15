import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { CheckReportV1Schema, stableSerialize } from "@auora/catalog-contracts";
import { sha256Digest } from "@auora/release-engine";
import { describe, expect, it } from "vitest";
import { designCiDigest, intentContractV1, passingCheckReportV1, resolvedIssueTargetV1 } from "../../catalog-contracts/test/design-ci-fixtures.js";
import { createRepairBrief, validateRunBindings, writeCheckRun, writeRepairBrief } from "../src/run.js";

function boundReport() {
  return {
    ...passingCheckReportV1,
    intentContractDigest: sha256Digest(stableSerialize(intentContractV1)),
  };
}

function failingReport() {
  return CheckReportV1Schema.parse({
    ...boundReport(),
    result: "failed",
    designResults: [{
      ...boundReport().designResults[0],
      result: "failed",
      target: resolvedIssueTargetV1,
      expected: { summary: "One authoritative heading remains.", value: 1 },
      actual: { summary: "Two headings compete. https://private.invalid /Users/private/source/file.tsx", value: 2 },
      message: "The requested feature duplicated the primary heading.",
    }],
  });
}

describe("check run evidence and explain", () => {
  it("keeps the contract origin stable while binding a report to a later current source", () => {
    const currentSourceDigest = designCiDigest("f");
    const report = CheckReportV1Schema.parse({ ...boundReport(), sourceDigest: currentSourceDigest });
    const bound = validateRunBindings({ report, intent: intentContractV1 });
    expect(bound.intent.sourceDigest).toBe(intentContractV1.sourceDigest);
    expect(bound.report.sourceDigest).toBe(currentSourceDigest);
    expect(bound.intentDigest).toBe(report.intentContractDigest);
  });

  it("still rejects resolved report targets bound to a different current source", () => {
    const currentSourceDigest = designCiDigest("f");
    const report = CheckReportV1Schema.parse({
      ...failingReport(),
      sourceDigest: currentSourceDigest,
    });
    expect(() => validateRunBindings({ report, intent: intentContractV1 }))
      .toThrowError(expect.objectContaining({ code: "INVALID_REPORT" }));
  });

  it("writes a schema-valid bound report below the run only", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "auora-run-"));
    const result = await writeCheckRun({ root, report: boundReport(), intent: intentContractV1 });
    expect(result.reportPath).toBe(".auora/runs/nacre-run-1/report.json");
    expect(JSON.parse(await readFile(path.join(root, result.reportPath), "utf8"))).toMatchObject({ result: "passed", runId: "nacre-run-1" });
  });

  it("creates a proposal-only sanitized repair brief without source content", () => {
    const brief = createRepairBrief({ report: failingReport(), intent: intentContractV1 });
    expect(brief.authority).toEqual({ mode: "proposal-only", output: "PatchProposalV1", sourceWritesAllowed: false, applyAllowed: false, contractWeakeningAllowed: false });
    expect(brief.requestedChange.assertions).toEqual([{ id: "approval-queue", result: "passed" }]);
    expect(brief.issues[0]).toMatchObject({ ruleId: "preserve-heading", sourcePath: "app/nacre/page.tsx", nodeId: "hero.heading" });
    expect(JSON.stringify(brief)).not.toContain("private.invalid");
    expect(JSON.stringify(brief)).not.toContain("/Users/private");
  });

  it("writes explain output beside the immutable report path", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "auora-explain-"));
    const result = await writeRepairBrief({ root, report: failingReport(), intent: intentContractV1 });
    expect(result.briefPath).toBe(".auora/runs/nacre-run-1/repair-brief.json");
    expect(JSON.parse(await readFile(path.join(root, result.briefPath), "utf8"))).toMatchObject({ schemaVersion: "1.0.0", runId: "nacre-run-1" });
  });

  it("rejects unbound, stale, passing, or requested-behavior-failed reports", () => {
    expect(() => createRepairBrief({ report: passingCheckReportV1, intent: intentContractV1 })).toThrowError(expect.objectContaining({ code: "INVALID_REPORT" }));
    expect(() => createRepairBrief({ report: boundReport(), intent: intentContractV1 })).toThrowError(expect.objectContaining({ code: "INVALID_REPORT" }));
    expect(() => createRepairBrief({ report: { ...failingReport(), freshness: { status: "stale", checkedAt: failingReport().completedAt, reasons: ["source changed"] }, result: "stale" }, intent: intentContractV1 })).toThrowError(expect.objectContaining({ code: "INVALID_REPORT" }));
    expect(() => createRepairBrief({ report: { ...failingReport(), requestedBehaviorResults: [{ ...failingReport().requestedBehaviorResults[0], result: "failed", target: resolvedIssueTargetV1 }] }, intent: intentContractV1 })).toThrowError(expect.objectContaining({ code: "INVALID_REPORT" }));
  });
});

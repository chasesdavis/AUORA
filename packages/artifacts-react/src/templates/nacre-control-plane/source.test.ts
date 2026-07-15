import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  defaultNacreApprovalQueue,
  defaultNacreContent,
  nacreApprovalQueueNodeIds,
  nacreFixtures,
  nacreSourceRanges,
  nacreStateOptions,
  nacreStatePresentations,
  nextNacreApprovalQueueState,
  resolveNacreStages,
  type NacreRunState,
} from "./fixture.js";

describe("Nacre Control Plane fixture contract", () => {
  it("keeps every documented state selectable and explainable", () => {
    const selectableStates = nacreStateOptions.map((option) => option.value);
    const presentedStates = Object.keys(nacreStatePresentations) as NacreRunState[];

    expect(new Set(selectableStates)).toEqual(new Set(presentedStates));
    expect(selectableStates).toContain("offline-cached");
    expect(selectableStates).toContain("failed-retryable");
    expect(selectableStates).toContain("awaiting-approval");
    expect(selectableStates).toContain("approved");
  });

  it("keeps approval distinct from promotion and completion", () => {
    const approved = resolveNacreStages("approved", defaultNacreContent.stages);
    const completed = resolveNacreStages("completed", defaultNacreContent.stages);
    const approvedGate = approved.find((stage) => stage.id === "approval");
    const approvedPromotion = approved.find((stage) => stage.id === "promotion");
    const completedPromotion = completed.find((stage) => stage.id === "promotion");

    expect(approvedGate?.status).toBe("Approved");
    expect(approvedPromotion?.status).toBe("Approved, not started");
    expect(approvedPromotion?.visualState).toBe("pending");
    expect(completedPromotion?.status).toBe("Canary recorded");
    expect(completedPromotion?.visualState).toBe("complete");
  });

  it("appends retry attempt two without rewriting the failed stage identity", () => {
    const failed = resolveNacreStages("failed-retryable", defaultNacreContent.stages);
    const retrying = resolveNacreStages("retrying", defaultNacreContent.stages);
    const failedEvidence = failed.find((stage) => stage.id === "evidence");
    const retryEvidence = retrying.find((stage) => stage.id === "evidence");

    expect(failedEvidence?.nodeId).toBe("nacre.trace.evidence");
    expect(failedEvidence?.visualState).toBe("failed");
    expect(retryEvidence?.nodeId).toBe(failedEvidence?.nodeId);
    expect(retryEvidence?.attempt).toBe(2);
    expect(retryEvidence?.visualState).toBe("active");
  });

  it("ships unique stable trace locators", () => {
    const locators = defaultNacreContent.stages.map((stage) => stage.nodeId);

    expect(locators).toHaveLength(6);
    expect(new Set(locators).size).toBe(locators.length);
    expect(locators.every((locator) => locator.startsWith("nacre.trace."))).toBe(true);
  });

  it("includes deterministic hostile, offline, failed, and approved fixtures", () => {
    const fixtureIds = nacreFixtures.map((fixture) => fixture.id);
    const hostile = nacreFixtures.find((fixture) => fixture.id === "hostile-copy");

    expect(fixtureIds).toEqual(expect.arrayContaining(["original", "hostile-copy", "offline-stale", "failed-retry", "approved"]));
    expect(hostile?.content.headline.length).toBeGreaterThan(defaultNacreContent.headline.length);
    expect(hostile?.content.run.id).toContain("NACRECONTROLPLANE");
  });

  it("ships the exact three cross-run sample approvals with stable interactive nodes", () => {
    expect(defaultNacreApprovalQueue.items.map(({ id, runId }) => `${id}/${runId}`)).toEqual([
      "APQ-031/NAC-0510",
      "APQ-030/NAC-0507",
      "APQ-029/NAC-0498",
    ]);
    expect(defaultNacreApprovalQueue.items.map((item) => item.task)).toEqual([
      "Rotate the sample tool credential",
      "Extend sample evidence retention",
      "Enable the sample fallback route",
    ]);
    expect(nacreApprovalQueueNodeIds.item("APQ-031")).toBe("nacre.approval-queue.item.apq-031");
    expect(nacreApprovalQueueNodeIds.detail("APQ-031")).toBe("nacre.approval-queue.detail.apq-031");
    expect(nacreApprovalQueueNodeIds.close("APQ-031")).toBe("nacre.approval-queue.detail.close.apq-031");
  });

  it("models error, loading, empty, refresh, and ready without coupling to run state", () => {
    const error = nextNacreApprovalQueueState("ready", "fail");
    const loadingAfterRetry = nextNacreApprovalQueueState(error, "retry");
    const empty = nextNacreApprovalQueueState(loadingAfterRetry, "clear");
    const loadingAfterRefresh = nextNacreApprovalQueueState(empty, "load");
    const ready = nextNacreApprovalQueueState(loadingAfterRefresh, "resolve");

    expect([error, loadingAfterRetry, empty, loadingAfterRefresh, ready]).toEqual([
      "error",
      "loading",
      "empty",
      "loading",
      "ready",
    ]);
  });

  it("mounts the collapsed queue before the continuous trace and opens it through a no-history focus bridge", async () => {
    const source = await readFile(new URL("./source.tsx", import.meta.url), "utf8");
    const queueMount = source.indexOf("<NacreApprovalQueue idPrefix={idPrefix}");
    const traceMount = source.indexOf('<ol className="nacreControlPlane__trace"');

    expect(queueMount).toBeGreaterThan(0);
    expect(queueMount).toBeLessThan(traceMount);
    expect(source).toContain('useState<NacreApprovalQueueItem["id"] | null>(null)');
    expect(source).toContain('new CustomEvent("nacre:open-approvals"');
    expect(source).toContain('window.addEventListener("nacre:open-approvals"');
    expect(source).toContain('aria-busy={queueState === "loading"}');
    expect(source).toContain("openerRefs.current[itemId]?.focus({ preventScroll: true })");
    expect(source).not.toContain("history.pushState");
  });

  it("binds the focused summary node and renders complete inline approval details", async () => {
    const source = await readFile(new URL("./source.tsx", import.meta.url), "utf8");
    const headingStart = source.indexOf("<h3", source.indexOf('className="nacreControlPlane__queueSummary"'));
    const headingEnd = source.indexOf("</h3>", headingStart);
    const heading = source.slice(headingStart, headingEnd);

    expect(heading).toContain('nacreSourceAttributes("queueSummary")');
    expect(heading).toContain("data-auora-node={nacreApprovalQueueNodeIds.summary}");
    expect(heading).toContain('id="approvals"');
    expect(heading).toContain("tabIndex={-1}");
    expect(source).toContain("<span>{item.id} · {item.runId}</span>");
    expect(source).toContain("<p><strong>{item.task}</strong>. {item.consequence}.</p>");
  });

  it("keeps strict artifact-relative source ranges current and every required data node unique", async () => {
    const source = await readFile(new URL("./source.tsx", import.meta.url), "utf8");
    const lines = source.split("\n");

    for (const [key, range] of Object.entries(nacreSourceRanges)) {
      expect(range.startLine, `${key} start line`).toBeGreaterThan(0);
      expect(range.endLine, `${key} end line`).toBeGreaterThanOrEqual(range.startLine);
      expect(range.startLine, `${key} source bounds`).toBeLessThanOrEqual(lines.length);
      expect(range.startColumn, `${key} start column`).toBeGreaterThan(0);
      expect(range.endColumn, `${key} end column`).toBeGreaterThan(range.startColumn);
      expect(lines[range.startLine - 1], `${key} anchor`).toContain(range.anchor);
      expect(source, `${key} provenance use`).toContain(`nacreSourceAttributes("${key}")`);
    }

    expect(source).toContain('"data-auora-source-path": "source.tsx"');
    expect(source).not.toContain('"data-auora-source-path": "/');
    expect(source).not.toContain('"data-auora-source-path": "../');

    const queueNodeIds = [
      nacreApprovalQueueNodeIds.nav,
      nacreApprovalQueueNodeIds.root,
      nacreApprovalQueueNodeIds.summary,
      nacreApprovalQueueNodeIds.toggle,
      nacreApprovalQueueNodeIds.list,
      nacreApprovalQueueNodeIds.loading,
      nacreApprovalQueueNodeIds.empty,
      nacreApprovalQueueNodeIds.error,
      nacreApprovalQueueNodeIds.retry,
      nacreApprovalQueueNodeIds.loadingComplete,
      nacreApprovalQueueNodeIds.emptyRefresh,
      nacreApprovalQueueNodeIds.loadingShow,
      ...defaultNacreApprovalQueue.items.flatMap((item) => [
        nacreApprovalQueueNodeIds.item(item.id),
        nacreApprovalQueueNodeIds.detail(item.id),
        nacreApprovalQueueNodeIds.close(item.id),
      ]),
    ];
    expect(new Set(queueNodeIds).size).toBe(queueNodeIds.length);
  });

  it("uses Next and Turbopack-compatible extensionless local TypeScript specifiers", async () => {
    const [source, page] = await Promise.all([
      readFile(new URL("./source.tsx", import.meta.url), "utf8"),
      readFile(new URL("./page.tsx", import.meta.url), "utf8"),
    ]);
    const localJavaScriptSpecifier = /(?:from|export\s+type[^;]*from)\s+["']\.\/[^"']+\.js["']/;

    expect(source).toContain('from "./fixture";');
    expect(source).toContain('export type { NacreContent, NacreRunState } from "./fixture";');
    expect(page).toContain('from "./source";');
    expect(source).not.toMatch(localJavaScriptSpecifier);
    expect(page).not.toMatch(localJavaScriptSpecifier);
  });
});

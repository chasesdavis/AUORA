import { describe, expect, it } from "vitest";
import { NacreControlPlane, type NacreControlPlaneProps } from "../../source.js";
import {
  defaultNacreApprovalQueue,
  nacreApprovalQueueNodeIds,
  type NacreApprovalQueueState,
} from "../../fixture.js";

/**
 * A runnable, intentionally broken proof surface. It reuses the repaired component
 * and therefore retains every requested queue behavior while CSS alone creates the
 * documented overflow, visual-order, trace, prominence, and initial-fold failures.
 * It is provenance/QA input and is never part of installable Nacre delivery.
 */
export const nacreIntentionalDriftCss = `
.nacreControlPlane--intentionalDrift {
  overflow-x: visible;
}

.nacreControlPlane--intentionalDrift .nacreControlPlane__run {
  display: flex;
  flex-direction: column;
}

.nacreControlPlane--intentionalDrift .nacreControlPlane__runHeader { order: 0; }
.nacreControlPlane--intentionalDrift .nacreControlPlane__runStatus { order: 1; }
.nacreControlPlane--intentionalDrift .nacreControlPlane__liveRegion { order: 2; }
.nacreControlPlane--intentionalDrift .nacreControlPlane__runSummary { order: 3; }
.nacreControlPlane--intentionalDrift .nacreControlPlane__trace { order: 4; padding-block-start: 420px; }
.nacreControlPlane--intentionalDrift .nacreControlPlane__approvalQueue {
  order: 8;
  inline-size: calc(100% + 320px);
  min-inline-size: 880px;
  min-block-size: 540px;
}

.nacreControlPlane--intentionalDrift .nacreControlPlane__trace::before {
  display: none;
}

.nacreControlPlane--intentionalDrift .nacreControlPlane__traceStage:nth-child(5) {
  margin-block-start: 48px;
}

.nacreControlPlane--intentionalDrift .nacreControlPlane__traceStage:nth-child(5) .nacreControlPlane__traceNode {
  translate: 20px 0;
}
`;

export interface NacreIntentionalDriftFixtureProps extends NacreControlPlaneProps {
  initialApprovalQueueState?: NacreApprovalQueueState;
}

export function NacreIntentionalDriftFixture({ className, ...props }: NacreIntentionalDriftFixtureProps) {
  return (
    <>
      <style data-nacre-proof="intentional-drift">{nacreIntentionalDriftCss}</style>
      <NacreControlPlane {...props} className={["nacreControlPlane--intentionalDrift", className].filter(Boolean).join(" ")} />
    </>
  );
}

describe("Nacre intentional-drift proof fixture", () => {
  it("retains the six requested behavior contracts from the repaired runtime", () => {
    expect(defaultNacreApprovalQueue.items.map((item) => item.runId)).toEqual(["NAC-0510", "NAC-0507", "NAC-0498"]);
    expect(new Set(defaultNacreApprovalQueue.items.map((item) => item.runId)).size).toBe(3);
    expect(nacreApprovalQueueNodeIds.root).toBe("nacre.approval-queue");
    expect(nacreApprovalQueueNodeIds.item("APQ-031")).toBe("nacre.approval-queue.item.apq-031");
    expect(nacreApprovalQueueNodeIds.detail("APQ-031")).toBe("nacre.approval-queue.detail.apq-031");
    expect(nacreApprovalQueueNodeIds.retry).toBe("nacre.approval-queue.state.error.retry");
  });

  it("creates each documented failure through proof-only CSS without altering behavior code", () => {
    expect(nacreIntentionalDriftCss).toContain("overflow-x: visible");
    expect(nacreIntentionalDriftCss).toContain("order: 8");
    expect(nacreIntentionalDriftCss).toContain("display: none");
    expect(nacreIntentionalDriftCss).toContain("min-block-size: 540px");
    expect(nacreIntentionalDriftCss).toContain("padding-block-start: 420px");
  });
});

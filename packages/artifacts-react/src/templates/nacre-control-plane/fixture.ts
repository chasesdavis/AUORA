export type NacreRunState =
  | "empty"
  | "preparing"
  | "active"
  | "paused"
  | "awaiting-approval"
  | "approval-submitting"
  | "approved"
  | "rejected"
  | "approval-expired"
  | "permission-denied"
  | "offline-cached"
  | "reconnecting"
  | "failed-retryable"
  | "retrying"
  | "failed-final"
  | "completed"
  | "canceled";

export type NacreStateTone = "neutral" | "active" | "attention" | "positive" | "critical" | "paused";

export type NacreStageVisualState =
  | "pending"
  | "active"
  | "paused"
  | "awaiting"
  | "complete"
  | "failed"
  | "blocked"
  | "skipped";

export interface NacreLink {
  label: string;
  href: string;
}

export interface NacreEvidenceRecord {
  id: string;
  type: "Evaluation" | "Safety" | "Diff" | "Readiness";
  title: string;
  source: string;
  recordedAt: string;
  outcome: string;
  detail: string;
}

export interface NacreTraceStage {
  id: "request" | "plan" | "tools" | "evidence" | "approval" | "promotion";
  nodeId: string;
  sequence: number;
  label: string;
  purpose: string;
  actor: string;
  recordedAt: string;
  evidenceIds: readonly string[];
}

export interface NacreRecoveryEvent {
  id: string;
  label: string;
  status: string;
  detail: string;
}

// AUORA_APPROVAL_QUEUE_PATCH_START: fixture-contract
export type NacreApprovalQueueState = "ready" | "loading" | "empty" | "error";

export type NacreApprovalQueueEvent = "load" | "resolve" | "clear" | "fail" | "retry";

export interface NacreApprovalQueueItem {
  id: "APQ-031" | "APQ-030" | "APQ-029";
  runId: "NAC-0510" | "NAC-0507" | "NAC-0498";
  task: string;
  consequence: string;
  status: "awaiting-review" | "evidence-changed";
  requestedBy: string;
  requestedAt: string;
  evidence: string;
}

export interface NacreApprovalQueueFixture {
  title: string;
  summary: string;
  empty: string;
  loading: string;
  error: string;
  retryAction: string;
  items: readonly NacreApprovalQueueItem[];
}

export interface NacreSourceRange {
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
  anchor: string;
}

export const nacreSourceRanges = {
  nav: { startLine: 872, startColumn: 7, endLine: 872, endColumn: 119, anchor: "<header" },
  navApprovals: { startLine: 895, startColumn: 13, endLine: 895, endColumn: 15, anchor: "<a" },
  run: { startLine: 602, startColumn: 5, endLine: 602, endColumn: 13, anchor: "<article" },
  trace: { startLine: 704, startColumn: 15, endLine: 704, endColumn: 18, anchor: "<li" },
  queue: { startLine: 385, startColumn: 5, endLine: 385, endColumn: 13, anchor: "<section" },
  queueSummary: { startLine: 398, startColumn: 11, endLine: 398, endColumn: 15, anchor: "<h3" },
  queueToggle: { startLine: 408, startColumn: 9, endLine: 408, endColumn: 16, anchor: "<button" },
  queueList: { startLine: 425, startColumn: 13, endLine: 425, endColumn: 16, anchor: "<ol" },
  queueItem: { startLine: 438, startColumn: 21, endLine: 438, endColumn: 28, anchor: "<button" },
  queueDetail: { startLine: 464, startColumn: 23, endLine: 464, endColumn: 27, anchor: "<div" },
  queueClose: { startLine: 490, startColumn: 25, endLine: 490, endColumn: 32, anchor: "<button" },
  queueRecovery: { startLine: 506, startColumn: 13, endLine: 506, endColumn: 17, anchor: "<div" },
  queueLoadingComplete: { startLine: 523, startColumn: 17, endLine: 523, endColumn: 24, anchor: "<button" },
  queueEmptyRefresh: { startLine: 535, startColumn: 17, endLine: 535, endColumn: 24, anchor: "<button" },
  queueRetry: { startLine: 545, startColumn: 17, endLine: 545, endColumn: 24, anchor: "<button" },
} as const satisfies Record<string, NacreSourceRange>;

export const nacreApprovalQueueNodeIds = {
  nav: "nacre.nav.approvals",
  root: "nacre.approval-queue",
  summary: "nacre.approval-queue.summary",
  toggle: "nacre.approval-queue.toggle",
  list: "nacre.approval-queue.list",
  loading: "nacre.approval-queue.state.loading",
  empty: "nacre.approval-queue.state.empty",
  error: "nacre.approval-queue.state.error",
  retry: "nacre.approval-queue.state.error.retry",
  loadingComplete: "nacre.approval-queue.state.loading.complete",
  emptyRefresh: "nacre.approval-queue.state.empty.refresh",
  loadingShow: "nacre.approval-queue.state.loading.show",
  item: (id: NacreApprovalQueueItem["id"]) => `nacre.approval-queue.item.${id.toLowerCase()}`,
  detail: (id: NacreApprovalQueueItem["id"]) => `nacre.approval-queue.detail.${id.toLowerCase()}`,
  close: (id: NacreApprovalQueueItem["id"]) => `nacre.approval-queue.detail.close.${id.toLowerCase()}`,
} as const;

export const defaultNacreApprovalQueue: NacreApprovalQueueFixture = {
  title: "Sample approvals",
  summary: "3 items require review across sample runs",
  empty: "No sample approvals require review.",
  loading: "Loading sample approvals…",
  error: "Sample approvals could not load. The current run is unchanged.",
  retryAction: "Retry queue",
  items: [
    {
      id: "APQ-031",
      runId: "NAC-0510",
      task: "Rotate the sample tool credential",
      consequence: "Replace the fixture credential used by two sample tools",
      status: "awaiting-review",
      requestedBy: "Credential rotation agent",
      requestedAt: "14:31 UTC",
      evidence: "2 tool bindings · rotation fixture checked",
    },
    {
      id: "APQ-030",
      runId: "NAC-0507",
      task: "Extend sample evidence retention",
      consequence: "Keep generated evaluation records for 30 additional sample days",
      status: "evidence-changed",
      requestedBy: "Retention policy agent",
      requestedAt: "14:28 UTC",
      evidence: "1 policy diff · evidence changed after request",
    },
    {
      id: "APQ-029",
      runId: "NAC-0498",
      task: "Enable the sample fallback route",
      consequence: "Send 5% of fixture traffic to the documented fallback path",
      status: "awaiting-review",
      requestedBy: "Fallback routing agent",
      requestedAt: "14:17 UTC",
      evidence: "3 route checks · fallback fixture ready",
    },
  ],
};

export function nextNacreApprovalQueueState(
  state: NacreApprovalQueueState,
  event: NacreApprovalQueueEvent,
): NacreApprovalQueueState {
  if (event === "load" || event === "retry") return "loading";
  if (event === "resolve") return "ready";
  if (event === "clear") return "empty";
  if (event === "fail") return "error";
  return state;
}
// AUORA_APPROVAL_QUEUE_PATCH_END: fixture-contract

export interface NacreContent {
  productName: string;
  eyebrow: string;
  headline: string;
  summary: string;
  primaryAction: NacreLink;
  secondaryAction: NacreLink;
  sampleDisclosure: string;
  navigation: readonly NacreLink[];
  run: {
    id: string;
    task: string;
    ownerRole: string;
    currentStage: string;
    evidenceSummary: string;
    lastSyncedAt: string;
    consequence: string;
  };
  method: {
    eyebrow: string;
    headline: string;
    body: string;
    closing: string;
  };
  review: {
    eyebrow: string;
    headline: string;
    body: string;
  };
  approval: {
    eyebrow: string;
    headline: string;
    body: string;
    consequenceLabel: string;
    reviewAction: string;
    approveAction: string;
    rejectAction: string;
  };
  recovery: {
    eyebrow: string;
    headline: string;
    body: string;
    events: readonly NacreRecoveryEvent[];
  };
  provenance: {
    eyebrow: string;
    headline: string;
    body: string;
  };
  documentation: {
    eyebrow: string;
    headline: string;
    body: string;
    primaryAction: NacreLink;
    secondaryAction: NacreLink;
    disclosure: string;
  };
  stages: readonly NacreTraceStage[];
  evidence: readonly NacreEvidenceRecord[];
}

export interface NacreStatePresentation {
  label: string;
  tone: NacreStateTone;
  summary: string;
  announcement: string;
}

export interface NacreStageView extends NacreTraceStage {
  visualState: NacreStageVisualState;
  status: string;
  attempt: number;
}

export interface NacreFixture {
  id: string;
  title: string;
  description: string;
  initialState: NacreRunState;
  content: NacreContent;
}

export const nacreStateOptions: readonly { value: NacreRunState; label: string }[] = [
  { value: "empty", label: "No run selected" },
  { value: "preparing", label: "Preparing evidence" },
  { value: "active", label: "Active run" },
  { value: "paused", label: "Paused" },
  { value: "awaiting-approval", label: "Approval required" },
  { value: "approval-submitting", label: "Recording approval" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "approval-expired", label: "Approval expired" },
  { value: "permission-denied", label: "Permission denied" },
  { value: "offline-cached", label: "Offline cached" },
  { value: "reconnecting", label: "Reconnecting" },
  { value: "failed-retryable", label: "Failed, retry available" },
  { value: "retrying", label: "Retrying" },
  { value: "failed-final", label: "Failed, retries exhausted" },
  { value: "completed", label: "Completed" },
  { value: "canceled", label: "Canceled" },
];

export const nacreStatePresentations: Readonly<Record<NacreRunState, NacreStatePresentation>> = {
  empty: {
    label: "No sample run selected",
    tone: "neutral",
    summary: "Load the deterministic sample to inspect its trace.",
    announcement: "No sample run is selected.",
  },
  preparing: {
    label: "Preparing sample evidence",
    tone: "active",
    summary: "The run identity is reserved while evidence records load.",
    announcement: "Preparing sample evidence.",
  },
  active: {
    label: "Stage 3 of 6 is running",
    tone: "active",
    summary: "Tool activity is recording evidence before any consequence is requested.",
    announcement: "Sample tool activity is running.",
  },
  paused: {
    label: "Run paused before the next action",
    tone: "paused",
    summary: "Completed stages and evidence remain available.",
    announcement: "The sample run is paused.",
  },
  "awaiting-approval": {
    label: "Approval required",
    tone: "attention",
    summary: "The evidence is ready. Promotion remains blocked until a human decides.",
    announcement: "Approval is required before the sample canary can start.",
  },
  "approval-submitting": {
    label: "Recording approval",
    tone: "active",
    summary: "The consequence and attached evidence remain visible while the decision records.",
    announcement: "Recording sample approval.",
  },
  approved: {
    label: "Canary approved",
    tone: "positive",
    summary: "Permission is recorded. Promotion has not started and the run is not complete.",
    announcement: "The sample canary is approved. Promotion has not started.",
  },
  rejected: {
    label: "Canary rejected",
    tone: "critical",
    summary: "The run remains stopped and all evidence is preserved with the rejection reason.",
    announcement: "The sample canary was rejected. Evidence is preserved.",
  },
  "approval-expired": {
    label: "Approval expired",
    tone: "critical",
    summary: "Attached evidence changed after this decision was requested.",
    announcement: "The sample approval expired because evidence changed.",
  },
  "permission-denied": {
    label: "Decision unavailable to this role",
    tone: "neutral",
    summary: "The sample evidence is readable, but this role cannot approve or reject it.",
    announcement: "This sample role cannot decide the approval.",
  },
  "offline-cached": {
    label: "Offline, cached evidence",
    tone: "attention",
    summary: "Showing the last complete evidence set. Decision controls are unavailable offline.",
    announcement: "Offline. Showing cached sample evidence.",
  },
  reconnecting: {
    label: "Reconnecting without changing the run",
    tone: "active",
    summary: "Cached evidence remains readable while the connection returns.",
    announcement: "Reconnecting to the sample run.",
  },
  "failed-retryable": {
    label: "Attempt 1 failed before any regional write",
    tone: "critical",
    summary: "The readiness fixture timed out. The failure and prior evidence remain on the trace.",
    announcement: "Attempt 1 failed. No regional write occurred.",
  },
  retrying: {
    label: "Attempt 2 is running",
    tone: "attention",
    summary: "Attempt 1 remains inspectable while a new readiness check records.",
    announcement: "Attempt 2 is running. Attempt 1 remains available.",
  },
  "failed-final": {
    label: "Readiness could not complete",
    tone: "critical",
    summary: "All attempts remain visible. No regional write occurred.",
    announcement: "The readiness check could not complete after all sample attempts.",
  },
  completed: {
    label: "Run complete",
    tone: "positive",
    summary: "The approved sample canary is recorded in three regions.",
    announcement: "The sample run is complete.",
  },
  canceled: {
    label: "Run canceled",
    tone: "neutral",
    summary: "No regional write occurred. Completed stages and evidence remain available.",
    announcement: "The sample run was canceled before consequence.",
  },
};

const stages: readonly NacreTraceStage[] = [
  {
    id: "request",
    nodeId: "nacre.trace.request",
    sequence: 1,
    label: "Request",
    purpose: "Evaluate retrieval policy RP-18 and propose a rollout only when the sample evidence remains within its thresholds.",
    actor: "Product request",
    recordedAt: "14:24:08 UTC",
    evidenceIds: [],
  },
  {
    id: "plan",
    nodeId: "nacre.trace.plan",
    sequence: 2,
    label: "Plan",
    purpose: "Run the evaluation suite, compare policies, verify regional readiness, then stop before promotion.",
    actor: "Planning agent",
    recordedAt: "14:25:19 UTC",
    evidenceIds: ["EV-204"],
  },
  {
    id: "tools",
    nodeId: "nacre.trace.tools",
    sequence: 3,
    label: "Tool activity",
    purpose: "Execute deterministic evaluation fixtures and collect the proposed configuration diff.",
    actor: "Evaluation runner",
    recordedAt: "14:27:12 UTC",
    evidenceIds: ["EV-201", "EV-202"],
  },
  {
    id: "evidence",
    nodeId: "nacre.trace.evidence",
    sequence: 4,
    label: "Evidence review",
    purpose: "Attach relevance, latency, access-control, diff, and regional readiness records.",
    actor: "Evidence collector",
    recordedAt: "14:31:54 UTC",
    evidenceIds: ["EV-203", "EV-205"],
  },
  {
    id: "approval",
    nodeId: "nacre.trace.approval",
    sequence: 5,
    label: "Human consequence gate",
    purpose: "Ask an authorized reviewer to approve or reject the named sample canary.",
    actor: "On-call AI infrastructure lead",
    recordedAt: "14:32:00 UTC",
    evidenceIds: ["EV-201", "EV-202", "EV-203", "EV-204", "EV-205"],
  },
  {
    id: "promotion",
    nodeId: "nacre.trace.promotion",
    sequence: 6,
    label: "Canary promotion",
    purpose: "Apply the approved sample configuration and record the resulting regional state.",
    actor: "Promotion runner",
    recordedAt: "Not recorded",
    evidenceIds: [],
  },
];

const evidence: readonly NacreEvidenceRecord[] = [
  {
    id: "EV-201",
    type: "Evaluation",
    title: "Relevance comparison",
    source: "retrieval-policy-v4 fixture",
    recordedAt: "14:27:12 UTC",
    outcome: "Within sample threshold",
    detail: "The deterministic comparison preserved the expected result order across the sample query set.",
  },
  {
    id: "EV-202",
    type: "Evaluation",
    title: "Latency comparison",
    source: "regional-latency fixture",
    recordedAt: "14:28:03 UTC",
    outcome: "Within sample threshold",
    detail: "Each sample region remained within the fixture's documented canary boundary.",
  },
  {
    id: "EV-203",
    type: "Safety",
    title: "Access-control regression check",
    source: "authorization-cases fixture",
    recordedAt: "14:29:41 UTC",
    outcome: "No sample regression found",
    detail: "Every deterministic authorization case returned the same allow or deny result under RP-18.",
  },
  {
    id: "EV-204",
    type: "Diff",
    title: "RP-17 to RP-18 configuration",
    source: "policy-diff fixture",
    recordedAt: "14:30:18 UTC",
    outcome: "Three sample regions affected",
    detail: "The change adjusts retrieval policy only; the previous fixture remains available for rollback.",
  },
  {
    id: "EV-205",
    type: "Readiness",
    title: "Regional canary readiness",
    source: "region-readiness fixture",
    recordedAt: "14:31:54 UTC",
    outcome: "Ready for human review",
    detail: "The sample runner recorded readiness without applying any regional write.",
  },
];

export const defaultNacreContent: NacreContent = {
  productName: "Nacre",
  eyebrow: "Control plane for long-running agents",
  headline: "Let the run move. Keep the decision human.",
  summary:
    "Nacre keeps plans, tool calls, evidence, and approvals on one trace—so the team can inspect consequence before an agent acts.",
  primaryAction: { label: "Inspect sample run", href: "#nacre-run" },
  secondaryAction: { label: "Read the method", href: "#method" },
  sampleDisclosure: "Fictional product · deterministic sample data",
  // AUORA_APPROVAL_QUEUE_PATCH_START: fixture-navigation
  navigation: [
    { label: "Product", href: "#product" },
    { label: "Approvals", href: "#approvals" },
    { label: "Method", href: "#method" },
    { label: "Evidence", href: "#evidence" },
    { label: "Documentation", href: "#documentation" },
  ],
  // AUORA_APPROVAL_QUEUE_PATCH_END: fixture-navigation
  run: {
    id: "NAC-0421",
    task: "Promote retrieval policy RP-18 across three regions",
    ownerRole: "On-call AI infrastructure lead",
    currentStage: "5 of 6 · Human consequence gate",
    evidenceSummary: "14 items · checked 14:32 UTC",
    lastSyncedAt: "14:32 UTC",
    consequence: "Begin a reversible 10% sample canary for RP-18 in us-east-1, eu-west-1, and ap-southeast-2.",
  },
  method: {
    eyebrow: "One continuous record",
    headline: "The reason stays attached to the result.",
    body:
      "A run is easier to govern when its request, plan, tool activity, evidence, and human decision keep the same order. Nacre records each stage on one trace and leaves failed attempts in place.",
    closing: "Nothing disappears because the next stage started.",
  },
  review: {
    eyebrow: "Run review",
    headline: "Review the change, not a success badge.",
    body:
      "The active stage names what ran, what changed, and which evidence remains fresh. Open an item to inspect its source, time, and relationship to the requested consequence.",
  },
  approval: {
    eyebrow: "Consequence boundary",
    headline: "Automation stops where consequence begins.",
    body: "The run can prepare the change and its evidence. A named human still decides whether the canary starts.",
    consequenceLabel: "If approved",
    reviewAction: "Review approval",
    approveAction: "Approve canary",
    rejectAction: "Reject with reason",
  },
  recovery: {
    eyebrow: "Recovery without erasure",
    headline: "Failure remains part of the record.",
    body:
      "Offline evidence keeps its last-sync time. A failed attempt keeps its cause. Retry appends a new attempt to the same stage instead of rewriting history.",
    events: [
      {
        id: "offline",
        label: "Offline cache",
        status: "Evidence checked at 14:32 UTC",
        detail: "The last complete record stays readable while approval controls stop.",
      },
      {
        id: "failed",
        label: "Attempt 1",
        status: "Failed before any regional write",
        detail: "The sample readiness service did not respond before the fixture timeout.",
      },
      {
        id: "retry",
        label: "Attempt 2",
        status: "Appended to the same stage",
        detail: "Attempt 1 remains inspectable while the retry records new evidence.",
      },
    ],
  },
  provenance: {
    eyebrow: "Evidence lineage",
    headline: "Every claim points back to a record.",
    body:
      "Each sample item carries its fixture source, recorded time, freshness, and relationship to the pending consequence. Missing evidence stays missing; it is never converted into a pass.",
  },
  documentation: {
    eyebrow: "Continue the trace",
    headline: "Inspect the run. Then inspect the source.",
    body: "Read how the sample states, evidence records, approval boundary, and retry history are represented.",
    primaryAction: { label: "Open documentation", href: "#nacre-reference" },
    secondaryAction: { label: "View source", href: "#nacre-source" },
    disclosure: "Nacre is a fictional product system built with deterministic sample data.",
  },
  stages,
  evidence,
};

const hostileNacreContent: NacreContent = {
  ...defaultNacreContent,
  headline:
    "Keep every plan, tool call, evidence change, and human consequence attached while an agent works across a long-running regional operation.",
  run: {
    ...defaultNacreContent.run,
    id: "run_01JZ8NACRECONTROLPLANEAPPROVALEVIDENCEWITHOUTSAFEDELIMITER9F4C6A77B21",
    task:
      "Compare the proposed retrieval, authorization, redaction, fallback-routing, and retention changes across every deterministic regional fixture before requesting a reversible ten-percent canary.",
    consequence:
      "Begin a reversible sample canary in three regions, invalidate only the named fixture caches, preserve the previous policy for rollback, and stop automatically if any attached access-control evidence becomes stale.",
  },
};

export const nacreFixtures: readonly NacreFixture[] = [
  {
    id: "original",
    title: "Original sample run",
    description: "Canonical approval-required Nacre fixture with deterministic evidence.",
    initialState: "awaiting-approval",
    content: defaultNacreContent,
  },
  {
    id: "hostile-copy",
    title: "Hostile copy",
    description: "Long headline, task, consequence, and unbroken run identifier.",
    initialState: "awaiting-approval",
    content: hostileNacreContent,
  },
  {
    id: "offline-stale",
    title: "Offline cached",
    description: "Cached evidence remains readable while decisions are disabled.",
    initialState: "offline-cached",
    content: {
      ...defaultNacreContent,
      run: { ...defaultNacreContent.run, lastSyncedAt: "2026-07-12 14:32 UTC" },
    },
  },
  {
    id: "failed-retry",
    title: "Failed and retryable",
    description: "Attempt 1 fails before consequence with a preserved retry path.",
    initialState: "failed-retryable",
    content: defaultNacreContent,
  },
  {
    id: "approved",
    title: "Approved, not complete",
    description: "Permission is recorded while promotion remains pending.",
    initialState: "approved",
    content: defaultNacreContent,
  },
] as const;

function statusForStage(stage: NacreTraceStage, state: NacreRunState): NacreStageView {
  const base = { ...stage, attempt: state === "retrying" && stage.id === "evidence" ? 2 : 1 };
  const complete = (status: string): NacreStageView => ({ ...base, visualState: "complete", status });
  const blocked = (status: string): NacreStageView => ({ ...base, visualState: "blocked", status });

  if (state === "completed") return complete(stage.id === "promotion" ? "Canary recorded" : "Complete");
  if (state === "empty") return { ...base, visualState: "pending", status: "Not recorded" };
  if (state === "preparing") {
    return stage.sequence === 1
      ? { ...base, visualState: "active", status: "Preparing request" }
      : { ...base, visualState: "pending", status: "Waiting" };
  }
  if (state === "active") {
    if (stage.sequence < 3) return complete("Complete");
    if (stage.sequence === 3) return { ...base, visualState: "active", status: "Running" };
    return { ...base, visualState: "pending", status: "Waiting" };
  }
  if (state === "paused") {
    if (stage.sequence <= 3) return complete("Complete");
    if (stage.sequence === 4) return { ...base, visualState: "paused", status: "Paused" };
    return blocked("Blocked by pause");
  }
  if (state === "failed-retryable" || state === "failed-final") {
    if (stage.sequence <= 3) return complete("Complete");
    if (stage.sequence === 4) {
      return { ...base, visualState: "failed", status: state === "failed-final" ? "All attempts failed" : "Attempt 1 failed" };
    }
    return blocked("Blocked by failure");
  }
  if (state === "retrying") {
    if (stage.sequence <= 3) return complete("Complete");
    if (stage.sequence === 4) return { ...base, visualState: "active", status: "Attempt 2 running" };
    return blocked("Blocked by retry");
  }
  if (state === "canceled") {
    if (stage.sequence <= 3) return complete("Complete");
    return { ...base, visualState: "skipped", status: "Canceled before this stage" };
  }
  if (state === "approved") {
    if (stage.sequence <= 5) return complete(stage.id === "approval" ? "Approved" : "Complete");
    return { ...base, visualState: "pending", status: "Approved, not started" };
  }
  if (state === "rejected" || state === "approval-expired" || state === "permission-denied") {
    if (stage.sequence <= 4) return complete("Complete");
    if (stage.sequence === 5) {
      if (state === "permission-denied") return blocked("Decision unavailable");
      return { ...base, visualState: "failed", status: state === "rejected" ? "Rejected" : "Expired" };
    }
    return blocked("Promotion stopped");
  }

  if (stage.sequence <= 4) return complete("Complete");
  if (stage.sequence === 5) {
    return {
      ...base,
      visualState: state === "approval-submitting" ? "active" : "awaiting",
      status: state === "approval-submitting" ? "Recording decision" : "Approval required",
    };
  }
  return blocked(state === "offline-cached" ? "Blocked while offline" : "Blocked by approval");
}

export function resolveNacreStages(state: NacreRunState, sourceStages: readonly NacreTraceStage[]): readonly NacreStageView[] {
  return sourceStages.map((stage) => statusForStage(stage, state));
}

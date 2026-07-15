# Nacre content model and state grammar

## Content principles

- Speak about observable run behavior, not intelligence, autonomy, or trust as abstract virtues.
- Use `run`, `stage`, `evidence`, `approval`, `attempt`, and `consequence` consistently.
- Reserve `complete` for the terminal run state. `Approved` means permission was granted; it does not imply the next stage ran or succeeded.
- Every sample event, count, metric, and evidence item is visibly scoped by `Sample run` at the specimen boundary.
- Never use customer logos, testimonials, adoption counts, uptime, funding, or unverified benchmark claims.
- A destructive or consequential action names its exact effect before confirmation.
- Error copy states what remains preserved before suggesting recovery.

## Information architecture

Nacre is one product-launch route with anchor navigation and a stateful product specimen. DOM order and narrative order are identical.

| Order | Anchor/node ID | Section | Job | Primary action |
|---:|---|---|---|---|
| 1 | `nacre.nav` | Global navigation | Orient without introducing an app dashboard | Navigate to Product, Method, Evidence, Documentation |
| 2 | `nacre.hero` | Product promise | State the consequence-control promise and expose the sample run immediately | Inspect sample run |
| 3 | `nacre.trace-method` | Trace method | Explain why prompt, plan, tools, evidence, and approval share one record | Follow the trace |
| 4 | `nacre.run-review` | Live run review | Let the visitor inspect state, evidence, and attempts | Open evidence |
| 5 | `nacre.approval` | Consequence gate | Show what approval changes and how rejection remains explicit | Review approval |
| 6 | `nacre.recovery` | Offline and retry behavior | Prove failure, stale evidence, and retry do not erase history | Inspect retry |
| 7 | `nacre.provenance` | Evidence ledger | Connect product claims to named sample inputs and timestamps | Open evidence record |
| 8 | `nacre.documentation` | Documentation handoff | Continue from product understanding to source and method | Open documentation |

## Global navigation

| Slot | Exact launch content |
|---|---|
| Wordmark | `Nacre` |
| Product link | `Product` → `#product` |
| Method link | `Method` → `#method` |
| Evidence link | `Evidence` → `#evidence` |
| Documentation link | `Documentation` → `#documentation` |
| Mobile menu label | `Open navigation` / `Close navigation` |

No login, account, pricing, notification bell, avatar, organization switcher, fake online user count, or global dashboard navigation appears in the launch artifact.

## Section 1 — Product promise and live run

Node: `nacre.hero`; anchor: `#product`.

### Exact copy

| Slot | Content |
|---|---|
| Eyebrow | `Control plane for long-running agents` |
| Headline | `Let the run move. Keep the decision human.` |
| Support | `Nacre keeps plans, tool calls, evidence, and approvals on one trace—so the team can inspect consequence before an agent acts.` |
| Primary action | `Inspect sample run` |
| Secondary action | `Read the method` |
| Sample disclosure | `Fictional product · deterministic sample data` |

### Hero specimen default

| Field | Content |
|---|---|
| Scope label | `Sample run` |
| Run ID | `NAC-0421` |
| Task | `Promote retrieval policy RP-18 across three regions` |
| Current state | `Awaiting approval` |
| Current stage | `5 of 6 · Human consequence gate` |
| Evidence | `14 items · checked 14:32 UTC` |
| Requested consequence | `Begin a 10% canary in us-east-1, eu-west-1, and ap-southeast-2` |
| Owner role | `On-call AI infrastructure lead` |

The initial desktop viewport includes the headline, primary action, specimen header, and at least the first three trace stages. At 320px it includes headline, both actions, sample disclosure, specimen summary, and the active-state label without horizontal clipping.

## Section 2 — Trace method

Node: `nacre.trace-method`; anchor: `#method`.

### Exact copy

| Slot | Content |
|---|---|
| Eyebrow | `One continuous record` |
| Headline | `The reason stays attached to the result.` |
| Body | `A run is easier to govern when its request, plan, tool activity, evidence, and human decision keep the same order. Nacre records each stage on one trace and leaves failed attempts in place.` |
| Supporting line | `Nothing disappears because the next stage started.` |

### Canonical trace stages

| Sequence | Node ID | Label | Exact purpose | Default state |
|---:|---|---|---|---|
| 1 | `nacre.trace.request` | `Request` | `Evaluate retrieval policy RP-18 and propose a regional rollout only if relevance, latency, and access-control evidence remain within the sample thresholds.` | Complete |
| 2 | `nacre.trace.plan` | `Plan` | `Run the evaluation suite, compare the current and proposed policies, verify regional readiness, then stop before promotion.` | Complete |
| 3 | `nacre.trace.tools` | `Tool activity` | `Execute the deterministic evaluation fixture and collect the proposed configuration diff.` | Complete |
| 4 | `nacre.trace.evidence` | `Evidence review` | `Attach evaluation results, access-control checks, readiness records, and the exact policy diff.` | Complete |
| 5 | `nacre.trace.approval` | `Human consequence gate` | `Ask an authorized reviewer to approve or reject the named canary change.` | Awaiting approval |
| 6 | `nacre.trace.promotion` | `Canary promotion` | `Apply the approved configuration and record the resulting regional state.` | Blocked by approval |

Each stage exposes timestamp, attempt, actor, evidence count, freshness, and an evidence disclosure where applicable. `Blocked by approval` is explicit text; it is not a dimmed stage with no explanation.

## Section 3 — Live run review

Node: `nacre.run-review`; anchor: `#evidence`.

### Exact copy

| Slot | Content |
|---|---|
| Eyebrow | `Run review` |
| Headline | `Review the change, not a success badge.` |
| Body | `The active stage names what ran, what changed, and which evidence remains fresh. Open an item to inspect its source, time, and relationship to the requested consequence.` |
| State-control label | `Sample state` |
| Evidence action | `Open evidence` |
| Close action | `Close evidence` |

### Sample evidence ledger

All records below are deterministic fiction and inherit the visible `Sample run` label.

| Evidence ID | Type | Title | Source | Recorded | Outcome |
|---|---|---|---|---|---|
| `EV-201` | Evaluation | `Relevance comparison` | `retrieval-policy-v4 fixture` | `14:27:12 UTC` | `Within sample threshold` |
| `EV-202` | Evaluation | `Latency comparison` | `regional-latency fixture` | `14:28:03 UTC` | `Within sample threshold` |
| `EV-203` | Safety | `Access-control regression check` | `authorization-cases fixture` | `14:29:41 UTC` | `No sample regression found` |
| `EV-204` | Diff | `RP-17 → RP-18 configuration` | `policy-diff fixture` | `14:30:18 UTC` | `Three regions affected` |
| `EV-205` | Readiness | `Regional canary readiness` | `region-readiness fixture` | `14:31:54 UTC` | `Ready for human review` |

The interface does not display a synthetic trust score or average these outcomes into one number.

## Section 4 — Approval gate

Node: `nacre.approval`; visible as the fifth trace stage and explained in its own ruled band.

### Exact copy

| Slot | Content |
|---|---|
| Eyebrow | `Consequence boundary` |
| Headline | `Automation stops where consequence begins.` |
| Body | `The run can prepare the change and its evidence. A named human still decides whether the canary starts.` |
| Awaiting label | `Approval required` |
| Consequence title | `If approved` |
| Consequence | `Nacre will begin a 10% sample canary for RP-18 in three named regions. The remaining rollout stays blocked.` |
| Primary action | `Review approval` |
| Confirm action | `Approve canary` |
| Reject action | `Reject with reason` |
| Cancel action | `Keep awaiting approval` |
| Confirmation title | `Approve this sample consequence?` |
| Confirmation support | `This records approval for the 10% canary only. It does not mark the run complete.` |

Rejecting opens a required reason field labeled `Reason for rejection`. Submitted rejection copy is `Canary rejected. The run remains stopped and the evidence is preserved.`

Approving produces `Canary approved. Promotion has not started yet.` The next recorded event changes the trace to active promotion; only a later terminal event can produce `Run complete`.

Permission failure copy: `You can inspect this approval, but your sample role cannot decide it.` Action: `Return to run`.

Expired approval copy: `This approval expired after the run evidence changed.` Actions: `Review new evidence` and `Keep run paused`.

## Section 5 — Recovery

Node: `nacre.recovery`.

### Exact copy

| Slot | Content |
|---|---|
| Eyebrow | `Recovery without erasure` |
| Headline | `Failure remains part of the record.` |
| Body | `Offline evidence keeps its last-sync time. A failed attempt keeps its cause. Retry appends a new attempt to the same stage instead of rewriting history.` |
| Offline line | `Offline · showing evidence checked at 14:32 UTC` |
| Failure line | `Attempt 1 failed before any regional write` |
| Failure reason | `The sample region-readiness service did not respond before the fixture timeout.` |
| Retry action | `Retry readiness check` |
| Retry line | `Attempt 2 is running. Attempt 1 remains available.` |
| Retry success | `Attempt 2 completed. Approval is still required.` |

The section is one continued trace with attempts branching from the failed stage. Do not render three feature cards for Offline, Failure, and Retry.

## Section 6 — Provenance ledger

Node: `nacre.provenance`.

### Exact copy

| Slot | Content |
|---|---|
| Eyebrow | `Evidence lineage` |
| Headline | `Every claim points back to a record.` |
| Body | `Each sample item carries its fixture source, recorded time, freshness, and relationship to the pending consequence. Missing evidence stays missing; it is never converted into a pass.` |
| Missing state | `Evidence unavailable` |
| Stale state | `Evidence changed after this decision was requested` |
| Primary action | `Open evidence record` |

The ledger uses a ruled table at wide widths and semantic definition lists at narrow widths. It has no pie chart, score ring, synthetic risk meter, or decorative graph.

## Section 7 — Documentation handoff

Node: `nacre.documentation`; anchor: `#documentation`.

### Exact copy

| Slot | Content |
|---|---|
| Eyebrow | `Continue the trace` |
| Headline | `Inspect the run. Then inspect the source.` |
| Body | `Read how the sample states, evidence records, approval boundary, and retry history are represented.` |
| Primary action | `Open documentation` |
| Secondary action | `View source` |
| Fiction disclosure | `Nacre is a fictional product system built with deterministic sample data.` |

There is no pricing, trial, signup, email capture, sales form, or fake waitlist.

## Content data contract

The implementation may express this model in repository-native types, but it must preserve these fields and enums rather than adding a parallel product schema.

```ts
type RunState =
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

type EvidenceFreshness = "fresh" | "stale" | "unavailable";

type TraceStage = {
  id: string;
  sequence: number;
  label: string;
  purpose: string;
  state: "pending" | "active" | "complete" | "failed" | "skipped" | "blocked";
  actor?: string;
  recordedAt?: string;
  attempt: number;
  evidenceIds: string[];
};

type EvidenceRecord = {
  id: string;
  type: "evaluation" | "safety" | "diff" | "readiness" | "decision";
  title: string;
  source: string;
  recordedAt?: string;
  freshness: EvidenceFreshness;
  outcome?: string;
  unavailableReason?: string;
};

type ApprovalRecord = {
  id: string;
  status: "awaiting" | "submitting" | "approved" | "rejected" | "expired" | "denied";
  consequence: string;
  requestedAt: string;
  evidenceIds: string[];
  decisionRole: string;
  decidedAt?: string;
  reason?: string;
};

type RunFixture = {
  id: string;
  sample: true;
  task: string;
  state: RunState;
  connection: "online" | "offline" | "reconnecting";
  lastSyncedAt: string;
  ownerRole: string;
  stages: TraceStage[];
  evidence: EvidenceRecord[];
  approval?: ApprovalRecord;
};
```

## Complete state and recovery matrix

| State | Trigger | Visible treatment and exact status copy | Available action | Preserved context | Announcement |
|---|---|---|---|---|---|
| Empty | No run selected | Reserved specimen with `No sample run selected` | `Load sample run` | Page position and method content | On explicit load only |
| Preparing | Fixture requested, evidence not ready | Stable trace skeleton; `Preparing sample evidence…` | `Cancel loading` | Run ID and task | Announce start once |
| Active | A stage is executing | Active diamond and stage detail; `Stage 3 of 6 is running` | `Pause sample run`, inspect prior evidence | Completed stages and evidence | Announce active stage change |
| Paused | User pauses or gate holds | Blue pause symbol; `Run paused before the next action` | `Resume sample run` | All stages, attempts, and evidence | Announce pause once |
| Awaiting approval | Evidence is ready and consequence is blocked | Gate bracket; `Approval required` | `Review approval` | Complete evidence and consequence | Announce approval requirement |
| Approval submitting | Confirmation submitted | Actions disabled in place; `Recording approval…` | `Cancel` only while request remains cancelable | Confirmation text and evidence | Announce busy state once |
| Approved | Decision recorded, next stage not begun | Open gate; `Canary approved. Promotion has not started yet.` | `Return to run` | Decision, approver role, time, evidence | Announce approval, not completion |
| Rejected | Reviewer provides reason | Closed coral gate; `Canary rejected. The run remains stopped and the evidence is preserved.` | `Review rejection` | Reason, decision, all evidence | Announce rejection and preservation |
| Approval expired | Evidence changed after request | Broken gate marker; `This approval expired after the run evidence changed.` | `Review new evidence` | Prior request and changed evidence | Move focus to summary after submit response |
| Permission denied | Role cannot decide | Neutral locked gate; `You can inspect this approval, but your sample role cannot decide it.` | `Return to run` | Evidence and consequence | Error summary after explicit action |
| Offline cached | Connectivity lost after evidence loads | Amber edge rule; `Offline · showing evidence checked at 14:32 UTC` | `Inspect cached evidence` | Last complete evidence and last-sync time | Announce connection loss once |
| Reconnecting | Network returns | Inline progress; `Reconnecting without changing the run…` | `Keep working offline` | Cached evidence and open disclosure | Announce only if over two seconds |
| Failed retryable | Stage fails before consequence | Cross node and retained attempt; `Attempt 1 failed before any regional write` | `Retry readiness check` | Failure cause, prior evidence, stage order | Focus failure summary after submitted action |
| Retrying | User starts a second attempt | New linked branch; `Attempt 2 is running. Attempt 1 remains available.` | `Cancel retry` | Both attempts and prior evidence | Announce retry start |
| Failed final | Retry policy exhausted | Terminal cross; `The readiness check could not complete. No regional write occurred.` | `Export sample evidence`, `Keep run paused` | All attempts, logs, evidence | Error summary after completion |
| Completed | Promotion record confirms terminal success | Terminal bar after stage 6; `Run complete · sample canary recorded in three regions` | `Review complete trace` | Full trace and approval record | Announce terminal completion |
| Canceled | User cancels before consequence | Terminal stop mark; `Run canceled. No regional write occurred.` | `Review preserved evidence` | Completed stages and cancellation record | Announce cancellation |
| Evidence stale | Any underlying record changes | Stale label on record and approval; `Evidence changed after this decision was requested` | `Review changed evidence` | Prior value and timestamp | Announce affected record count |
| Evidence unavailable | Record cannot load or never existed | Named gap in trace; `Evidence unavailable` plus reason | `Retry evidence`, when valid | Stage position and source name | Error attached to disclosure |

Rules:

- `Approved` cannot transition directly to `Completed`; it transitions to active stage 6 first.
- Offline mode cannot accept or simulate approval. Approval controls are disabled with explanatory text, while cached evidence remains readable.
- Retry creates attempt `n+1` and never mutates or removes attempt `n`.
- Canceling loading or retry preserves all records that were committed before cancellation.
- State controls are explicitly labeled `Sample state`; changing them never implies a live backend action.

## Content acceptance checks

- The visitor can state the product job after the hero and identify the consequence before opening approval.
- Every state names what is happening, what remains preserved, and the valid next action.
- `Approved`, `Active promotion`, and `Completed` use different words, symbols, and positions.
- All fictional counts and records remain inside a visible `Sample run` boundary.
- No content requires a customer claim, production backend, or hidden context to be credible.
- Long and unavailable evidence do not collapse the trace or convert missing information into success.

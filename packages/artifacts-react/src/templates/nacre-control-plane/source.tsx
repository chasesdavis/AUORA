"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type HTMLAttributes,
  type MouseEvent,
  type RefObject,
} from "react";
import {
  defaultNacreContent,
  // AUORA_APPROVAL_QUEUE_PATCH_START: queue-imports
  defaultNacreApprovalQueue,
  nacreApprovalQueueNodeIds,
  nacreSourceRanges,
  nextNacreApprovalQueueState,
  // AUORA_APPROVAL_QUEUE_PATCH_END: queue-imports
  nacreStateOptions,
  nacreStatePresentations,
  resolveNacreStages,
  // AUORA_APPROVAL_QUEUE_PATCH_START: queue-type-imports
  type NacreApprovalQueueItem,
  type NacreApprovalQueueState,
  // AUORA_APPROVAL_QUEUE_PATCH_END: queue-type-imports
  type NacreContent,
  type NacreEvidenceRecord,
  type NacreRunState,
  type NacreStageView,
// AUORA_APPROVAL_QUEUE_PATCH_START: extensionless-fixture-import
} from "./fixture";
// AUORA_APPROVAL_QUEUE_PATCH_END: extensionless-fixture-import
import "./styles.css";

export interface NacreControlPlaneProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "content"> {
  content?: NacreContent;
  embedded?: boolean;
  // AUORA_APPROVAL_QUEUE_PATCH_START: queue-public-state
  initialApprovalQueueState?: NacreApprovalQueueState;
  // AUORA_APPROVAL_QUEUE_PATCH_END: queue-public-state
  initialState?: NacreRunState;
  showStateControl?: boolean;
}

interface RunSpecimenProps {
  content: NacreContent;
  // AUORA_APPROVAL_QUEUE_PATCH_START: queue-run-state
  initialApprovalQueueState: NacreApprovalQueueState;
  // AUORA_APPROVAL_QUEUE_PATCH_END: queue-run-state
  runState: NacreRunState;
  showStateControl: boolean;
  onStateChange: (state: NacreRunState, focusStatus?: boolean) => void;
  announcement: string;
  setAnnouncement: (announcement: string) => void;
  runRef: RefObject<HTMLElement | null>;
  idPrefix: string;
}

interface ApprovalGateProps {
  content: NacreContent;
  runState: NacreRunState;
  onStateChange: (state: NacreRunState, focusStatus?: boolean) => void;
  setAnnouncement: (announcement: string) => void;
  idPrefix: string;
}

function isApprovalResolved(state: NacreRunState): boolean {
  return state === "approved" || state === "completed";
}

function isApprovalUnavailable(state: NacreRunState): boolean {
  return state === "offline-cached" || state === "permission-denied" || state === "approval-expired";
}

function NacreEvidenceLeaf({
  records,
  panelId,
  labelledBy,
  stale,
}: {
  records: readonly NacreEvidenceRecord[];
  panelId: string;
  labelledBy: string;
  stale: boolean;
}) {
  return (
    <div
      className="nacreControlPlane__evidenceLeaf"
      id={panelId}
      role="region"
      aria-labelledby={labelledBy}
      data-auora-node={`nacre.evidence.${records.map((record) => record.id).join("-").toLowerCase()}`}
    >
      <div className="nacreControlPlane__evidenceLeafHeader">
        <span>{stale ? "Cached sample evidence" : "Sample evidence"}</span>
        <span>{records.length} attached</span>
      </div>
      <dl>
        {records.map((record) => (
          <div key={record.id} data-auora-node={`nacre.evidence.${record.id.toLowerCase()}`}>
            <dt>
              <span>{record.id}</span>
              {record.title}
            </dt>
            <dd>
              <strong>{stale ? "Stale · review before deciding" : record.outcome}</strong>
              <span>{record.detail}</span>
              <span className="nacreControlPlane__evidenceMeta">
                {record.source} · {record.recordedAt}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function NacreApprovalGate({ content, runState, onStateChange, setAnnouncement, idPrefix }: ApprovalGateProps) {
  const [panelOpen, setPanelOpen] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const approvalTimerRef = useRef<number | null>(null);
  const panelId = `${idPrefix}-approval-review`;
  const rejectId = `${idPrefix}-rejection-reason`;
  const ready = runState === "awaiting-approval";
  const submitting = runState === "approval-submitting";
  const resolved = isApprovalResolved(runState);
  const unavailable = isApprovalUnavailable(runState);

  useEffect(() => {
    if (!ready) {
      setPanelOpen(false);
      setRejecting(false);
      setReason("");
    }
  }, [ready]);

  useEffect(() => {
    if (runState !== "approval-submitting" && approvalTimerRef.current !== null) {
      window.clearTimeout(approvalTimerRef.current);
      approvalTimerRef.current = null;
    }
  }, [runState]);

  useEffect(
    () => () => {
      if (approvalTimerRef.current !== null) window.clearTimeout(approvalTimerRef.current);
    },
    [],
  );

  function approve() {
    onStateChange("approval-submitting");
    setAnnouncement("Recording sample approval. The consequence and evidence remain visible.");
    approvalTimerRef.current = window.setTimeout(() => {
      approvalTimerRef.current = null;
      onStateChange("approved", true);
      setAnnouncement("The sample canary is approved. Promotion has not started and the run is not complete.");
    }, 900);
  }

  function cancelApprovalRecording() {
    if (approvalTimerRef.current !== null) window.clearTimeout(approvalTimerRef.current);
    approvalTimerRef.current = null;
    onStateChange("awaiting-approval", true);
    setAnnouncement("Approval recording canceled. The run still awaits a decision.");
  }

  function reject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!reason.trim()) return;
    onStateChange("rejected", true);
    setAnnouncement("The sample canary was rejected. The reason and all evidence remain preserved.");
  }

  return (
    <section
      className="nacreControlPlane__approvalGate"
      aria-label="Sample approval decision"
      data-approval-state={runState}
      data-auora-node="nacre.approval"
    >
      <div className="nacreControlPlane__gateBracket" aria-hidden="true">
        <span />
        <span />
      </div>

      <div className="nacreControlPlane__gateCopy">
        <p className="nacreControlPlane__utility">{content.approval.eyebrow}</p>
        <h4 id={`${idPrefix}-approval-title`}>Review this sample consequence</h4>
        <p>{content.approval.body}</p>
      </div>

      <div className="nacreControlPlane__gateDecision">
        <span className="nacreControlPlane__decisionLabel">{content.approval.consequenceLabel}</span>
        <p>{content.run.consequence}</p>

        {resolved ? (
          <p className="nacreControlPlane__decisionResult" data-tone="positive">
            Canary approved. Promotion has not started yet.
          </p>
        ) : null}

        {runState === "rejected" ? (
          <p className="nacreControlPlane__decisionResult" data-tone="critical">
            Canary rejected. The run remains stopped and the evidence is preserved.
          </p>
        ) : null}

        {runState === "approval-expired" ? (
          <p className="nacreControlPlane__decisionResult" data-tone="critical">
            This approval expired after the run evidence changed.
          </p>
        ) : null}

        {runState === "permission-denied" ? (
          <p className="nacreControlPlane__decisionResult">
            You can inspect this approval, but your sample role cannot decide it.
          </p>
        ) : null}

        {runState === "offline-cached" ? (
          <p className="nacreControlPlane__decisionResult" data-tone="attention">
            Decision controls are unavailable offline. Cached evidence remains readable.
          </p>
        ) : null}

        {submitting ? (
          <div>
            <p className="nacreControlPlane__decisionResult">Recording approval. The consequence and attached evidence remain visible.</p>
            <button className="nacreControlPlane__textButton" type="button" onClick={cancelApprovalRecording}>
              Cancel recording
            </button>
          </div>
        ) : null}

        {ready && !panelOpen ? (
          <button
            className="nacreControlPlane__button nacreControlPlane__button--primary"
            type="button"
            onClick={() => setPanelOpen(true)}
            aria-expanded="false"
            aria-controls={panelId}
          >
            {content.approval.reviewAction}
          </button>
        ) : null}

        {unavailable ? <span className="nacreControlPlane__controlNote">Review the named state before continuing.</span> : null}
        {!ready && !resolved && !unavailable && !submitting && runState !== "rejected" ? (
          <span className="nacreControlPlane__controlNote">Approval opens only after the evidence review completes.</span>
        ) : null}
      </div>

      {panelOpen && ready ? (
        <div className="nacreControlPlane__approvalReview" id={panelId}>
          <div>
            <p className="nacreControlPlane__utility">Decision record</p>
            <h5>Approve this sample consequence?</h5>
            <p>This records approval for the 10% canary only. It does not mark the run complete.</p>
          </div>

          {!rejecting ? (
            <div className="nacreControlPlane__approvalActions">
              <button className="nacreControlPlane__button nacreControlPlane__button--primary" type="button" onClick={approve}>
                {content.approval.approveAction}
              </button>
              <button className="nacreControlPlane__button" type="button" onClick={() => setRejecting(true)}>
                {content.approval.rejectAction}
              </button>
              <button className="nacreControlPlane__textButton" type="button" onClick={() => setPanelOpen(false)}>
                Keep awaiting approval
              </button>
            </div>
          ) : (
            <form className="nacreControlPlane__rejectForm" onSubmit={reject}>
              <label htmlFor={rejectId}>Reason for rejection</label>
              <textarea
                id={rejectId}
                required
                rows={4}
                value={reason}
                onChange={(event) => setReason(event.currentTarget.value)}
                placeholder="Name the evidence or consequence that must change."
              />
              <div className="nacreControlPlane__approvalActions">
                <button className="nacreControlPlane__button nacreControlPlane__button--critical" type="submit">
                  Confirm rejection
                </button>
                <button className="nacreControlPlane__textButton" type="button" onClick={() => setRejecting(false)}>
                  Return to approval
                </button>
              </div>
            </form>
          )}
        </div>
      ) : null}
    </section>
  );
}

// AUORA_APPROVAL_QUEUE_PATCH_START: queue-component
function nacreSourceAttributes(key: keyof typeof nacreSourceRanges) {
  const range = nacreSourceRanges[key];
  return {
    "data-auora-source-path": "source.tsx",
    "data-auora-source-start-line": range.startLine,
    "data-auora-source-start-column": range.startColumn,
    "data-auora-source-end-line": range.endLine,
    "data-auora-source-end-column": range.endColumn,
  } as const;
}

function NacreQueueDisclosureIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M3.25 5.75 8 10.25l4.75-4.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
      {expanded ? <path d="M3.25 10.25 8 5.75l4.75 4.5" fill="none" stroke="currentColor" strokeWidth="1.25" /> : null}
    </svg>
  );
}

function formatQueueStatus(status: NacreApprovalQueueItem["status"]): string {
  return status === "evidence-changed" ? "Evidence changed" : "Awaiting review";
}

function NacreApprovalQueue({
  idPrefix,
  initialState,
}: {
  idPrefix: string;
  initialState: NacreApprovalQueueState;
}) {
  const [queueState, setQueueState] = useState<NacreApprovalQueueState>(initialState);
  const [loadingOutcome, setLoadingOutcome] = useState<"empty" | "ready">("ready");
  const [expanded, setExpanded] = useState(false);
  const [openItemId, setOpenItemId] = useState<NacreApprovalQueueItem["id"] | null>(null);
  const openerRefs = useRef<Partial<Record<NacreApprovalQueueItem["id"], HTMLButtonElement | null>>>({});
  const listId = `${idPrefix}-approval-queue-list`;

  useEffect(() => {
    const scenarioState = document.documentElement.dataset.auoraState === "queue-recovery" ? "error" : initialState;
    setQueueState(scenarioState);
    if (scenarioState !== "ready") setExpanded(true);
  }, [initialState]);

  useEffect(() => {
    function openApprovals(event: Event) {
      if (!(event instanceof CustomEvent) || event.detail?.idPrefix !== idPrefix) return;
      setExpanded(true);
      const heading = document.getElementById("approvals");
      heading?.scrollIntoView({ behavior: "auto", block: "center" });
      heading?.focus({ preventScroll: true });
    }

    window.addEventListener("nacre:open-approvals", openApprovals);
    return () => window.removeEventListener("nacre:open-approvals", openApprovals);
  }, [idPrefix]);

  function retryQueue() {
    setLoadingOutcome("empty");
    setQueueState((state) => nextNacreApprovalQueueState(state, "retry"));
    setExpanded(true);
  }

  function refreshQueue() {
    setLoadingOutcome("ready");
    setQueueState((state) => nextNacreApprovalQueueState(state, "load"));
  }

  function completeQueueLoad() {
    setQueueState((state) => nextNacreApprovalQueueState(state, loadingOutcome === "empty" ? "clear" : "resolve"));
  }

  function closeDetail(itemId: NacreApprovalQueueItem["id"]) {
    setOpenItemId(null);
    openerRefs.current[itemId]?.focus({ preventScroll: true });
  }

  return (
    <section
      {...nacreSourceAttributes("queue")}
      className="nacreControlPlane__approvalQueue"
      aria-labelledby="approvals"
      aria-busy={queueState === "loading"}
      data-queue-state={queueState}
      data-expanded={expanded || undefined}
      data-auora-node={nacreApprovalQueueNodeIds.root}
      data-auora-token-custom-nacre-ink-850="ink-850"
    >
      <div className="nacreControlPlane__queueSummary">
        <div>
          <span className="nacreControlPlane__utility">Cross-run decision boundary</span>
          <h3
            {...nacreSourceAttributes("queueSummary")}
            id="approvals"
            tabIndex={-1}
            data-auora-node={nacreApprovalQueueNodeIds.summary}
          >
            {defaultNacreApprovalQueue.title}
          </h3>
        </div>
        <p>{queueState === "ready" ? defaultNacreApprovalQueue.summary : "The current run remains unchanged"}</p>
        <button
          {...nacreSourceAttributes("queueToggle")}
          className="nacreControlPlane__queueDisclosure"
          type="button"
          data-auora-node={nacreApprovalQueueNodeIds.toggle}
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded((value) => !value)}
        >
          <span>{expanded ? "Collapse queue" : "Review queue"}</span>
          <NacreQueueDisclosureIcon expanded={expanded} />
        </button>
      </div>

      {expanded ? (
        <div className="nacreControlPlane__queueBody" id={listId}>
          {queueState === "ready" ? (
            <ol
              {...nacreSourceAttributes("queueList")}
              className="nacreControlPlane__queueList"
              aria-label="Sample approvals across runs"
              data-auora-node={nacreApprovalQueueNodeIds.list}
            >
              {defaultNacreApprovalQueue.items.map((item, index) => {
                const detailOpen = openItemId === item.id;
                const openerId = `${idPrefix}-${item.id.toLowerCase()}-opener`;
                const detailId = `${idPrefix}-${item.id.toLowerCase()}-detail`;

                return (
                  <li key={item.id} data-queue-status={item.status}>
                    <button
                      {...nacreSourceAttributes("queueItem")}
                      className="nacreControlPlane__queueItem"
                      id={openerId}
                      data-auora-node={nacreApprovalQueueNodeIds.item(item.id)}
                      ref={(node) => {
                        openerRefs.current[item.id] = node;
                      }}
                      type="button"
                      aria-expanded={detailOpen}
                      aria-controls={detailId}
                      onClick={() => setOpenItemId(detailOpen ? null : item.id)}
                    >
                      <span className="nacreControlPlane__queueIndex">{String(index + 1).padStart(2, "0")}</span>
                      <span className="nacreControlPlane__queueIdentity">
                        <strong>{item.id}</strong>
                        <span>{item.runId}</span>
                      </span>
                      <span className="nacreControlPlane__queueTask">
                        <strong>{item.task}</strong>
                        <span>{item.consequence}</span>
                      </span>
                      <span className="nacreControlPlane__queueStatus">{formatQueueStatus(item.status)}</span>
                    </button>

                    {detailOpen ? (
                      <div
                        {...nacreSourceAttributes("queueDetail")}
                        className="nacreControlPlane__queueDetail"
                        id={detailId}
                        role="region"
                        aria-labelledby={openerId}
                        data-auora-node={nacreApprovalQueueNodeIds.detail(item.id)}
                      >
                        <div>
                          <span>{item.id} · {item.runId}</span>
                          <p><strong>{item.task}</strong>. {item.consequence}.</p>
                        </div>
                        <dl>
                          <div>
                            <dt>Requested by</dt>
                            <dd>{item.requestedBy}</dd>
                          </div>
                          <div>
                            <dt>Requested</dt>
                            <dd>{item.requestedAt}</dd>
                          </div>
                          <div>
                            <dt>Evidence</dt>
                            <dd>{item.evidence}</dd>
                          </div>
                        </dl>
                        <button
                          {...nacreSourceAttributes("queueClose")}
                          className="nacreControlPlane__queueClose"
                          type="button"
                          data-auora-node={nacreApprovalQueueNodeIds.close(item.id)}
                          onClick={() => closeDetail(item.id)}
                        >
                          Close detail
                        </button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          ) : (
            <div
              {...nacreSourceAttributes("queueRecovery")}
              className="nacreControlPlane__queueRecovery"
              role={queueState === "error" ? "alert" : "status"}
              data-auora-node={nacreApprovalQueueNodeIds[queueState]}
            >
              <div>
                <strong>
                  {queueState === "loading"
                    ? defaultNacreApprovalQueue.loading
                    : queueState === "empty"
                      ? defaultNacreApprovalQueue.empty
                      : defaultNacreApprovalQueue.error}
                </strong>
                <span>NAC-0421 and its recorded trace remain available above and below this queue.</span>
              </div>
              {queueState === "loading" ? (
                <button
                  {...nacreSourceAttributes("queueLoadingComplete")}
                  type="button"
                  data-auora-node={
                    loadingOutcome === "empty" ? nacreApprovalQueueNodeIds.loadingComplete : nacreApprovalQueueNodeIds.loadingShow
                  }
                  onClick={completeQueueLoad}
                >
                  {loadingOutcome === "empty" ? "Complete queue request" : "Show sample approvals"}
                </button>
              ) : null}
              {queueState === "empty" ? (
                <button
                  {...nacreSourceAttributes("queueEmptyRefresh")}
                  type="button"
                  data-auora-node={nacreApprovalQueueNodeIds.emptyRefresh}
                  onClick={refreshQueue}
                >
                  Refresh queue
                </button>
              ) : null}
              {queueState === "error" ? (
                <button
                  {...nacreSourceAttributes("queueRetry")}
                  type="button"
                  data-auora-node={nacreApprovalQueueNodeIds.retry}
                  onClick={retryQueue}
                >
                  {defaultNacreApprovalQueue.retryAction}
                </button>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </section>
  );
}
// AUORA_APPROVAL_QUEUE_PATCH_END: queue-component

function NacreRunSpecimen({
  content,
  // AUORA_APPROVAL_QUEUE_PATCH_START: queue-run-destructure
  initialApprovalQueueState,
  // AUORA_APPROVAL_QUEUE_PATCH_END: queue-run-destructure
  runState,
  showStateControl,
  onStateChange,
  announcement,
  setAnnouncement,
  runRef,
  idPrefix,
}: RunSpecimenProps) {
  const [openStageId, setOpenStageId] = useState<string | null>("evidence");
  const stages = resolveNacreStages(runState, content.stages);
  const presentation = nacreStatePresentations[runState];
  const empty = runState === "empty";
  const offline = runState === "offline-cached";

  useEffect(() => {
    if (runState === "empty") setOpenStageId(null);
  }, [runState]);

  function chooseState(nextState: NacreRunState) {
    onStateChange(nextState);
    setAnnouncement(nacreStatePresentations[nextState].announcement);
  }

  function retry() {
    onStateChange("retrying", true);
    setAnnouncement("Attempt 2 is running. Attempt 1 remains available.");
  }

  function completeRetry() {
    onStateChange("awaiting-approval", true);
    setAnnouncement("Attempt 2 completed. Approval is still required.");
  }

  return (
    <article
      {...nacreSourceAttributes("run")}
      className="nacreControlPlane__run"
      id="nacre-run"
      ref={runRef}
      tabIndex={-1}
      aria-labelledby={`${idPrefix}-run-title`}
      aria-busy={runState === "preparing" || runState === "approval-submitting" || runState === "retrying"}
      data-run-state={runState}
      data-auora-node="nacre.run"
    >
      <header className="nacreControlPlane__runHeader">
        <div>
          <span className="nacreControlPlane__sampleLabel">Sample run</span>
          <h2 id={`${idPrefix}-run-title`}>{content.run.id}</h2>
        </div>
        {showStateControl ? (
          <label className="nacreControlPlane__stateControl">
            <span>Sample state</span>
            <select value={runState} onChange={(event) => chooseState(event.currentTarget.value as NacreRunState)}>
              {nacreStateOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </header>

      <div
        className="nacreControlPlane__runStatus"
        data-tone={presentation.tone}
        tabIndex={-1}
        aria-labelledby={`${idPrefix}-state-label`}
      >
        <span className="nacreControlPlane__stateShape" aria-hidden="true" />
        <div>
          <strong id={`${idPrefix}-state-label`}>{presentation.label}</strong>
          <span>{presentation.summary}</span>
        </div>
      </div>

      <p className="nacreControlPlane__liveRegion" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>

      {offline ? (
        <div className="nacreControlPlane__connectionNotice" role="status" data-auora-node="nacre.connection.offline">
          <strong>Offline</strong>
          <span>Showing evidence last checked {content.run.lastSyncedAt}. Decisions are disabled.</span>
        </div>
      ) : null}

      {runState === "reconnecting" ? (
        <div className="nacreControlPlane__connectionNotice" role="status" data-auora-node="nacre.connection.reconnecting">
          <strong>Reconnecting</strong>
          <span>Cached evidence remains readable. The run state is unchanged.</span>
        </div>
      ) : null}

      <dl className="nacreControlPlane__runSummary">
        <div>
          <dt>Task</dt>
          <dd>{content.run.task}</dd>
        </div>
        <div>
          <dt>Current stage</dt>
          <dd>{content.run.currentStage}</dd>
        </div>
        <div>
          <dt>Evidence</dt>
          <dd>{content.run.evidenceSummary}</dd>
        </div>
        <div>
          <dt>Decision role</dt>
          <dd>{content.run.ownerRole}</dd>
        </div>
      </dl>

      {/* AUORA_APPROVAL_QUEUE_PATCH_START: queue-mount */}
      <NacreApprovalQueue idPrefix={idPrefix} initialState={initialApprovalQueueState} />
      {/* AUORA_APPROVAL_QUEUE_PATCH_END: queue-mount */}

      {empty ? (
        <div className="nacreControlPlane__emptyTrace">
          <p>No stages have been recorded for this sample run.</p>
          <button className="nacreControlPlane__button nacreControlPlane__button--primary" type="button" onClick={() => chooseState("preparing")}>
            Load sample run
          </button>
        </div>
      ) : (
        <ol className="nacreControlPlane__trace" aria-label="Sample run trace">
          {stages.map((stage) => {
            const evidenceRecords = stage.evidenceIds
              .map((evidenceId) => content.evidence.find((record) => record.id === evidenceId))
              .filter((record): record is NacreEvidenceRecord => Boolean(record));
            const evidenceOpen = openStageId === stage.id;
            const buttonId = `${idPrefix}-${stage.id}-evidence-button`;
            const panelId = `${idPrefix}-${stage.id}-evidence-panel`;

            return (
              <li
                key={stage.id}
                {...nacreSourceAttributes("trace")}
                className={stage.id === "approval" ? "nacreControlPlane__traceStage nacreControlPlane__traceStage--approval" : "nacreControlPlane__traceStage"}
                data-stage-state={stage.visualState}
                data-auora-node={stage.nodeId}
              >
                <span className="nacreControlPlane__traceNode" aria-hidden="true" />
                <div className="nacreControlPlane__stageBody">
                  <div className="nacreControlPlane__stageHeader">
                    <span className="nacreControlPlane__stageIndex">{String(stage.sequence).padStart(2, "0")}</span>
                    <div>
                      <h3>{stage.label}</h3>
                      <p>{stage.purpose}</p>
                    </div>
                    <span className="nacreControlPlane__stageStatus">{stage.status}</span>
                  </div>

                  <dl className="nacreControlPlane__stageMeta">
                    <div>
                      <dt>Actor</dt>
                      <dd>{stage.actor}</dd>
                    </div>
                    <div>
                      <dt>Recorded</dt>
                      <dd>{stage.recordedAt}</dd>
                    </div>
                    <div>
                      <dt>Attempt</dt>
                      <dd>{stage.attempt}</dd>
                    </div>
                    <div>
                      <dt>Evidence</dt>
                      <dd>{evidenceRecords.length}</dd>
                    </div>
                  </dl>

                  {evidenceRecords.length ? (
                    <button
                      className="nacreControlPlane__evidenceToggle"
                      id={buttonId}
                      type="button"
                      aria-expanded={evidenceOpen}
                      aria-controls={panelId}
                      onClick={() => setOpenStageId(evidenceOpen ? null : stage.id)}
                    >
                      {evidenceOpen ? "Hide attached evidence" : `Inspect attached evidence (${evidenceRecords.length})`}
                    </button>
                  ) : (
                    <p className="nacreControlPlane__noEvidence">No evidence is attached to this stage.</p>
                  )}

                  {evidenceOpen && evidenceRecords.length ? (
                    <NacreEvidenceLeaf
                      records={evidenceRecords}
                      panelId={panelId}
                      labelledBy={buttonId}
                      stale={offline || runState === "approval-expired"}
                    />
                  ) : null}

                  {stage.id === "evidence" && (runState === "failed-retryable" || runState === "retrying" || runState === "failed-final") ? (
                    <div className="nacreControlPlane__retryBranch" data-auora-node="nacre.retry">
                      <div>
                        <span>Attempt 1</span>
                        <strong>Failed before any regional write</strong>
                        <p>The sample region-readiness service did not respond before the fixture timeout.</p>
                      </div>
                      {runState === "retrying" ? (
                        <div>
                          <span>Attempt 2</span>
                          <strong>Readiness check running</strong>
                          <p>Attempt 1 remains attached while this sample attempt records.</p>
                        </div>
                      ) : null}
                      {runState === "failed-retryable" ? (
                        <button className="nacreControlPlane__button" type="button" onClick={retry}>
                          Retry readiness check
                        </button>
                      ) : null}
                      {runState === "retrying" ? (
                        <button className="nacreControlPlane__button" type="button" onClick={completeRetry}>
                          Record retry result
                        </button>
                      ) : null}
                      {runState === "failed-final" ? <p>Retries are exhausted. Keep the run paused or export its sample evidence.</p> : null}
                    </div>
                  ) : null}

                  {stage.id === "approval" ? (
                    <NacreApprovalGate
                      content={content}
                      runState={runState}
                      onStateChange={onStateChange}
                      setAnnouncement={setAnnouncement}
                      idPrefix={idPrefix}
                    />
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </article>
  );
}

export const NacreControlPlane = forwardRef<HTMLDivElement, NacreControlPlaneProps>(function NacreControlPlane(
  {
    className,
    content = defaultNacreContent,
    embedded = false,
    // AUORA_APPROVAL_QUEUE_PATCH_START: queue-root-default
    initialApprovalQueueState = "ready",
    // AUORA_APPROVAL_QUEUE_PATCH_END: queue-root-default
    initialState = "awaiting-approval",
    showStateControl = true,
    ...rootProps
  },
  ref,
) {
  const reactId = useId().replace(/:/g, "");
  const idPrefix = `nacre-${reactId}`;
  const navId = `${idPrefix}-navigation`;
  const [navOpen, setNavOpen] = useState(false);
  const [runState, setRunState] = useState<NacreRunState>(initialState);
  const [announcement, setAnnouncement] = useState(nacreStatePresentations[initialState].announcement);
  const runRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setRunState(initialState);
    setAnnouncement(nacreStatePresentations[initialState].announcement);
  }, [initialState]);

  function changeState(nextState: NacreRunState, focusStatus = false) {
    setRunState(nextState);
    setAnnouncement(nacreStatePresentations[nextState].announcement);
    if (focusStatus) {
      window.requestAnimationFrame(() => {
        runRef.current?.querySelector<HTMLElement>(".nacreControlPlane__runStatus")?.focus();
      });
    }
  }

  function focusRun(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    runRef.current?.scrollIntoView({ block: "start" });
    runRef.current?.focus({ preventScroll: true });
  }

  // AUORA_APPROVAL_QUEUE_PATCH_START: queue-navigation-focus
  function focusApprovalQueue(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    setNavOpen(false);
    window.dispatchEvent(new CustomEvent("nacre:open-approvals", { detail: { idPrefix } }));
  }
  // AUORA_APPROVAL_QUEUE_PATCH_END: queue-navigation-focus

  const classes = ["nacreControlPlane", className].filter(Boolean).join(" ");
  const ProductContent = embedded ? "div" : "main";

  return (
    <div {...rootProps} ref={ref} className={classes} data-run-state={runState}>
      <a className="nacreControlPlane__skip" href="#product">
        Skip to product
      </a>

      <header {...nacreSourceAttributes("nav")} className="nacreControlPlane__siteHeader" data-auora-node="nacre.nav">
        <a className="nacreControlPlane__wordmark" href="#product" aria-label="Nacre product overview">
          <span className="nacreControlPlane__wordmarkMark" aria-hidden="true" />
          {content.productName}
        </a>

        <button
          className="nacreControlPlane__menuButton"
          type="button"
          aria-controls={navId}
          aria-expanded={navOpen}
          onClick={() => setNavOpen((open) => !open)}
        >
          <span>{navOpen ? "Close navigation" : "Open navigation"}</span>
          <span className="nacreControlPlane__menuLines" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>

        <nav className="nacreControlPlane__navigation" id={navId} aria-label="Product navigation" data-open={navOpen || undefined}>
          {/* AUORA_APPROVAL_QUEUE_PATCH_START: queue-navigation-link */}
          {content.navigation.map((item) => (
            <a
              {...(item.href === "#approvals" ? nacreSourceAttributes("navApprovals") : {})}
              key={item.href}
              href={item.href}
              data-auora-node={item.href === "#approvals" ? nacreApprovalQueueNodeIds.nav : undefined}
              onClick={item.href === "#approvals" ? focusApprovalQueue : () => setNavOpen(false)}
            >
              {item.label}
            </a>
          ))}
          {/* AUORA_APPROVAL_QUEUE_PATCH_END: queue-navigation-link */}
        </nav>

        <span className="nacreControlPlane__headerContext">Sample environment</span>
      </header>

      <ProductContent>
        <section
          className="nacreControlPlane__hero"
          id="product"
          tabIndex={-1}
          aria-labelledby={`${idPrefix}-title`}
          data-auora-node="nacre.hero"
        >
          <div className="nacreControlPlane__heroCopy">
            <p className="nacreControlPlane__eyebrow">{content.eyebrow}</p>
            <h1 id={`${idPrefix}-title`}>{content.headline}</h1>
            <p className="nacreControlPlane__heroSummary">{content.summary}</p>
            <div className="nacreControlPlane__heroActions">
              <a className="nacreControlPlane__button nacreControlPlane__button--primary" href={content.primaryAction.href} onClick={focusRun}>
                {content.primaryAction.label}
              </a>
              <a className="nacreControlPlane__button" href={content.secondaryAction.href}>
                {content.secondaryAction.label}
              </a>
            </div>
            <p className="nacreControlPlane__sampleDisclosure">{content.sampleDisclosure}</p>
          </div>

          <NacreRunSpecimen
            content={content}
            initialApprovalQueueState={initialApprovalQueueState}
            runState={runState}
            showStateControl={showStateControl}
            onStateChange={changeState}
            announcement={announcement}
            setAnnouncement={setAnnouncement}
            runRef={runRef}
            idPrefix={idPrefix}
          />
        </section>

        <section className="nacreControlPlane__method" id="method" aria-labelledby={`${idPrefix}-method-title`} data-auora-node="nacre.trace-method">
          <div className="nacreControlPlane__sectionLead">
            <p className="nacreControlPlane__eyebrow">{content.method.eyebrow}</p>
            <h2 id={`${idPrefix}-method-title`}>{content.method.headline}</h2>
            <p>{content.method.body}</p>
          </div>
          <ol className="nacreControlPlane__methodSequence">
            {content.stages.slice(0, 5).map((stage) => (
              <li key={stage.id}>
                <span>{String(stage.sequence).padStart(2, "0")}</span>
                <div>
                  <h3>{stage.label}</h3>
                  <p>{stage.purpose}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="nacreControlPlane__methodClosing">{content.method.closing}</p>
        </section>

        <section className="nacreControlPlane__review" id="evidence" aria-labelledby={`${idPrefix}-review-title`} data-auora-node="nacre.run-review">
          <div className="nacreControlPlane__sectionLead">
            <p className="nacreControlPlane__eyebrow">{content.review.eyebrow}</p>
            <h2 id={`${idPrefix}-review-title`}>{content.review.headline}</h2>
            <p>{content.review.body}</p>
          </div>
          <div className="nacreControlPlane__ledgerWrap">
            <table className="nacreControlPlane__ledger">
              <caption>Deterministic sample evidence for run {content.run.id}</caption>
              <thead>
                <tr>
                  <th scope="col">Record</th>
                  <th scope="col">Source</th>
                  <th scope="col">Recorded</th>
                  <th scope="col">Outcome</th>
                </tr>
              </thead>
              <tbody>
                {content.evidence.map((record) => (
                  <tr key={record.id} data-auora-node={`nacre.provenance.${record.id.toLowerCase()}`}>
                    <th scope="row">
                      <span>{record.id}</span>
                      {record.title}
                    </th>
                    <td data-label="Source">{record.source}</td>
                    <td data-label="Recorded">{record.recordedAt}</td>
                    <td data-label="Outcome">{record.outcome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="nacreControlPlane__boundary" aria-labelledby={`${idPrefix}-boundary-title`} data-auora-node="nacre.approval-boundary">
          <div className="nacreControlPlane__sectionLead">
            <p className="nacreControlPlane__eyebrow">{content.approval.eyebrow}</p>
            <h2 id={`${idPrefix}-boundary-title`}>{content.approval.headline}</h2>
            <p>{content.approval.body}</p>
          </div>
          <div className="nacreControlPlane__consequenceLeaf">
            <span>{content.approval.consequenceLabel}</span>
            <p>{content.run.consequence}</p>
            <dl>
              <div>
                <dt>Approval means</dt>
                <dd>Permission to begin the named sample canary.</dd>
              </div>
              <div>
                <dt>Approval does not mean</dt>
                <dd>The promotion ran, succeeded, or completed.</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="nacreControlPlane__recovery" aria-labelledby={`${idPrefix}-recovery-title`} data-auora-node="nacre.recovery">
          <div className="nacreControlPlane__sectionLead">
            <p className="nacreControlPlane__eyebrow">{content.recovery.eyebrow}</p>
            <h2 id={`${idPrefix}-recovery-title`}>{content.recovery.headline}</h2>
            <p>{content.recovery.body}</p>
          </div>
          <ol className="nacreControlPlane__recoveryTrace">
            {content.recovery.events.map((event, index) => (
              <li key={event.id} data-recovery-state={event.id}>
                <span className="nacreControlPlane__recoveryNode" aria-hidden="true" />
                <div>
                  <span className="nacreControlPlane__stageIndex">Attempt {index + 1}</span>
                  <h3>{event.label}</h3>
                  <strong>{event.status}</strong>
                  <p>{event.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="nacreControlPlane__provenance" aria-labelledby={`${idPrefix}-provenance-title`} data-auora-node="nacre.provenance">
          <div className="nacreControlPlane__sectionLead">
            <p className="nacreControlPlane__eyebrow">{content.provenance.eyebrow}</p>
            <h2 id={`${idPrefix}-provenance-title`}>{content.provenance.headline}</h2>
            <p>{content.provenance.body}</p>
          </div>
          <dl className="nacreControlPlane__provenanceRules">
            <div>
              <dt>Source</dt>
              <dd>Every item names the deterministic fixture that produced it.</dd>
            </div>
            <div>
              <dt>Freshness</dt>
              <dd>Offline and changed evidence retain absolute recorded times.</dd>
            </div>
            <div>
              <dt>Absence</dt>
              <dd>Missing evidence remains an explicit gap and never becomes a pass.</dd>
            </div>
          </dl>
        </section>

        <section
          className="nacreControlPlane__documentation"
          id="documentation"
          aria-labelledby={`${idPrefix}-documentation-title`}
          data-auora-node="nacre.documentation"
        >
          <p className="nacreControlPlane__eyebrow">{content.documentation.eyebrow}</p>
          <div>
            <h2 id={`${idPrefix}-documentation-title`}>{content.documentation.headline}</h2>
            <p>{content.documentation.body}</p>
          </div>
          <div className="nacreControlPlane__documentationActions">
            <a className="nacreControlPlane__button nacreControlPlane__button--primary" href={content.documentation.primaryAction.href}>
              {content.documentation.primaryAction.label}
            </a>
            <a className="nacreControlPlane__button" href={content.documentation.secondaryAction.href}>
              {content.documentation.secondaryAction.label}
            </a>
          </div>
          <p id="nacre-reference">{content.documentation.disclosure}</p>
          <p id="nacre-source">Source is packaged without external media or runtime data calls.</p>
        </section>
      </ProductContent>

      <footer className="nacreControlPlane__footer">
        <span>{content.productName}</span>
        <span>Fictional product · deterministic sample data</span>
        <a href="#product">Return to product</a>
      </footer>
    </div>
  );
});

// AUORA_APPROVAL_QUEUE_PATCH_START: extensionless-fixture-export
export type { NacreContent, NacreRunState } from "./fixture";
// AUORA_APPROVAL_QUEUE_PATCH_END: extensionless-fixture-export

"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useState,
  type CSSProperties,
  type HTMLAttributes,
} from "react";
import "./styles.css";

export type OfflineResumeStatus = "interrupted" | "checking" | "retry" | "recovering" | "success";
export type OfflineResumeOutcome = "success" | "retry";

export interface OfflineResumeProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  projectName?: string;
  fileName?: string;
  progress?: number;
  savedLabel?: string;
  status?: OfflineResumeStatus;
  defaultStatus?: OfflineResumeStatus;
  recoveryOutcome?: OfflineResumeOutcome;
  autoAdvance?: boolean;
  onReconnect?: () => void;
  onKeepOffline?: () => void;
  onStatusChange?: (status: OfflineResumeStatus) => void;
}

interface StatusCopy {
  network: string;
  eyebrow: string;
  title: string;
  detail: string;
  action: string;
}

const statusCopy: Record<OfflineResumeStatus, StatusCopy> = {
  interrupted: {
    network: "Offline",
    eyebrow: "Transfer interrupted",
    title: "Your progress is still here.",
    detail: "Reconnect when you are ready. The upload will resume from its last verified checkpoint.",
    action: "Reconnect & resume",
  },
  checking: {
    network: "Checking",
    eyebrow: "Connection check",
    title: "Looking for a stable route.",
    detail: "The local copy stays untouched while AUORA verifies the connection.",
    action: "Checking connection…",
  },
  retry: {
    network: "Retry needed",
    eyebrow: "No route found",
    title: "The local copy is safe.",
    detail: "Nothing was resent or removed. Try again now, or keep editing while offline.",
    action: "Retry connection",
  },
  recovering: {
    network: "Connected",
    eyebrow: "Recovery in progress",
    title: "Restoring from the checkpoint.",
    detail: "Only the remaining encrypted chunks are being transferred.",
    action: "Restoring upload…",
  },
  success: {
    network: "Synced",
    eyebrow: "Recovery complete",
    title: "The workspace has the full copy.",
    detail: "Local and remote checkpoints now match. It is safe to leave this screen.",
    action: "Upload complete",
  },
};

function checkpointState(status: OfflineResumeStatus, checkpoint: "connection" | "workspace") {
  if (checkpoint === "connection") {
    if (status === "success" || status === "recovering") return "done";
    if (status === "checking") return "current";
    return "blocked";
  }

  if (status === "success") return "done";
  if (status === "recovering") return "current";
  return "pending";
}

export const OfflineResume = forwardRef<HTMLElement, OfflineResumeProps>(function OfflineResume(
  {
    autoAdvance = true,
    className,
    defaultStatus = "interrupted",
    fileName = "north-span-capture.mov",
    onKeepOffline,
    onReconnect,
    onStatusChange,
    progress = 68,
    projectName = "Site survey / 03",
    recoveryOutcome = "success",
    savedLabel = "Saved locally 18 seconds ago",
    status: controlledStatus,
    style,
    ...sectionProps
  },
  ref,
) {
  const [internalStatus, setInternalStatus] = useState<OfflineResumeStatus>(defaultStatus);
  const status = controlledStatus ?? internalStatus;
  const titleId = useId();
  const progressId = useId();
  const boundedProgress = Math.min(99, Math.max(0, Math.round(progress)));
  const visibleProgress = status === "success" ? 100 : boundedProgress;
  const retainedChunks = Math.max(1, Math.round((boundedProgress / 100) * 20));
  const copy = statusCopy[status];
  const busy = status === "checking" || status === "recovering";
  const recoverable = status === "interrupted" || status === "retry";
  const classes = ["auoraOfflineResume", className].filter(Boolean).join(" ");

  const moveTo = useCallback((nextStatus: OfflineResumeStatus) => {
    if (controlledStatus === undefined) setInternalStatus(nextStatus);
    onStatusChange?.(nextStatus);
  }, [controlledStatus, onStatusChange]);

  useEffect(() => {
    if (controlledStatus !== undefined || !autoAdvance) return;
    const nextStatus = status === "checking"
      ? "recovering"
      : status === "recovering"
        ? recoveryOutcome
        : undefined;
    if (!nextStatus) return;

    const delay = status === "checking" ? 760 : 1120;
    const timer = window.setTimeout(() => moveTo(nextStatus), delay);
    return () => window.clearTimeout(timer);
  }, [autoAdvance, controlledStatus, moveTo, recoveryOutcome, status]);

  const handleReconnect = () => {
    if (!recoverable) return;
    onReconnect?.();
    moveTo("checking");
  };

  const sectionStyle = {
    ...style,
    "--auora-offline-progress": `${visibleProgress}%`,
  } as CSSProperties;

  return (
    <section
      {...sectionProps}
      ref={ref}
      className={classes}
      data-status={status}
      style={sectionStyle}
      aria-labelledby={titleId}
    >
      <header className="auoraOfflineResume__header">
        <span className="auoraOfflineResume__monogram" aria-hidden="true">
          <span />
        </span>
        <span className="auoraOfflineResume__project">
          <span className="auoraOfflineResume__utility">Field transfer</span>
          <strong>{projectName}</strong>
        </span>
        <span className="auoraOfflineResume__network" data-status={status}>
          <span aria-hidden="true" />
          {copy.network}
        </span>
      </header>

      <div className="auoraOfflineResume__body">
        <div className="auoraOfflineResume__payload" aria-describedby={progressId}>
          <span className="auoraOfflineResume__utility">Current payload</span>
          <div className="auoraOfflineResume__payloadLine">
            <strong>{fileName}</strong>
            <span>{visibleProgress}%</span>
          </div>
          <div
            className="auoraOfflineResume__progress"
            role="progressbar"
            aria-label={`Upload progress for ${fileName}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={visibleProgress}
          >
            <span aria-hidden="true" />
          </div>
          <p id={progressId}>{retainedChunks} of 20 chunks retained on this device</p>
        </div>

        <div className="auoraOfflineResume__memory">
          <span className="auoraOfflineResume__memoryMark" aria-hidden="true" />
          <span>
            <span className="auoraOfflineResume__utility">Recovery memory</span>
            <strong>{savedLabel}</strong>
          </span>
          <span className="auoraOfflineResume__memorySeal" aria-label="Local checkpoint verified">
            Local / verified
          </span>
        </div>

        <div className="auoraOfflineResume__message" aria-live="polite" aria-atomic="true">
          <span className="auoraOfflineResume__utility">{copy.eyebrow}</span>
          <h2 id={titleId}>{copy.title}</h2>
          <p>{copy.detail}</p>
        </div>

        <ol className="auoraOfflineResume__relay" aria-label="Recovery checkpoints">
          <li data-state="done">
            <span className="auoraOfflineResume__relayMark" aria-hidden="true" />
            <span><strong>Local copy</strong><small>Checkpoint retained</small></span>
          </li>
          <li data-state={checkpointState(status, "connection")}>
            <span className="auoraOfflineResume__relayMark" aria-hidden="true" />
            <span><strong>Connection</strong><small>{status === "retry" ? "Route unavailable" : status === "interrupted" ? "Waiting to retry" : "Route verified"}</small></span>
          </li>
          <li data-state={checkpointState(status, "workspace")}>
            <span className="auoraOfflineResume__relayMark" aria-hidden="true" />
            <span><strong>Workspace</strong><small>{status === "success" ? "Copies match" : status === "recovering" ? "Receiving remainder" : "Remote copy pending"}</small></span>
          </li>
        </ol>
      </div>

      <footer className="auoraOfflineResume__footer">
        <button
          className="auoraOfflineResume__primary"
          type="button"
          disabled={!recoverable}
          aria-busy={busy || undefined}
          onClick={handleReconnect}
        >
          <span>{copy.action}</span>
          <span className="auoraOfflineResume__actionMark" aria-hidden="true" />
        </button>
        {recoverable ? (
          <button className="auoraOfflineResume__secondary" type="button" onClick={onKeepOffline}>
            Keep working offline
          </button>
        ) : (
          <p className="auoraOfflineResume__assurance">
            {status === "success" ? "Local and workspace copies match" : "Keep this screen open during recovery"}
          </p>
        )}
      </footer>
    </section>
  );
});

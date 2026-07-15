"use client";

import {
  forwardRef,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEventHandler,
} from "react";
import "./styles.css";

export type ContinuityTaskStatus = "queued" | "running" | "paused" | "complete" | "failed";
export type ContinuityTaskAction = "cancel" | "open" | "pause" | "resume" | "retry";
export type ContinuityDockDensity = "compact" | "comfortable";

export interface ContinuityTask {
  id: string;
  label: string;
  detail: string;
  status: ContinuityTaskStatus;
  progress?: number;
  timingLabel?: string;
}

export interface ContinuityDockProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  tasks?: readonly ContinuityTask[];
  workspaceLabel?: string;
  heading?: string;
  density?: ContinuityDockDensity;
  defaultExpanded?: boolean;
  expanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  onTaskAction?: (action: ContinuityTaskAction, task: ContinuityTask) => void;
  onClearCompleted?: () => void;
}

interface StatusPresentation {
  label: string;
  action: ContinuityTaskAction;
  actionLabel: string;
}

const statusPresentation: Record<ContinuityTaskStatus, StatusPresentation> = {
  queued: { label: "Queued", action: "cancel", actionLabel: "Cancel" },
  running: { label: "In progress", action: "pause", actionLabel: "Pause" },
  paused: { label: "Paused", action: "resume", actionLabel: "Resume" },
  complete: { label: "Complete", action: "open", actionLabel: "Open result" },
  failed: { label: "Needs attention", action: "retry", actionLabel: "Retry" },
};

function boundedProgress(task: ContinuityTask) {
  if (task.status === "complete") return 100;
  if (task.progress === undefined) return undefined;
  return Math.min(100, Math.max(0, Math.round(task.progress)));
}

function taskPriority(status: ContinuityTaskStatus) {
  switch (status) {
    case "failed": return 0;
    case "running": return 1;
    case "paused": return 2;
    case "queued": return 3;
    case "complete": return 4;
  }
}

export const ContinuityDock = forwardRef<HTMLElement, ContinuityDockProps>(function ContinuityDock(
  {
    className,
    defaultExpanded = true,
    density = "comfortable",
    expanded: controlledExpanded,
    heading = "Work continues here",
    onClearCompleted,
    onExpandedChange,
    onKeyDown,
    onTaskAction,
    style,
    tasks = [],
    workspaceLabel = "Current workspace",
    ...asideProps
  },
  ref,
) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const expanded = controlledExpanded ?? internalExpanded;
  const panelId = useId();
  const titleId = useId();
  const completedCount = tasks.filter(({ status }) => status === "complete").length;
  const unresolvedCount = tasks.length - completedCount;
  const failedCount = tasks.filter(({ status }) => status === "failed").length;
  const leadTask = [...tasks].sort((left, right) => taskPriority(left.status) - taskPriority(right.status))[0];
  const classes = ["auoraContinuityDock", className].filter(Boolean).join(" ");

  const setExpanded = (nextExpanded: boolean) => {
    if (controlledExpanded === undefined) setInternalExpanded(nextExpanded);
    onExpandedChange?.(nextExpanded);
  };

  const handleKeyDown: KeyboardEventHandler<HTMLElement> = (event) => {
    onKeyDown?.(event);
    if (!event.defaultPrevented && event.key === "Escape" && expanded) {
      setExpanded(false);
      toggleRef.current?.focus();
    }
  };

  const liveSummary = failedCount > 0
    ? `${failedCount} ${failedCount === 1 ? "task needs" : "tasks need"} attention.`
    : unresolvedCount > 0
      ? `${unresolvedCount} ${unresolvedCount === 1 ? "task is" : "tasks are"} still in progress.`
      : tasks.length > 0
        ? "All tasks are complete."
        : "No background tasks.";

  return (
    <aside
      {...asideProps}
      ref={ref}
      className={classes}
      data-density={density}
      data-expanded={expanded ? "true" : "false"}
      data-attention={failedCount > 0 ? "true" : "false"}
      style={style}
      aria-labelledby={titleId}
      onKeyDown={handleKeyDown}
    >
      <div className="auoraContinuityDock__beam" aria-hidden="true" />
      <span className="auoraContinuityDock__srOnly" aria-live="polite" aria-atomic="true">
        {liveSummary}
      </span>

      <header className="auoraContinuityDock__header">
        <div className="auoraContinuityDock__identity">
          <span className="auoraContinuityDock__signal" aria-hidden="true">
            <span />
            <span />
          </span>
          <span>
            <span className="auoraContinuityDock__eyebrow">{workspaceLabel}</span>
            <strong id={titleId}>{heading}</strong>
          </span>
        </div>

        <div className="auoraContinuityDock__lead">
          <span className="auoraContinuityDock__count" aria-hidden="true">
            {String(unresolvedCount).padStart(2, "0")}
          </span>
          <span>
            <span className="auoraContinuityDock__eyebrow">Continuity</span>
            <strong>{leadTask ? statusPresentation[leadTask.status].label : "Clear"}</strong>
          </span>
        </div>

        <button
          ref={toggleRef}
          className="auoraContinuityDock__toggle"
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded(!expanded)}
        >
          <span>{expanded ? "Minimize" : "Show tasks"}</span>
          <span className="auoraContinuityDock__chevron" aria-hidden="true" />
        </button>
      </header>

      <div className="auoraContinuityDock__panel" id={panelId} hidden={!expanded}>
        {tasks.length > 0 ? (
          <ul className="auoraContinuityDock__tasks" aria-label="Background tasks">
            {tasks.map((task, index) => {
              const progress = boundedProgress(task);
              const presentation = statusPresentation[task.status];
              const progressStyle = {
                "--auora-continuity-progress": `${progress ?? 34}%`,
              } as CSSProperties;

              return (
                <li className="auoraContinuityDock__task" data-status={task.status} key={task.id}>
                  <span className="auoraContinuityDock__index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div className="auoraContinuityDock__taskCopy">
                    <div className="auoraContinuityDock__taskLine">
                      <strong>{task.label}</strong>
                      <span className="auoraContinuityDock__status">
                        <span aria-hidden="true" />
                        {presentation.label}
                      </span>
                    </div>
                    <p>{task.detail}</p>
                    <div
                      className="auoraContinuityDock__progress"
                      data-indeterminate={progress === undefined ? "true" : "false"}
                      style={progressStyle}
                      role="progressbar"
                      aria-label={`${task.label} progress`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuetext={progress === undefined ? presentation.label : `${progress}%`}
                      {...(progress === undefined ? {} : { "aria-valuenow": progress })}
                    >
                      <span aria-hidden="true" />
                    </div>
                  </div>

                  <span className="auoraContinuityDock__timing">{task.timingLabel ?? "Awaiting update"}</span>

                  {onTaskAction ? (
                    <div className="auoraContinuityDock__actions">
                      {task.status !== "complete" ? (
                        <button
                          className="auoraContinuityDock__inspect"
                          type="button"
                          onClick={() => onTaskAction("open", task)}
                          aria-label={`Open details for ${task.label}`}
                        >
                          Details
                        </button>
                      ) : null}
                      <button
                        className="auoraContinuityDock__action"
                        type="button"
                        onClick={() => onTaskAction(presentation.action, task)}
                        aria-label={`${presentation.actionLabel}: ${task.label}`}
                      >
                        <span>{presentation.actionLabel}</span>
                        <span aria-hidden="true">↗</span>
                      </button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="auoraContinuityDock__empty">
            <span className="auoraContinuityDock__emptyMark" aria-hidden="true" />
            <span>
              <strong>Nothing waiting in the wings.</strong>
              <p>Long-running work will remain reachable here when you change context.</p>
            </span>
          </div>
        )}

        <footer className="auoraContinuityDock__footer">
          <p>{failedCount > 0 ? "Review attention items before leaving this workspace." : "You can leave this view. Active work stays attached to its context."}</p>
          {completedCount > 0 && onClearCompleted ? (
            <button type="button" onClick={onClearCompleted}>
              Clear {completedCount} completed
            </button>
          ) : (
            <span>{completedCount > 0 ? `${completedCount} completed retained` : "Session continuity on"}</span>
          )}
        </footer>
      </div>
    </aside>
  );
});

"use client";

import { forwardRef, useId, type ButtonHTMLAttributes, type CSSProperties, type ReactNode } from "react";
import styles from "./flagship.module.css";

export type ActionStatus = "idle" | "busy" | "success" | "warning" | "error";

export interface StateMorphActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  status?: ActionStatus;
  progress?: number;
  icon?: ReactNode;
  receipt?: string;
  statusLabels?: Partial<Record<ActionStatus, string>>;
}

const defaultLabels: Record<ActionStatus, string> = {
  idle: "Continue",
  busy: "Preparing release",
  success: "Release prepared",
  warning: "Review required",
  error: "Try again",
};

export const StateMorphAction = forwardRef<HTMLButtonElement, StateMorphActionProps>(
  function StateMorphAction(
    { status = "idle", progress, icon, receipt, statusLabels, children, disabled, className, style, ...props },
    ref,
  ) {
    const receiptId = useId();
    const determinate = typeof progress === "number";
    const normalizedProgress = Math.max(0, Math.min(100, progress ?? (status === "success" ? 100 : 0)));
    const label = statusLabels?.[status] ?? (status === "idle" && children ? children : defaultLabels[status]);
    const busy = status === "busy";
    return (
      <span className={`${styles.root} ${styles.actionWrap}`}>
        <button
          {...props}
          ref={ref}
          className={`${styles.action}${className ? ` ${className}` : ""}`}
          style={{ ...style, "--progress": normalizedProgress } as CSSProperties}
          data-status={status}
          disabled={disabled || busy}
          aria-busy={busy || undefined}
          aria-describedby={receipt ? receiptId : undefined}
        >
          {determinate || status === "success" ? (
            <svg className={styles.perimeter} viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true">
              <rect x="1" y="1" width="98" height="46" rx="11" pathLength="100" />
            </svg>
          ) : null}
          {icon ? <span className={styles.actionIcon} aria-hidden="true">{icon}</span> : null}
          <span className={styles.actionLabel}>{label}</span>
        </button>
        {receipt ? <span className={styles.srOnly} id={receiptId} role="status">{receipt}</span> : null}
        {receipt ? <span className={styles.actionReceipt} aria-hidden="true">{receipt}</span> : null}
      </span>
    );
  },
);

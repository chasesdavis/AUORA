"use client";

import { forwardRef, useRef, type CSSProperties, type HTMLAttributes, type MouseEvent } from "react";
import styles from "./flagship.module.css";

export type RecoveryNoticeKind = "transient" | "success" | "undo" | "retry" | "durable";
export interface RecoveryNotice {
  id: string;
  title: string;
  detail: string;
  kind: RecoveryNoticeKind;
  actionLabel?: string;
  progress?: number;
}
export interface RecoveryNoticeQueueProps extends HTMLAttributes<HTMLDivElement> {
  notices: readonly RecoveryNotice[];
  onAction?: (notice: RecoveryNotice) => void;
  onDismiss?: (notice: RecoveryNotice) => void;
  label?: string;
}

export const RecoveryNoticeQueue = forwardRef<HTMLDivElement, RecoveryNoticeQueueProps>(
  function RecoveryNoticeQueue({ notices, onAction, onDismiss, label = "Recovery notices", className, ...props }, ref) {
    const queueRef = useRef<HTMLDivElement | null>(null);
    const setQueueRef = (node: HTMLDivElement | null) => {
      queueRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };
    const dismiss = (notice: RecoveryNotice, event: MouseEvent<HTMLButtonElement>) => {
      const buttons = Array.from(queueRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
      const buttonIndex = Math.max(0, buttons.indexOf(event.currentTarget));
      onDismiss?.(notice);
      requestAnimationFrame(() => {
        const remaining = Array.from(queueRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
        (remaining[Math.min(buttonIndex, Math.max(0, remaining.length - 1))] ?? queueRef.current)?.focus();
      });
    };
    return (
      <div {...props} ref={setQueueRef} tabIndex={props.tabIndex ?? -1} className={`${styles.root} ${styles.noticeQueue}${className ? ` ${className}` : ""}`} aria-label={label}>
        {notices.map((notice) => (
          <div className={styles.notice} data-kind={notice.kind} role={notice.kind === "retry" ? "alert" : "status"} key={notice.id}>
            <span className={styles.noticeBar} aria-hidden="true" />
            <div className={styles.noticeCopy}><strong>{notice.title}</strong><p>{notice.detail}</p></div>
            <div className={styles.noticeActions}>
              {notice.actionLabel && onAction ? <button type="button" className={styles.noticeAction} onClick={() => onAction(notice)}>{notice.actionLabel}</button> : null}
              {onDismiss ? <button type="button" className={styles.noticeDismiss} onClick={(event) => dismiss(notice, event)} aria-label={`Dismiss ${notice.title}`}>×</button> : null}
            </div>
            {typeof notice.progress === "number" ? <div className={styles.noticeProgress} role="progressbar" aria-label={`${notice.title} time remaining`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={notice.progress}><i style={{ "--notice-progress": `${notice.progress}%` } as CSSProperties} /></div> : null}
          </div>
        ))}
      </div>
    );
  },
);

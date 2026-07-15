"use client";

import { forwardRef, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import styles from "./flagship.module.css";

export type PresencePhase = "unmounted" | "mounting" | "entering" | "present" | "exiting" | "interrupted";
export interface PresenceLedgerProps extends HTMLAttributes<HTMLDivElement> {
  present: boolean;
  children: ReactNode;
  duration?: number;
  onPhaseChange?: (phase: PresencePhase) => void;
}

const phases: PresencePhase[] = ["unmounted", "mounting", "entering", "present", "exiting", "interrupted"];

export const PresenceLedger = forwardRef<HTMLDivElement, PresenceLedgerProps>(function PresenceLedger(
  { present, children, duration = 260, onPhaseChange, className, ...props },
  ref,
) {
  const [mounted, setMounted] = useState(present);
  const [phase, setPhase] = useState<PresencePhase>(present ? "present" : "unmounted");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const update = (next: PresencePhase) => { setPhase(next); onPhaseChange?.(next); };
  useEffect(() => {
    const resolvedDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : duration;
    if (timer.current) { clearTimeout(timer.current); update("interrupted"); }
    if (present) {
      setMounted(true); update("mounting");
      if (resolvedDuration === 0) update("present");
      else requestAnimationFrame(() => { update("entering"); timer.current = setTimeout(() => update("present"), resolvedDuration); });
    } else if (mounted) {
      if (resolvedDuration === 0) { setMounted(false); update("unmounted"); }
      else { update("exiting"); timer.current = setTimeout(() => { setMounted(false); update("unmounted"); }, resolvedDuration); }
    }
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [present, duration]);
  return (
    <div {...props} ref={ref} className={`${styles.root} ${styles.presence}${className ? ` ${className}` : ""}`}>
      <div className={styles.presenceStage}>{mounted ? <div className={styles.presenceObject} data-phase={phase} style={{ "--presence-duration": `${duration}ms` } as CSSProperties}>{children}</div> : <span className={styles.srOnly}>Content is not mounted</span>}</div>
      <ol className={styles.ledger} aria-label="Presence lifecycle">{phases.map((item) => <li data-current={item === phase} key={item}>{item}</li>)}</ol>
    </div>
  );
});

"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import "./styles.css";

export type SignalButtonStatus = "idle" | "pending" | "success" | "error";

export interface SignalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  status?: SignalButtonStatus;
  statusLabel?: string;
  leadingVisual?: ReactNode;
}

const defaultStatusLabels: Record<SignalButtonStatus, string> = {
  idle: "Ready",
  pending: "Working",
  success: "Complete",
  error: "Needs attention",
};

export const SignalButton = forwardRef<HTMLButtonElement, SignalButtonProps>(function SignalButton(
  { children, className, disabled, leadingVisual, status = "idle", statusLabel, type = "button", ...buttonProps },
  ref,
) {
  const pending = status === "pending";
  const classes = ["auoraSignalButton", className].filter(Boolean).join(" ");
  return (
    <button
      {...buttonProps}
      ref={ref}
      type={type}
      className={classes}
      data-status={status}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
    >
      <span className="auoraSignalButton__edge" aria-hidden="true" />
      <span className="auoraSignalButton__label">
        {leadingVisual ? <span className="auoraSignalButton__visual" aria-hidden="true">{leadingVisual}</span> : null}
        <span>{children}</span>
      </span>
      <span className="auoraSignalButton__witness" aria-live="polite" aria-atomic="true">
        <span className="auoraSignalButton__mark" aria-hidden="true" />
        <span>{statusLabel ?? defaultStatusLabels[status]}</span>
      </span>
    </button>
  );
});

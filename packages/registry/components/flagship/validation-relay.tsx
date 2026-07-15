"use client";

import { forwardRef, useId, type InputHTMLAttributes } from "react";
import styles from "./flagship.module.css";

export type RelayStageState = "waiting" | "checking" | "passed" | "failed";
export interface RelayStage { id: string; label: string; state: RelayStageState; detail?: string; }

export interface ValidationRelayProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id?: string;
  label: string;
  optional?: boolean;
  stages: readonly RelayStage[];
  message?: string;
}

const stageGlyph: Record<RelayStageState, string> = { waiting: "·", checking: "…", passed: "✓", failed: "!" };

export const ValidationRelay = forwardRef<HTMLInputElement, ValidationRelayProps>(
  function ValidationRelay({ id, label, optional, stages, message, className, ...props }, ref) {
    const generatedId = useId();
    const inputId = id ?? `relay-${generatedId}`;
    const messageId = message ? `${inputId}-message` : undefined;
    const invalid = stages.some((stage) => stage.state === "failed");
    return (
      <div className={`${styles.root} ${styles.relay}`}>
        <div className={styles.relayHeader}>
          <label htmlFor={inputId}>{label}</label>
          <span>{optional ? "Optional" : "Required"}</span>
        </div>
        <input
          {...props}
          ref={ref}
          id={inputId}
          className={`${styles.relayInput}${className ? ` ${className}` : ""}`}
          aria-invalid={invalid || undefined}
          aria-describedby={messageId}
        />
        <ol className={styles.relayStages} aria-label={`${label} validation progress`}>
          {stages.map((stage) => (
            <li className={styles.relayStage} data-state={stage.state} key={stage.id}>
              <span className={styles.relayDot} aria-hidden="true">{stageGlyph[stage.state]}</span>
              <span><strong>{stage.label}</strong>{stage.detail ? ` — ${stage.detail}` : ""}</span>
              <small>{stage.state}</small>
            </li>
          ))}
        </ol>
        {message ? <p className={styles.relayMessage} id={messageId} role={invalid ? "alert" : "status"}>{message}</p> : null}
      </div>
    );
  },
);

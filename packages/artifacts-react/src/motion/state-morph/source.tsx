"use client";

import {
  forwardRef,
  useId,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import "./styles.css";

export type StateMorphState = "idle" | "loading" | "success" | "error";
export type StateMorphTempo = "quick" | "measured";

export interface StateMorphMessage {
  label: string;
  title: string;
  detail: string;
}

export type StateMorphMessages = Partial<
  Record<StateMorphState, Partial<StateMorphMessage>>
>;

export interface StateMorphProps extends HTMLAttributes<HTMLDivElement> {
  state?: StateMorphState;
  tempo?: StateMorphTempo;
  heading: ReactNode;
  context: ReactNode;
  checkpoint: ReactNode;
  checkpointLabel?: string;
  messages?: StateMorphMessages;
}

const stateOrder: readonly StateMorphState[] = [
  "idle",
  "loading",
  "success",
  "error",
];

const defaultMessages: Record<StateMorphState, StateMorphMessage> = {
  idle: {
    label: "Ready",
    title: "Standing by",
    detail: "The next transition will begin from this saved context.",
  },
  loading: {
    label: "In progress",
    title: "Carrying context forward",
    detail: "The current operation can be interrupted without losing the checkpoint.",
  },
  success: {
    label: "Confirmed",
    title: "Handoff complete",
    detail: "The result is available and the preserved context remains visible.",
  },
  error: {
    label: "Needs attention",
    title: "Checkpoint preserved",
    detail: "Resolve the issue and resume from the last stable point.",
  },
};

function resolveMessages(messages?: StateMorphMessages): Record<StateMorphState, StateMorphMessage> {
  return {
    idle: { ...defaultMessages.idle, ...messages?.idle },
    loading: { ...defaultMessages.loading, ...messages?.loading },
    success: { ...defaultMessages.success, ...messages?.success },
    error: { ...defaultMessages.error, ...messages?.error },
  };
}

export const StateMorph = forwardRef<HTMLDivElement, StateMorphProps>(function StateMorph(
  {
    state = "idle",
    tempo = "measured",
    heading,
    context,
    checkpoint,
    checkpointLabel = "Last stable point",
    messages,
    className,
    role,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    ...divProps
  },
  ref,
) {
  const instanceId = useId();
  const headingId = `${instanceId}-heading`;
  const resolvedMessages = resolveMessages(messages);
  const currentMessage = resolvedMessages[state];
  const classes = ["auoraStateMorph", className].filter(Boolean).join(" ");

  return (
    <div
      {...divProps}
      ref={ref}
      className={classes}
      data-state={state}
      data-tempo={tempo}
      role={role ?? "group"}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabel ? ariaLabelledBy : (ariaLabelledBy ?? headingId)}
    >
      <div className="auoraStateMorph__context">
        <p className="auoraStateMorph__kicker">Current context</p>
        <h3 className="auoraStateMorph__heading" id={headingId}>{heading}</h3>
        <div className="auoraStateMorph__summary">{context}</div>

        <div className="auoraStateMorph__memory">
          <span className="auoraStateMorph__memoryMark" aria-hidden="true" />
          <span className="auoraStateMorph__memoryCopy">
            <span className="auoraStateMorph__memoryLabel">{checkpointLabel}</span>
            <span>{checkpoint}</span>
          </span>
        </div>
      </div>

      <div className="auoraStateMorph__handoff" aria-hidden="true">
        <span className="auoraStateMorph__handoffTrack" />
        <span className="auoraStateMorph__handoffWitness" />
      </div>

      <div className="auoraStateMorph__stage">
        <div className="auoraStateMorph__glyph" aria-hidden="true">
          <span className="auoraStateMorph__glyphOrbit" />
          <span className="auoraStateMorph__glyphMark">
            <span />
            <span />
          </span>
        </div>

        <div className="auoraStateMorph__messages" aria-hidden="true">
          {stateOrder.map((messageState) => {
            const message = resolvedMessages[messageState];
            return (
              <div
                className="auoraStateMorph__message"
                data-message-state={messageState}
                key={messageState}
              >
                <span className="auoraStateMorph__stateLabel">{message.label}</span>
                <strong>{message.title}</strong>
                <span className="auoraStateMorph__detail">{message.detail}</span>
              </div>
            );
          })}
        </div>

        <p className="auoraStateMorph__announcement" role="status" aria-live="polite" aria-atomic="true">
          {currentMessage.label}. {currentMessage.title}. {currentMessage.detail}
        </p>
      </div>
    </div>
  );
});

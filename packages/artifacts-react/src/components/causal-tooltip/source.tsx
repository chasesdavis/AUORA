"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type FocusEventHandler,
  type KeyboardEventHandler,
  type MouseEventHandler,
  type PointerEventHandler,
  type ReactNode,
} from "react";
import "./styles.css";

export type CausalTooltipSide = "top" | "bottom";
export type CausalTooltipAlign = "start" | "center" | "end";

export interface CausalTooltipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  cause: ReactNode;
  effect: ReactNode;
  causeLabel?: string;
  effectLabel?: string;
  side?: CausalTooltipSide;
  align?: CausalTooltipAlign;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

function joinIds(...ids: Array<string | undefined>): string | undefined {
  const value = ids.filter(Boolean).join(" ");
  return value || undefined;
}

export const CausalTooltip = forwardRef<HTMLButtonElement, CausalTooltipProps>(function CausalTooltip(
  {
    align = "center",
    cause,
    causeLabel = "Cause",
    children,
    className,
    defaultOpen = false,
    disabled,
    effect,
    effectLabel = "Effect",
    onBlur,
    onClick,
    onFocus,
    onKeyDown,
    onOpenChange,
    onPointerDown,
    onPointerEnter,
    onPointerLeave,
    open,
    side = "top",
    type = "button",
    "aria-describedby": ariaDescribedBy,
    ...buttonProps
  },
  forwardedRef,
) {
  const tooltipId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hoveringRef = useRef(false);
  const skipNextFocusRef = useRef(false);
  const activationPointerRef = useRef<string | null>(null);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const resolvedOpen = open ?? internalOpen;
  const visible = !disabled && resolvedOpen;

  const setButtonRef = useCallback((node: HTMLButtonElement | null) => {
    buttonRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  }, [forwardedRef]);

  const requestOpen = useCallback((nextOpen: boolean) => {
    if ((disabled && nextOpen) || nextOpen === resolvedOpen) return;
    if (open === undefined) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }, [disabled, onOpenChange, open, resolvedOpen]);

  useEffect(() => {
    if (!visible) return;

    const closeFromOutside = (event: globalThis.PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) requestOpen(false);
    };

    document.addEventListener("pointerdown", closeFromOutside, true);
    return () => document.removeEventListener("pointerdown", closeFromOutside, true);
  }, [requestOpen, visible]);

  const handlePointerEnter: PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerEnter?.(event);
    if (event.defaultPrevented || event.pointerType === "touch") return;
    hoveringRef.current = true;
    requestOpen(true);
  };

  const handlePointerLeave: PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerLeave?.(event);
    if (event.defaultPrevented || event.pointerType === "touch") return;
    hoveringRef.current = false;
    if (document.activeElement !== buttonRef.current) requestOpen(false);
  };

  const handlePointerDown: PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerDown?.(event);
    if (event.defaultPrevented) return;
    activationPointerRef.current = event.pointerType;
    skipNextFocusRef.current = event.pointerType === "touch";
  };

  const handleFocus: FocusEventHandler<HTMLButtonElement> = (event) => {
    onFocus?.(event);
    if (event.defaultPrevented) return;
    if (skipNextFocusRef.current) {
      skipNextFocusRef.current = false;
      return;
    }
    requestOpen(true);
  };

  const handleBlur: FocusEventHandler<HTMLButtonElement> = (event) => {
    onBlur?.(event);
    if (!event.defaultPrevented && !hoveringRef.current) requestOpen(false);
  };

  const handleClick: MouseEventHandler<HTMLButtonElement> = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const activatedByTouch = activationPointerRef.current === "touch";
    activationPointerRef.current = null;
    skipNextFocusRef.current = false;
    if (activatedByTouch || event.detail === 0) requestOpen(!visible);
  };

  const handleKeyDown: KeyboardEventHandler<HTMLButtonElement> = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "Escape") {
      event.preventDefault();
      requestOpen(false);
    }
  };

  const buttonClasses = ["auoraCausalTooltip__trigger", className].filter(Boolean).join(" ");
  const describedBy = visible ? joinIds(ariaDescribedBy, tooltipId) : ariaDescribedBy;

  return (
    <span
      ref={wrapperRef}
      className="auoraCausalTooltip"
      data-align={align}
      data-open={visible ? "true" : "false"}
      data-side={side}
    >
      <button
        {...buttonProps}
        ref={setButtonRef}
        type={type}
        className={buttonClasses}
        disabled={disabled}
        aria-controls={tooltipId}
        aria-describedby={describedBy}
        aria-expanded={visible}
        onBlur={handleBlur}
        onClick={handleClick}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <span className="auoraCausalTooltip__triggerMark" aria-hidden="true" />
        <span className="auoraCausalTooltip__triggerText">{children}</span>
        <span className="auoraCausalTooltip__triggerIndex" aria-hidden="true">↗</span>
      </button>

      <span
        id={tooltipId}
        className="auoraCausalTooltip__panel"
        role="tooltip"
        aria-hidden={!visible}
      >
        <span className="auoraCausalTooltip__folio" aria-hidden="true">
          <span>Reason trace</span>
          <span>01—02</span>
        </span>
        <span className="auoraCausalTooltip__flow">
          <span className="auoraCausalTooltip__node" data-node="cause">
            <span className="auoraCausalTooltip__nodeLabel">{causeLabel}</span>
            <span className="auoraCausalTooltip__nodeCopy">{cause}</span>
          </span>
          <span className="auoraCausalTooltip__hinge" aria-hidden="true">
            <span />
          </span>
          <span className="auoraCausalTooltip__node" data-node="effect">
            <span className="auoraCausalTooltip__nodeLabel">{effectLabel}</span>
            <span className="auoraCausalTooltip__nodeCopy">{effect}</span>
          </span>
        </span>
      </span>
    </span>
  );
});

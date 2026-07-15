"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type DialogHTMLAttributes,
  type ReactNode,
} from "react";
import styles from "./flagship.module.css";

export interface Consequence { label: string; value: string; }
export interface DecisionDialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "open" | "onClose"> {
  trigger: ReactNode;
  title: string;
  description: string;
  consequences: readonly Consequence[];
  consequence?: "low" | "medium" | "high";
  open?: boolean;
  defaultOpen?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
  onOpenChange?: (open: boolean) => void;
  onConfirm?: () => void | Promise<void>;
}

export const DecisionDialog = forwardRef<HTMLDialogElement, DecisionDialogProps>(
  function DecisionDialog(
    {
      trigger,
      title,
      description,
      consequences,
      consequence = "medium",
      open,
      defaultOpen = false,
      confirmLabel = "Confirm decision",
      cancelLabel = "Keep current state",
      onOpenChange,
      onConfirm,
      className,
      ...props
    },
    forwardedRef,
  ) {
    const localDialogRef = useRef<HTMLDialogElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement | null>(null);
    const [internalOpen, setInternalOpen] = useState(defaultOpen);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState("");
    const titleId = useId();
    const descriptionId = useId();
    const isOpen = open ?? internalOpen;
    const setOpen = (next: boolean) => {
      if (open === undefined) setInternalOpen(next);
      onOpenChange?.(next);
    };
    const setDialogRef = (node: HTMLDialogElement | null) => {
      localDialogRef.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };
    useEffect(() => {
      const dialog = localDialogRef.current;
      if (!dialog) return;
      if (isOpen && !dialog.open) dialog.showModal();
      if (!isOpen && dialog.open) dialog.close();
    }, [isOpen]);
    const close = () => {
      setError("");
      setOpen(false);
      requestAnimationFrame(() => triggerRef.current?.focus());
    };
    const confirm = async () => {
      try {
        setPending(true);
        setError("");
        await onConfirm?.();
        close();
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "The decision could not be completed. Try again.");
      } finally {
        setPending(false);
      }
    };
    return (
      <span className={styles.root}>
        <button ref={triggerRef} type="button" className={styles.primaryButton} onClick={() => setOpen(true)}>{trigger}</button>
        <dialog
          {...props}
          ref={setDialogRef}
          className={`${styles.root} ${styles.dialog}${className ? ` ${className}` : ""}`}
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          onCancel={(event) => { event.preventDefault(); close(); }}
          onClose={() => { if (isOpen) setOpen(false); }}
          onClick={(event) => { if (event.target === event.currentTarget && consequence !== "high") close(); }}
        >
          <div className={styles.dialogBody}>
            <span className={styles.dialogSignal}>{consequence} consequence</span>
            <h2 id={titleId}>{title}</h2>
            <p className={styles.dialogDescription} id={descriptionId}>{description}</p>
            <dl className={styles.consequenceLedger}>
              {consequences.map((item) => <div className={styles.consequenceRow} key={item.label}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}
            </dl>
            {error ? <p className={styles.dialogError} role="alert">{error}</p> : null}
          </div>
          <footer className={styles.dialogFooter}>
            <button type="button" className={styles.quietButton} onClick={close} disabled={pending}>{cancelLabel}</button>
            <button type="button" className={consequence === "high" ? styles.dangerButton : styles.primaryButton} onClick={confirm} disabled={pending} aria-busy={pending || undefined}>{pending ? "Completing…" : confirmLabel}</button>
          </footer>
        </dialog>
      </span>
    );
  },
);

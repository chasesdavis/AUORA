"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type DialogHTMLAttributes,
  type ReactNode,
} from "react";
import styles from "./flagship.module.css";

export interface CommandAction {
  id: string;
  label: string;
  description?: string;
  group?: string;
  shortcut?: string;
  mark?: ReactNode;
  unavailableReason?: string;
}
export interface IntentCommandProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "open" | "onSelect"> {
  actions: readonly CommandAction[];
  trigger?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSelect?: (action: CommandAction) => void | Promise<void>;
  placeholder?: string;
}

export const IntentCommand = forwardRef<HTMLDialogElement, IntentCommandProps>(function IntentCommand(
  { actions, trigger = "Open command", open, defaultOpen = false, onOpenChange, onSelect, placeholder = "Find an action or explain a need…", className, ...props },
  forwardedRef,
) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const listId = useId();
  const inputId = useId();
  const isOpen = open ?? internalOpen;
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return actions.filter((action) => !needle || `${action.label} ${action.description ?? ""} ${action.unavailableReason ?? ""}`.toLowerCase().includes(needle));
  }, [actions, query]);
  const groups = useMemo(() => Array.from(new Set(visible.map((action) => action.group ?? "Actions"))), [visible]);
  const setOpen = (next: boolean) => { if (open === undefined) setInternalOpen(next); onOpenChange?.(next); };
  const setDialogRef = (node: HTMLDialogElement | null) => {
    dialogRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) { dialog.showModal(); requestAnimationFrame(() => inputRef.current?.focus()); }
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);
  useEffect(() => setActiveIndex(0), [query]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setOpen(!isOpen); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  const close = () => { setOpen(false); requestAnimationFrame(() => triggerRef.current?.focus()); };
  const choose = async (action: CommandAction) => {
    if (action.unavailableReason || selectingId) return;
    setSelectingId(action.id);
    setSelectionError(null);
    try {
      await onSelect?.(action);
      close();
    } catch (error) {
      setSelectionError(error instanceof Error ? error.message : "The action could not complete. Your command context is preserved.");
      requestAnimationFrame(() => inputRef.current?.focus());
    } finally {
      setSelectingId(null);
    }
  };
  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!visible.length || selectingId) return;
    if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex((index) => (index + 1) % visible.length); }
    if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex((index) => (index - 1 + visible.length) % visible.length); }
    if (event.key === "Home") { event.preventDefault(); setActiveIndex(0); }
    if (event.key === "End") { event.preventDefault(); setActiveIndex(visible.length - 1); }
    if (event.key === "Enter") { event.preventDefault(); const action = visible[activeIndex]; if (action) void choose(action); }
  };
  return (
    <span className={styles.root}>
      <button ref={triggerRef} type="button" className={styles.primaryButton} onClick={() => setOpen(true)}>{trigger}</button>
      <dialog
        {...props}
        ref={setDialogRef}
        className={`${styles.root} ${styles.dialog} ${styles.commandDialog}${className ? ` ${className}` : ""}`}
        onCancel={(event) => { event.preventDefault(); close(); }}
        onClose={() => { if (isOpen) setOpen(false); }}
        aria-label="Intent command"
        aria-busy={Boolean(selectingId)}
      >
        <div className={styles.commandSearch}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>
          <label className={styles.srOnly} htmlFor={inputId}>Search actions</label>
          <input ref={inputRef} id={inputId} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={onInputKeyDown} placeholder={placeholder} role="combobox" aria-expanded="true" aria-controls={listId} aria-activedescendant={visible[activeIndex] ? `${listId}-${visible[activeIndex]?.id}` : undefined} autoComplete="off" />
          <kbd>Esc</kbd>
        </div>
        <div className={styles.commandMeta}><span>{visible.length} available paths</span><span>{selectingId ? "Running selected action" : "State explains availability"}</span></div>
        {selectionError ? <div className={styles.commandError} role="alert">{selectionError}</div> : null}
        <div className={styles.commandList} id={listId} role="listbox" aria-label="Available actions">
          {visible.length ? groups.map((group) => <div className={styles.commandGroup} key={group}><span>{group}</span>{visible.filter((action) => (action.group ?? "Actions") === group).map((action) => {
            const index = visible.indexOf(action);
            return <button id={`${listId}-${action.id}`} className={styles.commandItem} data-active={index === activeIndex} role="option" aria-selected={index === activeIndex} aria-disabled={Boolean(action.unavailableReason) || Boolean(selectingId)} type="button" onPointerMove={() => setActiveIndex(index)} onClick={() => void choose(action)} key={action.id}><span className={styles.commandMark} aria-hidden="true">{action.mark ?? "↗"}</span><span className={styles.commandCopy}><strong>{action.label}</strong><small>{selectingId === action.id ? "Running…" : action.unavailableReason ?? action.description}</small></span>{action.shortcut ? <kbd>{action.shortcut}</kbd> : null}</button>;
          })}</div>) : <div className={styles.commandEmpty}>No action matches that intent. Try describing the outcome instead.</div>}
        </div>
      </dialog>
    </span>
  );
});

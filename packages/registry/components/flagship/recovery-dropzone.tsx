"use client";

import { forwardRef, useId, useRef, useState, type CSSProperties, type HTMLAttributes } from "react";
import styles from "./flagship.module.css";

export type RecoveryFileState = "queued" | "uploading" | "processing" | "complete" | "failed" | "paused";
export interface RecoveryFile { id: string; name: string; size: number; type: string; state: RecoveryFileState; progress?: number; message?: string; }
export interface RejectedFile { file: File; reason: "type" | "size" | "count"; }
export interface RecoveryDropzoneProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  files?: readonly RecoveryFile[];
  accept?: string;
  maxSize?: number;
  maxFiles?: number;
  disabled?: boolean;
  onFilesAdded?: (files: readonly File[]) => void;
  onReject?: (files: readonly RejectedFile[]) => void;
  onRetry?: (file: RecoveryFile) => void;
  onRemove?: (file: RecoveryFile) => void;
  onPauseFile?: (file: RecoveryFile) => void;
}

const formatSize = (bytes: number) => bytes < 1_000_000 ? `${Math.max(1, Math.round(bytes / 1_000))} KB` : `${(bytes / 1_000_000).toFixed(1)} MB`;

export const RecoveryDropzone = forwardRef<HTMLDivElement, RecoveryDropzoneProps>(function RecoveryDropzone(
  { files = [], accept = "image/png,image/jpeg,application/pdf", maxSize = 10_000_000, maxFiles = 6, disabled, onFilesAdded, onReject, onRetry, onRemove, onPauseFile, className, ...props },
  ref,
) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const process = (incoming: FileList | readonly File[]) => {
    const next = Array.from(incoming);
    const allowed = accept.split(",").map((value) => value.trim()).filter(Boolean);
    const rejected: RejectedFile[] = [];
    const accepted: File[] = [];
    next.forEach((file) => {
      if (file.size > maxSize) { rejected.push({ file, reason: "size" }); return; }
      if (allowed.length && !allowed.some((rule) => rule.startsWith(".") ? file.name.toLowerCase().endsWith(rule.toLowerCase()) : rule.endsWith("/*") ? file.type.startsWith(rule.slice(0, -1)) : file.type === rule)) { rejected.push({ file, reason: "type" }); return; }
      if (files.length + accepted.length >= maxFiles) { rejected.push({ file, reason: "count" }); return; }
      accepted.push(file);
    });
    if (accepted.length) onFilesAdded?.(accepted);
    if (rejected.length) onReject?.(rejected);
    if (inputRef.current) inputRef.current.value = "";
  };
  return (
    <div {...props} ref={ref} className={`${styles.root} ${styles.dropzone}${className ? ` ${className}` : ""}`}>
      <label
        className={styles.dropTarget}
        data-dragging={dragging}
        htmlFor={inputId}
        onDragEnter={(event) => { event.preventDefault(); if (!disabled) setDragging(true); }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false); }}
        onDrop={(event) => { event.preventDefault(); setDragging(false); if (!disabled) process(event.dataTransfer.files); }}
      >
        <span><i className={styles.dropIcon} aria-hidden="true">↑</i><strong>Bring files into the recovery queue</strong><small>Browse or drop up to {maxFiles} files · {formatSize(maxSize)} each</small></span>
        <input ref={inputRef} id={inputId} type="file" accept={accept} multiple={maxFiles > 1} disabled={disabled} onChange={(event) => event.target.files && process(event.target.files)} />
      </label>
      {files.length ? <ul className={styles.fileList} aria-label="Files in recovery queue">{files.map((file) => <li className={styles.fileRow} key={file.id}>
        <span className={styles.fileMark} aria-hidden="true">{file.type.split("/").at(-1)?.slice(0, 3).toUpperCase() || "FILE"}</span>
        <span className={styles.fileCopy}><strong>{file.name}</strong><small>{formatSize(file.size)} · {file.message ?? file.state}</small>{typeof file.progress === "number" ? <span className={styles.fileMeter} role="progressbar" aria-label={`${file.name} upload progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={file.progress}><i style={{ "--file-progress": `${file.progress}%` } as CSSProperties} /></span> : null}</span>
        <span className={styles.fileActions}>{file.state === "failed" && onRetry ? <button type="button" onClick={() => onRetry(file)}>Retry</button> : null}{file.state === "uploading" && onPauseFile ? <button type="button" onClick={() => onPauseFile(file)}>Pause</button> : null}{onRemove ? <button type="button" aria-label={`Remove ${file.name}`} onClick={() => onRemove(file)}>×</button> : null}</span>
      </li>)}</ul> : null}
    </div>
  );
});

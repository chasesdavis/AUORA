"use client";

import { useEffect, useState } from "react";

export function CopyCommand({ command, compact = false }: { command: string; compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const [runtimeOrigin, setRuntimeOrigin] = useState("https://auora.design");
  useEffect(() => setRuntimeOrigin(window.location.origin), []);
  const resolvedCommand = command.replaceAll("{origin}", runtimeOrigin);

  async function copy() {
    await navigator.clipboard.writeText(resolvedCommand);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className={compact ? "install-command compact" : "install-command"}>
      <code tabIndex={0}>{resolvedCommand}</code>
      <button type="button" onClick={copy} aria-label={copied ? "Command copied" : "Copy install command"}>
        <span aria-hidden>{copied ? "✓" : "Copy"}</span>
      </button>
      <span className="sr-only" aria-live="polite">{copied ? "Install command copied" : ""}</span>
    </div>
  );
}

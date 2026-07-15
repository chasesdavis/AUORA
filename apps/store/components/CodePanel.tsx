"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/Icons";

const tokenPattern = /(\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|from|export|const|await|return|type|interface|true|false|null|async|new)\b|\b\d+(?:\.\d+)?\b|@[a-z0-9/-]+)/g;

function isToken(value: string) {
  return /^(?:\/\/|["'`]|@|\d)/.test(value) || /^(?:import|from|export|const|await|return|type|interface|true|false|null|async|new)$/.test(value);
}

function tokenClass(token: string) {
  if (token.startsWith("//")) return "syntax-comment";
  if (/^["'`]/.test(token)) return "syntax-string";
  if (token.startsWith("@")) return "syntax-package";
  if (/^\d/.test(token)) return "syntax-number";
  if (/^(true|false|null)$/.test(token)) return "syntax-literal";
  return "syntax-keyword";
}

function HighlightedLine({ line }: { line: string }) {
  const parts = line.split(tokenPattern);
  return <>{parts.map((part, index) => isToken(part) ? <span className={tokenClass(part)} key={`${part}-${index}`}>{part}</span> : <span key={`${part}-${index}`}>{part}</span>)}</>;
}

export function CodePanel({ code, language = "ts", title, lineNumbers = true, className = "" }: { code: string; language?: string; title?: string; lineNumbers?: boolean; className?: string }) {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => code.trim().split("\n"), [code]);
  async function copy() {
    await navigator.clipboard.writeText(code.trim());
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }
  return <div className={`code-window ${className}`}>
    <div className="code-window-bar"><span>{title ?? language}</span><div><span>{language.toUpperCase()}</span><button type="button" onClick={copy} aria-label={copied ? "Code copied" : "Copy code"}><Icon name={copied ? "check" : "copy"} size={14} /></button></div></div>
    <pre tabIndex={0} aria-label={`${title ?? language} code`}><code>{lines.map((line, index) => <span className="code-line" key={`${line}-${index}`}>{lineNumbers ? <span className="line-number">{index + 1}</span> : null}<span><HighlightedLine line={line} /></span></span>)}</code></pre>
    <span className="sr-only" aria-live="polite">{copied ? "Code copied" : ""}</span>
  </div>;
}

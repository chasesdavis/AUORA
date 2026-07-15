"use client";

import { useState, type ReactNode } from "react";

const tokenPattern = /(#[^\n]*|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|export|from|const|let|type|interface|if|else|return|await|async|true|false|null|undefined)\b|--[a-z0-9-]+|\b\d+(?:\.\d+)*\b)/gi;
const keywordPattern = /^(?:import|export|from|const|let|type|interface|if|else|return|await|async|true|false|null|undefined)$/i;

function tokenClass(token: string): string {
  if (token.startsWith("#") || token.startsWith("//")) return "ex-doc-token-comment";
  if (token.startsWith("\"") || token.startsWith("'") || token.startsWith("`")) return "ex-doc-token-string";
  if (token.startsWith("--")) return "ex-doc-token-flag";
  if (/^\d/.test(token)) return "ex-doc-token-number";
  if (keywordPattern.test(token)) return "ex-doc-token-keyword";
  return "";
}

function highlightedCode(code: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  let index = 0;

  for (const match of code.matchAll(tokenPattern)) {
    const start = match.index ?? 0;
    if (start > cursor) nodes.push(code.slice(cursor, start));
    const token = match[0];
    nodes.push(<span className={tokenClass(token)} key={`${start}-${index}`}>{token}</span>);
    cursor = start + token.length;
    index += 1;
  }

  if (cursor < code.length) nodes.push(code.slice(cursor));
  return nodes;
}

export function DocsCodeBlock({ title, language, code }: { title: string; language: string; code: string }) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  async function copyCode() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = code;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        textarea.remove();
        if (!copied) throw new Error("Copy command was unavailable");
      }
      setCopyState("copied");
      window.setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("failed");
      window.setTimeout(() => setCopyState("idle"), 2200);
    }
  }

  const copyLabel = copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy";

  return (
    <figure className="ex-doc-code">
      <figcaption className="ex-doc-code-head">
        <span className="ex-doc-code-title">{title}</span>
        <span className="ex-doc-code-actions">
          <span className="ex-doc-code-language">{language}</span>
          <button className="ex-doc-copy" type="button" onClick={copyCode}>{copyLabel}</button>
          <span className="sr-only" aria-live="polite">{copyState === "copied" ? `${title} copied to clipboard.` : copyState === "failed" ? `${title} could not be copied.` : ""}</span>
        </span>
      </figcaption>
      <pre className="ex-doc-code-pre" tabIndex={0}>
        <code className="ex-doc-code-value">{highlightedCode(code)}</code>
      </pre>
    </figure>
  );
}

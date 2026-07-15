"use client";

import { useState } from "react";
import styles from "@/components/DeveloperPlatform.module.css";

type Surface = "landing-page" | "section" | "mobile-flow" | "background";
type OutputTab = "brief" | "intent" | "artifact" | "evaluation";

type CompileResponse = {
  ok: boolean;
  data?: { brief: unknown; intent: unknown; artifact: unknown };
  error?: { message?: string };
};

type EvaluateResponse = {
  ok: boolean;
  data?: unknown;
  error?: { message?: string };
};

export function StudioDemo() {
  const [surface, setSurface] = useState<Surface>("landing-page");
  const [name, setName] = useState("Source workspace");
  const [audience, setAudience] = useState("independent researchers");
  const [primaryAction, setPrimaryAction] = useState("Open a workspace");
  const [objective, setObjective] = useState("Explain a verifiable research workflow without inventing proof or hiding source states.");
  const [tab, setTab] = useState<OutputTab>("intent");
  const [result, setResult] = useState<Record<OutputTab, unknown> | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function compile() {
    setPending(true);
    setError(null);
    try {
      const brief = {
        id: `studio-${surface}`,
        artifact: surface,
        name,
        objective,
        primaryAction,
        audience: audience.split(",").map((item) => item.trim()).filter(Boolean),
        content: { headline: objective, blocks: [], callsToAction: [primaryAction] },
        brand: { voice: ["quiet", "precise"], colors: ["ink", "paper", "signal-white"], typeNotes: ["clear interface hierarchy"] },
        requirements: {
          responsive: true,
          accessibility: true,
          reducedMotion: true,
          breakpoints: ["sm", "md", "lg"],
          states: ["default", "hover", "focus-visible", "loading", "empty", "error"],
        },
        mustInclude: ["observable task states", "narrow-screen reading order"],
        avoid: ["invented metrics", "decorative system chrome"],
        assetPolicy: "no-external-assets",
      };

      const compileResponse = await fetch("/api/v1/design/compile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brief, policy: { variationKey: "studio-preview" } }),
      });
      const compiled = await compileResponse.json() as CompileResponse;
      if (!compileResponse.ok || !compiled.ok || !compiled.data) {
        throw new Error(compiled.error?.message ?? "The brief could not be compiled.");
      }

      const evaluateResponse = await fetch("/api/v1/design/evaluate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(compiled.data),
      });
      const evaluated = await evaluateResponse.json() as EvaluateResponse;
      if (!evaluateResponse.ok || !evaluated.ok || !evaluated.data) {
        throw new Error(evaluated.error?.message ?? "The contract could not be evaluated.");
      }

      setResult({ ...compiled.data, evaluation: evaluated.data });
      setTab("intent");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The local pipeline could not complete.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.studioShell}>
      <form className={styles.studioForm} onSubmit={(event) => { event.preventDefault(); void compile(); }}>
        <h2>Design brief</h2>
        <p>Studio calls the same local compile and evaluate routes documented by the platform.</p>
        <div className={styles.fieldGrid}>
          <div className={styles.field}>
            <label htmlFor="surface">Surface</label>
            <select id="surface" value={surface} onChange={(event) => setSurface(event.target.value as Surface)}>
              <option value="landing-page">Landing page</option>
              <option value="section">Section</option>
              <option value="mobile-flow">Mobile flow</option>
              <option value="background">Background</option>
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="name">Artifact name</label>
            <input id="name" value={name} onChange={(event) => setName(event.target.value)} required />
          </div>
          <div className={`${styles.field} ${styles.fieldWide}`}>
            <label htmlFor="audience">Audience</label>
            <input id="audience" value={audience} onChange={(event) => setAudience(event.target.value)} required />
          </div>
          <div className={`${styles.field} ${styles.fieldWide}`}>
            <label htmlFor="action">Primary action</label>
            <input id="action" value={primaryAction} onChange={(event) => setPrimaryAction(event.target.value)} required />
          </div>
          <div className={`${styles.field} ${styles.fieldWide}`}>
            <label htmlFor="objective">Objective</label>
            <textarea id="objective" value={objective} onChange={(event) => setObjective(event.target.value)} required />
          </div>
        </div>
        <button className={styles.studioSubmit} type="submit" disabled={pending}>
          {pending ? "Compiling contracts…" : "Compile and evaluate"}
        </button>
        {error ? <p className={styles.studioError} role="alert">{error}</p> : null}
      </form>

      <section className={styles.studioOutput} aria-label="Compiled design output">
        <header className={styles.studioOutputHeader}>
          <div>
            <h2>Contract inspector</h2>
            <span className={styles.liveStatus}>{result ? "Local result" : "Awaiting brief"}</span>
          </div>
          <div className={styles.studioTabs} role="tablist" aria-label="Result contracts">
            {(["brief", "intent", "artifact", "evaluation"] as OutputTab[]).map((item) => (
              <button
                type="button"
                role="tab"
                aria-selected={tab === item}
                aria-pressed={tab === item}
                disabled={!result}
                onClick={() => setTab(item)}
                key={item}
              >
                {item[0]!.toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
        </header>
        <div className={styles.studioResult} role="tabpanel" aria-live="polite">
          {result ? <pre>{JSON.stringify(result[tab], null, 2)}</pre> : (
            <div className={styles.studioEmpty}>
              <p>Submit the brief to inspect the normalized brief, DesignIntent, compiled artifact, and contract evaluation.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

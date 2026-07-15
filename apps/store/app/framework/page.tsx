import Link from "next/link";
import { TechnicalPreviewEvidence } from "@/components/v01/TechnicalPreviewEvidence";
import styles from "@/components/v01/StoreV01.module.css";

export const metadata = {
  title: "Design intent framework",
  description: "Understand AUORA's candidate contract, evidence, bounded repair, and requested-change preservation model.",
};

export default function FrameworkPage() {
  return (
    <main className={styles.page}>
      <header className={styles.pageHero}>
        <span className={styles.eyebrow}>Framework · AUORA v0.1 candidate</span>
        <h1>Make design decisions inspectable before they become repair logic.</h1>
        <p>AUORA separates product behavior from design intent, links findings to evidence, and keeps mutation behind explicit human review. Nacre is the concrete candidate used throughout this model.</p>
        <div className={styles.actions}><Link className={styles.primaryAction} href="/library/nacre-control-plane">Run the Nacre sample <span aria-hidden="true">→</span></Link><Link className={styles.secondaryAction} href="/docs/intent-contract">Read the intent contract</Link></div>
      </header>

      <section className={styles.frameworkLoop} aria-labelledby="framework-loop-title">
        <header className={styles.sectionLead}>
          <div><span className={styles.sectionIndex}>01 · The loop</span><h2 id="framework-loop-title">Request, evidence, repair, recheck.</h2></div>
          <p>The candidate workflow is local and inspectable. A report can describe what should change, but only an accepted proposal may mutate source.</p>
        </header>
        <div className={styles.loopRail} aria-label="AUORA design intent loop"><span>Pin intent</span><i aria-hidden="true" /><span>Agent edit</span><i aria-hidden="true" /><span>Check</span><i aria-hidden="true" /><span>Review repair</span></div>
      </section>

      <section className={styles.section} aria-labelledby="authorities-title">
        <header className={styles.sectionLead}>
          <div><span className={styles.sectionIndex}>02 · Three authorities</span><h2 id="authorities-title">A failure, a judgment, and a request are not the same thing.</h2></div>
          <p>Each plane has its own vocabulary and release consequences. This prevents a persuasive score from hiding a broken viewport or deleting the feature a user asked for.</p>
        </header>
        <div className={styles.frameworkGrid}>
          <article className={styles.frameworkCard}><span className={styles.utility}>Hard constraints</span><h3>Executable obligations</h3><p>Nacre names no page overflow, continuous trace semantics, redundant status, distinct approval states, correct reading order, and truthful sample boundaries.</p><span className={styles.status} data-tone="success">Preview scenarios passed</span></article>
          <article className={styles.frameworkCard}><span className={styles.utility}>Soft intent</span><h3>Authored design judgment</h3><p>The hero and live trace remain the primary focal planes. Warm bone belongs to evidence. Motion explains causality and then stops.</p><span className={styles.status} data-tone="success">Preview scenarios aligned</span></article>
          <article className={styles.frameworkCard}><span className={styles.utility}>Requested change</span><h3>Product behavior to preserve</h3><p>The approval destination exists, multiple runs remain understandable, and the current run stays reachable after repair.</p><span className={styles.status} data-tone="success">Six preview assertions passed</span></article>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="proof-title">
        <TechnicalPreviewEvidence headingId="proof-title" title="One artifact. Six inspectable proof frames." />
      </section>

      <section className={styles.section} aria-labelledby="result-language-title">
        <header className={styles.sectionLead}>
          <div><span className={styles.sectionIndex}>04 · Result language</span><h2 id="result-language-title">Fail closed when evidence is absent.</h2></div>
          <p>A green “intent preserved” result requires hard pass, soft alignment, requested-change preservation, and fresh evidence together.</p>
        </header>
        <div className={styles.tableWrap} tabIndex={0}><table className={styles.table}><thead><tr><th>Plane</th><th>Allowed states</th><th>Blocks success when</th></tr></thead><tbody><tr><td>Hard constraints</td><td>pass · fail · environment-error · not-run</td><td>Anything except pass</td></tr><tr><td>Soft intent</td><td>aligned · drift · inconclusive · not-run</td><td>Anything except aligned</td></tr><tr><td>Requested change</td><td>preserved · regressed · unverified</td><td>Anything except preserved</td></tr><tr><td>Freshness</td><td>fresh · stale-after-edit</td><td>Evidence is stale</td></tr><tr><td>Repair</td><td>not-requested · accepted · rejected · failed · rolled-back</td><td>The accepted patch fails recheck</td></tr></tbody></table></div>
      </section>

      <section className={styles.closing} aria-labelledby="framework-next-title">
        <span className={styles.sectionIndex}>05 · Next step</span><h2 id="framework-next-title">Inspect the candidate, then follow the documented workflow.</h2><p>No public SDK, HTTP API, or MCP interface is part of this v0.1 surface.</p><div className={styles.actions}><Link className={styles.primaryAction} href="/library/nacre-control-plane">Inspect Nacre <span aria-hidden="true">→</span></Link><Link className={styles.secondaryAction} href="/docs">Open documentation</Link></div>
      </section>
    </main>
  );
}

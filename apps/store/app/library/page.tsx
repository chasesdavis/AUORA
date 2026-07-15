import Link from "next/link";
import { NacreCandidatePreview } from "@/components/v01/NacreMount";
import styles from "@/components/v01/StoreV01.module.css";

export const metadata = {
  title: "Artifact library",
  description: "Inspect the Nacre candidate and clearly separated AUORA Labs research.",
};

const labs = [
  ["01", "Animated section", "Sections", "Study anatomy-first transitions that explain a product change without continuous decorative motion."],
  ["02", "Recovery flow", "Mobile", "Study a connected phone-scale sequence for failure, retry, and retained evidence."],
  ["03", "Content field", "Backgrounds", "Study structural line systems that remain subordinate to reading and controls."],
] as const;

export default function LibraryPage() {
  return (
    <main className={styles.page}>
      <header className={styles.pageHero}>
        <span className={styles.eyebrow}>Library · Candidate and Labs</span>
        <h1>One system under review. Three research directions.</h1>
        <p>Nacre is the only complete v0.1 artifact candidate. Labs remain non-installable visual research until source, evidence, human approval, and rollback obligations are satisfied.</p>
      </header>

      <section className={styles.candidateFeature} aria-labelledby="nacre-library-title">
        <div className={styles.candidateMeta}>
          <span className={styles.status} data-tone="warning">Candidate · evidence pending</span>
          <h2 id="nacre-library-title">Nacre Control Plane</h2>
          <p>A fictional control plane for reviewing request, plan, tool activity, evidence, and human consequence on one causal trace.</p>
          <dl className={styles.candidateFacts}>
            <div><dt>Source</dt><dd>Exact package mount</dd></div>
            <div><dt>Artifact</dt><dd>1.0.0</dd></div>
            <div><dt>Contract</dt><dd>1.0.0</dd></div>
            <div><dt>Release status</dt><dd>Not released</dd></div>
            <div><dt>Evidence</dt><dd>Pending</dd></div>
            <div><dt>License</dt><dd>MIT</dd></div>
          </dl>
          <Link className={styles.primaryAction} href="/library/nacre-control-plane">Inspect source candidate <span aria-hidden="true">→</span></Link>
        </div>
        <div className={styles.candidatePreview}>
          <span className={styles.previewLabel}>Exact Nacre package source · deterministic sample</span>
          <NacreCandidatePreview />
        </div>
      </section>

      <section className={styles.libraryLabs} aria-labelledby="library-labs-title">
        <header className={styles.libraryLabHeader}>
          <div><span className={styles.eyebrow}>Labs · 3 studies</span><h2 id="library-labs-title">Preview only—not released.</h2></div>
          <p>These studies document a job and visual direction. They do not claim installability, verification, public availability, or production fitness.</p>
        </header>
        <div className={styles.researchQueue}>
          {labs.map(([index, title, family, question]) => (
            <article className={styles.researchRow} key={title}>
              <span className={styles.researchIndex}>{index}</span>
              <div><span className={styles.labState}>Preview only—not released</span><h3>{title}</h3></div>
              <p>{question}</p>
              <dl><dt>Family</dt><dd>{family}</dd></dl>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

import Link from "next/link";
import { NacreCandidateMount } from "@/components/v01/NacreMount";
import styles from "@/components/v01/StoreV01.module.css";

export const metadata = {
  title: "Nacre Control Plane candidate",
  description: "Inspect the exact Nacre source candidate, intent contract, current evidence gaps, and deterministic sample states.",
};

const sections = ["Preview", "Source", "Contract", "Evidence", "Accessibility", "Changelog"] as const;

export default function NacreControlPlanePage() {
  return (
    <main className={styles.page}>
      <header className={styles.detailHero}>
        <div>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb"><Link href="/library">Library</Link><span aria-hidden="true">/</span><span aria-current="page">Nacre Control Plane</span></nav>
          <h1>Nacre Control Plane</h1>
          <p className={styles.detailIntro}>Keep request, plan, tool activity, evidence, human approval, and recovery on one inspectable causal trace.</p>
          <p className={styles.sourcePath}>@auora/artifacts-react/nacre-control-plane</p>
        </div>
        <dl className={styles.detailTrust} aria-label="Candidate trust details" tabIndex={0}>
          <div><dt>Lifecycle</dt><dd><span className={styles.status} data-tone="warning">Candidate</span></dd></div>
          <div><dt>Artifact</dt><dd>1.0.0</dd></div>
          <div><dt>Contract</dt><dd>1.0.0</dd></div>
          <div><dt>Source parity</dt><dd>Exact workspace mount</dd></div>
          <div><dt>Release evidence</dt><dd>Pending</dd></div>
          <div><dt>License</dt><dd>MIT</dd></div>
        </dl>
      </header>

      <nav className={styles.artifactNav} aria-label="Artifact sections">
        {sections.map((section) => <a href={`#${section.toLowerCase()}`} key={section}>{section}</a>)}
      </nav>

      <section className={styles.artifactBoundary} id="preview" aria-labelledby="preview-boundary-title">
        <header className={styles.boundaryHeader}><strong id="preview-boundary-title">AUORA preview · exact source</strong><span>Interactive deterministic sample</span></header>
        <NacreCandidateMount />
      </section>

      <section className={styles.detailSection} id="source" aria-labelledby="source-title">
        <h2 id="source-title">Source</h2>
        <div className={styles.detailBody}><p>The Store imports the Nacre React source and CSS from the workspace package subpaths. No Store-local component source, copied style sheet, media asset, or runtime data adapter is used.</p><ul><li>React source: <code>@auora/artifacts-react/nacre-control-plane</code></li><li>CSS: <code>@auora/artifacts-react/nacre-control-plane.css</code></li><li>Fixture: deterministic local sample data with no external runtime calls</li><li>Public installation: withheld; this page does not claim a released registry or CLI path</li></ul></div>
      </section>

      <section className={styles.detailSection} id="contract" aria-labelledby="contract-detail-title">
        <h2 id="contract-detail-title">Contract</h2>
        <div className={styles.detailBody}><p>The candidate intent contract separates executable hard constraints, authored soft intent, and the requested behavior a repair must preserve.</p><ul><li>Hard constraints cover page overflow, trace continuity, status redundancy, approval semantics, reading order, and sample truth.</li><li>Soft intent protects two primary focal planes, warm-bone evidence surfaces, and causal—not decorative—motion.</li><li>Required states include empty, active, approval, offline, recovery, terminal, and canceled paths.</li></ul></div>
      </section>

      <section className={styles.detailSection} id="evidence" aria-labelledby="evidence-detail-title">
        <h2 id="evidence-detail-title">Evidence</h2>
        <div className={styles.detailBody}><p>The artifact currently has source tests and declared obligations. A complete release evidence bundle, named human approval, signature, rollback record, and clean-consumer parity report are not presented here.</p><ul><li><span className={styles.status} data-tone="success">Present</span> Deterministic fixture and component behavior tests</li><li><span className={styles.status} data-tone="success">Present</span> Versioned intent contract and stable locators</li><li><span className={styles.status} data-tone="warning">Pending</span> Full viewport, accessibility, and parity evidence</li><li><span className={styles.status} data-tone="warning">Pending</span> Named human release approval and authenticity signature</li></ul></div>
      </section>

      <section className={styles.detailSection} id="accessibility" aria-labelledby="accessibility-title">
        <h2 id="accessibility-title">Accessibility</h2>
        <div className={styles.detailBody}><p>The source includes semantic landmarks, a semantic ordered trace, minimum target sizing, visible focus, a polite live region, text-plus-shape status, reduced-motion handling, and forced-colors rules. These are implementation facts, not a completed conformance claim.</p><ul><li>Declared target: WCAG 2.2 AA</li><li>Declared responsive checkpoints: 320, 390, 768, 1024, and 1440 CSS pixels</li><li>Audit state: evidence pending</li></ul></div>
      </section>

      <section className={styles.detailSection} id="changelog" aria-labelledby="changelog-title">
        <h2 id="changelog-title">Changelog</h2>
        <div className={styles.detailBody}><p><strong>1.0.0 candidate</strong> — Initial exact-source candidate with deterministic approval, offline, failure, retry, completion, and canceled states. The immutable reference is <code>auora/nacre-control-plane@1.0.0</code>; candidate lifecycle still blocks a release claim.</p></div>
      </section>
    </main>
  );
}

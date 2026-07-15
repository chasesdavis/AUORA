import Link from "next/link";
import { NacreCandidatePreview } from "@/components/v01/NacreMount";
import { TechnicalPreviewEvidence } from "@/components/v01/TechnicalPreviewEvidence";
import styles from "@/components/v01/StoreV01.module.css";

const trustFacts = [
  ["Lifecycle", "Candidate"],
  ["Source parity", "Exact package source"],
  ["Artifact", "1.0.0"],
  ["Contract", "1.0.0"],
  ["License", "MIT"],
  ["Design CI proof", "Technical preview passed"],
] as const;

const evidence = [
  ["Technical preview", "Clean-consumer Design CI journey", "Passed", "publicReleaseClaim:false"],
  ["Requested behavior", "Six approval-queue assertions through drift and repair", "Passed", "Bound to the immutable proof pointer"],
  ["Drift calibration", "Exactly five intended findings with resolved evidence", "Passed", "CSS-only partial repair rejected"],
  ["Human approval", "Named approval before release", "Missing", "Candidate remains unreleased"],
  ["Public release signature", "Public artifact authenticity", "Missing", "Ephemeral preview trust is not a release signature"],
  ["Stable distribution", "Public npm package and signed catalog alias", "Withheld", "Default resolver remains fail-closed"],
] as const;

const researchQueue = [
  ["01", "Animated section", "Sections", "Study how state transitions can explain a product change without continuous decorative motion."],
  ["02", "Recovery flow", "Mobile", "Study failure, retry, and retained evidence as one connected phone-scale sequence."],
  ["03", "Content field", "Backgrounds", "Study structural line systems that remain subordinate to reading and controls."],
] as const;

export default function HomePage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>AUORA v0.1 · Design CI candidate</span>
          <h1>Design intent that survives the edit.</h1>
          <p>Pin the decisions that make an interface coherent. Let an agent change the product, then inspect drift and repair the design without deleting the request.</p>
          <div className={styles.actions}>
            <Link className={styles.primaryAction} href="/library/nacre-control-plane">Inspect Nacre <span aria-hidden="true">→</span></Link>
            <Link className={styles.secondaryAction} href="/docs/quickstart">Read the proof workflow</Link>
          </div>
          <p className={styles.candidateNote}>Candidate source is mounted below. Public installation is withheld until public signing, stable catalog generation, and named human approval exist.</p>
        </div>
        <div className={styles.heroStage}>
          <span className={styles.previewLabel}>Exact Nacre package source · deterministic sample</span>
          <NacreCandidatePreview />
        </div>
      </section>

      <section className={styles.trustStrip} aria-label="Nacre candidate trust status">
        {trustFacts.map(([term, value]) => <dl className={styles.fact} key={term}><dt>{term}</dt><dd>{value}</dd></dl>)}
      </section>

      <section className={styles.section} aria-labelledby="preservation-title">
        <TechnicalPreviewEvidence headingId="preservation-title" title="The product changed. The requested behavior survived." />
      </section>

      <section className={styles.section} aria-labelledby="evidence-title">
        <header className={styles.sectionLead}>
          <div><span className={styles.sectionIndex}>02 · Trust in depth</span><h2 id="evidence-title">A passing preview does not become a release claim.</h2></div>
          <p>The local proof now covers the Design CI loop. Public signing, stable distribution, and named human release approval remain separate gates and remain visibly withheld.</p>
        </header>
        <div className={styles.tableWrap} tabIndex={0}>
          <table className={styles.table}>
            <thead><tr><th>Claim</th><th>What it proves</th><th>Current state</th><th>Notes</th></tr></thead>
            <tbody>{evidence.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
        <p className={styles.sampleNote}>Repository-local technical preview only. No customer, adoption, benchmark, public signature, or release claim is implied.</p>
      </section>

      <section className={styles.section} aria-labelledby="contract-title">
        <header className={styles.sectionLead}>
          <div><span className={styles.sectionIndex}>03 · Intent contract</span><h2 id="contract-title">A contract agents can act on.</h2></div>
          <p>Three authorities stay separate so repair logic cannot quietly redefine the product request or excuse a hard failure as taste.</p>
        </header>
        <div className={styles.contractGrid}>
          <article><span className={styles.utility}>Hard constraints</span><h3>Pass or fail</h3><p>No overflow, correct focus order, trace continuity, and status redundancy are executable obligations.</p><code>pass · fail · environment-error · not-run</code></article>
          <article><span className={styles.utility}>Soft intent</span><h3>Explain drift</h3><p>Hierarchy, material restraint, and focal planes describe the authored point of view without pretending it is binary.</p><code>aligned · drift · inconclusive · not-run</code></article>
          <article><span className={styles.utility}>Requested change</span><h3>Keep the behavior</h3><p>The approval destination, multiple runs, and access to the current run remain assertions through repair.</p><code>preserved · regressed · unverified</code></article>
        </div>
        <div className={styles.loopRail} aria-label="Intent checking loop"><span>Intent contract</span><i aria-hidden="true" /><span>Check report</span><i aria-hidden="true" /><span>Patch proposal</span><i aria-hidden="true" /><span>Recheck</span></div>
      </section>

      <section className={styles.section} aria-labelledby="responsive-title">
        <header className={styles.sectionLead}>
          <div><span className={styles.sectionIndex}>04 · Candidate system depth</span><h2 id="responsive-title">One candidate system, all the way down.</h2></div>
          <p>Nacre is built as a complete responsive artifact with deterministic states. Its actual source is available on the detail route; release verification is still pending.</p>
        </header>
        <div className={styles.releaseShowcase}>
          <div className={styles.desktopFrame}><div className={styles.frameBar}><span>Nacre · desktop composition</span><span>Deterministic sample</span></div><div className={styles.miniProduct}><span className={styles.utility}>Sample run · NAC-0421</span><h3>Keep consequence human.</h3><div className={styles.miniTimeline}>{["Request", "Plan", "Tool activity", "Evidence review", "Human gate", "Canary"].map((item) => <span key={item}>{item}</span>)}</div><div className={styles.miniEvidence}><span>Current stage<br /><strong>Awaiting approval</strong></span><span>Evidence<br />Named, timed, and sample-bound</span></div></div></div>
          <div className={styles.mobileFrame}><div className={styles.frameBar}><span>320px narrative</span><span>Native stack</span></div><div className={styles.miniProduct}><span className={styles.utility}>NAC-0421</span><h3>One trace.</h3><div className={styles.miniTimeline}>{["Request", "Plan", "Tools", "Evidence", "Human gate", "Canary"].map((item) => <span key={item}>{item}</span>)}</div><div className={styles.miniEvidence}><strong>Awaiting approval</strong><span>Sample evidence remains visible.</span></div></div></div>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="labs-title">
        <header className={styles.sectionLead}>
          <div><span className={styles.sectionIndex}>05 · Labs</span><h2 id="labs-title">Research, not releases.</h2></div>
          <p>These directions are visual studies only. They have no install controls, verification badges, or implied availability.</p>
        </header>
        <div className={styles.researchQueue}>
          {researchQueue.map(([index, title, family, question]) => <article className={styles.researchRow} key={title}><span className={styles.researchIndex}>{index}</span><div><span className={styles.labState}>Preview only—not released</span><h3>{title}</h3></div><p>{question}</p><dl><dt>Family</dt><dd>{family}</dd></dl></article>)}
        </div>
      </section>

      <section className={styles.closing} aria-labelledby="next-title">
        <span className={styles.sectionIndex}>06 · Continue</span><h2 id="next-title">Understand the contract. Run the proof. Contribute an original artifact.</h2><p>Choose the route that matches the work in front of you. Each path stays inside the current v0.1 candidate scope.</p>
        <div className={styles.linkGrid}><Link href="/framework"><small>Framework</small><span>Understand the contract →</span></Link><Link href="/docs"><small>Docs</small><span>Follow the proof workflow →</span></Link><Link href="/docs/contributing"><small>Contribute</small><span>Propose an original artifact →</span></Link></div>
      </section>
    </main>
  );
}

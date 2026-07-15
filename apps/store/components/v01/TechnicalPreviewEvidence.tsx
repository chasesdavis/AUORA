import Link from "next/link";
import { loadTechnicalPreviewEvidence } from "@/lib/technical-preview";
import { EvidenceCopy } from "./EvidenceCopy";
import styles from "./StoreV01.module.css";

export function TechnicalPreviewEvidence({ headingId, title }: { headingId: string; title: string }) {
  const evidence = loadTechnicalPreviewEvidence();
  return (
    <div className={styles.evidenceProof} data-proof-scope={evidence.scope}>
      <header className={styles.evidenceProofHeader}>
        <div>
          <span className={styles.sectionIndex}>Technical preview · test only</span>
          <h2 id={headingId}>{title}</h2>
        </div>
        <div className={styles.evidenceBoundary} aria-label="Technical-preview release boundary">
          <span className={styles.status} data-tone="warning">Unsigned candidate · release hold</span>
          <code>publicReleaseClaim:false</code>
        </div>
      </header>

      <ol className={styles.evidenceSequence} aria-label="Nacre technical-preview proof sequence">
        {evidence.stages.map((stage) => (
          <li key={stage.id}>
            <span className={styles.evidenceIndex}>{stage.index}</span>
            <div><h3>{stage.title}</h3><p>{stage.summary}</p></div>
            <span className={styles.status} data-tone={stage.tone}>{stage.state}</span>
            <details className={styles.evidenceFile}>
              <summary>Evidence</summary>
              <code>{stage.evidencePath}</code>
              <EvidenceCopy label={`${stage.title} evidence path`} value={stage.evidencePath} />
            </details>
          </li>
        ))}
      </ol>

      <footer className={styles.evidenceProofFooter}>
        <div><span>Proof bundle</span><code>{evidence.bundleDigest}</code></div>
        <EvidenceCopy label="proof bundle digest" value={evidence.bundleDigest} />
        <div><span>Final repaired ref</span><code>{evidence.sourceRef}</code></div>
        <div><span>Validated pointer</span><code>{evidence.integrityPath}</code></div>
        <Link href="/docs/nacre#preservation">Read the preservation contract <span aria-hidden="true">→</span></Link>
      </footer>
      <p className={styles.evidenceDisclaimer}>Repository-local, ephemeral-trust proof generated {evidence.generatedAt}. It is not a public signature, package release, customer benchmark, or human release approval.</p>
    </div>
  );
}

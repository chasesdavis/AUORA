import type { Route } from "next";
import Link from "next/link";
import styles from "@/components/v01/StoreV01.module.css";
import { docGroups, docs } from "@/lib/docs-v01";

export const metadata = {
  title: "Documentation",
  description: "Follow the AUORA v0.1 candidate workflow from exact source through check, explanation, repair, and recheck.",
};

export default function DocumentationPage() {
  return (
    <main className={styles.page}>
      <header className={styles.docsHero}>
        <span className={styles.eyebrow}>Documentation · AUORA v0.1 candidate</span>
        <h1>Keep the change. Repair the drift.</h1>
        <p>{docs.length} practical chapters cover the supported project shape, Nacre source, intent, checks, evidence, bounded repair, trust, and contribution without implying a public SDK, API, or MCP product.</p>
        <div className={styles.actions}><Link className={styles.primaryAction} href="/docs/quickstart">Start the quickstart <span aria-hidden="true">→</span></Link><Link className={styles.secondaryAction} href="/docs/nacre">Understand Nacre</Link></div>
      </header>

      <section className={styles.docGroups} aria-label="Documentation chapters">
        {docGroups.map((group) => (
          <section className={styles.docGroup} key={group} aria-labelledby={`docs-${group.toLowerCase()}`}>
            <h2 id={`docs-${group.toLowerCase()}`}>{group}</h2>
            <div className={styles.chapterGrid}>
              {docs.filter((doc) => doc.group === group).map((doc) => (
                <Link className={styles.chapterCard} href={`/docs/${doc.slug}` as Route} key={doc.slug}>
                  <span className={styles.chapterMeta}>Chapter {String(doc.order).padStart(2, "0")}</span>
                  <h3>{doc.title}</h3>
                  <p>{doc.description}</p>
                  <footer><span>{doc.readingTime} read</span><span aria-hidden="true">→</span></footer>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </section>

      <section className={styles.closing} aria-labelledby="docs-proof-title">
        <span className={styles.sectionIndex}>The contract is part of the product</span><h2 id="docs-proof-title">Evidence first. Mutation last.</h2><p>AUORA keeps product behavior, design intent, evidence, and repair authority separate. Candidate and unrun states stay visible until the release obligations are actually satisfied.</p><div className={styles.actions}><Link className={styles.primaryAction} href="/docs/trust">Read trust and security <span aria-hidden="true">→</span></Link></div>
      </section>
    </main>
  );
}

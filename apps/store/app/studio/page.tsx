import type { Route } from "next";
import Link from "next/link";
import { DeveloperNav, developerStyles as styles } from "@/components/DeveloperPlatform";
import { StudioDemo } from "@/components/StudioDemo";

export const metadata = {
  title: "Studio",
  description: "A local workbench for compiling and inspecting AUORA design contracts.",
};

export default function StudioPage() {
  return (
    <main className={styles.page}>
      <DeveloperNav active="/studio" />
      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.statusLine}><strong>Studio preview</strong> · Real local API · Four compile surfaces</p>
          <h1>Inspect the decisions before implementation.</h1>
          <p>Write a bounded brief, compile it through the local framework, and examine every intermediate contract. Studio sends no content to a model provider.</p>
          <div className={styles.heroActions}>
            <Link className={styles.buttonPrimary} href="#workbench">Open the workbench</Link>
            <Link className={styles.button} href="/docs/design-language">Learn the contract model</Link>
          </div>
        </div>
        <div className={styles.twoColumn}>
          <article className={styles.plainPanel}><h3>Compile support</h3><p>Landing pages, sections, mobile flows, and backgrounds have typed compiler contracts.</p></article>
          <article className={styles.plainPanel}><h3>Registry support</h3><p>Components, templates, motion, and agent kits are discoverable artifacts but are not faked as compile surfaces.</p></article>
          <article className={styles.plainPanel}><h3>Evaluation</h3><p>Contract gates, quality dimensions, originality inputs, and missing evidence stay visible.</p></article>
          <article className={styles.plainPanel}><h3>Release authority</h3><p>Studio cannot approve publication. Render verification and human approval remain outside this workbench.</p></article>
        </div>
      </header>
      <section className={styles.section} id="workbench">
        <header className={styles.sectionCopy}>
          <p className={styles.sectionIndex}>Local workbench</p>
          <h2>Compile a real contract.</h2>
          <p>The inspector uses <code>/api/v1/design/compile</code> and <code>/api/v1/design/evaluate</code>, then displays the actual response objects.</p>
        </header>
        <div className={styles.sectionBody}><StudioDemo /></div>
      </section>
      <section className={styles.final}>
        <div>
          <h2>Move from inspection to integration.</h2>
          <p>Use the same pipeline through the TypeScript SDK, Fetch service, CLI, or MCP server depending on the caller.</p>
        </div>
        <div className={styles.heroActions}>
          <Link className={styles.buttonPrimary} href={"/sdk" as Route}>Use the SDK</Link>
          <Link className={styles.button} href="/api">Read the API boundary</Link>
        </div>
      </section>
    </main>
  );
}

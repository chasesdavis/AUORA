import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./HomeExperience.module.css";

const families = [
  ["Components", "/components", "Controls, navigation, data, feedback"],
  ["Sections", "/sections", "Heroes, proof, features, conversion"],
  ["Templates", "/templates", "Complete sites and product foundations"],
  ["Mobile", "/mobile", "Connected touch-first product flows"],
  ["Backgrounds", "/backgrounds", "Content-safe fields and atmospheres"],
  ["Motion", "/motion", "Purposeful transitions and interaction"],
  ["Agent kits", "/agent-kits", "Design workflows for agent runtimes"],
] as const;

const syntax = {
  keyword: styles.syntaxKeyword,
  string: styles.syntaxString,
  property: styles.syntaxProperty,
  function: styles.syntaxFunction,
};

function HeroCanvas() {
  return <div className={styles.heroCanvas} aria-label="Live preview of the original Aperture launch section">
    <div className={styles.heroAtmosphere} aria-hidden><i /><i /><i /></div>
    <div className={styles.previewBrowser}>
      <div className={styles.previewBar}><span><i /><i /><i /></span><b>aperture.studio</b><em>Live</em></div>
      <div className={styles.previewPage}>
        <nav aria-label="Aperture preview navigation"><b>APERTURE</b><div><span>Work</span><span>Method</span><span>Studio</span></div><button type="button">Start a project</button></nav>
        <div className={styles.previewContent}>
          <div className={styles.previewCopy}><span>Independent product studio · New York / London</span><h2>We make the<br />next thing feel<br /><em>inevitable.</em></h2><p>Strategy, identity, and digital products for companies building what comes after obvious.</p><a href="#featured">View selected work <i aria-hidden>↗</i></a></div>
          <div className={styles.previewOrb} aria-hidden><i /><i /><i /><b>01</b></div>
        </div>
        <footer><span>Scroll to explore</span><span>Selected work · 2026</span></footer>
      </div>
    </div>
  </div>;
}

function ProductRibbon() {
  return <nav className={styles.familyRibbon} aria-label="Browse artifact families">{families.map(([label, href, description], index) => <Link href={href as Route} key={label}><small>0{index + 1}</small><span><b>{label}</b><em>{description}</em></span><i aria-hidden>↗</i></Link>)}</nav>;
}

function CodeWorkbench() {
  return <section className={styles.workbench} aria-labelledby="workbench-title">
    <div className={styles.workbenchCopy}><span className={styles.eyebrow}>Designed for people. Legible to agents.</span><h2 id="workbench-title">The visual and the system stay connected.</h2><p>Every AUORA artifact can carry composition, behavior, responsive intent, and accessibility guidance alongside the interface itself. Start with the design. Inspect the contract when you need it.</p><div><Link className={styles.lightButton} href="/framework">Explore the framework <span aria-hidden>→</span></Link><Link className={styles.textLink} href="/docs">Read the documentation</Link></div></div>
    <div className={styles.codeStage}>
      <div className={styles.codeTabs}><span className={styles.activeTab}>section.tsx</span><span>intent.json</span><span>tokens.css</span><b>TypeScript</b></div>
      <pre aria-label="AUORA component example"><code>
        <span><i>01</i><b className={syntax.keyword}>import</b> {'{ '}ApertureHero{' }'} <b className={syntax.keyword}>from</b> <b className={syntax.string}>&quot;@auora/sections&quot;</b>;</span>
        <span><i>02</i></span>
        <span><i>03</i><b className={syntax.keyword}>export default function</b> <b className={syntax.function}>Launch</b>() {'{'}</span>
        <span><i>04</i>&nbsp;&nbsp;<b className={syntax.keyword}>return</b> (</span>
        <span><i>05</i>&nbsp;&nbsp;&nbsp;&nbsp;&lt;<b className={syntax.property}>ApertureHero</b></span>
        <span><i>06</i>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b className={syntax.function}>theme</b>=<b className={syntax.string}>&quot;signal-white&quot;</b></span>
        <span><i>07</i>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b className={syntax.function}>density</b>=<b className={syntax.string}>&quot;editorial&quot;</b></span>
        <span><i>08</i>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<b className={syntax.function}>motion</b>={'{{'} entrance: <b className={syntax.string}>&quot;measured&quot;</b> {'}}'}</span>
        <span><i>09</i>&nbsp;&nbsp;&nbsp;&nbsp;/&gt;</span>
        <span><i>10</i>&nbsp;&nbsp;);</span>
        <span><i>11</i>{'}'}</span>
      </code></pre>
      <div className={styles.codeReceipt}><span><i /> Responsive intent attached</span><span><i /> Reduced motion included</span><span><i /> Keyboard path documented</span></div>
    </div>
  </section>;
}

function FrameworkStrip() {
  const entries = [
    ["01", "Library", "Original, adaptable interface building blocks with a real visual point of view.", "/library"],
    ["02", "Design framework", "A shared language for intent, composition, behavior, surface, and critique.", "/framework"],
    ["03", "Developer interfaces", "SDK, CLI, API, and MCP access to the same portable design model.", "/sdk"],
  ] as const;
  return <section className={styles.framework} aria-labelledby="framework-title"><header><span className={styles.eyebrow}>One open design platform</span><h2 id="framework-title">A library you can see.<br />A system you can build on.</h2></header><div>{entries.map(([number, title, copy, href]) => <Link href={href} key={title}><small>{number}</small><h3>{title}</h3><p>{copy}</p><span>Explore <i aria-hidden>↗</i></span></Link>)}</div></section>;
}

export function HomeExperience({ showcase }: { showcase: ReactNode }) {
  return <main className={`${styles.home} auora-home`}>
    <section className={styles.hero}>
      <div className={styles.heroCopy}><span className={styles.eyebrow}>The open interface library for humans + agents</span><h1>Build interfaces<br />people <em>remember.</em></h1><p>Original components, sections, templates, motion, mobile flows, and visual systems—crafted to help ambitious products look unmistakably their own.</p><div><Link className={styles.lightButton} href="/library">Explore the library <span aria-hidden>→</span></Link><Link className={styles.darkButton} href="/docs">Start building</Link></div></div>
      <HeroCanvas />
    </section>
    <ProductRibbon />
    <div id="featured">{showcase}</div>
    <CodeWorkbench />
    <FrameworkStrip />
    <section className={styles.openSource}><span className={styles.eyebrow}>Open by default</span><h2>Take the source.<br />Make it unmistakably yours.</h2><p>AUORA is building in public under the MIT license. Use the library, extend the design model, or help shape the next release.</p><div><Link className={styles.lightButton} href="/docs/contributing">Contribute to AUORA <span aria-hidden>↗</span></Link><Link className={styles.textLink} href="/docs/installation">Installation guide</Link></div></section>
  </main>;
}

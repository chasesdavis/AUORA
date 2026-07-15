import type { CSSProperties, ReactNode } from "react";
import styles from "./PremiumPreview.module.css";

export const premiumPreviewSlugs = [
  "product-hero",
  "feature-rail",
  "testimonial-statement",
  "integration-band",
  "closing-action",
  "developer-product",
  "documentation-portal",
  "product-launch",
  "onboarding-flow",
  "mobile-library-search",
  "offline-queue-flow",
  "quiet-grid",
  "dot-field",
  "horizon-lines",
  "paper-noise",
  "signal-weave",
  "evidence-topography",
] as const;

export type PremiumPreviewSlug = (typeof premiumPreviewSlugs)[number];

type PremiumPreviewProps = {
  slug: string;
  compact?: boolean;
  className?: string;
};

type IconName =
  | "arrow"
  | "book"
  | "bolt"
  | "check"
  | "code"
  | "command"
  | "download"
  | "layers"
  | "menu"
  | "pause"
  | "play"
  | "search"
  | "signal"
  | "spark"
  | "sun"
  | "wifi";

const supportedSlugs = new Set<string>(premiumPreviewSlugs);

export function isPremiumPreviewSlug(slug: string): slug is PremiumPreviewSlug {
  return supportedSlugs.has(slug);
}

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  const paths: Record<IconName, ReactNode> = {
    arrow: <><path d="M5 12h13"/><path d="m14 7 5 5-5 5"/></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5z"/></>,
    bolt: <path d="m13.5 2-8 12h7l-2 8 8-12h-7z"/>,
    check: <path d="m5 12.5 4.2 4.2L19 7"/>,
    code: <><path d="m8 9-3 3 3 3"/><path d="m16 9 3 3-3 3"/><path d="m14 5-4 14"/></>,
    command: <path d="M9 6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3z"/>,
    download: <><path d="M12 3v12"/><path d="m7.5 11 4.5 4.5 4.5-4.5"/><path d="M5 21h14"/></>,
    layers: <><path d="m12 3-9 5 9 5 9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/></>,
    menu: <><path d="M5 8h14"/><path d="M5 16h14"/></>,
    pause: <><path d="M9 7v10"/><path d="M15 7v10"/></>,
    play: <path d="m9 7 8 5-8 5z"/>,
    search: <><circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/></>,
    signal: <><path d="M5 16.5v2"/><path d="M10 12v6.5"/><path d="M15 8v10.5"/><path d="M20 4v14.5"/></>,
    spark: <><path d="M12 2c.5 5.8 4.2 9.5 10 10-5.8.5-9.5 4.2-10 10-.5-5.8-4.2-9.5-10-10 5.8-.5 9.5-4.2 10-10Z"/></>,
    sun: <><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.56 1.56M17.51 17.51l1.56 1.56M2 12h2.2M19.8 12H22M4.93 19.07l1.56-1.56M17.51 6.49l1.56-1.56"/></>,
    wifi: <><path d="M3 9a14 14 0 0 1 18 0"/><path d="M6.5 12.5a8.5 8.5 0 0 1 11 0"/><path d="M10 16a3.5 3.5 0 0 1 4 0"/><circle cx="12" cy="19" r=".7" fill="currentColor" stroke="none"/></>,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function ArrowButton({ children, inverse = false }: { children: ReactNode; inverse?: boolean }) {
  return <button type="button" className={`${styles.action} ${inverse ? styles.actionInverse : ""}`}><span>{children}</span><Icon name="arrow" size={16}/></button>;
}

function ProductHero() {
  return (
    <section className={`${styles.scene} ${styles.heroScene}`}>
      <nav className={styles.heroNav} aria-label="Halo preview navigation">
        <a href="#halo" className={styles.wordmark}>halo</a>
        <div><a href="#light">Light</a><a href="#sound">Sound</a><a href="#story">Our story</a></div>
        <button type="button" aria-label="Open menu"><Icon name="menu"/></button>
      </nav>
      <div className={styles.heroCopy}>
        <h2>Light that<br/>listens.</h2>
        <p>Halo reads the room, follows the day, and makes every evening feel considered.</p>
        <ArrowButton>Meet Halo One</ArrowButton>
      </div>
      <div className={styles.haloVisual} aria-label="Sculptural Halo One lamp">
        <span className={styles.haloGlow}/>
        <span className={styles.haloRing}/>
        <span className={styles.haloStem}/>
        <span className={styles.haloBase}/>
      </div>
      <p className={styles.heroFootnote}>Adaptive light · Spatial sound · Recycled aluminum</p>
    </section>
  );
}

function FeatureRail() {
  const features = [
    { number: "01", title: "A quieter morning", copy: "Warm light rises before sound, tuned to your own pace.", icon: "sun" as const },
    { number: "02", title: "Sound that stays close", copy: "A focused field fills your space without filling the next room.", icon: "signal" as const },
    { number: "03", title: "Privacy by design", copy: "Presence sensing happens on device. Nothing leaves your home.", icon: "spark" as const },
  ];
  return (
    <section className={`${styles.scene} ${styles.railScene}`}>
      <header className={styles.sectionHeader}>
        <h2>Everything you need.<br/><em>Nothing you don’t.</em></h2>
        <p>Halo is designed to disappear into the rituals that make a room yours.</p>
      </header>
      <div className={styles.featureTrack}>
        {features.map((feature) => (
          <article className={styles.featurePanel} key={feature.number} tabIndex={0}>
            <div className={styles.featurePanelTop}><span>{feature.number}</span><Icon name={feature.icon}/></div>
            <div><h3>{feature.title}</h3><p>{feature.copy}</p></div>
            <span className={styles.featureLine}/>
          </article>
        ))}
      </div>
    </section>
  );
}

function TestimonialStatement() {
  return (
    <section className={`${styles.scene} ${styles.quoteScene}`}>
      <div className={styles.quoteOrb} aria-hidden><span/><span/><span/></div>
      <figure>
        <blockquote>“It does something rare: the technology is felt, but the object never asks to be noticed.”</blockquote>
        <figcaption><strong>Field Notes</strong><span>On living with Halo One</span></figcaption>
      </figure>
      <a href="#story" className={styles.textLink}>Read the story <Icon name="arrow" size={15}/></a>
    </section>
  );
}

function IntegrationBand() {
  const moments = [
    { mark: "☼", title: "Wake", detail: "Gentle sunrise" },
    { mark: "◫", title: "Focus", detail: "Clear, close sound" },
    { mark: "◐", title: "Unwind", detail: "Warm evening light" },
    { mark: "○", title: "Rest", detail: "Quiet by default" },
  ];
  return (
    <section className={`${styles.scene} ${styles.integrationScene}`}>
      <header><h2>One room.<br/>Every rhythm.</h2><p>Four scenes. One continuous day. Adjust each once, then let Halo remember.</p></header>
      <div className={styles.momentRail}>
        {moments.map((moment, index) => (
          <button type="button" className={index === 1 ? styles.momentActive : ""} key={moment.title}>
            <span>{moment.mark}</span><strong>{moment.title}</strong><small>{moment.detail}</small>
          </button>
        ))}
      </div>
      <div className={styles.dayLine}><i/><b/></div>
    </section>
  );
}

function ClosingAction() {
  return (
    <section className={`${styles.scene} ${styles.closingScene}`}>
      <div className={styles.closingLight} aria-hidden/>
      <div className={styles.closingCopy}>
        <h2>Make room<br/>for better light.</h2>
        <p>Halo One. Available in stone, ink, and warm aluminum.</p>
        <ArrowButton inverse>Choose your finish</ArrowButton>
      </div>
      <div className={styles.finishPicker} aria-label="Available finishes">
        {[["Stone", "#d8d4cb"], ["Ink", "#151515"], ["Warm aluminum", "#ad7a50"]].map(([label, color], index) => (
          <button type="button" aria-label={label} aria-pressed={index === 2} key={label} style={{ "--swatch": color } as CSSProperties}/>
        ))}
      </div>
    </section>
  );
}

function DeveloperProduct() {
  return (
    <section className={`${styles.scene} ${styles.developerScene}`}>
      <nav className={styles.developerNav} aria-label="Relay preview navigation">
        <a href="#relay" className={styles.relayMark}><span>R</span>Relay</a>
        <div><a href="#product">Product</a><a href="#docs">Docs</a><a href="#company">Company</a></div>
        <button type="button">Start building <Icon name="arrow" size={14}/></button>
      </nav>
      <div className={styles.developerCopy}>
        <h2>Every event.<br/><em>Exactly once.</em></h2>
        <p>A durable message layer for software that cannot afford to lose the thread.</p>
        <div><ArrowButton>Read the quickstart</ArrowButton><a href="#github">View source</a></div>
      </div>
      <div className={styles.codeWindow}>
        <header><span/><span/><span/><b>route.ts</b><small>TypeScript</small></header>
        <pre aria-label="Relay TypeScript example"><code><i>import</i> {'{ relay }'} <i>from</i> <em>&quot;@relay/core&quot;</em>{"\n\n"}<i>export const</i> handler = relay(<em>&quot;order.created&quot;</em>,{"\n  "}<i>async</i> ({'{ event, step }'}) =&gt; {'{'}{"\n    "}<i>await</i> step.run(<em>&quot;reserve-stock&quot;</em>, () =&gt;{"\n      "}inventory.reserve(event.order){"\n    "}){"\n  }\n"}{'})'}</code></pre>
        <div className={styles.codeResult}><span><Icon name="check" size={14}/> Delivered</span><code>evt_7q2m</code><small>42 ms</small></div>
      </div>
      <div className={styles.deliveryPath} aria-hidden><i/><i/><i/><span/></div>
    </section>
  );
}

function DocumentationPortal() {
  const navItems = ["Overview", "Send an event", "Create a consumer", "Retries", "Idempotency"];
  return (
    <section className={`${styles.scene} ${styles.docsScene}`}>
      <header className={styles.docsTopbar}>
        <a href="#relay" className={styles.relayMark}><span>R</span>Relay <small>Docs</small></a>
        <label><Icon name="search" size={15}/><input aria-label="Search Relay documentation" placeholder="Search documentation"/><kbd>⌘K</kbd></label>
        <a href="#source">Source ↗</a>
      </header>
      <aside className={styles.docsSidebar}>
        <span>GET STARTED</span>{navItems.map((item, index) => <a className={index === 2 ? styles.docsActive : ""} href={`#${item.toLowerCase().replaceAll(" ", "-")}`} key={item}>{item}</a>)}
        <span>BUILD</span>{["Workflows", "Schedules", "Webhooks"].map((item) => <a href={`#${item.toLowerCase()}`} key={item}>{item}</a>)}
      </aside>
      <article className={styles.docsArticle}>
        <p>Consumers</p><h2>Create a consumer</h2>
        <p>A consumer handles one event type. Relay guarantees that a message is acknowledged before it leaves the queue.</p>
        <div className={styles.callout}><Icon name="bolt" size={17}/><p><strong>Keep handlers small.</strong> Use steps for work that can be retried independently.</p></div>
        <h3>Define the handler</h3>
        <pre><code><i>const</i> onOrder = relay.consumer({'{'}{"\n  "}event: <em>&quot;order.created&quot;</em>,{"\n  "}handle: ({'{ order }'}) =&gt; ship(order){"\n"}{'}'})</code></pre>
      </article>
      <aside className={styles.docsToc}><b>On this page</b><a href="#define">Define the handler</a><a href="#publish">Publish an event</a><a href="#test">Test locally</a></aside>
    </section>
  );
}

function ProductLaunch() {
  return (
    <section className={`${styles.scene} ${styles.launchScene}`}>
      <nav className={styles.launchNav} aria-label="Arc preview navigation"><a href="#arc">ARC / 01</a><div><a href="#object">Object</a><a href="#process">Process</a><a href="#journal">Journal</a></div><button type="button">Reserve</button></nav>
      <div className={styles.launchTitle}><span>Portable listening, reimagined</span><h2>Sound,<br/>given form.</h2></div>
      <div className={styles.speaker} aria-label="Arc 01 portable speaker"><i/><b/><span/></div>
      <div className={styles.launchDetails}><p>Machined from a single body of aluminum. Tuned to sound natural wherever you set it down.</p><a href="#object">Discover the object <Icon name="arrow" size={15}/></a></div>
      <span className={styles.launchIndex}>01 — 04</span>
    </section>
  );
}

function PhoneShell({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <div className={`${styles.phone} ${light ? styles.phoneLight : ""}`}><div className={styles.phoneTop}><span>9:41</span><i/><div><Icon name="signal" size={12}/><Icon name="wifi" size={12}/><b/></div></div>{children}<span className={styles.homeIndicator}/></div>;
}

function OnboardingFlow() {
  return (
    <section className={`${styles.scene} ${styles.mobileScene} ${styles.onboardingScene}`}>
      <div className={styles.mobileBackdrop}><span>the long way</span><h2>Trips that leave<br/>room to wander.</h2></div>
      <PhoneShell>
        <div className={styles.onboardingPhoto}><span>36° 32′ N</span><strong>Madeira</strong></div>
        <div className={styles.onboardingContent}>
          <div className={styles.progressDots}><i/><i/><i/></div>
          <p>Plan less.<br/><em>Notice more.</em></p>
          <span>Build a thoughtful route around the pace you actually want.</span>
          <button type="button">Begin <Icon name="arrow" size={15}/></button>
          <a href="#signin">I already have a trip</a>
        </div>
      </PhoneShell>
    </section>
  );
}

function MobileLibrarySearch() {
  const recordings = [
    { title: "Rain on Mercer", place: "New York · 06:12", color: "#cc6d46" },
    { title: "Last ferry", place: "Porto · 04:48", color: "#8da1a3" },
    { title: "Pines after snow", place: "Nagano · 08:03", color: "#767a66" },
  ];
  return (
    <section className={`${styles.scene} ${styles.mobileScene} ${styles.libraryScene}`}>
      <div className={styles.libraryCopy}><span>SONORA</span><h2>Find a place<br/>by how it sounds.</h2><p>A field-recording library for focus, sleep, and the spaces in between.</p></div>
      <PhoneShell light>
        <header className={styles.libraryHeader}><button type="button" aria-label="Open menu"><Icon name="menu" size={18}/></button><strong>Sonora</strong><button type="button" aria-label="Saved recordings"><Icon name="book" size={17}/></button></header>
        <div className={styles.libraryBody}>
          <h3>Where would you<br/>like to go?</h3>
          <label><Icon name="search" size={16}/><input aria-label="Search recordings" defaultValue="Quiet weather"/><button type="button" aria-label="Clear search">×</button></label>
          <nav aria-label="Recording filters"><button className={styles.filterActive} type="button">All</button><button type="button">Weather</button><button type="button">Cities</button><button type="button">Nature</button></nav>
          <div className={styles.recordings}>{recordings.map((recording, index) => <button type="button" key={recording.title}><i style={{ "--cover": recording.color } as CSSProperties}><span/><b>{index === 0 ? <Icon name="pause" size={14}/> : <Icon name="play" size={14}/>}</b></i><span><strong>{recording.title}</strong><small>{recording.place}</small></span></button>)}</div>
        </div>
        <div className={styles.nowPlaying}><i/><span><strong>Rain on Mercer</strong><small>Playing softly</small></span><button type="button" aria-label="Pause"><Icon name="pause" size={15}/></button></div>
      </PhoneShell>
    </section>
  );
}

function OfflineQueueFlow() {
  return (
    <section className={`${styles.scene} ${styles.mobileScene} ${styles.offlineScene}`}>
      <div className={styles.routeMap} aria-hidden><i/><i/><i/><i/><span/><b/></div>
      <div className={styles.offlineCopy}><span>Northline</span><h2>Your route.<br/>Still with you.</h2><p>Maps, notes, and tickets stay available when the signal doesn’t.</p></div>
      <PhoneShell light>
        <header className={styles.routeHeader}><button type="button" aria-label="Go back">←</button><span><strong>Saturday</strong><small>Madeira · offline</small></span><button type="button" aria-label="More options">•••</button></header>
        <div className={styles.offlineMap} aria-label="Offline walking route"><i/><i/><span/><b/><em/><small>LEVADA DO CALDEIRÃO VERDE</small></div>
        <div className={styles.routeSheet}>
          <div><span>Saved to this phone</span><Icon name="check" size={15}/></div>
          <h3>Forest to falls</h3><p>Follow the levada past four tunnels. Your ticket and turn notes are ready offline.</p>
          <ol><li><i/>Ribeiro Frio trailhead <small>Start here</small></li><li><i/>Tunnel four <small>Bring a light</small></li><li><i/>Caldeirão Verde <small>End point</small></li></ol>
          <button type="button"><Icon name="download" size={15}/> Offline details</button>
        </div>
      </PhoneShell>
    </section>
  );
}

type BackgroundKind = "grid" | "dots" | "horizon" | "paper" | "weave" | "topography";

function BackgroundPreview({ kind }: { kind: BackgroundKind }) {
  const copy: Record<BackgroundKind, { label: string; title: ReactNode; body: string }> = {
    grid: { label: "ARCHITECTURE / 01", title: <>Make space<br/>for the idea.</>, body: "A measured field that gives structure without becoming the subject." },
    dots: { label: "FIELD NOTES / 02", title: <>Signals,<br/><em>softly held.</em></>, body: "A precise dot field with a calm center for long-form reading." },
    horizon: { label: "DEPTH STUDY / 03", title: <>Look beyond<br/>the obvious.</>, body: "Layered horizons introduce distance while keeping the reading plane still." },
    paper: { label: "MATERIAL / 04", title: <>Ideas deserve<br/>a surface.</>, body: "A tactile paper grain for editorial pages, portfolios, and quiet products." },
    weave: { label: "SIGNAL / 05", title: <>Connection<br/>without noise.</>, body: "A directional weave that gathers energy at the edge of the canvas." },
    topography: { label: "TERRAIN / 06", title: <>Follow the<br/>shape of thought.</>, body: "Contour lines drift around a protected content field." },
  };
  const item = copy[kind];
  return (
    <section className={`${styles.scene} ${styles.backgroundScene} ${styles[`background_${kind}`]}`}>
      <div className={styles.backgroundTexture} aria-hidden>{kind === "horizon" || kind === "topography" ? Array.from({ length: 8 }, (_, index) => <i key={index}/>) : null}</div>
      <div className={styles.backgroundCopy}><span>{item.label}</span><h2>{item.title}</h2><p>{item.body}</p></div>
      <div className={styles.backgroundMeta}><span>CSS native</span><span>Content safe</span><span>Motion optional</span></div>
      <button type="button" className={styles.backgroundAction} aria-label="Explore background"><Icon name="arrow" size={17}/></button>
    </section>
  );
}

function renderPreview(slug: PremiumPreviewSlug) {
  switch (slug) {
    case "product-hero": return <ProductHero/>;
    case "feature-rail": return <FeatureRail/>;
    case "testimonial-statement": return <TestimonialStatement/>;
    case "integration-band": return <IntegrationBand/>;
    case "closing-action": return <ClosingAction/>;
    case "developer-product": return <DeveloperProduct/>;
    case "documentation-portal": return <DocumentationPortal/>;
    case "product-launch": return <ProductLaunch/>;
    case "onboarding-flow": return <OnboardingFlow/>;
    case "mobile-library-search": return <MobileLibrarySearch/>;
    case "offline-queue-flow": return <OfflineQueueFlow/>;
    case "quiet-grid": return <BackgroundPreview kind="grid"/>;
    case "dot-field": return <BackgroundPreview kind="dots"/>;
    case "horizon-lines": return <BackgroundPreview kind="horizon"/>;
    case "paper-noise": return <BackgroundPreview kind="paper"/>;
    case "signal-weave": return <BackgroundPreview kind="weave"/>;
    case "evidence-topography": return <BackgroundPreview kind="topography"/>;
  }
}

export function PremiumPreview({ slug, compact = false, className = "" }: PremiumPreviewProps) {
  if (!isPremiumPreviewSlug(slug)) return null;
  return (
    <div className={[styles.root, compact ? styles.compact : "", className].filter(Boolean).join(" ")} data-premium-preview={slug}>
      {renderPreview(slug)}
    </div>
  );
}

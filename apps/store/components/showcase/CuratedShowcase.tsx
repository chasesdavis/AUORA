"use client";

import { useState } from "react";
import styles from "./CuratedShowcase.module.css";

type IconProps = { className?: string };

function ArrowIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  );
}

function LinkIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" aria-hidden="true">
      <path d="M8.2 11.8a3.4 3.4 0 0 0 4.8 0l2-2a3.4 3.4 0 0 0-4.8-4.8l-1.1 1.1M11.8 8.2a3.4 3.4 0 0 0-4.8 0l-2 2A3.4 3.4 0 0 0 9.8 15l1.1-1.1" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.45" />
    </svg>
  );
}

function CheckIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" aria-hidden="true">
      <path d="m5 10.5 3.1 3L15.4 6" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
    </svg>
  );
}

function SunIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="3.25" fill="none" stroke="currentColor" strokeWidth="1.35" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.35" />
    </svg>
  );
}

function CalendarIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="5.5" width="16" height="14.5" rx="3" fill="none" stroke="currentColor" strokeWidth="1.35" />
      <path d="M8 3.5v4M16 3.5v4M4 10h16" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.35" />
    </svg>
  );
}

function BookmarkIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6.5 4.5h11v16l-5.5-3.4-5.5 3.4z" fill="none" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.35" />
    </svg>
  );
}

function PersonIcon({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8.25" r="3.25" fill="none" stroke="currentColor" strokeWidth="1.35" />
      <path d="M5.5 20c.5-4 2.7-6 6.5-6s6 2 6.5 6" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.35" />
    </svg>
  );
}

const showcaseLinks = [
  ["component", "Component"],
  ["section", "Section"],
  ["template", "Template"],
  ["mobile", "Mobile"],
  ["background", "Background"],
  ["workflow", "Agent workflow"],
] as const;

const handoffDurations = ["24 hours", "7 days", "No expiry"] as const;

const workflowPhases = [
  {
    name: "Shape",
    title: "Find the single idea",
    detail: "Reduce the brief to a quiet reading experience with one decisive product moment.",
    status: "Brief resolved",
  },
  {
    name: "Compose",
    title: "Build the visual rhythm",
    detail: "Alternate editorial whitespace with an edge-to-edge product demonstration.",
    status: "Structure composed",
  },
  {
    name: "Polish",
    title: "Resolve every state",
    detail: "Tune contrast, narrow-screen order, keyboard focus, and restrained response motion.",
    status: "Ready for review",
  },
] as const;

function SpecimenHeading({
  number,
  family,
  title,
  description,
}: {
  number: string;
  family: string;
  title: string;
  description: string;
}) {
  return (
    <header className={styles.specimenHeading}>
      <div className={styles.specimenIndex} aria-hidden="true">{number}</div>
      <div>
        <p className={styles.family}>{family}</p>
        <h3>{title}</h3>
      </div>
      <p className={styles.specimenDescription}>{description}</p>
    </header>
  );
}

export function CuratedShowcase() {
  const [handoffOpen, setHandoffOpen] = useState(true);
  const [handoffReady, setHandoffReady] = useState(false);
  const [handoffCopied, setHandoffCopied] = useState(false);
  const [handoffDuration, setHandoffDuration] = useState<(typeof handoffDurations)[number]>("7 days");
  const [mobileTab, setMobileTab] = useState<"today" | "library" | "profile">("today");
  const [workflowPhase, setWorkflowPhase] = useState(1);

  return (
    <section className={styles.showcase} aria-labelledby="curated-showcase-title">
      <header className={styles.showcaseIntro}>
        <div>
          <p>Curated originals</p>
          <h2 id="curated-showcase-title">Interfaces worth building with.</h2>
        </div>
        <p>
          Full-scale, responsive specimens made for real product contexts. Every piece has a clear job,
          a distinct visual thesis, and interaction states you can try.
        </p>
      </header>

      <nav className={styles.showcaseNav} aria-label="Curated showcase categories">
        {showcaseLinks.map(([target, label], index) => (
          <a href={`#showcase-${target}`} key={target}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            {label}
          </a>
        ))}
      </nav>

      <article className={styles.specimen} id="showcase-component">
        <SpecimenHeading
          number="01"
          family="Interactive component"
          title="Review handoff"
          description="A focused sharing control that turns an ambiguous link into a deliberate review window, with a visible receipt and a clean recovery path."
        />
        <div className={`${styles.canvas} ${styles.handoffCanvas}`}>
          <div className={styles.handoffBackdrop} aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <section className={styles.handoffApp} aria-label="Review handoff component demonstration">
            <header className={styles.handoffBar}>
              <a className={styles.monoWordmark} href="#showcase-component" aria-label="Fold home">FOLD</a>
              <div className={styles.documentIdentity}>
                <span>Spring collection</span>
                <small>Campaign concept</small>
              </div>
              <div className={styles.presence} aria-label="Maya and Theo are viewing">
                <span>M</span><span>T</span>
              </div>
              <button
                className={styles.shareButton}
                type="button"
                aria-expanded={handoffOpen}
                aria-controls="handoff-panel"
                onClick={() => {
                  setHandoffOpen((open) => !open);
                  setHandoffReady(false);
                  setHandoffCopied(false);
                }}
              >
                Share for review <ArrowIcon />
              </button>
            </header>
            <div className={styles.documentStage}>
              <div className={styles.poster} aria-hidden="true">
                <div className={styles.posterType}><span>FORM</span><span>MEETS</span><span>LIGHT</span></div>
                <div className={styles.posterObject}><i /><b /></div>
                <p>Objects for slower rooms.</p>
              </div>
              <div className={styles.posterShadow} aria-hidden="true" />
              {handoffOpen ? (
                <div className={styles.handoffPanel} id="handoff-panel">
                  {handoffReady ? (
                    <div className={styles.handoffReceipt} role="status">
                      <span className={styles.receiptIcon}><CheckIcon /></span>
                      <div>
                        <h4>Review link ready</h4>
                        <p>Comments stay open for {handoffDuration.toLowerCase()}.</p>
                      </div>
                      <button type="button" onClick={() => setHandoffCopied(true)}>
                        {handoffCopied ? <CheckIcon /> : <LinkIcon />} {handoffCopied ? "Copied" : "Copy link"}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className={styles.handoffPanelHead}>
                        <div><h4>Create a review window</h4><p>View and comment. Editing stays locked.</p></div>
                        <button type="button" aria-label="Close review handoff" onClick={() => setHandoffOpen(false)}>×</button>
                      </div>
                      <fieldset className={styles.durationPicker}>
                        <legend>Keep comments open for</legend>
                        {handoffDurations.map((duration) => (
                          <button
                            type="button"
                            aria-pressed={handoffDuration === duration}
                            className={handoffDuration === duration ? styles.selectedDuration : undefined}
                            key={duration}
                            onClick={() => setHandoffDuration(duration)}
                          >
                            <span>{duration}</span>
                            <i aria-hidden="true" />
                          </button>
                        ))}
                      </fieldset>
                      <button className={styles.createLinkButton} type="button" onClick={() => { setHandoffReady(true); setHandoffCopied(false); }}>
                        Create review link <ArrowIcon />
                      </button>
                    </>
                  )}
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </article>

      <article className={styles.specimen} id="showcase-section">
        <SpecimenHeading
          number="02"
          family="Landing-page section"
          title="Stillpoint product reveal"
          description="A cinematic product introduction that gives one physical object room to carry the story, without burying it beneath feature cards."
        />
        <div className={`${styles.canvas} ${styles.stillpointCanvas}`}>
          <section className={styles.stillpointSection} aria-label="Stillpoint product landing section">
            <div className={styles.stillpointGlow} aria-hidden="true" />
            <div className={styles.stillpointNav}>
              <span>STILLPOINT</span>
              <div><a href="#showcase-section">Arc One</a><a href="#showcase-section">Journal</a></div>
              <a href="#showcase-section">Discover <ArrowIcon /></a>
            </div>
            <div className={styles.stillpointCopy}>
              <h4>A quieter way<br />through deep work.</h4>
              <p>Arc One shapes a private field of sound around your desk, then disappears into the room.</p>
              <a href="#showcase-section">Meet Arc One <ArrowIcon /></a>
            </div>
            <div className={styles.arcObject} aria-label="Arc One product illustration">
              <span className={styles.arcHalo} aria-hidden="true" />
              <span className={styles.arcShadow} aria-hidden="true" />
              <div className={styles.arcDevice} aria-hidden="true">
                <i /><b /><span />
              </div>
              <div className={styles.arcDial} aria-hidden="true"><span /><i /></div>
            </div>
            <div className={styles.stillpointFoot}>
              <span>01 — Focus</span>
              <p>Turn the dial. Let the room fall away.</p>
              <span>Scroll to listen ↓</span>
            </div>
          </section>
        </div>
      </article>

      <article className={styles.specimen} id="showcase-template">
        <SpecimenHeading
          number="03"
          family="Complete template"
          title="Common Ground"
          description="A complete, conversion-ready launch template for an ambitious technical product—direct in its promise, specific in its demonstration, and editorial in its pacing."
        />
        <div className={`${styles.canvas} ${styles.templateCanvas}`}>
          <div className={styles.templatePage}>
            <header className={styles.templateNav}>
              <a href="#showcase-template" className={styles.commonGroundMark}><i aria-hidden="true" />Common Ground</a>
              <nav aria-label="Common Ground template navigation"><a href="#showcase-template">Product</a><a href="#showcase-template">Principles</a><a href="#showcase-template">Company</a></nav>
              <a href="#showcase-template" className={styles.templateNavAction}>Request access <ArrowIcon /></a>
            </header>
            <section className={styles.templateHero}>
              <div className={styles.templateHeroCopy}>
                <h4>Decisions that<br />hold up outside.</h4>
                <p>Common Ground turns fragmented environmental data into a shared operating picture for the people doing the work.</p>
                <div><a href="#showcase-template">Request access <ArrowIcon /></a><a href="#showcase-template">See how it works</a></div>
              </div>
              <div className={styles.terrainVisual} aria-label="Terrain planning product preview">
                <div className={styles.mapTopbar}><span>North basin / Spring plan</span><b>Live workspace</b></div>
                <div className={styles.mapCanvas}>
                  <span className={styles.contourOne} /><span className={styles.contourTwo} /><span className={styles.contourThree} />
                  <div className={styles.mapRiver} aria-hidden="true" />
                  <div className={styles.mapPlan} aria-hidden="true"><i /><i /><i /><i /></div>
                  <div className={styles.mapNote}><span>03</span><p>Restore the east bank before the next field window.</p></div>
                </div>
                <div className={styles.mapTimeline}><span>Apr</span><i /><b>May 18</b><i /><span>Jun</span></div>
              </div>
            </section>
            <section className={styles.templateStatement}>
              <p>Built for teams who need to see the same ground, understand the tradeoffs, and move together.</p>
              <div><span>Plan</span><span>Coordinate</span><span>Learn</span></div>
            </section>
          </div>
        </div>
      </article>

      <article className={styles.specimen} id="showcase-mobile">
        <SpecimenHeading
          number="04"
          family="Mobile app screen"
          title="Aster daily rhythm"
          description="A touch-first day planner that keeps time, energy, and recovery in one calm view instead of turning a human day into a dense dashboard."
        />
        <div className={`${styles.canvas} ${styles.mobileCanvas}`}>
          <div className={styles.mobileAtmosphere} aria-hidden="true"><span /><span /></div>
          <div className={styles.mobileStory}>
            <span>Designed around attention</span>
            <h4>Your day has a shape.<br />Aster helps you keep it.</h4>
            <p>Plans flex around your energy, while important commitments remain unmistakably clear.</p>
          </div>
          <div className={styles.phoneFrame}>
            <div className={styles.phoneTop} aria-hidden="true"><span>9:41</span><i /><b>● ●</b></div>
            <div className={styles.phoneScreen}>
              {mobileTab === "today" ? (
                <div className={styles.todayView}>
                  <header><div><p>Sunday, May 24</p><h4>Good morning,<br />Sasha.</h4></div><button type="button" aria-label="Open appearance settings"><SunIcon /></button></header>
                  <div className={styles.energyArc}><span>Open morning</span><strong>3h 20m</strong><i aria-hidden="true" /></div>
                  <section className={styles.dayPlan} aria-label="Today’s plan">
                    <div className={styles.planItem}><time>09:30</time><i /><div><strong>Studio session</strong><span>Product narrative</span></div><small>90 min</small></div>
                    <div className={`${styles.planItem} ${styles.planItemQuiet}`}><time>11:15</time><i /><div><strong>Walk outside</strong><span>Leave the phone behind</span></div><small>30 min</small></div>
                    <div className={styles.planItem}><time>14:00</time><i /><div><strong>Review with June</strong><span>Final composition</span></div><small>45 min</small></div>
                  </section>
                </div>
              ) : null}
              {mobileTab === "library" ? (
                <div className={styles.libraryView}>
                  <p>Saved rhythms</p><h4>Return to what<br />works for you.</h4>
                  <button type="button"><span>Deep work morning</span><small>Focus · walk · review</small><ArrowIcon /></button>
                  <button type="button"><span>Gentle reset</span><small>Clear · move · plan</small><ArrowIcon /></button>
                  <button type="button"><span>Studio afternoon</span><small>Make · pause · refine</small><ArrowIcon /></button>
                </div>
              ) : null}
              {mobileTab === "profile" ? (
                <div className={styles.profileView}>
                  <div className={styles.profilePortrait}>S</div><p>Your Aster</p><h4>Built around your<br />natural pace.</h4>
                  <dl><div><dt>Week begins</dt><dd>Monday</dd></div><div><dt>Quiet hours</dt><dd>8:00–11:30</dd></div><div><dt>Planning style</dt><dd>Flexible</dd></div></dl>
                </div>
              ) : null}
              <nav className={styles.mobileNav} aria-label="Aster app navigation">
                <button type="button" aria-pressed={mobileTab === "today"} onClick={() => setMobileTab("today")}><CalendarIcon /><span>Today</span></button>
                <button type="button" aria-pressed={mobileTab === "library"} onClick={() => setMobileTab("library")}><BookmarkIcon /><span>Library</span></button>
                <button type="button" aria-pressed={mobileTab === "profile"} onClick={() => setMobileTab("profile")}><PersonIcon /><span>You</span></button>
              </nav>
            </div>
          </div>
        </div>
      </article>

      <article className={styles.specimen} id="showcase-background">
        <SpecimenHeading
          number="05"
          family="Animated background"
          title="Nocturne field"
          description="A content-safe depth field with slow orbital motion, restrained iridescence, and quiet edges that preserve the reading zone at every crop."
        />
        <div className={`${styles.canvas} ${styles.nocturneCanvas}`}>
          <div className={styles.nocturneGrid} aria-hidden="true" />
          <div className={styles.nocturneLight} aria-hidden="true" />
          <div className={styles.nocturneOrbit} aria-hidden="true"><span /><span /><span /></div>
          <div className={styles.nocturneRibbon} aria-hidden="true"><i /><i /><i /></div>
          <div className={styles.nocturneDust} aria-hidden="true" />
          <div className={styles.nocturneContent}>
            <p>NOCTURNE / 01</p>
            <h4>Move through<br />the unknown.</h4>
            <span>A quiet field for launch moments, editorial statements, and spatial products.</span>
            <a href="#showcase-background">Enter the field <ArrowIcon /></a>
          </div>
          <div className={styles.nocturneCoordinates} aria-hidden="true"><span>43.7302° N</span><span>07.4211° E</span></div>
        </div>
      </article>

      <article className={styles.specimen} id="showcase-workflow">
        <SpecimenHeading
          number="06"
          family="Agent-facing workflow"
          title="Composition room"
          description="A design workspace where an agent’s decisions stay legible: the human brief remains anchored while structure, hierarchy, and responsive behavior resolve in view."
        />
        <div className={`${styles.canvas} ${styles.workflowCanvas}`}>
          <section className={styles.workflowApp} aria-label="Agent composition workflow demonstration">
            <header className={styles.workflowBar}>
              <a href="#showcase-workflow" className={styles.workflowMark}><i aria-hidden="true" />ROOM</a>
              <span>Common Ground / Launch page</span>
              <div><button type="button">Share</button><button type="button">Review composition <ArrowIcon /></button></div>
            </header>
            <div className={styles.workflowBody}>
              <aside className={styles.briefPane}>
                <span>Human brief</span>
                <blockquote>“Make a technical climate product feel grounded, direct, and genuinely useful to field teams.”</blockquote>
                <dl>
                  <div><dt>Audience</dt><dd>Regional operators</dd></div>
                  <div><dt>Primary action</dt><dd>Request access</dd></div>
                  <div><dt>Character</dt><dd>Calm, exact, field-ready</dd></div>
                </dl>
                <button type="button">Edit brief</button>
              </aside>
              <div className={styles.compositionPane}>
                <div className={styles.phaseRail} role="tablist" aria-label="Composition phases">
                  {workflowPhases.map((phase, index) => (
                    <button
                      key={phase.name}
                      type="button"
                      role="tab"
                      aria-selected={workflowPhase === index}
                      aria-controls="composition-phase-panel"
                      onClick={() => setWorkflowPhase(index)}
                    >
                      <span>{String(index + 1).padStart(2, "0")}</span>{phase.name}
                    </button>
                  ))}
                </div>
                <div className={styles.phaseNarrative} id="composition-phase-panel" role="tabpanel">
                  <span>{workflowPhases[workflowPhase].status}</span>
                  <h4>{workflowPhases[workflowPhase].title}</h4>
                  <p>{workflowPhases[workflowPhase].detail}</p>
                </div>
                <div className={`${styles.compositionPreview} ${styles[`compositionPreview${workflowPhase}`]}`} aria-label="Generated Common Ground landing page composition">
                  <div className={styles.previewNav}><b><i /> Common Ground</b><span>Product&nbsp;&nbsp;&nbsp; Company&nbsp;&nbsp;&nbsp; Request access →</span></div>
                  <div className={styles.previewHero}><h5>Decisions that<br />hold up outside.</h5><p>One operating picture for the people doing the work.</p><button type="button">Request access <ArrowIcon /></button></div>
                  <div className={styles.previewMap} aria-hidden="true"><span /><span /><span /><i /></div>
                  <div className={styles.previewFooter}><span>Plan</span><span>Coordinate</span><span>Learn</span></div>
                </div>
              </div>
              <aside className={styles.inspectorPane}>
                <span>Decisions</span>
                <ul>
                  <li><i />Promise stays above the product</li>
                  <li><i />Map becomes primary evidence</li>
                  <li><i />Action repeats only at closure</li>
                </ul>
                <div><span>Responsive behavior</span><p>At narrow widths, the map follows the promise and the supporting statement becomes a single reading column.</p></div>
                <button type="button"><CheckIcon /> Accept this phase</button>
              </aside>
            </div>
          </section>
        </div>
      </article>
    </section>
  );
}

import type { CSSProperties } from "react";
import { FlagshipPreview } from "@/components/FlagshipPreview";
import { isPremiumPreviewSlug, PremiumPreview } from "@/components/previews/PremiumPreview";

type PreviewProps = { slug: string; compact?: boolean };
const flagshipSlugs = new Set([
  "state-morph-action", "validation-relay", "decision-dialog", "intent-command",
  "recovery-notice-queue", "recovery-dropzone", "evidence-table", "adaptive-navigation-rail",
  "presence-ledger", "narrative-progress-rail", "focus-field", "contrast-field",
]);

const Icon = ({ children }: { children: string }) => <span className="pv2-icon" aria-hidden>{children}</span>;

function SignalTable() {
  const rows = [
    ["Ava Patel", "Active", "Owner", "Platform"],
    ["Liam Chen", "Active", "Maintainer", "Core"],
    ["Noah Kim", "Invited", "Editor", "Docs"],
    ["Mia Rodriguez", "Disabled", "Viewer", "Design"],
  ];
  return <div className="pv2-table"><header><div><b>Team members</b><span>Manage access and roles.</span></div><button type="button">Add member</button></header><div className="pv2-table-head"><span>Name</span><span>Status</span><span>Role</span><span>Team</span></div>{rows.map(([name, status, role, team]) => <div className="pv2-table-row" key={name}><b><i>{name.split(" ").map((word) => word[0]).join("")}</i>{name}</b><span><em className={`is-${status.toLowerCase()}`} />{status}</span><span>{role}</span><span>{team}</span></div>)}</div>;
}

function BriefPrism() {
  const stages = [["01", "Brief", "Ready"], ["02", "Intent", "In review"], ["03", "Artifact", "Queued"], ["04", "Evidence", "Queued"]];
  return <div className="pv2-brief"><aside><span>Project</span><strong>Launch workspace</strong>{stages.map(([number, label, state], index) => <button className={index === 1 ? "active" : ""} type="button" key={label}><i>{number}</i><span>{label}</span><small>{state}</small></button>)}</aside><section><header><span>Design intent</span><b>2 of 4 complete</b></header><h3>Make the next action obvious without removing context.</h3><dl><div><dt>Composition</dt><dd>Split tempo</dd></div><div><dt>Density</dt><dd>Focused</dd></div><div><dt>Motion</dt><dd>Functional</dd></div></dl><footer><button type="button">Previous</button><button type="button">Continue</button></footer></section></div>;
}

function EvidencePulse() {
  const checks = [["Accessibility", "Passed"], ["Responsive states", "Passed"], ["Provenance", "Recorded"], ["Visual review", "In review"]];
  return <div className="pv2-evidence"><header><div><span>Release readiness</span><b>12 checks complete</b></div><strong>92%</strong></header><div className="pv2-progress"><i /></div><ul>{checks.map(([label, status], index) => <li key={label}><Icon>{index === 3 ? "○" : "✓"}</Icon><span>{label}</span><b>{status}</b></li>)}</ul><button type="button">Review remaining evidence</button></div>;
}

function EditorialProof() {
  return <div className="pv2-editorial"><div><span>Design infrastructure</span><h3>A system your team can understand, extend, and trust.</h3><p>Move from interface decisions to inspectable source without losing the reasoning that shaped them.</p><a href="/framework">Explore the framework <span aria-hidden>→</span></a></div><dl><div><dt>60</dt><dd>Catalog artifacts</dd></div><div><dt>7</dt><dd>Connected families</dd></div><div><dt>MIT</dt><dd>Open source</dd></div></dl></div>;
}

function DecisionLedger() {
  const rows = [
    ["01", "Keep the reading field quiet", "Accepted", "Improves scan speed across dense pages."],
    ["02", "Expose every blocked gate", "Testing", "Prevents incomplete evidence reading as passed."],
    ["03", "Let density follow the task", "Accepted", "Preserves context without uniform card grids."],
  ];
  return <div className="pv2-ledger"><header><div><span>Decision log</span><b>Interface foundation</b></div><button type="button">New decision</button></header>{rows.map(([n, title, status, reason]) => <article key={n}><span>{n}</span><div><b>{title}</b><p>{reason}</p></div><small>{status}</small></article>)}</div>;
}

function HandoffRunway() {
  const stages = [["Brief", "Complete"], ["Intent", "Complete"], ["Artifact", "Current"], ["Evidence", "Queued"]];
  return <div className="pv2-runway"><header><div><span>Release workflow</span><b>Marketing site system</b></div><small>Updated 8m ago</small></header><ol>{stages.map(([name, state], index) => <li className={state.toLowerCase()} key={name}><i>{state === "Complete" ? "✓" : index + 1}</i><div><b>{name}</b><span>{state}</span></div>{index < stages.length - 1 ? <em /> : null}</li>)}</ol><footer><p>One visual comparison remains attached to this release.</p><button type="button">Open artifact</button></footer></div>;
}

function ReleaseObservatory() {
  return <div className="pv2-observatory"><aside><b><i>A</i> Acme</b><div className="pv2-preview-nav">{[["⌂", "Overview"], ["□", "Projects"], ["◇", "Components"], ["▤", "Evaluations"], ["⚙", "Settings"]].map(([icon, label], index) => <span className={index === 0 ? "active" : ""} key={label}><i>{icon}</i>{label}</span>)}</div><small>Workspace 01</small></aside><div className="pv2-preview-main"><header><div><span>Overview</span><b>Good morning, Ava.</b></div><button type="button">Create release</button></header><section className="pv2-stat-row"><article><span>Active projects</span><b>24</b><small>+12% this month</small></article><article><span>Artifacts ready</span><b>18</b><small>3 awaiting review</small></article><article><span>Tasks due</span><b>8</b><small>2 need attention</small></article></section><section className="pv2-activity"><header><b>Recent activity</b><span>View all</span></header>{["Design system review", "API integration", "Marketing template"].map((item, index) => <div key={item}><i>{index + 1}</i><span>{item}<small>{index + 1}h ago</small></span><b>{index === 1 ? "Review" : "In progress"}</b></div>)}</section></div></div>;
}

function FieldNotes() {
  return <div className="pv2-field"><header><div><span>Research brief</span><b>Navigation recovery</b></div><small>Last edited today</small></header><div className="pv2-preview-main"><aside><span>Contents</span>{["Context", "Observations", "Constraints", "Next action"].map((label, index) => <button type="button" className={index === 1 ? "active" : ""} key={label}>{label}</button>)}</aside><article><span>Observation 07</span><h3>The current task disappears when sync fails.</h3><blockquote>Keep the unresolved constraint visible through every state.</blockquote><footer><span>Captured</span><span>Linked to brief</span><span>Owner assigned</span></footer></article></div></div>;
}

function PocketEvidence() {
  return <div className="pv2-phones"><div className="pv2-phone"><header><b>9:41</b><span>•••</span></header><div className="pv2-preview-nav"><button type="button">←</button><b>New observation</b><button type="button">•••</button></div><div className="pv2-preview-main"><span>Step 2 of 3</span><h3>What changed?</h3><p>Describe the behavior you observed.</p><textarea aria-label="Observation" defaultValue="Navigation loses the current task when sync fails." /><button type="button">Review evidence</button></div></div><div className="pv2-phone rear"><header><b>9:42</b><span>•••</span></header><div className="pv2-preview-nav"><button type="button">←</button><b>Sync recovery</b><i /></div><div className="pv2-preview-main"><Icon>✓</Icon><h3>Your draft is safe.</h3><p>Retry when the connection returns. Nothing was discarded.</p><div><span>Saved on this device</span><b>Just now</b></div><button type="button">Try again</button></div></div></div>;
}

function HandoffCompass() {
  return <div className="pv2-handoff"><header><button type="button">←</button><span>Handoff brief</span><b>3 / 5</b></header><div className="pv2-mini-progress"><i /></div><div className="pv2-preview-main"><span>Decision 03</span><h3>What must stay visible?</h3><p>Choose the constraint the next person should see first.</p>{["Unresolved constraints", "Only the final output", "Implementation notes"].map((label, index) => <label key={label}><input type="radio" name="handoff-preview" defaultChecked={index === 0} /><span>{label}</span></label>)}<button type="button">Save and continue</button></div></div>;
}

function SignalWeave() {
  return <div className="pv2-weave"><div className="pv2-weave-lines" aria-hidden /><div><span>CSS background</span><h3>Signal without noise.</h3><p>Measured bands gather at the perimeter and leave a stable reading field.</p><button type="button">Preview styles</button></div><small>Reduced motion supported</small></div>;
}

function EvidenceTopography() {
  return <div className="pv2-topography"><div className="pv2-topo-lines" aria-hidden>{Array.from({ length: 9 }, (_, index) => <i key={index} />)}</div><div><span>Content-safe background</span><h3>A quiet place to read the proof.</h3><p>Contour density moves toward the edge at every intended crop.</p></div><small>CSS · 3.4kb</small></div>;
}

function AgentKit({ review = false }: { review?: boolean }) {
  const steps = review ? ["Inspect", "Diagnose", "Repair", "Verify"] : ["Parse brief", "Plan intent", "Compile artifact", "Record evidence"];
  return <div className="pv2-agent"><header><div><span>Agent kit</span><b>{review ? "Artifact review" : "Brief to evidence"}</b></div><small>workflow.json</small></header><div className="pv2-agent-body"><aside><code><em>workflow</em>: {review ? '"review.v1"' : '"compile.v1"'}</code><code><em>hard_gates</em>: [</code><code>&nbsp;&nbsp;"accessibility",</code><code>&nbsp;&nbsp;"provenance"</code><code>]</code><code><em>max_passes</em>: {review ? "3" : "1"}</code></aside><ol>{steps.map((step, index) => <li key={step}><i>{index + 1}</i><div><b>{step}</b><span>{index === steps.length - 1 ? "Output" : "Bounded step"}</span></div>{index < steps.length - 1 ? <em /> : null}</li>)}</ol></div></div>;
}

function UnavailablePreview({ slug }: { slug: string }) {
  return <div className="pv2-unavailable" role="status"><span>Preview unavailable</span><h3>{slug}</h3><p>This catalog record has no storefront specimen mapping. Its metadata remains visible, but AUORA will not substitute an unrelated proxy.</p></div>;
}

function ActionButton() {
  return <div className="pv2-button-set"><div><button type="button" className="primary">Primary</button><button type="button">Secondary</button><button type="button" className="quiet">Tertiary</button></div><div><button type="button">Hover</button><button type="button" className="focused">Focused</button><button type="button">Active</button><button type="button" disabled>Disabled</button></div><label><span>Project name</span><input defaultValue="Aurora interface" /></label><label><span>Workspace</span><select defaultValue="design"><option value="design">Design system</option></select></label></div>;
}

function CommandMenu() {
  return <div className="pv2-command"><label><span aria-hidden>⌕</span><input aria-label="Search commands" placeholder="Search actions or type a command…" /><kbd>⌘ K</kbd></label><small>Actions</small>{[["□", "Create project", "P"], ["♙", "Invite team member", "I"], ["⌘", "View all projects", "⌘ P"]].map(([icon, label, key], index) => <button className={index === 0 ? "active" : ""} type="button" key={label}><i>{icon}</i><span>{label}<small>{index === 0 ? "Start a new project from a template" : ""}</small></span><kbd>{key}</kbd></button>)}<small>Navigation</small>{["Go to tasks", "Go to reports", "Go to settings"].map((label) => <button type="button" key={label}><i>≡</i><span>{label}</span><kbd>›</kbd></button>)}</div>;
}

function ConfirmDialog() {
  return <div className="pv2-dialog-stage"><div className="pv2-dialog"><Icon>♧</Icon><h3>Delete project</h3><p>This action cannot be undone. Are you sure you want to delete “Acme Redesign”?</p><footer><button type="button">Cancel</button><button type="button" className="danger">Delete</button></footer></div></div>;
}

function EventTimeline() {
  return <div className="pv2-timeline">{[["Project created", "May 10, 9:41 AM"], ["Design system added", "May 10, 10:02 AM"], ["First component published", "May 11, 1:15 PM"], ["Invite sent to team", "May 11, 2:44 PM"]].map(([event, time]) => <article key={event}><i /><div><b>{event}</b><time>{time}</time></div></article>)}</div>;
}

function FileDrop() {
  return <div className="pv2-file-drop"><label><Icon>↑</Icon><b>Drop files here or click to upload</b><span>PNG, JPG, PDF up to 10MB</span><input type="file" /></label><div><Icon>▧</Icon><span><b>design-spec.pdf</b><small>2.4 MB</small><i /></span><button type="button" aria-label="Remove file">×</button></div></div>;
}

function NavigationRail() {
  return <div className="pv2-nav-demo"><aside><b>A</b><div className="pv2-preview-nav">{[["⌂", "Overview"], ["□", "Projects"], ["◇", "Components"], ["▤", "Templates"], ["⚙", "Settings"]].map(([icon, label], index) => <button type="button" className={index === 0 ? "active" : ""} key={label}><i>{icon}</i><span>{label}</span></button>)}</div></aside><div className="pv2-preview-main"><span>Overview</span><h3>Workspace navigation</h3><p>Current destination remains explicit across hover, focus, and narrow layouts.</p></div></div>;
}

function EmptyState() {
  return <div className="pv2-empty-state"><Icon>▱</Icon><h3>No items found</h3><p>Try adjusting your filters or search to find what you’re looking for.</p><button type="button">Clear filters</button></div>;
}

function NoticeStack() {
  return <div className="pv2-notices"><header><b>Notifications</b><span>3</span></header>{[["✓", "Build completed", "2m ago"], ["□", "New message", "8m ago"], ["!", "Task failed", "18m ago"]].map(([icon, label, time], index) => <div className={`tone-${index}`} key={label}><i>{icon}</i><span>{label}</span><small>{time}</small><button type="button" aria-label={`Dismiss ${label}`}>×</button></div>)}<button type="button">View all</button></div>;
}

function FieldGroup() {
  return <form className="pv2-form"><fieldset><legend>Project details</legend><label><span>Name</span><input defaultValue="Acme website" /><small>This is visible to your team.</small></label><label><span>Project URL</span><div><b>auora.dev/</b><input defaultValue="acme" /></div></label><label className="has-error"><span>Contact email</span><input defaultValue="ava@" aria-invalid="true" /><small>Enter a complete email address.</small></label><button type="button">Save details</button></fieldset></form>;
}

function ProductHero() {
  return <div className="pv2-product-hero"><div className="pv2-preview-nav"><b>AUORA</b><div><span>Product</span><span>Docs</span><span>GitHub</span></div><button type="button">Get started</button></div><div className="pv2-preview-main"><span>Designed for clarity. Built for builders.</span><h3>Ship interfaces people can trust.</h3><p>An open design system for building agentic products with confidence.</p><div><button type="button">Get started</button><button type="button">View components</button></div><small>TypeScript first · Accessible by default · Open source</small></div></div>;
}

function FeatureRail() {
  return <div className="pv2-feature-rail"><header><span>Capabilities</span><h3>From intent to interface.</h3></header>{[["01", "Design contracts", "Turn direction into inspectable rules."], ["02", "Original artifacts", "Install source with behavior included."], ["03", "Release evidence", "Keep quality gates visible."]].map(([n, title, copy]) => <article key={n}><span>{n}</span><div><b>{title}</b><p>{copy}</p></div><i>→</i></article>)}</div>;
}

function Testimonial() {
  return <figure className="pv2-testimonial"><span>Customer note</span><blockquote>“AUORA gave our agents a design language they could explain—not just another set of pixels to imitate.”</blockquote><figcaption><i>AP</i><span><b>Ava Patel</b><small>Design systems lead</small></span></figcaption></figure>;
}

function FAQList() {
  return <div className="pv2-faq"><header><span>Frequently asked</span><h3>Questions, answered directly.</h3></header>{["What does AUORA install?", "Can I use it without the SDK?", "How is accessibility verified?", "Is the public library open source?"].map((question, index) => <details open={index === 0} key={question}><summary>{question}<span>+</span></summary>{index === 0 ? <p>Readable source, its delivery manifest, and the documented behavior needed to adapt it responsibly.</p> : null}</details>)}</div>;
}

function IntegrationBand() {
  return <div className="pv2-integrations"><header><span>Works with your stack</span><h3>One contract. Multiple interfaces.</h3></header><div>{[["R", "React", "UI components"], ["TS", "TypeScript", "Typed contracts"], ["API", "HTTP", "Service boundary"], ["MCP", "Agents", "Runtime tools"]].map(([mark, name, job]) => <article key={name}><i>{mark}</i><span><b>{name}</b><small>{job}</small></span><em>→</em></article>)}</div></div>;
}

function ClosingAction() {
  return <div className="pv2-closing"><span>Ready when you are</span><h3>Build an agent that can explain its design.</h3><p>Start with the library, adopt the framework, or contribute an original artifact.</p><div><button type="button">Read the documentation</button><button type="button">Browse the library</button></div><small>MIT licensed · Provider agnostic</small></div>;
}

function DeveloperProduct() { return <ProductHero />; }

function DocumentationPortal() {
  return <div className="pv2-doc-portal"><aside><b>AUORA Docs</b><label><span>⌕</span><input aria-label="Search documentation" placeholder="Search docs…" /></label>{["Introduction", "Installation", "Design contracts", "Registry", "API reference"].map((item, index) => <button type="button" className={index === 2 ? "active" : ""} key={item}>{item}</button>)}</aside><article><span>Concepts / Design contracts</span><h3>Design contracts</h3><p>A stable model for carrying intent from a brief into implementation and evaluation.</p><h4>Contract layers</h4><pre><code><em>brief</em> → intent → artifact → evidence</code></pre></article><div className="pv2-preview-nav"><b>On this page</b><span>Overview</span><span>Layers</span><span>Example</span></div></div>;
}

function ProductLaunch() {
  return <div className="pv2-launch"><div className="pv2-preview-nav"><b>NORTH</b><div>Product&nbsp;&nbsp; Stories&nbsp;&nbsp; About</div><button type="button">Join waitlist</button></div><div className="pv2-preview-main"><span>New / Release 01</span><h3>Move ideas forward without losing the thread.</h3><p>A calmer project space for teams that think in motion.</p><button type="button">Request early access</button></div><div className="pv2-launch-media"><i /><i /><i /></div></div>;
}

function MotionPreview({ kind }: { kind: "presence" | "text" | "scroll" | "number" | "list" | "spotlight" }) {
  if (kind === "presence") return <div className="pv2-motion-presence"><button type="button">Toggle panel</button><article><Icon>✓</Icon><div><b>Changes saved</b><p>Your project settings are up to date.</p></div></article><small>Enter 180ms · Exit 120ms · Reduced motion safe</small></div>;
  if (kind === "text") return <div className="pv2-motion-text"><span>Text reveal</span><h3>{"Design with intent.".split("").map((char, index) => <i style={{ "--i": index } as CSSProperties} key={`${char}-${index}`}>{char === " " ? "\u00a0" : char}</i>)}</h3><p>Accessible label remains complete while characters reveal.</p></div>;
  if (kind === "scroll") return <div className="pv2-motion-scroll"><header><span>Reading progress</span><b>64%</b></header><div><i /></div><article><span>03</span><h3>Design anatomy</h3><p>Every section advances the document without changing its semantic order.</p></article></div>;
  if (kind === "number") return <div className="pv2-motion-number"><span>Release confidence</span><b>92</b><small>%</small><div><i /></div><p>Animated value exposes a stable final label.</p></div>;
  if (kind === "list") return <div className="pv2-motion-list"><span>Recent releases</span>{["Command menu", "Product hero", "Offline queue"].map((item, index) => <article style={{ "--i": index } as CSSProperties} key={item}><i>{index + 1}</i><b>{item}</b><span>Ready</span></article>)}</div>;
  return <div className="pv2-motion-spot"><i aria-hidden /><span>Pointer spotlight</span><h3>Focus stays with the specimen.</h3><p>A presentational light field that never carries content.</p><button type="button">Move through the field</button></div>;
}

function OnboardingFlow() {
  return <div className="pv2-single-phone"><header><b>9:41</b><span>•••</span></header><div className="pv2-preview-main"><span>Step 1 of 3</span><div className="pv2-mini-progress"><i /></div><small>Workspace setup</small><h3>How will your team use AUORA?</h3><p>This changes the first examples we prepare. You can update it later.</p>{["Build interfaces", "Evaluate designs", "Create agent tools"].map((label, index) => <label key={label}><input type="radio" name="onboard" defaultChecked={index === 0} />{label}</label>)}<button type="button">Continue</button></div></div>;
}

function MobileSearch() {
  return <div className="pv2-single-phone"><header><b>9:41</b><span>•••</span></header><div className="pv2-preview-nav"><button type="button">←</button><b>Library</b><button type="button">Filter</button></div><div className="pv2-preview-main pv2-mobile-search"><label><span>⌕</span><input defaultValue="command" aria-label="Search mobile library" /></label><div><button type="button" className="active">All</button><button type="button">Components</button><button type="button">Sections</button></div>{["Command menu", "Action button", "Navigation rail"].map((item, index) => <article key={item}><i>{index + 1}</i><span><b>{item}</b><small>React · Preview</small></span><em>›</em></article>)}</div></div>;
}

function OfflineQueue() {
  return <div className="pv2-single-phone"><header><b>9:41</b><span>•••</span></header><div className="pv2-preview-nav"><button type="button">←</button><b>Sync queue</b><i /></div><div className="pv2-preview-main pv2-offline"><Icon>!</Icon><h3>You’re offline.</h3><p>Three changes are safe on this device and will sync when the connection returns.</p>{["Project brief", "Decision 04", "Review note"].map((item) => <div key={item}><i>↑</i><span>{item}</span><b>Queued</b></div>)}<button type="button">Try again</button></div></div>;
}

function FoundationBackground({ kind }: { kind: "grid" | "dots" | "horizon" | "paper" }) {
  return <div className={`pv2-foundation-bg is-${kind}`}><div aria-hidden>{Array.from({ length: kind === "horizon" ? 7 : 1 }, (_, index) => <i key={index} />)}</div><span>Content-safe field</span><h3>{kind === "grid" ? "Structure at the edge." : kind === "dots" ? "Texture without noise." : kind === "horizon" ? "Depth below the fold." : "A quiet material surface."}</h3><p>Predictable contrast remains behind body copy and controls.</p><small>CSS · Reduced motion supported</small></div>;
}

export function ArtifactPreview({ slug, compact = false }: PreviewProps) {
  if (isPremiumPreviewSlug(slug)) {
    return <PremiumPreview slug={slug} compact={compact} />;
  }
  if (flagshipSlugs.has(slug)) {
    return <div className={`artifact-visual flagship-artifact${compact ? " is-compact" : ""}`}><FlagshipPreview slug={slug} /></div>;
  }
  const preview = (() => {
    switch (slug) {
      case "signal-table": return <SignalTable />;
      case "brief-prism": return <BriefPrism />;
      case "evidence-pulse": return <EvidencePulse />;
      case "editorial-proof": return <EditorialProof />;
      case "decision-ledger": return <DecisionLedger />;
      case "handoff-runway": return <HandoffRunway />;
      case "release-observatory": return <ReleaseObservatory />;
      case "field-notes-brief": return <FieldNotes />;
      case "pocket-evidence-flow": return <PocketEvidence />;
      case "handoff-compass": return <HandoffCompass />;
      case "signal-weave": return <SignalWeave />;
      case "evidence-topography": return <EvidenceTopography />;
      case "artifact-review-agent": return <AgentKit review />;
      case "brief-to-evidence-agent": return <AgentKit />;
      case "action-button": return <ActionButton />;
      case "command-menu": return <CommandMenu />;
      case "data-table": return <SignalTable />;
      case "confirm-dialog": return <ConfirmDialog />;
      case "event-timeline": return <EventTimeline />;
      case "file-drop": return <FileDrop />;
      case "navigation-rail": return <NavigationRail />;
      case "empty-state": return <EmptyState />;
      case "notice-stack": return <NoticeStack />;
      case "field-group": return <FieldGroup />;
      case "product-hero": return <ProductHero />;
      case "feature-rail": return <FeatureRail />;
      case "testimonial-statement": return <Testimonial />;
      case "faq-list": return <FAQList />;
      case "integration-band": return <IntegrationBand />;
      case "closing-action": return <ClosingAction />;
      case "developer-product": return <DeveloperProduct />;
      case "documentation-portal": return <DocumentationPortal />;
      case "product-launch": return <ProductLaunch />;
      case "presence": return <MotionPreview kind="presence" />;
      case "text-reveal": return <MotionPreview kind="text" />;
      case "scroll-progress": return <MotionPreview kind="scroll" />;
      case "number-ticker": return <MotionPreview kind="number" />;
      case "stagger-list": return <MotionPreview kind="list" />;
      case "focus-spotlight": return <MotionPreview kind="spotlight" />;
      case "onboarding-flow": return <OnboardingFlow />;
      case "mobile-library-search": return <MobileSearch />;
      case "offline-queue-flow": return <OfflineQueue />;
      case "quiet-grid": return <FoundationBackground kind="grid" />;
      case "dot-field": return <FoundationBackground kind="dots" />;
      case "horizon-lines": return <FoundationBackground kind="horizon" />;
      case "paper-noise": return <FoundationBackground kind="paper" />;
      case "variant-critic-agent": return <AgentKit review />;
      case "interface-repair-agent": return <AgentKit review />;
      default: return <UnavailablePreview slug={slug} />;
    }
  })();
  return <div className={`artifact-visual pv2-artifact artifact-${slug}${compact ? " is-compact" : ""}`}>{preview}</div>;
}

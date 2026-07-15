"use client";

import { useEffect, useState } from "react";
import { ArtifactPreview } from "@/components/ArtifactPreview";
import { CodePanel } from "@/components/CodePanel";
import { CopyCommand } from "@/components/CopyCommand";
import type { Product } from "@/lib/catalog";

const tabs = ["Preview", "Code", "API", "Accessibility", "Design anatomy", "Verification", "Changelog"] as const;
type Tab = (typeof tabs)[number];
type Viewport = "desktop" | "tablet" | "mobile";
const tabId = (value: Tab) => value === "Accessibility" ? "accessibility" : value === "Design anatomy" ? "design-anatomy" : value === "Verification" ? "verification" : `artifact-tab-${value.toLowerCase().replace(" ", "-")}`;

const anatomyByFamily = {
  Components: { root: "Component", children: ["Root", "Label", "Content", "Status"], slots: [["Root", "Semantic container"], ["Label", "Primary identification"], ["Content", "Artifact-specific data"], ["Status", "State expressed in text"]] },
  Sections: { root: "Section", children: ["Header", "Narrative", "Evidence", "Action"], slots: [["Header", "Section promise"], ["Narrative", "Context and explanation"], ["Evidence", "Concrete supporting proof"], ["Action", "Optional destination"]] },
  Templates: { root: "Application shell", children: ["Navigation", "Header", "Workspace", "Context rail"], slots: [["Navigation", "Primary destinations"], ["Header", "Page identity and action"], ["Workspace", "Main application content"], ["Context rail", "Supporting status or metadata"]] },
  Motion: { root: "Motion primitive", children: ["Semantic content", "Trigger", "Transition", "Fallback"], slots: [["Semantic content", "Complete accessible content"], ["Trigger", "Observable state change"], ["Transition", "Interruptible presentation"], ["Fallback", "Static reduced-motion result"]] },
  Mobile: { root: "Mobile flow", children: ["System bar", "Navigation", "Step content", "Primary action"], slots: [["System bar", "Safe-area content"], ["Navigation", "Back and flow position"], ["Step content", "One decision at a time"], ["Primary action", "Progress or recovery"]] },
  Backgrounds: { root: "Background field", children: ["Base plane", "Detail layer", "Content-safe zone", "Fallback"], slots: [["Base plane", "Canvas luminance"], ["Detail layer", "Edge-biased atmosphere"], ["Content-safe zone", "Predictable reading region"], ["Fallback", "Reduced-motion frame"]] },
  "Agent kits": { root: "Agent workflow", children: ["Input schema", "Bounded steps", "Hard gates", "Evidence output"], slots: [["Input schema", "Validated task context"], ["Bounded steps", "Inspectable operations"], ["Hard gates", "Non-negotiable checks"], ["Evidence output", "Honest release state"]] },
} as const;

function describePart(part: string, title: string) {
  if (/trigger|action|control|retry|pause|remove|dismiss|option|destination/i.test(part)) return `Named interaction boundary with visible focus and an explicit ${title} state transition.`;
  if (/label|copy|message|detail|title|receipt|claim/i.test(part)) return "Textual meaning that survives the removal of color, motion, and decorative marks.";
  if (/progress|meter|track|progressbar/i.test(part)) return "Bounded progress evidence with a written value and a static reduced-motion result.";
  if (/dialog|modal|queue|surface|root|field|plane|mask|layer|region/i.test(part)) return `Owns ${title} containment, semantic grouping, and content-safe geometry.`;
  if (/ledger|record|table|narrative|stages|groups|chapter/i.test(part)) return "Preserves order, context, and non-happy-path state as inspectable structure.";
  if (/marker|signal|badge|icon|shortcut/i.test(part)) return "Supplemental signal paired with text so it never carries meaning alone.";
  return `A named public part with one responsibility in the ${title} contract.`;
}

export function ArtifactWorkbench({ product, install, usage }: { product: Product; install: string; usage: string }) {
  const [tab, setTab] = useState<Tab>("Preview");
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [reducedMotion, setReducedMotion] = useState(false);
  const familyAnatomy = anatomyByFamily[product.family];
  const anatomy = product.anatomy ? { root: product.anatomy.root, children: product.anatomy.parts, slots: product.anatomy.parts.map((part) => [part, describePart(part, product.title)] as const) } : familyAnatomy;
  const dependencies = product.delivery.kind === "shadcn" ? product.delivery.dependencies : [];

  useEffect(() => {
    const selectHash = () => {
      if (window.location.hash === "#accessibility") setTab("Accessibility");
      if (window.location.hash === "#design-anatomy") setTab("Design anatomy");
      if (window.location.hash === "#verification") setTab("Verification");
    };
    selectHash();
    window.addEventListener("hashchange", selectHash);
    return () => window.removeEventListener("hashchange", selectHash);
  }, []);

  return <>
    <section className="v2-artifact-workbench" aria-label={`${product.title} live preview`}>
      <div className="v2-workbench-stage"><div className={`v2-preview-viewport is-${viewport}${reducedMotion ? " simulate-reduced-motion" : ""}`}><ArtifactPreview slug={product.slug} /></div></div>
      <div className="v2-workbench-controls"><div role="group" aria-label="Preview viewport">{(["desktop", "tablet", "mobile"] as Viewport[]).map((value) => <button type="button" aria-pressed={viewport === value} onClick={() => setViewport(value)} key={value}><span aria-hidden>{value === "desktop" ? "▱" : "▯"}</span>{value}</button>)}</div><button type="button" aria-pressed={reducedMotion} onClick={() => setReducedMotion((value) => !value)}><span aria-hidden>◫</span>Reduced motion</button><button type="button" onClick={() => { setViewport("desktop"); setReducedMotion(false); }}><span aria-hidden>↻</span>Reset</button></div>
    </section>

    <section className="v2-artifact-tabs" id="artifact-tabs">
      <div className="v2-tab-list" role="tablist" aria-label="Artifact documentation">{tabs.map((value) => <button type="button" role="tab" aria-selected={tab === value} aria-controls={`artifact-panel-${value.toLowerCase().replace(" ", "-")}`} id={tabId(value)} onClick={() => setTab(value)} key={value}>{value}</button>)}</div>
      <div className="v2-tab-panel" role="tabpanel" id={`artifact-panel-${tab.toLowerCase().replace(" ", "-")}`} aria-labelledby={tabId(tab)}>
        {tab === "Preview" ? <div className="v2-preview-notes"><div><span>Purpose</span><h2>{product.title}</h2><p>{product.description}</p></div><div><span>Documented state contract</span><ul>{product.stateNotes.map((note) => <li key={note}>{note}</li>)}</ul></div></div> : null}
        {tab === "Code" ? <div className="v2-code-tab"><div><span>Install</span>{product.installAvailable ? <CopyCommand command={install} /> : <code>Public install withheld · verification pending</code>}</div><CodePanel code={usage} language={product.delivery.kind === "shadcn" ? "tsx" : product.tags.includes("CSS") ? "css" : "json"} title={product.delivery.files[0]?.target} /></div> : null}
        {tab === "API" ? <div className="v2-api-tab"><div><span>Artifact contract</span><h2>Inspectable by default.</h2><p>The public registry exposes the same delivery metadata used by the site, API, CLI, and MCP server.</p></div><dl><div><dt>Slug</dt><dd><code>{product.slug}</code></dd></div><div><dt>Family</dt><dd>{product.family}</dd></div><div><dt>Delivery</dt><dd>{product.delivery.kind}</dd></div><div><dt>Dependencies</dt><dd>{dependencies.length ? dependencies.join(", ") : "None"}</dd></div><div><dt>Files</dt><dd>{product.delivery.files.map((file) => <code key={file.target}>{file.target}</code>)}</dd></div></dl></div> : null}
        {tab === "Accessibility" ? <div className="v2-a11y-tab"><div><span>Accessibility contract</span><h2>{product.verification?.accessibility === "verified" ? "Bound to this release." : "Documented for verification."}</h2><p>These are implementation requirements, not blanket certifications. Adapting the source can change its accessibility profile; revalidate semantics, focus, contrast, and content in your product context.</p></div><ul>{product.accessibilityNotes.map((note) => <li key={note}><span aria-hidden>•</span>{note}</li>)}</ul></div> : null}
        {tab === "Design anatomy" ? <div className="v2-design-anatomy"><aside><span>Component tree</span><div><b>{anatomy.root}</b>{anatomy.children.map((child) => <span key={child}>⌞ {child}</span>)}</div></aside><div className="v2-anatomy-preview"><span>Anatomy</span><div>{anatomy.children.map((child, index) => <p key={child}><i>{index + 1}</i><span>{child}</span></p>)}</div></div><div className="v2-anatomy-tables"><section><span>Slots</span><table><tbody>{anatomy.slots.map(([slot, description]) => <tr key={slot}><th scope="row">{slot}</th><td>{description}</td></tr>)}</tbody></table></section><section><span>States</span><table><tbody>{product.stateNotes.map((note, index) => <tr key={note}><th scope="row">{index === 0 ? "Primary" : `State ${index + 1}`}</th><td>{note}</td></tr>)}</tbody></table></section><section><span>Responsive verification</span><table><tbody><tr><th scope="row">Wide</th><td>Use the viewport control to inspect the complete source composition.</td></tr><tr><th scope="row">Narrow</th><td>Inspect stacking, internal overflow, reading order, and reachable controls.</td></tr><tr><th scope="row">Consumer</th><td>Re-run responsive checks after changing content, styles, or container width.</td></tr></tbody></table></section><section><span>Motion contract</span><table><tbody><tr><th scope="row">State</th><td>{product.stateNotes[0] ?? "Document every observable transition."}</td></tr><tr><th scope="row">Reduced</th><td>Required state must resolve without spatial motion.</td></tr><tr><th scope="row">Evidence</th><td>{product.verification?.accessibility === "verified" ? "Bound to this exact revision." : "Pending accessibility verification."}</td></tr></tbody></table></section></div></div> : null}
        {tab === "Verification" ? <div className="v2-api-tab"><div><span>Candidate evidence</span><h2>{product.verification?.previewIdentity === "exact-source" ? "The preview executes its dedicated local source." : "Verification is still incomplete."}</h2><p>Public installation remains withheld until accessibility, responsive, originality, provenance, security, and human-approval evidence is bound to a signed V2 release.</p></div><dl><div><dt>Preview</dt><dd>{product.verification?.previewIdentity ?? "proxy"}</dd></div><div><dt>Install</dt><dd>{product.verification?.install ?? "pending"}</dd></div><div><dt>Accessibility</dt><dd>{product.verification?.accessibility ?? "pending"}</dd></div><div><dt>Provenance</dt><dd>{product.verification?.provenance ?? "not recorded"}</dd></div><div><dt>Checks</dt><dd>{product.verification?.checks.map((check) => <code key={check}>{check}</code>) ?? "No digest-bound checks yet"}</dd></div></dl></div> : null}
        {tab === "Changelog" ? <div className="v2-changelog"><span>Current candidate</span><article><time>v{product.version}</time><div><h2>{product.maturity === "ready" ? "Approved public release" : product.maturity === "preview" ? "Experimental preview" : "Research lab"}</h2><p>{product.verification?.previewIdentity === "exact-source" ? "The dedicated preview source, state contract, and current check status are versioned together. This is not a signed release or public install manifest." : "This artifact predates exact-source verification. Its intended behavior is visible, but its public install is not promoted as release-ready."}</p></div><b>{product.maturity === "ready" ? "Ready" : product.maturity === "preview" ? "Preview" : "Lab"}</b></article></div> : null}
      </div>
    </section>
  </>;
}

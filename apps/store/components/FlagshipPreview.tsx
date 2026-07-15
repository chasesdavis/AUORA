"use client";

import { useMemo, useRef, useState } from "react";
import { StateMorphAction, type ActionStatus } from "@auora/flagships/state-morph-action";
import { ValidationRelay, type RelayStage } from "@auora/flagships/validation-relay";
import { DecisionDialog } from "@auora/flagships/decision-dialog";
import { IntentCommand, type CommandAction } from "@auora/flagships/intent-command";
import { RecoveryNoticeQueue, type RecoveryNotice } from "@auora/flagships/recovery-notice-queue";
import { RecoveryDropzone, type RecoveryFile } from "@auora/flagships/recovery-dropzone";
import { EvidenceTable, type EvidenceRecord } from "@auora/flagships/evidence-table";
import { AdaptiveNavigationRail, type NavigationDestination } from "@auora/flagships/adaptive-navigation-rail";
import { PresenceLedger } from "@auora/flagships/presence-ledger";
import { NarrativeProgressRail, type NarrativeChapter } from "@auora/flagships/narrative-progress-rail";
import { FocusField } from "@auora/flagships/focus-field";
import { ContrastField } from "@auora/flagships/contrast-field";

function ActionDemo() {
  const [status, setStatus] = useState<ActionStatus>("idle");
  const [progress, setProgress] = useState(0);
  const run = () => {
    setStatus("busy"); setProgress(18);
    window.setTimeout(() => setProgress(64), 260);
    window.setTimeout(() => { setProgress(100); setStatus("success"); }, 760);
    window.setTimeout(() => { setProgress(0); setStatus("idle"); }, 2100);
  };
  return <div className="flagship-demo flagship-action-demo"><div><span>Default</span><StateMorphAction onClick={run} status={status} progress={progress} receipt={status === "success" ? "12 checks recorded · release remains in preview" : undefined}>Prepare release</StateMorphAction></div><div className="flagship-state-line"><StateMorphAction status="busy" progress={42}>Preparing</StateMorphAction><StateMorphAction status="error" receipt="Network state retained">Retry upload</StateMorphAction></div></div>;
}

function RelayDemo() {
  const [value, setValue] = useState("north-star");
  const stages: RelayStage[] = value.length < 4 ? [{ id: "format", label: "Local format", state: "failed", detail: "Use four or more characters" }, { id: "scope", label: "Workspace scope", state: "waiting" }, { id: "remote", label: "Remote availability", state: "waiting" }] : value === "north-star" ? [{ id: "format", label: "Local format", state: "passed" }, { id: "scope", label: "Workspace scope", state: "passed" }, { id: "remote", label: "Remote availability", state: "failed", detail: "Already used by another release" }] : [{ id: "format", label: "Local format", state: "passed" }, { id: "scope", label: "Workspace scope", state: "passed" }, { id: "remote", label: "Remote availability", state: "checking" }];
  return <div className="flagship-demo"><ValidationRelay label="Release handle" value={value} onChange={(event) => setValue(event.target.value)} stages={stages} message={stages.some((stage) => stage.state === "failed") ? "Choose a handle that can resolve inside this workspace." : "Checking the shared release index…"} /></div>;
}

function DialogDemo() {
  const [failure, setFailure] = useState(true);
  return <div className="flagship-demo flagship-centered"><div className="flagship-context-row"><span><i /> Public release 0.9</span><b>12 linked artifacts</b><DecisionDialog trigger="Archive release" title="Archive this public release?" description="The release URL will stop resolving, but its evidence and decision history will remain available." consequence="high" consequences={[{ label: "Affected", value: "12 linked artifacts" }, { label: "Recovery", value: "30-day restore window" }, { label: "External links", value: "Stop resolving immediately" }]} confirmLabel="Archive with recovery" onConfirm={() => { if (failure) { setFailure(false); throw new Error("The registry is reconciling a previous publish. Your context is preserved—retry now."); } }} /></div></div>;
}

const commandActions: CommandAction[] = [
  { id: "prepare", label: "Prepare release evidence", description: "Run source, interaction, and provenance gates", group: "Release", shortcut: "↵", mark: "01" },
  { id: "compare", label: "Compare responsive evidence", description: "Inspect 390, 768, and 1440 pixel renders", group: "Release", mark: "02" },
  { id: "publish", label: "Publish to public registry", unavailableReason: "Human originality review is still pending", group: "Release", mark: "03" },
  { id: "docs", label: "Open component contract", description: "Read API, states, and keyboard behavior", group: "Navigate", shortcut: "D", mark: "↗" },
];
function CommandDemo() {
  const failFirstPreparation = useRef(true);
  return <div className="flagship-demo flagship-centered"><div className="flagship-command-poster"><span>Intent over shortcuts.</span><h2>Find the next safe action.</h2><p>Unavailable paths remain visible and explain what must change.</p><IntentCommand actions={commandActions} trigger="Open Intent Command · ⌘K" onSelect={async (action) => {
    if (action.id === "prepare" && failFirstPreparation.current) {
      failFirstPreparation.current = false;
      await Promise.resolve();
      throw new Error("Evidence service is reconciling. Your command context is preserved—retry now.");
    }
  }} /></div></div>;
}

const initialNotices: RecoveryNotice[] = [
  { id: "restore", title: "Draft preserved locally", detail: "Retry when the registry connection returns.", kind: "retry", actionLabel: "Retry" },
  { id: "undo", title: "Three records archived", detail: "The recovery window closes in 18 seconds.", kind: "undo", actionLabel: "Undo", progress: 62 },
  { id: "ready", title: "Interaction evidence attached", detail: "Keyboard and responsive results are part of this revision.", kind: "success" },
];
function NoticeDemo() { const [notices, setNotices] = useState(initialNotices); return <div className="flagship-demo"><RecoveryNoticeQueue notices={notices} onAction={(notice) => setNotices((current) => current.map((item) => item.id === notice.id ? { ...item, kind: "success", title: "Recovery completed", detail: "The original context was restored.", actionLabel: undefined, progress: undefined } : item))} onDismiss={(notice) => setNotices((current) => current.filter((item) => item.id !== notice.id))} /></div>; }

const uploadSeed: RecoveryFile[] = [
  { id: "a", name: "release-evidence.pdf", size: 2_400_000, type: "application/pdf", state: "complete", progress: 100, message: "Evidence recorded" },
  { id: "b", name: "mobile-390.png", size: 1_700_000, type: "image/png", state: "uploading", progress: 64, message: "Uploading over a slow connection" },
  { id: "c", name: "private-corpus.zip", size: 8_900_000, type: "application/zip", state: "failed", message: "File type is outside the public boundary" },
];
function DropzoneDemo() { const [files, setFiles] = useState(uploadSeed); return <div className="flagship-demo"><RecoveryDropzone files={files} onFilesAdded={(incoming) => setFiles((current) => [...current, ...incoming.map((file) => ({ id: `${file.name}-${file.lastModified}`, name: file.name, size: file.size, type: file.type, state: "queued" as const }))])} onReject={(rejections) => setFiles((current) => [...current, ...rejections.map(({ file, reason }) => ({ id: `${file.name}-${reason}`, name: file.name, size: file.size, type: file.type, state: "failed" as const, message: `Rejected: ${reason}` }))])} onRetry={(file) => setFiles((current) => current.map((item) => item.id === file.id ? { ...item, state: "queued", message: "Ready for a replacement source" } : item))} onRemove={(file) => setFiles((current) => current.filter((item) => item.id !== file.id))} /></div>; }

const evidence: EvidenceRecord[] = [
  { id: "e1", name: "Keyboard contract", owner: "Luna", status: "ready", freshness: "Today", unresolved: 0, decision: "Recorded" },
  { id: "e2", name: "Responsive comparison", owner: "Terra", status: "review", freshness: "Today", unresolved: 1, decision: "Needs mobile pass" },
  { id: "e3", name: "Originality boundary", owner: "Sol", status: "blocked", freshness: "2h ago", unresolved: 2, decision: "Await human review" },
  { id: "e4", name: "Bundle budget", owner: "Luna", status: "stale", freshness: "3d ago", unresolved: 1, decision: "Re-run after build" },
];
function TableDemo() { return <div className="flagship-demo flagship-wide"><EvidenceTable records={evidence} defaultSelectedIds={["e2"]} /></div>; }

const destinations: NavigationDestination[] = [
  { id: "overview", label: "Release overview", href: "#artifact-tabs", icon: "⌂", detail: "Current task" },
  { id: "library", label: "Artifact library", href: "/library", icon: "◇", badge: 60 },
  { id: "evidence", label: "Evidence review", href: "#verification", icon: "▤", badge: 3 },
  { id: "publish", label: "Public registry", href: "#publish", icon: "↗", disabledReason: "Originality review pending", group: "Release" },
  { id: "settings", label: "Framework settings", href: "#accessibility", icon: "⚙", group: "Release" },
];
function RailDemo() { return <div className="flagship-demo flagship-rail-demo"><AdaptiveNavigationRail destinations={destinations} defaultCurrentId="overview" /></div>; }

function PresenceDemo() { const [present, setPresent] = useState(true); return <div className="flagship-demo flagship-presence-demo"><button type="button" className="flagship-demo-control" onClick={() => setPresent((value) => !value)}>{present ? "Remove evidence" : "Attach evidence"}</button><PresenceLedger present={present}><strong>Responsive evidence</strong><p>Three viewport comparisons are bound to this release.</p></PresenceLedger></div>; }

const chapters: NarrativeChapter[] = [
  { id: "brief", label: "Brief", evidence: "01 · Intent", title: "Make the next safe action obvious.", body: "The interface should preserve unresolved context instead of hiding incomplete work behind a success surface." },
  { id: "artifact", label: "Artifact", evidence: "02 · Source", title: "The preview and candidate source must be identical.", body: "Every visible behavior comes from one dedicated entry. Public delivery remains withheld until a signed V2 release exists." },
  { id: "evidence", label: "Evidence", evidence: "03 · Proof", title: "Ready becomes an earned status.", body: "Interaction, accessibility, responsive, performance, and provenance checks stay attached to the exact source digest." },
];
function ProgressDemo() { return <div className="flagship-demo flagship-wide"><NarrativeProgressRail chapters={chapters} /></div>; }

function FocusDemo() { return <div className="flagship-demo flagship-wide"><FocusField><span>Bounded emphasis</span><h2>State stays brighter than decoration.</h2><p>Move a pointer through the field or focus the action below. The content remains complete without the effect.</p><button type="button" className="flagship-demo-control">Inspect contrast</button></FocusField></div>; }
function ContrastDemo() { const [energy, setEnergy] = useState<"low" | "medium" | "high">("medium"); return <div className="flagship-demo flagship-wide"><ContrastField energy={energy}><span>Content-safe renderer</span><h2>A field that knows where the words live.</h2><p>Atmosphere gathers away from the declared reading zone and resolves to a static frame for reduced motion.</p><div className="flagship-energy" role="group" aria-label="Field energy">{(["low", "medium", "high"] as const).map((value) => <button type="button" aria-pressed={energy === value} onClick={() => setEnergy(value)} key={value}>{value}</button>)}</div></ContrastField></div>; }

export function FlagshipPreview({ slug }: { slug: string }) {
  const preview = useMemo(() => {
    switch (slug) {
      case "state-morph-action": return <ActionDemo />;
      case "validation-relay": return <RelayDemo />;
      case "decision-dialog": return <DialogDemo />;
      case "intent-command": return <CommandDemo />;
      case "recovery-notice-queue": return <NoticeDemo />;
      case "recovery-dropzone": return <DropzoneDemo />;
      case "evidence-table": return <TableDemo />;
      case "adaptive-navigation-rail": return <RailDemo />;
      case "presence-ledger": return <PresenceDemo />;
      case "narrative-progress-rail": return <ProgressDemo />;
      case "focus-field": return <FocusDemo />;
      case "contrast-field": return <ContrastDemo />;
      default: return null;
    }
  }, [slug]);
  return <div className={`flagship-preview flagship-${slug}`}>{preview}</div>;
}

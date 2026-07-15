import Image from "next/image";
import { Icon } from "@/components/Icons";

function SignalPreview() {
  return <div className="specimen-signal"><header><strong>Signal Table</strong><span>Search signals…</span><span>All⌄</span></header><div className="mini-table"><div className="mini-row head"><span>ID</span><span>Name</span><span>Status</span><span>Updated</span></div>{[["SIG–1024", "Latency monitor", "Healthy", "2m ago"], ["SIG–1023", "Auth gateway", "Healthy", "18m ago"], ["SIG–1022", "Usage pipeline", "Degraded", "41m ago"], ["SIG–1021", "Email service", "Error", "2h ago"]].map((row) => <div className="mini-row" key={row[0]}>{row.map((cell, index) => <span className={index === 2 ? cell.toLowerCase() : ""} key={cell}>{cell}</span>)}</div>)}</div></div>;
}

function EditorialPreview() {
  return <div className="specimen-editorial"><span>AUORA JOURNAL</span><span>NO 03</span><h3>Design systems<br />are interfaces.</h3><p>Good interfaces reduce friction. Great ones preserve intent.</p><div className="editorial-chart" aria-hidden><i /><i /><i /></div></div>;
}

function ControlCenterPreview() {
  return <div className="control-center-preview"><aside><b>Control Center</b>{["Overview", "Signals", "Workflows", "Artifacts", "Evaluations"].map((item, index) => <span className={index === 0 ? "active" : ""} key={item}>{item}</span>)}</aside><div><header><span>Open signals<strong>12</strong></span><span>Degraded<strong>3</strong></span><span>Uptime<strong>99.96%</strong></span></header><section className="control-chart"><i /><i /></section><footer><span>Recent activity</span><span>Deploy completed · 1m ago</span><span>Policy updated · 4m ago</span></footer></div></div>;
}

function MobilePreview() {
  const screens = [
    { title: "Notes", lines: ["Latency spike observed", "Degraded signals", "Rollback complete"], action: "New note" },
    { title: "Latency spike", lines: ["p95 latency increased", "Impact: search degraded", "2 attachments"], action: "Add context" },
    { title: "Sync", lines: ["All changes synced", "Last sync 2m ago", "Offline ready"], action: "Sync now" },
  ];
  return <div className="mobile-preview">{screens.map((screen, index) => <div className="phone" key={screen.title}><span className="phone-time">9:{index}1</span><strong className="phone-title">{screen.title}</strong>{screen.lines.map((line) => <p key={line}>{line}</p>)}<span className="phone-action">{screen.action}</span></div>)}</div>;
}

function BackgroundPreview() {
  return <div className="background-preview"><Image src="/specimens/quiet-current.png" alt="Quiet Current monochrome filament background specimen" fill sizes="(max-width: 800px) 100vw, 33vw" loading="eager" /></div>;
}

function AgentPreview() {
  return <div className="agent-preview"><code><span>$</span> auora evaluate ./control-center</code><div className="agent-body"><ol>{["Accessibility", "Content clarity", "Visual hierarchy", "Responsiveness", "System alignment"].map((item, index) => <li key={item}><Icon name={index === 4 ? "arrow" : "check"} size={12} /><span>{item}</span><b>{index === 4 ? "review" : "pass"}</b></li>)}</ol><table><tbody><tr><th>Evidence</th><td>5/5</td></tr><tr><th>Blocking issues</th><td>0</td></tr><tr><th>Verdict</th><td>ready</td></tr></tbody></table></div></div>;
}

export function SpecimenPreview({ slug }: { slug: string }) {
  if (slug === "signal-table") return <SignalPreview />;
  if (slug === "editorial-proof") return <EditorialPreview />;
  if (slug === "control-center") return <ControlCenterPreview />;
  if (slug === "field-notes") return <MobilePreview />;
  if (slug === "quiet-current") return <BackgroundPreview />;
  return <AgentPreview />;
}

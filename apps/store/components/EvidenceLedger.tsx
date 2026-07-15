import { Icon } from "@/components/Icons";

const rows = [
  ["Parse", "Passed", "brief.schema.json", "Typed input contract"],
  ["Plan", "Passed", "intent.json", "Deterministic design intent"],
  ["Compile", "Passed", "artifact.manifest.json", "Implementation contract"],
  ["Evaluate", "Passed", "report.json", "Accessibility + originality evidence"],
] as const;

export function EvidenceLedger() {
  return <div className="evidence-ledger" tabIndex={0} aria-label="Release evidence ledger; scroll horizontally for every column"><div className="evidence-head"><span>Stage</span><span>Status</span><span>Evidence artifact</span><span>Boundary</span></div>{rows.map((row) => <div className="evidence-row" key={row[0]}><strong>{row[0]}</strong><span><Icon name="check" size={13} />{row[1]}</span><code>{row[2]}</code><p>{row[3]}</p></div>)}</div>;
}

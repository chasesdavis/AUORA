"use client";

import { useState } from "react";
import { CodePanel } from "@/components/CodePanel";
import { Icon } from "@/components/Icons";

const files = {
  "brief.json": `{
  "artifact": "landing-page",
  "audience": "product teams using agents",
  "outcome": "ship an original interface",
  "constraints": {
    "responsive": true,
    "accessibility": "WCAG 2.2 AA",
    "reducedMotion": true
  }
}`,
  "tokens.json": `{
  "composition": "split-tempo",
  "material": "matte-polymer",
  "background": "quiet-contrast-field",
  "motion": "orient-and-respond"
}`,
  "constraints.json": `{
  "exclude": ["copied names", "fake evidence"],
  "requiredStates": ["loading", "empty", "error", "success"],
  "breakpoints": [390, 768, 1280]
}`,
} as const;

type WorkbenchFile = keyof typeof files;

export function SDKWorkbench() {
  const [selected, setSelected] = useState<WorkbenchFile>("brief.json");
  return <section className="sdk-workbench" aria-label="Interactive AUORA compilation workbench">
    <div className="workbench-tabs"><span><Icon name="file" size={14} /> {selected}</span><span>×</span></div>
    <div className="workbench-body"><nav aria-label="Workbench files"><span>FILES</span>{(Object.keys(files) as WorkbenchFile[]).map((file) => <button type="button" aria-pressed={selected === file} onClick={() => setSelected(file)} key={file}><Icon name="file" size={14} />{file}</button>)}<button type="button" aria-pressed="false"><Icon name="grid" size={14} />assets/</button></nav><CodePanel code={files[selected]} language="json" title={selected} /></div>
    <div className="workbench-terminal"><div><span>TERMINAL</span><code><Icon name="terminal" size={13} /> auora compile brief.json</code></div><ol><li><time>10:32:11</time><span>brief.valid</span><b><Icon name="check" size={13} /> schema ok</b></li><li><time>10:32:12</time><span>intent.planned</span><b><Icon name="check" size={13} /> plan created</b></li><li><time>10:32:14</time><span>artifact.compiled</span><b><Icon name="check" size={13} /> artifact ready</b></li><li><time>10:32:16</time><span>evaluation.passed</span><b><Icon name="check" size={13} /> evidence complete</b></li></ol></div>
  </section>;
}

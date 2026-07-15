import { Icon, type IconName } from "@/components/Icons";

const steps: Array<[string, string, string, IconName]> = [
  ["Brief", "Capture audience, outcome, content, constraints, states, assets, and exclusions.", "brief.json", "file"],
  ["Plan", "Turn the brief into explicit composition, tokens, behavior, accessibility, and responsive intent.", "intent.json", "grid"],
  ["Compile", "Generate implementation-ready artifacts through a replaceable platform adapter.", "artifact/", "terminal"],
  ["Evaluate", "Measure alignment, accessibility, originality, and evidence before release.", "report.json", "check"],
];

export function PipelineDiagram() {
  return <ol className="pipeline-diagram">{steps.map(([title, description, output, icon], index) => <li key={title}><span className="pipeline-index">0{index + 1}</span><div className="pipeline-icon"><Icon name={icon} size={22} /></div><h3>{title}</h3><p>{description}</p><code>{output}</code></li>)}</ol>;
}

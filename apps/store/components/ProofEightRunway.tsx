const candidates = [
  ["01", "Signal Button", "Component", "React", "Intent, progress, and completion remain legible without replacing the accessible name."],
  ["02", "Proofline Hero", "Section", "React", "An editorial opening that binds the product promise to a compact evidence ledger."],
  ["03", "State Morph", "Motion", "React", "A state surface that preserves context and recovery checkpoints through every transition."],
  ["04", "Offline Resume", "Mobile", "React", "A touch-first recovery flow that retains local progress across connectivity failures."],
  ["05", "Quiet Field", "Background", "CSS", "A contrast field that evacuates detail from the declared reading zone."],
  ["06", "Developer Launch", "Template", "React", "A complete developer-product narrative with install proof and compatibility evidence."],
  ["07", "Brief Synthesis", "Agent kit", "JSON", "A provider-neutral workflow that turns bounded requests into nine explicit intent planes."],
  ["08", "Product Launch", "Collection", "JSON", "A semantic page system connecting promise, proof, mechanism, recovery, and commitment."],
  ["09", "Continuity Dock", "Component", "React", "An asynchronous task surface that keeps progress, failures, and recovery attached to their originating workspace."],
  ["10", "Causal Tooltip", "Component", "React", "A compact cause-and-effect disclosure with pointer, keyboard, and touch parity."],
  ["11", "Integration Flowline", "Section", "React", "A keyboard-navigable integration narrative joining source handoffs, code context, and pending evidence."],
  ["12", "Lumen Threadfield", "Background", "React + CSS", "A deterministic luminous field with protected reading zones and explicit renderer fallbacks."],
] as const;

export function ProofEightRunway() {
  return <section className="v2-shell v2-proof-eight" aria-labelledby="proof-eight-heading">
    <header>
      <div><span>V2 · original candidate runway</span><h2 id="proof-eight-heading">Original drafts, before the release claim.</h2></div>
      <p>Twelve exact-source candidates exist in the workspace. Every evidence lane is currently <code>not-run</code>; every candidate remains <code>0.0.0-draft</code>, non-publishable, and unavailable for public installation.</p>
    </header>
    <div className="v2-proof-ledger" role="list" aria-label="V2 draft candidates">
      {candidates.map(([index, title, family, platform, description]) => <div className="v2-proof-candidate" role="listitem" key={title}>
        <span>{index}</span><div><h3>{title}</h3><p>{description}</p></div><dl><div><dt>Family</dt><dd>{family}</dd></div><div><dt>Platform</dt><dd>{platform}</dd></div><div><dt>Evidence</dt><dd>not-run</dd></div></dl><b>Candidate</b>
      </div>)}
    </div>
    <footer><div><span>12</span><small>draft candidates</small></div><div><span>0</span><small>verified releases</small></div><div><span>0</span><small>public installs</small></div><a href="/docs/registry">Read the signed release boundary <span aria-hidden>→</span></a></footer>
  </section>;
}

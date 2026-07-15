const nodes = [
  ["@auora/taste-core", "Parse & validate briefs"],
  ["@auora/taste-planner", "Plan design intent"],
  ["@auora/taste-compiler", "Compile artifacts"],
  ["@auora/taste-evals", "Evaluate evidence"],
] as const;

export function PackageArchitecture() {
  return <div className="package-architecture"><div className="package-flow">{nodes.map(([name, job], index) => <div className="package-node" key={name}><span>{name}</span><p>{job}</p>{index < nodes.length - 1 ? <i aria-hidden /> : null}</div>)}</div><div className="registry-node"><strong>@auora/registry</strong><span>Publish, discover, version, and resolve public artifacts</span></div><div className="adapter-nodes"><span>@auora/taste-react</span><span>future adapters</span></div></div>;
}

import { Icon } from "@/components/Icons";

const packages = [
  ["@auora/taste-core", "Typed contracts and shared primitives."],
  ["@auora/taste-planner", "Transforms briefs into explicit design intent."],
  ["@auora/taste-compiler", "Compiles intent into implementation artifacts."],
  ["@auora/taste-evals", "Evaluates artifacts against evidence gates."],
  ["@auora/taste-react", "Maps design intent into React scopes."],
  ["@auora/registry", "Publishes and resolves public artifacts."],
] as const;

export function PackageRail() {
  return <section className="package-rail" aria-label="AUORA packages">{packages.map(([name, description]) => <article key={name}><Icon name="terminal" size={16} /><div><strong>{name}</strong><p>{description}</p></div></article>)}</section>;
}

const api = [
  ["parseDesignBrief(input)", "@auora/taste-core", "Validate unknown input and return a typed DesignBrief.", "DesignBrief"],
  ["planDesign(brief, policy?)", "@auora/taste-planner", "Produce deterministic composition, type, color, motion, asset, and state intent.", "DesignIntent"],
  ["compileArtifact(intent)", "@auora/taste-compiler", "Compile an intent into a prompt artifact or background specification.", "CompiledArtifact"],
  ["evaluateArtifact(input)", "@auora/taste-evals", "Evaluate alignment, accessibility, originality evidence, and release readiness.", "ArtifactEvaluation"],
  ["TasteScope", "@auora/taste-react", "Map a DesignIntent into scoped data attributes and CSS variables.", "React element"],
  ["listPublicItems()", "@auora/registry", "List the presentation-only V1 preview records.", "PublicLibraryItem[]"],
] as const;

export function ApiReference() {
  return <div className="api-table-scroll" tabIndex={0} aria-label="AUORA API reference table; scroll horizontally for all columns"><table className="api-table"><thead><tr><th>Export</th><th>Package</th><th>Description</th><th>Returns</th></tr></thead><tbody>{api.map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}><code>{cell}</code></td>)}</tr>)}</tbody></table></div>;
}

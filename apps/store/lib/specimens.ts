import { products, type CatalogFamily } from "@/lib/catalog";

export interface Specimen {
  slug: string;
  title: string;
  family: CatalogFamily;
  kind: string;
  maturity: "ready" | "preview" | "lab";
  version: string;
  summary: string;
  tags: string[];
  href: string;
  delivery: "shadcn" | "direct";
  format: "React" | "CSS" | "JSON";
  installAvailable: boolean;
}

const kinds: Record<CatalogFamily, string> = {
  Components: "Component",
  Sections: "Section",
  Templates: "Template",
  Motion: "Motion primitive",
  Mobile: "Mobile flow",
  Backgrounds: "Background",
  "Agent kits": "Agent kit",
};

const flagshipOrder = ["state-morph-action", "validation-relay", "decision-dialog", "intent-command", "recovery-notice-queue", "recovery-dropzone", "evidence-table", "adaptive-navigation-rail", "presence-ledger", "narrative-progress-rail", "focus-field", "contrast-field"];

export const specimens: Specimen[] = [...products].sort((left, right) => {
  const flagshipDifference = Number(right.tags.includes("Flagship")) - Number(left.tags.includes("Flagship"));
  if (flagshipDifference) return flagshipDifference;
  if (left.tags.includes("Flagship") && right.tags.includes("Flagship")) return flagshipOrder.indexOf(left.slug) - flagshipOrder.indexOf(right.slug);
  const maturityOrder = { ready: 0, preview: 1, lab: 2 } as const;
  return maturityOrder[left.maturity] - maturityOrder[right.maturity] || left.title.localeCompare(right.title);
}).map((product) => ({
  slug: product.slug,
  title: product.title,
  family: product.family,
  kind: kinds[product.family],
  maturity: product.maturity,
  version: `v${product.version}`,
  summary: product.description,
  tags: [...product.tags, "A11y"],
  href: `/product/${product.slug}`,
  delivery: product.delivery.kind,
  format: product.tags.includes("CSS") ? "CSS" : product.tags.includes("JSON") ? "JSON" : "React",
  installAvailable: product.installAvailable,
}));

import {
  getPublicItem,
  libraryFamilies,
  listPublicItems,
  type LibraryFamily,
  type PublicLibraryItem,
} from "@auora/registry";

export type CatalogFamily = LibraryFamily;
export const families: CatalogFamily[] = [...libraryFamilies];

export interface Product extends PublicLibraryItem {
  accent: "signal" | "violet" | "amber" | "ice";
  includes: string[];
  installAvailable: boolean;
}

const includes: Record<string, string[]> = {
  "signal-table": ["Typed React source", "shadcn registry item", "responsive states", "accessibility notes"],
  "editorial-proof": ["Typed React source", "responsive layout", "motion-safe behavior", "content contract"],
};

const accents: Record<string, Product["accent"]> = {
  "brief-prism": "violet",
  "evidence-pulse": "signal",
  "decision-ledger": "amber",
  "field-notes-brief": "amber",
  "pocket-evidence-flow": "ice",
  "handoff-compass": "violet",
  "evidence-topography": "ice",
  "artifact-review-agent": "violet",
};

function toProduct(item: PublicLibraryItem): Product {
  return {
    ...item,
    accent: accents[item.slug] ?? "signal",
    includes: includes[item.slug] ?? ["Typed preview source", "state contract", "usage guidance"],
    installAvailable: item.maturity !== "lab" && item.verification?.previewIdentity === "exact-source" && item.verification.install === "verified",
  };
}

export const products: Product[] = listPublicItems().map(toProduct);

export function getProduct(slug: string): Product | undefined {
  const item = getPublicItem(slug);
  return item ? toProduct(item) : undefined;
}

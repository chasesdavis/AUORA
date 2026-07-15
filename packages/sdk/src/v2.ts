export type {
  ArtifactContract,
  ArtifactFamily,
  ArtifactRef,
  CatalogGeneration,
  DeliveryContract,
  DeliveryVariant,
  DesignBriefV2,
  DesignGraph,
  EvidenceBundle,
  ReleaseManifestV2,
  VerifiedReleaseManifestV2,
} from "@auora/catalog-contracts";
export type {
  CatalogSearchHit,
  CatalogSearchQuery,
  CatalogSearchResult,
} from "@auora/catalog-index";

/** Provider-neutral V2 catalog reference: immutable version or signed channel alias. */
export type CatalogReferenceV2 = `${string}/${string}@${string}`;

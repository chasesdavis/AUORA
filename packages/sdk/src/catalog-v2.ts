import {
  ArtifactRefSchema,
  formatArtifactRef,
  parseArtifactRefString,
  type ArtifactRef,
  type ReleaseManifestV2,
  type VerifiedReleaseManifestV2,
} from "@auora/catalog-contracts";
import {
  createCatalogIndex,
  type CatalogSearchQuery,
  type CatalogSearchResult,
} from "@auora/catalog-index";
import { VerifiedCatalogSnapshot } from "@auora/release-engine";

export interface DeliveryPlanV2 {
  ref: ArtifactRef;
  sourceDigest: string;
  variant: VerifiedReleaseManifestV2["delivery"]["variants"][number];
  files: VerifiedReleaseManifestV2["delivery"]["files"];
}

export interface AuoraCatalogV2 {
  readonly size: number;
  list(): VerifiedReleaseManifestV2[];
  get(ref: ArtifactRef | string): VerifiedReleaseManifestV2 | undefined;
  resolve(refOrAlias: string): VerifiedReleaseManifestV2 | undefined;
  planDelivery(refOrAlias: string, deliveryId: string): DeliveryPlanV2 | undefined;
  search(query?: CatalogSearchQuery): CatalogSearchResult;
}

export interface LoadAuoraCatalogV2Options {
  generation: unknown;
  manifests: readonly unknown[];
  resolvePublicKey: Parameters<typeof VerifiedCatalogSnapshot.verify>[0]["resolvePublicKey"];
}

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/**
 * Creates a local, provider-neutral catalog over immutable V2 releases.
 * Only a cryptographically verified snapshot may populate the catalog.
 * Schema-valid declarations are deliberately insufficient at this boundary.
 */
export function createAuoraCatalogV2(snapshot?: VerifiedCatalogSnapshot): AuoraCatalogV2 {
  if (snapshot !== undefined && !(snapshot instanceof VerifiedCatalogSnapshot)) {
    throw new TypeError("AUORA V2 catalogs require a cryptographically verified catalog snapshot.");
  }
  const verified = snapshot?.listVerifiedReleases() ?? [];
  const releasesByRef = new Map(
    verified.map((release) => [formatArtifactRef(release.ref), release] as const),
  );
  const aliases = new Map<string, string>(
    (snapshot?.generation.aliases ?? []).map((alias) => [
      `${alias.namespace}/${alias.slug}@${alias.channel}`,
      formatArtifactRef(alias.ref),
    ] as const),
  );

  if (releasesByRef.size !== verified.length) {
    throw new Error("AUORA V2 catalogs require one immutable manifest per artifact reference.");
  }

  const index = createCatalogIndex(verified.map((release) => ({
    ref: release.ref,
    status: "verified" as const,
    family: release.artifact.family,
    platform: release.artifact.platform,
    title: release.artifact.title,
    description: release.artifact.description,
    tags: release.artifact.tags,
    techniqueFamilies: release.design.originalityHooks,
    ...(release.artifact.effect ? { renderingTier: release.artifact.effect.tier } : {}),
  })));

  return Object.freeze({
    size: verified.length,
    list(): VerifiedReleaseManifestV2[] {
      return verified.map(cloneJson);
    },
    get(rawRef: ArtifactRef | string): VerifiedReleaseManifestV2 | undefined {
      const ref = typeof rawRef === "string"
        ? parseArtifactRefString(rawRef)
        : ArtifactRefSchema.parse(rawRef);
      const release = releasesByRef.get(formatArtifactRef(ref));
      return release ? cloneJson(release) : undefined;
    },
    resolve(refOrAlias: string): VerifiedReleaseManifestV2 | undefined {
      const exactRef = aliases.get(refOrAlias) ?? refOrAlias;
      try {
        const release = releasesByRef.get(formatArtifactRef(parseArtifactRefString(exactRef)));
        return release ? cloneJson(release) : undefined;
      } catch {
        return undefined;
      }
    },
    planDelivery(refOrAlias: string, deliveryId: string): DeliveryPlanV2 | undefined {
      const release = this.resolve(refOrAlias);
      const variant = release?.delivery.variants.find(({ id }) => id === deliveryId);
      if (!release || !variant) return undefined;
      return cloneJson({
        ref: release.ref,
        sourceDigest: release.sourceDigest,
        variant,
        files: release.delivery.files,
      });
    },
    search(query: CatalogSearchQuery = {}): CatalogSearchResult {
      return cloneJson(index.search(query));
    },
  });
}

export async function loadAuoraCatalogV2(options: LoadAuoraCatalogV2Options): Promise<AuoraCatalogV2> {
  const snapshot = await VerifiedCatalogSnapshot.verify(options);
  return createAuoraCatalogV2(snapshot);
}

export type { CatalogSearchQuery, CatalogSearchResult, ReleaseManifestV2, VerifiedReleaseManifestV2 };

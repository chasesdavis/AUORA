import { z } from "zod";
import { SignatureSchema } from "./release.js";
import {
  ArtifactRefSchema,
  CATALOG_SCHEMA_VERSION,
  IsoDateTimeSchema,
  NamespaceSchema,
  PublicPathSchema,
  Sha256DigestSchema,
  SlugSchema,
  artifactRefsEqual,
  formatArtifactRef,
} from "./primitives.js";

export const CatalogReleaseEntrySchema = z.strictObject({
  ref: ArtifactRefSchema,
  status: z.enum(["verified", "yanked"]),
  manifestPath: PublicPathSchema,
  manifestDigest: Sha256DigestSchema,
});

export const CatalogAliasSchema = z.strictObject({
  namespace: NamespaceSchema,
  slug: SlugSchema,
  channel: z.enum(["stable", "preview"]),
  ref: ArtifactRefSchema,
});

export const CatalogGenerationSchema = z.strictObject({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  id: SlugSchema,
  sequence: z.number().int().nonnegative(),
  createdAt: IsoDateTimeSchema,
  previousGenerationId: SlugSchema.optional(),
  entryCount: z.number().int().nonnegative(),
  entries: z.array(CatalogReleaseEntrySchema),
  aliases: z.array(CatalogAliasSchema),
  generationDigest: Sha256DigestSchema,
  signature: SignatureSchema,
}).superRefine((generation, context) => {
  if (generation.previousGenerationId === generation.id) context.addIssue({ code: "custom", path: ["previousGenerationId"], message: "A catalog generation may not reference itself as previous." });
  if (generation.entryCount !== generation.entries.length) context.addIssue({ code: "custom", path: ["entryCount"], message: "Entry count must equal the number of entries." });
  const keys = generation.entries.map(({ ref }) => formatArtifactRef(ref));
  if (new Set(keys).size !== keys.length) context.addIssue({ code: "custom", path: ["entries"], message: "Catalog release references must be unique." });
  if (JSON.stringify(keys) !== JSON.stringify([...keys].sort())) context.addIssue({ code: "custom", path: ["entries"], message: "Catalog entries must be sorted by immutable artifact reference." });
  const aliases = generation.aliases.map(({ namespace, slug, channel }) => `${namespace}/${slug}@${channel}`);
  if (new Set(aliases).size !== aliases.length) context.addIssue({ code: "custom", path: ["aliases"], message: "Catalog aliases must be unique." });
  if (JSON.stringify(aliases) !== JSON.stringify([...aliases].sort())) context.addIssue({ code: "custom", path: ["aliases"], message: "Catalog aliases must be sorted." });
  for (const [index, alias] of generation.aliases.entries()) {
    const entry = generation.entries.find(({ ref }) => artifactRefsEqual(ref, alias.ref));
    if (!entry || entry.status !== "verified") context.addIssue({ code: "custom", path: ["aliases", index, "ref"], message: "Aliases may reference only verified catalog entries." });
    if (alias.namespace !== alias.ref.namespace || alias.slug !== alias.ref.slug) context.addIssue({ code: "custom", path: ["aliases", index], message: "Alias identity must match its target artifact." });
  }
});

export type CatalogGeneration = z.infer<typeof CatalogGenerationSchema>;

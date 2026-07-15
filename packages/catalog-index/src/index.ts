import { ArtifactFamilySchema, ArtifactRefSchema, formatArtifactRef, type ArtifactFamily, type ArtifactRef } from "@auora/catalog-contracts";
import { z } from "zod";

const SearchPlatformSchema = z.enum(["react", "css", "json"]);

export const CatalogSearchQuerySchema = z.strictObject({
  text: z.string().trim().max(160).default(""),
  families: z.array(ArtifactFamilySchema).max(8).default([]),
  platforms: z.array(SearchPlatformSchema).max(3).default([]),
  tags: z.array(z.string().trim().min(1).max(64)).max(20).default([]),
  limit: z.number().int().min(1).max(100).default(24),
  offset: z.number().int().nonnegative().default(0),
});

export interface CatalogSearchRecord {
  ref: ArtifactRef;
  status: "verified" | "yanked";
  family: ArtifactFamily;
  platform: "react" | "css" | "json";
  title: string;
  description: string;
  tags: readonly string[];
  techniqueFamilies: readonly string[];
  renderingTier?: 0 | 1 | 2 | 3;
}

export interface CatalogSearchHit extends CatalogSearchRecord {
  refString: string;
  score: number;
  matchedFields: readonly ("title" | "slug" | "description" | "tags" | "techniques")[];
}

export interface CatalogSearchResult {
  total: number;
  offset: number;
  limit: number;
  hits: CatalogSearchHit[];
}

function normalize(value: string): string {
  return value.normalize("NFKD").toLocaleLowerCase("en-US").replace(/[^a-z0-9]+/gu, " ").trim();
}

function uniqueNormalized(values: readonly string[]): string[] {
  return [...new Set(values.map(normalize).filter(Boolean))].sort();
}

function scoreRecord(record: CatalogSearchRecord, terms: string[]): Pick<CatalogSearchHit, "score" | "matchedFields"> {
  if (!terms.length) return { score: 1, matchedFields: [] };
  const title = normalize(record.title);
  const slug = normalize(record.ref.slug);
  const description = normalize(record.description);
  const tags = uniqueNormalized(record.tags);
  const techniques = uniqueNormalized(record.techniqueFamilies);
  let score = 0;
  const fields = new Set<CatalogSearchHit["matchedFields"][number]>();

  for (const term of terms) {
    let matched = false;
    if (title === term) { score += 50; fields.add("title"); matched = true; }
    else if (title.startsWith(term)) { score += 24; fields.add("title"); matched = true; }
    else if (title.includes(term)) { score += 16; fields.add("title"); matched = true; }
    if (slug === term) { score += 42; fields.add("slug"); matched = true; }
    else if (slug.includes(term)) { score += 18; fields.add("slug"); matched = true; }
    if (tags.some((tag) => tag === term)) { score += 14; fields.add("tags"); matched = true; }
    else if (tags.some((tag) => tag.includes(term))) { score += 8; fields.add("tags"); matched = true; }
    if (techniques.some((technique) => technique.includes(term))) { score += 7; fields.add("techniques"); matched = true; }
    if (description.includes(term)) { score += 4; fields.add("description"); matched = true; }
    if (!matched) return { score: 0, matchedFields: [] };
  }

  return { score, matchedFields: [...fields].sort() };
}

export function createCatalogIndex(input: readonly CatalogSearchRecord[]) {
  const records = input.map((record) => ({
    ...record,
    ref: ArtifactRefSchema.parse(record.ref),
    family: ArtifactFamilySchema.parse(record.family),
    tags: [...record.tags],
    techniqueFamilies: [...record.techniqueFamilies],
  }));
  const refs = records.map(({ ref }) => formatArtifactRef(ref));
  if (new Set(refs).size !== refs.length) throw new Error("Catalog search records must use unique immutable references.");

  return Object.freeze({
    size: records.length,
    search(rawQuery: unknown = {}): CatalogSearchResult {
      const query = CatalogSearchQuerySchema.parse(rawQuery);
      const familyFilter = new Set(query.families);
      const platformFilter = new Set(query.platforms);
      const tagFilter = new Set(uniqueNormalized(query.tags));
      const terms = uniqueNormalized(query.text.split(/\s+/u));
      const ranked = records
        .filter(({ status }) => status === "verified")
        .filter(({ family }) => !familyFilter.size || familyFilter.has(family))
        .filter(({ platform }) => !platformFilter.size || platformFilter.has(platform))
        .filter(({ tags }) => !tagFilter.size || [...tagFilter].every((tag) => uniqueNormalized(tags).includes(tag)))
        .map((record) => ({ ...record, refString: formatArtifactRef(record.ref), ...scoreRecord(record, terms) }))
        .filter(({ score }) => score > 0)
        .sort((left, right) => right.score - left.score || left.title.localeCompare(right.title) || left.refString.localeCompare(right.refString));
      return {
        total: ranked.length,
        offset: query.offset,
        limit: query.limit,
        hits: ranked.slice(query.offset, query.offset + query.limit),
      };
    },
  });
}

export type CatalogSearchQuery = z.input<typeof CatalogSearchQuerySchema>;

import { z } from "zod";
import {
  ArtifactRefSchema,
  CATALOG_SCHEMA_VERSION,
  IsoDateTimeSchema,
  NonEmptyTextSchema,
  Sha256DigestSchema,
  SlugSchema,
  artifactRefsEqual,
} from "./primitives.js";

export const EvidenceKindSchema = z.enum([
  "schema",
  "typecheck",
  "unit",
  "consumer-compile",
  "exact-source",
  "interaction",
  "accessibility",
  "responsive",
  "reduced-motion",
  "performance",
  "originality-text",
  "originality-visual",
  "provenance",
  "license",
  "human-approval",
  "security",
  "sbom",
]);

export const REQUIRED_VERIFIED_EVIDENCE_KINDS = Object.freeze([...EvidenceKindSchema.options]) as readonly z.infer<typeof EvidenceKindSchema>[];

export const EvidenceRefSchema = z.strictObject({
  id: SlugSchema,
  kind: EvidenceKindSchema,
  artifactRef: ArtifactRefSchema,
  sourceDigest: Sha256DigestSchema,
  evidenceDigest: Sha256DigestSchema,
  outcome: z.enum(["passed", "failed"]),
  summary: z.string().trim().min(8),
  producedAt: IsoDateTimeSchema,
  producer: z.strictObject({ name: NonEmptyTextSchema, version: NonEmptyTextSchema }),
  environment: z.record(z.string().min(1).max(80), z.string().max(240)).default({}),
});

export const EvidenceBundleSchema = z.strictObject({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  id: SlugSchema,
  artifactRef: ArtifactRefSchema,
  sourceDigest: Sha256DigestSchema,
  createdAt: IsoDateTimeSchema,
  complete: z.boolean(),
  items: z.array(EvidenceRefSchema),
}).superRefine((bundle, context) => {
  const ids = bundle.items.map(({ id }) => id);
  if (new Set(ids).size !== ids.length) context.addIssue({ code: "custom", path: ["items"], message: "Evidence ids must be unique." });
  for (const [index, item] of bundle.items.entries()) {
    if (!artifactRefsEqual(item.artifactRef, bundle.artifactRef)) context.addIssue({ code: "custom", path: ["items", index, "artifactRef"], message: "Evidence must bind to the bundle artifact reference." });
    if (item.sourceDigest !== bundle.sourceDigest) context.addIssue({ code: "custom", path: ["items", index, "sourceDigest"], message: "Evidence must bind to the bundle source digest." });
  }
  if (bundle.complete && bundle.items.some(({ outcome }) => outcome !== "passed")) context.addIssue({ code: "custom", path: ["complete"], message: "A complete evidence bundle may not contain failed evidence." });
});

export function missingVerifiedEvidenceKinds(bundle: z.infer<typeof EvidenceBundleSchema>): z.infer<typeof EvidenceKindSchema>[] {
  const passed = new Set(bundle.items.filter(({ outcome }) => outcome === "passed").map(({ kind }) => kind));
  return REQUIRED_VERIFIED_EVIDENCE_KINDS.filter((kind) => !passed.has(kind));
}

export type EvidenceKind = z.infer<typeof EvidenceKindSchema>;
export type EvidenceRef = z.infer<typeof EvidenceRefSchema>;
export type EvidenceBundle = z.infer<typeof EvidenceBundleSchema>;

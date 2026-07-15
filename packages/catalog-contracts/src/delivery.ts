import { z } from "zod";
import {
  CATALOG_SCHEMA_VERSION,
  ExactSemverSchema,
  PackageNameSchema,
  PublicPathSchema,
  RelativePathSchema,
  Sha256DigestSchema,
  SlugSchema,
} from "./primitives.js";

export const DeliveryFileSchema = z.strictObject({
  path: RelativePathSchema,
  digest: Sha256DigestSchema,
  bytes: z.number().int().nonnegative(),
  mediaType: z.enum(["text/typescript", "text/typescript-jsx", "text/css", "application/json", "image/svg+xml"]),
  role: z.enum(["entry", "style", "runtime", "asset", "fixture", "types"]),
});

export const ShadcnDeliverySchema = z.strictObject({
  id: SlugSchema,
  kind: z.literal("shadcn"),
  manifestPath: PublicPathSchema,
  registryType: z.enum(["registry:component", "registry:block"]),
});
export const SourceCopyDeliverySchema = z.strictObject({
  id: SlugSchema,
  kind: z.literal("source-copy"),
  targetRoot: RelativePathSchema,
});
export const DirectDeliverySchema = z.strictObject({
  id: SlugSchema,
  kind: z.literal("direct"),
  downloadPath: PublicPathSchema,
  targetPath: RelativePathSchema,
});
export const PackageDeliverySchema = z.strictObject({
  id: SlugSchema,
  kind: z.literal("package"),
  packageName: PackageNameSchema,
  version: ExactSemverSchema,
  exportPath: z.string().min(1).max(160).regex(/^\.?\/[A-Za-z0-9._\/-]+$/).optional(),
});

export const DeliveryVariantSchema = z.discriminatedUnion("kind", [ShadcnDeliverySchema, SourceCopyDeliverySchema, DirectDeliverySchema, PackageDeliverySchema]);

export const DeliveryContractSchema = z.strictObject({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  sourceDigest: Sha256DigestSchema,
  files: z.array(DeliveryFileSchema).min(1),
  variants: z.array(DeliveryVariantSchema).min(1),
}).superRefine((delivery, context) => {
  const paths = delivery.files.map(({ path }) => path);
  if (new Set(paths).size !== paths.length) context.addIssue({ code: "custom", path: ["files"], message: "Delivery file paths must be unique." });
  if (!delivery.files.some(({ role }) => role === "entry")) context.addIssue({ code: "custom", path: ["files"], message: "Delivery must include an entry file." });
  const variantIds = delivery.variants.map(({ id }) => id);
  if (new Set(variantIds).size !== variantIds.length) context.addIssue({ code: "custom", path: ["variants"], message: "Delivery variant ids must be unique." });
});

export type DeliveryContract = z.infer<typeof DeliveryContractSchema>;
export type DeliveryVariant = z.infer<typeof DeliveryVariantSchema>;

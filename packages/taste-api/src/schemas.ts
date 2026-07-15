import { libraryFamilies } from "@auora/registry";
import {
  BackgroundSpecSchema,
  DesignBriefSchema,
  DesignIntentSchema,
  PromptArtifactSchema,
} from "@auora/taste-core";
import { z } from "zod";

export const AuoraIssueSchema = z.object({
  code: z.string().min(1),
  message: z.string().min(1),
  path: z.array(z.union([z.string(), z.number()])),
});

export const AuoraErrorCodeSchema = z.enum([
  "invalid_request",
  "invalid_json",
  "payload_too_large",
  "unauthorized",
  "forbidden",
  "not_found",
  "method_not_allowed",
  "unsupported_media_type",
  "internal_error",
]);

export const ApiErrorEnvelopeSchema = z.object({
  ok: z.literal(false),
  error: z.object({
    code: AuoraErrorCodeSchema,
    message: z.string().min(1),
    requestId: z.string().min(1),
    issues: z.array(AuoraIssueSchema).optional(),
  }),
});

export function ApiSuccessSchema<DataSchema extends z.ZodType>(data: DataSchema) {
  return z.object({
    ok: z.literal(true),
    data,
    requestId: z.string().min(1),
  });
}

export const LibraryFamilySchema = z.enum(libraryFamilies);

export const DeliveryFileSchema = z.object({
  source: z.string().min(1),
  target: z.string().min(1),
  fileType: z.enum(["registry:component", "registry:file"]),
  mediaType: z.enum(["text/typescript-jsx", "text/css", "application/json"]),
  shared: z.boolean().optional(),
});

const ShadcnDeliverySchema = z.object({
  kind: z.literal("shadcn"),
  registryType: z.enum(["registry:component", "registry:block"]),
  dependencies: z.array(z.string()),
  files: z.array(DeliveryFileSchema).min(1),
});

const DirectDeliverySchema = z.object({
  kind: z.literal("direct"),
  files: z.array(DeliveryFileSchema).min(1),
});

export const PublicLibraryItemSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  description: z.string().min(1),
  family: LibraryFamilySchema,
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  license: z.literal("MIT"),
  maturity: z.enum(["ready", "preview", "lab"]),
  tags: z.array(z.string().min(1)),
  docsPath: z.string().min(1),
  sourcePath: z.string().min(1),
  accessibilityNotes: z.array(z.string().min(1)),
  stateNotes: z.array(z.string().min(1)),
  delivery: z.discriminatedUnion("kind", [ShadcnDeliverySchema, DirectDeliverySchema]),
  exportName: z.string().min(1).optional(),
  usage: z.string().min(1).optional(),
  anatomy: z.object({
    root: z.string().min(1),
    parts: z.array(z.string().min(1)),
  }).optional(),
  verification: z.object({
    previewIdentity: z.enum(["exact-source", "proxy"]),
    install: z.enum(["verified", "pending", "blocked"]),
    accessibility: z.enum(["verified", "pending", "blocked"]),
    provenance: z.enum(["approved", "pending-human-review", "blocked"]),
    checks: z.array(z.string().min(1)),
  }).optional(),
});

export const ArtifactListQuerySchema = z.object({
  family: LibraryFamilySchema.optional(),
  maturity: z.enum(["ready", "preview", "lab"]).optional(),
  tags: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  q: z.string().trim().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

export const ArtifactListSchema = z.object({
  items: z.array(PublicLibraryItemSchema),
  total: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  offset: z.number().int().nonnegative(),
});

export const PlannerPolicySchema = z.object({
  seed: z.string().min(1).optional(),
  variationKey: z.string().min(1).optional(),
  composition: z
    .enum(["editorial-stack", "asymmetric-grid", "modular-grid", "focused-panel", "spatial-canvas"])
    .optional(),
  density: z.enum(["airy", "balanced", "dense"]).optional(),
  motion: z.enum(["none", "subtle", "expressive"]).optional(),
});

export const CompileOptionsSchema = z.object({
  title: z.string().min(1).optional(),
});

export const CompileDesignInputSchema = z.object({
  brief: DesignBriefSchema,
  policy: PlannerPolicySchema.optional(),
  options: CompileOptionsSchema.optional(),
});

export const CompiledArtifactSchema = z.union([PromptArtifactSchema, BackgroundSpecSchema]);

export const CompileDesignResultSchema = z.object({
  brief: DesignBriefSchema,
  intent: DesignIntentSchema,
  artifact: CompiledArtifactSchema,
});

const MeasuredSimilarityEvidenceSchema = z.object({
  status: z.literal("measured"),
  maxSimilarity: z.number().min(0).max(1),
  method: z.string().min(1),
  evidenceId: z.string().min(1),
});

const NotRunEvidenceSchema = z.object({ status: z.literal("not-run") });

const VerifiedProvenanceEvidenceSchema = z.object({
  status: z.literal("verified"),
  complete: z.boolean(),
  evidenceId: z.string().min(1),
});

export const OriginalityEvidenceSchema = z.object({
  forbiddenNames: z.array(z.string()).optional(),
  forbiddenUrls: z.array(z.string()).optional(),
  text: z.union([MeasuredSimilarityEvidenceSchema, NotRunEvidenceSchema]).optional(),
  visual: z.union([MeasuredSimilarityEvidenceSchema, NotRunEvidenceSchema]).optional(),
  provenance: z.union([VerifiedProvenanceEvidenceSchema, NotRunEvidenceSchema]).optional(),
});

export const EvaluateDesignInputSchema = z.object({
  brief: DesignBriefSchema,
  intent: DesignIntentSchema,
  artifact: CompiledArtifactSchema,
  originality: OriginalityEvidenceSchema.optional(),
});

export type AuoraIssue = z.infer<typeof AuoraIssueSchema>;
export type AuoraErrorCode = z.infer<typeof AuoraErrorCodeSchema>;
export type ArtifactListQuery = z.input<typeof ArtifactListQuerySchema>;
export type ArtifactList = z.infer<typeof ArtifactListSchema>;
export type CompileDesignInput = z.input<typeof CompileDesignInputSchema>;
export type CompileDesignResult = z.infer<typeof CompileDesignResultSchema>;
export type EvaluateDesignInput = z.input<typeof EvaluateDesignInputSchema>;

export const ListArtifactsInputSchema = ArtifactListQuerySchema;
export const ListArtifactsResultSchema = ArtifactListSchema;
export type ListArtifactsInput = ArtifactListQuery;
export type ListArtifactsResult = ArtifactList;
export type ApiSuccess<T> = { ok: true; data: T; requestId: string };
export type ApiErrorResponse = z.infer<typeof ApiErrorEnvelopeSchema>;

export const CompileDesignRequestSchema = CompileDesignInputSchema;
export const CompileDesignResponseSchema = CompileDesignResultSchema;
export const EvaluateDesignRequestSchema = EvaluateDesignInputSchema;
export const ApiErrorResponseSchema = ApiErrorEnvelopeSchema;
export type CompileDesignRequest = CompileDesignInput;
export type CompileDesignResponse = CompileDesignResult;
export type EvaluateDesignRequest = EvaluateDesignInput;

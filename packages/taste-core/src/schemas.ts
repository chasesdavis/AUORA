import { z } from "zod";

export const SCHEMA_VERSION = "1.0" as const;

export const ArtifactKindSchema = z.enum([
  "landing-page",
  "section",
  "mobile-flow",
  "background",
]);

export const PromptArtifactKindSchema = z.enum([
  "landing-page",
  "section",
  "mobile-flow",
]);

export const ContentBlockSchema = z.object({
  id: z.string().min(1),
  role: z.string().min(1),
  heading: z.string().min(1).optional(),
  body: z.string().min(1).optional(),
  items: z.array(z.string().min(1)).default([]),
});

export const BrandDirectionSchema = z.object({
  name: z.string().min(1).optional(),
  voice: z.array(z.string().min(1)).default([]),
  colors: z.array(z.string().min(1)).default([]),
  typeNotes: z.array(z.string().min(1)).default([]),
});

export const DeliveryRequirementsSchema = z.object({
  responsive: z.boolean().default(true),
  accessibility: z.boolean().default(true),
  reducedMotion: z.boolean().default(true),
  breakpoints: z.array(z.string().min(1)).min(2).default(["sm", "md", "lg"]),
  states: z
    .array(z.string().min(1))
    .default(["default", "hover", "focus-visible", "loading", "empty", "error"]),
  framework: z.string().min(1).optional(),
});

export const DesignBriefSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  id: z.string().min(1),
  artifact: ArtifactKindSchema,
  name: z.string().min(1),
  objective: z.string().min(1),
  primaryAction: z.string().min(1).optional(),
  audience: z.array(z.string().min(1)).min(1),
  content: z.object({
    headline: z.string().min(1).optional(),
    summary: z.string().min(1).optional(),
    blocks: z.array(ContentBlockSchema).default([]),
    callsToAction: z.array(z.string().min(1)).default([]),
  }),
  brand: BrandDirectionSchema.default({ voice: [], colors: [], typeNotes: [] }),
  requirements: DeliveryRequirementsSchema.default({
    responsive: true,
    accessibility: true,
    reducedMotion: true,
    breakpoints: ["sm", "md", "lg"],
    states: ["default", "hover", "focus-visible", "loading", "empty", "error"],
  }),
  mustInclude: z.array(z.string().min(1)).default([]),
  avoid: z.array(z.string().min(1)).default([]),
  assetPolicy: z
    .enum(["provided-only", "rights-safe-generated", "system-only", "no-external-assets"])
    .default("rights-safe-generated"),
});

export const CompositionRegionSchema = z.object({
  id: z.string().min(1),
  role: z.string().min(1),
  priority: z.number().int().min(1),
  layout: z.string().min(1),
  content: z.array(z.string().min(1)).default([]),
  responsiveBehavior: z.string().min(1),
});

export const CompositionPlanSchema = z.object({
  strategy: z.enum([
    "editorial-stack",
    "asymmetric-grid",
    "modular-grid",
    "focused-panel",
    "spatial-canvas",
  ]),
  density: z.enum(["airy", "balanced", "dense"]),
  container: z.string().min(1),
  grid: z.string().min(1),
  readingOrder: z.array(z.string().min(1)).min(1),
  regions: z.array(CompositionRegionSchema).min(1),
  breakpoints: z.array(z.string().min(1)).min(2),
});

export const MotionStepSchema = z.object({
  id: z.string().min(1),
  trigger: z.enum(["load", "scroll", "hover", "focus", "tap", "state-change"]),
  target: z.string().min(1),
  behavior: z.string().min(1),
  durationMs: z.number().int().nonnegative().max(2000),
  essential: z.boolean().default(false),
});

export const MotionPlanSchema = z.object({
  strategy: z.enum(["none", "subtle", "expressive"]),
  reducedMotion: z.enum(["remove", "simplify", "static"]),
  steps: z.array(MotionStepSchema),
  maxConcurrentAnimations: z.number().int().min(0).max(6),
  performanceNotes: z.array(z.string().min(1)).min(1),
});

export const AssetItemSchema = z.object({
  id: z.string().min(1),
  role: z.string().min(1),
  type: z.enum(["image", "video", "illustration", "icon", "texture", "font"]),
  source: z.enum(["provided", "rights-safe-generated", "system", "none"]),
  description: z.string().min(1),
  altText: z.string().min(1).optional(),
  decorative: z.boolean().default(false),
  resolved: z.boolean().default(false),
});

export const AssetPlanSchema = z.object({
  policy: DesignBriefSchema.shape.assetPolicy,
  items: z.array(AssetItemSchema),
  unresolvedIds: z.array(z.string().min(1)),
  licensingNotes: z.array(z.string().min(1)).min(1),
});

export const OriginalityHookSchema = z.object({
  id: z.string().min(1),
  description: z.string().min(12),
  rationale: z.string().min(12),
});

export const RequirementBindingSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  role: z.enum(["screen-count", "capture", "validation", "recovery", "permission", "privacy", "receipt", "navigation", "content", "visual", "motion", "performance", "responsive", "state", "other"]),
  target: z.enum(["screen", "transition", "state", "region", "layer", "canvas", "edge", "motion", "test"]),
  targetId: z.string().min(1),
  decision: z.string().min(24),
  acceptance: z.string().min(24),
});

export const DesignIntentSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  id: z.string().min(1),
  briefId: z.string().min(1),
  artifact: ArtifactKindSchema,
  seed: z.string().min(1),
  direction: z.string().min(1),
  primaryAction: z.string().min(1),
  context: z.object({
    name: z.string().min(1),
    objective: z.string().min(1),
    audience: z.array(z.string().min(1)).min(1),
    headline: z.string().min(1).optional(),
    summary: z.string().min(1).optional(),
    callsToAction: z.array(z.string().min(1)),
    secondaryActions: z.array(z.string().min(1)).default([]),
    voice: z.array(z.string().min(1)).default([]),
    typeNotes: z.array(z.string().min(1)).default([]),
    mustInclude: z.array(z.string().min(1)),
    avoid: z.array(z.string().min(1)),
  }),
  designPrinciples: z.array(z.string().min(1)).min(3),
  hierarchy: z.array(z.string().min(1)).min(2),
  typography: z.object({
    display: z.string().min(1),
    body: z.string().min(1),
    scale: z.string().min(1),
    rules: z.array(z.string().min(1)).min(2),
  }),
  color: z.object({
    palette: z.array(z.string().min(1)).min(3),
    material: z.string().min(1),
    contrastRule: z.string().min(1),
  }),
  composition: CompositionPlanSchema,
  motion: MotionPlanSchema,
  assets: AssetPlanSchema,
  originalityHooks: z.array(OriginalityHookSchema).min(2),
  requirementBindings: z.array(RequirementBindingSchema).default([]),
  requirements: DeliveryRequirementsSchema,
  acceptanceCriteria: z.array(z.string().min(1)).min(3),
});

export const PromptArtifactSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  id: z.string().min(1),
  intentId: z.string().min(1),
  briefId: z.string().min(1),
  kind: PromptArtifactKindSchema,
  format: z.literal("implementation-prompt").default("implementation-prompt"),
  title: z.string().min(1),
  summary: z.string().min(1),
  prompt: z.string().min(80),
  sections: z.object({
    composition: z.array(z.string().min(1)).min(1),
    visualSystem: z.array(z.string().min(1)).min(1),
    behavior: z.array(z.string().min(1)).min(1),
    accessibility: z.array(z.string().min(1)).min(1),
    delivery: z.array(z.string().min(1)).min(1),
  }),
  requirements: DeliveryRequirementsSchema,
  acceptanceCriteria: z.array(z.string().min(1)).min(3),
  negativeConstraints: z.array(z.string().min(1)),
  metadata: z.object({
    compilerVersion: z.string().min(1),
    deterministicSeed: z.string().min(1),
  }),
});

export const BackgroundLayerSchema = z.object({
  id: z.string().min(1),
  kind: z.enum(["base", "gradient", "glow", "grid", "noise", "shape", "particles"]),
  description: z.string().min(1),
  blendMode: z.string().min(1),
  opacity: z.number().min(0).max(1),
  animated: z.boolean(),
});

export const BackgroundSpecSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  id: z.string().min(1),
  intentId: z.string().min(1),
  briefId: z.string().min(1),
  kind: z.literal("background"),
  role: z.string().min(1),
  technique: z.enum(["css", "svg", "canvas", "webgl"]),
  canvas: z.object({
    aspectRatios: z.array(z.string().min(1)).min(2),
    cropAnchor: z.string().min(1),
    focalSafeRegion: z.string().min(1),
    contrastSafeRegion: z.string().min(1),
  }),
  palette: z.array(z.string().min(1)).min(3),
  layers: z.array(BackgroundLayerSchema).min(1),
  edges: z.object({
    crop: z.string().min(1),
    bleed: z.string().min(1),
    tile: z.string().min(1),
    seams: z.string().min(1),
  }),
  motion: z.object({
    trigger: z.string().min(1),
    loopSeconds: z.number().positive().nullable(),
    continuity: z.string().min(1),
    reducedMotionFrame: z.string().min(1),
  }),
  responsive: z.array(z.string().min(1)).min(2),
  reducedMotionFallback: z.string().min(1),
  implementationPrompt: z.string().min(80),
  acceptanceCriteria: z.array(z.string().min(1)).min(3),
  negativeConstraints: z.array(z.string().min(1)),
  delivery: z.object({
    staticFormat: z.string().min(1),
    runtimeFormat: z.string().min(1),
    dimensions: z.string().min(1),
    colorSpace: z.string().min(1),
    transparency: z.boolean(),
  }),
  performanceBudget: z.object({
    maxInitialKb: z.number().positive(),
    targetFps: z.number().int().min(30).max(120),
    maxDpr: z.number().min(1).max(3),
  }),
  metadata: z.object({
    compilerVersion: z.string().min(1),
    deterministicSeed: z.string().min(1),
  }),
});

export const GenerationTraceSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  id: z.string().min(1),
  briefId: z.string().min(1),
  intentId: z.string().min(1),
  artifactId: z.string().min(1),
  plannerVersion: z.string().min(1),
  compilerVersion: z.string().min(1),
  deterministicSeed: z.string().min(1),
  generatedAt: z.string().datetime({ offset: true }),
  provenance: z.array(
    z.object({
      kind: z.enum(["user-brief", "original", "system-template", "generator"]),
      reference: z.string().min(1),
      rights: z.enum(["user-provided", "owned", "licensed", "generated", "not-applicable"]),
    }),
  ),
  provenanceComplete: z.boolean(),
});

export const OriginalityIssueSchema = z.object({
  code: z.enum([
    "missing-hook",
    "missing-text-evidence",
    "missing-visual-evidence",
    "copied-name",
    "copied-url",
    "text-similarity",
    "visual-similarity",
    "missing-provenance",
  ]),
  severity: z.enum(["warning", "blocking"]),
  message: z.string().min(1),
});

export const OriginalityReportSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  artifactId: z.string().min(1),
  passed: z.boolean(),
  score: z.number().min(0).max(100),
  hookCount: z.number().int().nonnegative(),
  hooks: z.array(OriginalityHookSchema),
  issues: z.array(OriginalityIssueSchema),
  checks: z.object({
    namesClear: z.boolean(),
    urlsClear: z.boolean(),
    textSimilarityClear: z.boolean(),
    visualSimilarityClear: z.boolean(),
    provenanceComplete: z.boolean(),
    textEvidencePresent: z.boolean(),
    visualEvidencePresent: z.boolean(),
    provenanceVerified: z.boolean(),
  }),
});

export const QualityGateSchema = z.object({
  id: z.enum([
    "schema",
    "task-binding",
    "assets",
    "originality",
    "provenance",
    "states",
    "responsive",
    "accessibility",
    "reduced-motion",
    "feasibility",
    "publication-safety",
  ]),
  passed: z.boolean(),
  message: z.string().min(1),
});

export const TasteDimensionSchema = z.enum([
  "hierarchy",
  "typography",
  "spacing",
  "composition",
  "color-material",
  "motion-restraint",
  "product-completeness",
  "responsiveness",
  "originality",
]);

export const TasteDimensionResultSchema = z.object({
  dimension: TasteDimensionSchema,
  score: z.number().min(0).max(5),
  rationale: z.string().min(1),
});

export const QualityReportSchema = z.object({
  schemaVersion: z.literal(SCHEMA_VERSION).default(SCHEMA_VERSION),
  artifactId: z.string().min(1),
  passed: z.boolean(),
  score: z.number().min(0).max(100),
  gates: z.array(QualityGateSchema).min(1),
  dimensions: z.array(TasteDimensionResultSchema).length(9),
  recommendations: z.array(z.string().min(1)),
  publishable: z.boolean(),
});

export type ArtifactKind = z.infer<typeof ArtifactKindSchema>;
export type PromptArtifactKind = z.infer<typeof PromptArtifactKindSchema>;
export type ContentBlock = z.infer<typeof ContentBlockSchema>;
export type BrandDirection = z.infer<typeof BrandDirectionSchema>;
export type DeliveryRequirements = z.infer<typeof DeliveryRequirementsSchema>;
export type DesignBrief = z.infer<typeof DesignBriefSchema>;
export type DesignBriefInput = z.input<typeof DesignBriefSchema>;
export type CompositionRegion = z.infer<typeof CompositionRegionSchema>;
export type CompositionPlan = z.infer<typeof CompositionPlanSchema>;
export type MotionStep = z.infer<typeof MotionStepSchema>;
export type MotionPlan = z.infer<typeof MotionPlanSchema>;
export type AssetItem = z.infer<typeof AssetItemSchema>;
export type AssetPlan = z.infer<typeof AssetPlanSchema>;
export type OriginalityHook = z.infer<typeof OriginalityHookSchema>;
export type RequirementBinding = z.infer<typeof RequirementBindingSchema>;
export type DesignIntent = z.infer<typeof DesignIntentSchema>;
export type PromptArtifact = z.infer<typeof PromptArtifactSchema>;
export type BackgroundLayer = z.infer<typeof BackgroundLayerSchema>;
export type BackgroundSpec = z.infer<typeof BackgroundSpecSchema>;
export type GenerationTrace = z.infer<typeof GenerationTraceSchema>;
export type OriginalityIssue = z.infer<typeof OriginalityIssueSchema>;
export type OriginalityReport = z.infer<typeof OriginalityReportSchema>;
export type QualityGate = z.infer<typeof QualityGateSchema>;
export type TasteDimension = z.infer<typeof TasteDimensionSchema>;
export type TasteDimensionResult = z.infer<typeof TasteDimensionResultSchema>;
export type QualityReport = z.infer<typeof QualityReportSchema>;
export type CompiledArtifact = PromptArtifact | BackgroundSpec;

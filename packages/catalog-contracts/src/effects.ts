import { z } from "zod";
import { CATALOG_SCHEMA_VERSION, NonEmptyTextSchema, SlugSchema } from "./primitives.js";

export const EffectRendererSchema = z.enum(["css-static", "css-motion", "svg", "canvas-2d", "webgl"]);
const ReducedMotionContractSchema = z.strictObject({
  renderer: z.enum(["css-static", "svg"]),
  description: z.string().trim().min(12),
  preservesInformation: z.literal(true),
});
const safeEffectShape = {
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  id: SlugSchema,
  deterministic: z.literal(true),
  semanticContent: z.literal(false),
  remoteAssets: z.literal(false),
  arbitraryShaders: z.literal(false),
  contentSafeZone: z.enum(["left", "center", "right", "full"]),
  reducedMotion: ReducedMotionContractSchema,
  lifecycle: z.strictObject({ pauseOffscreen: z.literal(true), pauseWhenHidden: z.literal(true), disposesResources: z.literal(true) }),
} as const;

function validateFallbacks(fallbacks: string[], allowed: readonly string[], context: z.RefinementCtx): void {
  if (new Set(fallbacks).size !== fallbacks.length) context.addIssue({ code: "custom", path: ["fallbacks"], message: "Fallbacks must be unique." });
  if (fallbacks.some((fallback) => !allowed.includes(fallback))) context.addIssue({ code: "custom", path: ["fallbacks"], message: "Fallback tier may not exceed the primary renderer." });
  if (fallbacks.at(-1) !== "css-static") context.addIssue({ code: "custom", path: ["fallbacks"], message: "Fallback chain must terminate in css-static." });
}

export const Tier0EffectContractSchema = z.strictObject({
  ...safeEffectShape,
  tier: z.literal(0),
  renderer: z.literal("css-static"),
  fallbacks: z.tuple([]),
  budgets: z.strictObject({ compressedKb: z.number().positive().max(5), frameLoop: z.literal(false) }),
});

export const Tier1EffectContractSchema = z.strictObject({
  ...safeEffectShape,
  tier: z.literal(1),
  renderer: z.enum(["css-motion", "svg"]),
  fallbacks: z.array(z.literal("css-static")).length(1),
  budgets: z.strictObject({ compressedKb: z.number().positive().max(15), frameLoop: z.literal(false), maxConcurrentAnimations: z.number().int().min(1).max(2) }),
});

export const Tier2EffectContractSchema = z.strictObject({
  ...safeEffectShape,
  tier: z.literal(2),
  renderer: z.literal("canvas-2d"),
  fallbacks: z.array(z.enum(["svg", "css-static"])).min(1).max(2),
  budgets: z.strictObject({
    compressedKb: z.number().positive().max(35),
    targetFps: z.number().int().min(30).max(60),
    minimumFps: z.number().int().min(30).max(60),
    maxDpr: z.number().min(1).max(2),
  }),
}).superRefine((effect, context) => {
  validateFallbacks(effect.fallbacks, ["svg", "css-static"], context);
  if (effect.budgets.minimumFps > effect.budgets.targetFps) context.addIssue({ code: "custom", path: ["budgets", "minimumFps"], message: "Minimum FPS must not exceed target FPS." });
});

export const Tier3EffectContractSchema = z.strictObject({
  ...safeEffectShape,
  tier: z.literal(3),
  renderer: z.literal("webgl"),
  fallbacks: z.array(z.enum(["canvas-2d", "svg", "css-static"])).min(1).max(3),
  budgets: z.strictObject({
    compressedKb: z.number().positive().max(65),
    targetFps: z.number().int().min(30).max(60),
    minimumFps: z.number().int().min(30).max(60),
    maxDpr: z.number().min(1).max(2),
    maxGpuMemoryMb: z.number().positive().max(64),
    lazyLoaded: z.literal(true),
    contextLossRecovery: z.literal(true),
  }),
}).superRefine((effect, context) => {
  validateFallbacks(effect.fallbacks, ["canvas-2d", "svg", "css-static"], context);
  const order = effect.fallbacks.map((fallback) => ["canvas-2d", "svg", "css-static"].indexOf(fallback));
  if (order.some((value, index) => index > 0 && value <= order[index - 1]!)) context.addIssue({ code: "custom", path: ["fallbacks"], message: "Fallbacks must descend from complex to static." });
  if (effect.budgets.minimumFps > effect.budgets.targetFps) context.addIssue({ code: "custom", path: ["budgets", "minimumFps"], message: "Minimum FPS must not exceed target FPS." });
});

export const EffectContractSchema = z.discriminatedUnion("tier", [
  Tier0EffectContractSchema,
  Tier1EffectContractSchema,
  Tier2EffectContractSchema,
  Tier3EffectContractSchema,
]);

export const EffectCapabilitySchema = z.strictObject({
  name: z.enum(["css", "svg", "canvas-2d", "webgl", "webgl2", "reduced-motion"]),
  required: z.boolean(),
  fallback: NonEmptyTextSchema.optional(),
});

export type EffectContract = z.infer<typeof EffectContractSchema>;

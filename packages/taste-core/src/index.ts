export * from "./determinism.js";
export * from "./schemas.js";

import {
  AssetPlanSchema,
  BackgroundSpecSchema,
  CompositionPlanSchema,
  DesignBriefSchema,
  DesignIntentSchema,
  GenerationTraceSchema,
  MotionPlanSchema,
  OriginalityReportSchema,
  PromptArtifactSchema,
  QualityReportSchema,
} from "./schemas.js";

export const designBriefSchema = DesignBriefSchema;
export const designIntentSchema = DesignIntentSchema;
export const compositionPlanSchema = CompositionPlanSchema;
export const motionPlanSchema = MotionPlanSchema;
export const assetPlanSchema = AssetPlanSchema;
export const promptArtifactSchema = PromptArtifactSchema;
export const backgroundSpecSchema = BackgroundSpecSchema;
export const generationTraceSchema = GenerationTraceSchema;
export const originalityReportSchema = OriginalityReportSchema;
export const qualityReportSchema = QualityReportSchema;

export function parseDesignBrief(input: unknown) {
  return DesignBriefSchema.parse(input);
}

export function parseDesignIntent(input: unknown) {
  return DesignIntentSchema.parse(input);
}

export function parseCompiledArtifact(input: unknown) {
  const candidate = input as { kind?: unknown };
  return candidate?.kind === "background"
    ? BackgroundSpecSchema.parse(input)
    : PromptArtifactSchema.parse(input);
}

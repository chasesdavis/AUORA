import { z } from "zod";
import { CATALOG_SCHEMA_VERSION, NonEmptyTextSchema, SlugSchema } from "./primitives.js";

const blockedPathSegments = new Set(["__proto__", "prototype", "constructor"]);
export const ParameterPathSchema = z.string().min(1).max(160).regex(/^[A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z][A-Za-z0-9]*)*$/).superRefine((value, context) => {
  if (value.split(".").some((segment) => blockedPathSegments.has(segment))) context.addIssue({ code: "custom", message: "Unsafe parameter path segment." });
});

export const ParameterAffectsSchema = z.enum(["layout", "content", "motion", "effect", "state"]);
const commonShape = {
  id: SlugSchema,
  path: ParameterPathSchema,
  label: NonEmptyTextSchema,
  description: z.string().trim().min(8).optional(),
  group: NonEmptyTextSchema.optional(),
  affects: z.array(ParameterAffectsSchema).min(1),
} as const;

export const BooleanParameterSchema = z.strictObject({
  ...commonShape,
  control: z.literal("boolean"),
  defaultValue: z.boolean(),
});

export const NumberParameterSchema = z.strictObject({
  ...commonShape,
  control: z.literal("number"),
  defaultValue: z.number().finite(),
  min: z.number().finite(),
  max: z.number().finite(),
  step: z.number().positive().finite(),
  unit: z.enum(["unitless", "ms", "s", "percent", "degrees"]).default("unitless"),
}).superRefine((parameter, context) => {
  if (parameter.min > parameter.max) context.addIssue({ code: "custom", path: ["min"], message: "Minimum must not exceed maximum." });
  if (parameter.defaultValue < parameter.min || parameter.defaultValue > parameter.max) context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default must be within bounds." });
});

export const EnumOptionSchema = z.strictObject({ value: SlugSchema, label: NonEmptyTextSchema });
export const EnumParameterSchema = z.strictObject({
  ...commonShape,
  control: z.literal("enum"),
  defaultValue: SlugSchema,
  options: z.array(EnumOptionSchema).min(2).max(100),
}).superRefine((parameter, context) => {
  const values = parameter.options.map(({ value }) => value);
  if (new Set(values).size !== values.length) context.addIssue({ code: "custom", path: ["options"], message: "Enum option values must be unique." });
  if (!values.includes(parameter.defaultValue)) context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default must reference an enum option." });
});

export const ColorValueSchema = z.string().regex(/^#[a-fA-F0-9]{6}(?:[a-fA-F0-9]{2})?$/, "Colors must use six- or eight-digit hexadecimal notation.");
export const ColorParameterSchema = z.strictObject({
  ...commonShape,
  control: z.literal("color"),
  defaultValue: ColorValueSchema,
  allowAlpha: z.boolean().default(false),
}).superRefine((parameter, context) => {
  if (!parameter.allowAlpha && parameter.defaultValue.length === 9) context.addIssue({ code: "custom", path: ["defaultValue"], message: "Eight-digit colors require alpha support." });
});

export const LengthValueSchema = z.strictObject({
  value: z.number().finite(),
  unit: z.enum(["px", "rem", "em", "percent", "vw", "vh"]),
});
export const LengthParameterSchema = z.strictObject({
  ...commonShape,
  control: z.literal("length"),
  defaultValue: LengthValueSchema,
  min: z.number().finite(),
  max: z.number().finite(),
  step: z.number().positive().finite(),
  units: z.array(LengthValueSchema.shape.unit).min(1),
}).superRefine((parameter, context) => {
  if (parameter.min > parameter.max) context.addIssue({ code: "custom", path: ["min"], message: "Minimum must not exceed maximum." });
  if (parameter.defaultValue.value < parameter.min || parameter.defaultValue.value > parameter.max) context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default must be within bounds." });
  if (!parameter.units.includes(parameter.defaultValue.unit)) context.addIssue({ code: "custom", path: ["defaultValue", "unit"], message: "Default unit must be allowed." });
  if (new Set(parameter.units).size !== parameter.units.length) context.addIssue({ code: "custom", path: ["units"], message: "Units must be unique." });
});

export const TextParameterSchema = z.strictObject({
  ...commonShape,
  control: z.literal("text"),
  defaultValue: z.string().max(500),
  minLength: z.number().int().nonnegative().max(500).default(0),
  maxLength: z.number().int().positive().max(500),
  usage: z.enum(["content", "label", "accessible-name"]),
}).superRefine((parameter, context) => {
  if (parameter.minLength > parameter.maxLength) context.addIssue({ code: "custom", path: ["minLength"], message: "Minimum length must not exceed maximum length." });
  if (parameter.defaultValue.length < parameter.minLength || parameter.defaultValue.length > parameter.maxLength) context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default text must satisfy length bounds." });
});

export const SeedParameterSchema = z.strictObject({
  ...commonShape,
  control: z.literal("seed"),
  defaultValue: z.string().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/),
});

export const PointValueSchema = z.strictObject({ x: z.number().finite(), y: z.number().finite() });
export const PointParameterSchema = z.strictObject({
  ...commonShape,
  control: z.literal("point"),
  defaultValue: PointValueSchema,
  bounds: z.strictObject({ minX: z.number().finite(), maxX: z.number().finite(), minY: z.number().finite(), maxY: z.number().finite() }),
  step: z.number().positive().finite(),
}).superRefine((parameter, context) => {
  const { minX, maxX, minY, maxY } = parameter.bounds;
  if (minX > maxX || minY > maxY) context.addIssue({ code: "custom", path: ["bounds"], message: "Point bounds must be ordered." });
  if (parameter.defaultValue.x < minX || parameter.defaultValue.x > maxX || parameter.defaultValue.y < minY || parameter.defaultValue.y > maxY) {
    context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default point must be within bounds." });
  }
});

export const FixtureOptionSchema = z.strictObject({ id: SlugSchema, label: NonEmptyTextSchema, description: z.string().trim().min(8).optional() });
export const FixtureParameterSchema = z.strictObject({
  ...commonShape,
  control: z.literal("fixture"),
  defaultValue: SlugSchema,
  fixtures: z.array(FixtureOptionSchema).min(1).max(100),
}).superRefine((parameter, context) => {
  const ids = parameter.fixtures.map(({ id }) => id);
  if (new Set(ids).size !== ids.length) context.addIssue({ code: "custom", path: ["fixtures"], message: "Fixture ids must be unique." });
  if (!ids.includes(parameter.defaultValue)) context.addIssue({ code: "custom", path: ["defaultValue"], message: "Default must reference a fixture." });
});

export const ParameterControlSchema = z.discriminatedUnion("control", [
  BooleanParameterSchema,
  NumberParameterSchema,
  EnumParameterSchema,
  ColorParameterSchema,
  LengthParameterSchema,
  TextParameterSchema,
  SeedParameterSchema,
  PointParameterSchema,
  FixtureParameterSchema,
]);

export const ParameterValueSchema = z.union([z.boolean(), z.number().finite(), z.string().max(500), LengthValueSchema, PointValueSchema]);
export const ParameterPresetSchema = z.strictObject({
  id: SlugSchema,
  label: NonEmptyTextSchema,
  description: z.string().trim().min(8),
  values: z.record(SlugSchema, ParameterValueSchema),
});

function valueSchemaFor(control: z.infer<typeof ParameterControlSchema>): z.ZodType {
  switch (control.control) {
    case "boolean": return z.literal(control.defaultValue).or(z.boolean());
    case "number": return z.number().finite().min(control.min).max(control.max);
    case "enum": return z.enum(control.options.map(({ value }) => value) as [string, ...string[]]);
    case "color": return ColorValueSchema;
    case "length": return LengthValueSchema.superRefine((value, context) => {
      if (value.value < control.min || value.value > control.max || !control.units.includes(value.unit)) context.addIssue({ code: "custom", message: "Length value is outside the parameter contract." });
    });
    case "text": return z.string().min(control.minLength).max(control.maxLength);
    case "seed": return z.string().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/);
    case "point": return PointValueSchema.superRefine((value, context) => {
      if (value.x < control.bounds.minX || value.x > control.bounds.maxX || value.y < control.bounds.minY || value.y > control.bounds.maxY) context.addIssue({ code: "custom", message: "Point is outside the parameter contract." });
    });
    case "fixture": return z.enum(control.fixtures.map(({ id }) => id) as [string, ...string[]]);
  }
}

export const ParameterSchema = z.strictObject({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  controls: z.array(ParameterControlSchema).default([]),
  presets: z.array(ParameterPresetSchema).default([]),
}).superRefine((parameters, context) => {
  const controlIds = parameters.controls.map(({ id }) => id);
  const paths = parameters.controls.map(({ path }) => path);
  if (new Set(controlIds).size !== controlIds.length) context.addIssue({ code: "custom", path: ["controls"], message: "Control ids must be unique." });
  if (new Set(paths).size !== paths.length) context.addIssue({ code: "custom", path: ["controls"], message: "Control paths must be unique." });
  const controls = new Map(parameters.controls.map((control) => [control.id, control]));
  const presetIds = new Set<string>();
  for (const [presetIndex, preset] of parameters.presets.entries()) {
    if (presetIds.has(preset.id)) context.addIssue({ code: "custom", path: ["presets", presetIndex, "id"], message: "Preset ids must be unique." });
    presetIds.add(preset.id);
    for (const [id, value] of Object.entries(preset.values)) {
      const control = controls.get(id);
      if (!control) context.addIssue({ code: "custom", path: ["presets", presetIndex, "values", id], message: "Preset references an unknown control." });
      else if (!valueSchemaFor(control).safeParse(value).success) context.addIssue({ code: "custom", path: ["presets", presetIndex, "values", id], message: "Preset value violates its control contract." });
    }
  }
});

export type ParameterControl = z.infer<typeof ParameterControlSchema>;
export type ParameterContract = z.infer<typeof ParameterSchema>;
export type ParameterPreset = z.infer<typeof ParameterPresetSchema>;

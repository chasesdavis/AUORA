import { z } from "zod";
import { EffectContractSchema } from "./effects.js";
import { ParameterSchema } from "./parameters.js";
import {
  ArtifactFamilySchema,
  ArtifactRefSchema,
  CATALOG_SCHEMA_VERSION,
  NonEmptyTextSchema,
  RelativePathSchema,
  Sha256DigestSchema,
  SlugSchema,
} from "./primitives.js";

export const ArtifactSourceFileSchema = z.strictObject({
  path: RelativePathSchema,
  digest: Sha256DigestSchema,
  mediaType: z.enum(["text/typescript", "text/typescript-jsx", "text/css", "text/markdown", "application/json", "image/svg+xml"]),
  role: z.enum(["entry", "style", "runtime", "fixture", "types", "asset", "docs", "test"]),
});

export const ArtifactFixtureSchema = z.strictObject({
  id: SlugSchema,
  title: NonEmptyTextSchema,
  description: z.string().trim().min(8),
  path: RelativePathSchema,
  digest: Sha256DigestSchema,
});

export const ArtifactPropertySchema = z.strictObject({
  name: z.string().min(1).max(80).regex(/^[A-Za-z][A-Za-z0-9]*$/),
  kind: z.enum(["boolean", "number", "string", "enum", "color", "length", "point", "fixture", "slot"]),
  required: z.boolean(),
  description: z.string().trim().min(8),
});

export const ArtifactContractSchema = z.strictObject({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  ref: ArtifactRefSchema,
  family: ArtifactFamilySchema,
  kind: SlugSchema,
  platform: z.enum(["react", "css", "json"]),
  title: NonEmptyTextSchema,
  description: z.string().trim().min(12),
  tags: z.array(SlugSchema).default([]),
  designGraphId: SlugSchema,
  sourceDigest: Sha256DigestSchema,
  sourceFiles: z.array(ArtifactSourceFileSchema).min(1),
  entryPath: RelativePathSchema,
  exportName: z.string().min(1).max(100).regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/).optional(),
  properties: z.array(ArtifactPropertySchema).default([]),
  parameters: ParameterSchema,
  fixtures: z.array(ArtifactFixtureSchema).min(1),
  supportedStates: z.array(SlugSchema).min(1),
  anatomy: z.strictObject({ root: NonEmptyTextSchema, parts: z.array(NonEmptyTextSchema).min(1) }),
  preview: z.strictObject({ exactSource: z.literal(true), entryPath: RelativePathSchema, defaultFixtureId: SlugSchema }),
  effect: EffectContractSchema.optional(),
}).superRefine((artifact, context) => {
  const paths = artifact.sourceFiles.map(({ path }) => path);
  if (new Set(paths).size !== paths.length) context.addIssue({ code: "custom", path: ["sourceFiles"], message: "Source file paths must be unique." });
  if (!artifact.sourceFiles.some(({ path, role }) => path === artifact.entryPath && role === "entry")) context.addIssue({ code: "custom", path: ["entryPath"], message: "Entry path must identify the entry source file." });
  if (artifact.preview.entryPath !== artifact.entryPath) context.addIssue({ code: "custom", path: ["preview", "entryPath"], message: "Preview must execute the artifact entry source." });
  const fixtureIds = artifact.fixtures.map(({ id }) => id);
  if (new Set(fixtureIds).size !== fixtureIds.length) context.addIssue({ code: "custom", path: ["fixtures"], message: "Fixture ids must be unique." });
  if (!fixtureIds.includes(artifact.preview.defaultFixtureId)) context.addIssue({ code: "custom", path: ["preview", "defaultFixtureId"], message: "Default fixture must exist." });
  for (const [index, fixture] of artifact.fixtures.entries()) {
    if (!artifact.sourceFiles.some(({ path, digest, role }) => path === fixture.path && digest === fixture.digest && role === "fixture")) context.addIssue({ code: "custom", path: ["fixtures", index], message: "Fixture must reference a matching fixture source file." });
  }
  const declaredFixtureIds = new Set(artifact.parameters.controls.flatMap((control) => control.control === "fixture" ? control.fixtures.map(({ id }) => id) : []));
  if ([...declaredFixtureIds].some((id) => !fixtureIds.includes(id))) context.addIssue({ code: "custom", path: ["parameters", "controls"], message: "Fixture parameters may reference only artifact fixtures." });
  const propertyNames = artifact.properties.map(({ name }) => name);
  if (new Set(propertyNames).size !== propertyNames.length) context.addIssue({ code: "custom", path: ["properties"], message: "Property names must be unique." });
  if (new Set(artifact.supportedStates).size !== artifact.supportedStates.length) context.addIssue({ code: "custom", path: ["supportedStates"], message: "Supported states must be unique." });
  if (new Set(artifact.tags).size !== artifact.tags.length) context.addIssue({ code: "custom", path: ["tags"], message: "Tags must be unique." });
  const entry = artifact.sourceFiles.find(({ path }) => path === artifact.entryPath);
  const allowedEntryMedia = artifact.platform === "react" ? ["text/typescript", "text/typescript-jsx"] : artifact.platform === "css" ? ["text/css"] : ["application/json"];
  if (entry && !allowedEntryMedia.includes(entry.mediaType)) context.addIssue({ code: "custom", path: ["entryPath"], message: "Entry media type must match the artifact platform." });
  if (artifact.platform === "react" && !artifact.exportName) context.addIssue({ code: "custom", path: ["exportName"], message: "React artifacts require an export name." });
  if (artifact.platform === "json" && artifact.effect) context.addIssue({ code: "custom", path: ["effect"], message: "JSON artifacts may not declare a visual effect runtime." });
});

export type ArtifactContract = z.infer<typeof ArtifactContractSchema>;

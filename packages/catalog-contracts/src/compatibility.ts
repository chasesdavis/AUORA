import { z } from "zod";
import { ExactSemverSchema, NonEmptyTextSchema, PackageNameSchema } from "./primitives.js";

export const SemverRangeSchema = z.string().trim().min(1).max(120)
  .regex(/^[0-9A-Za-z.*+<>=|~^ -]+$/, "Unsupported semantic-version range syntax.")
  .refine((value) => !/(?:latest|next|file:|git|https?:)/iu.test(value), "Compatibility must use a version range, not a moving tag or locator.");

export const TestedVersionRangeSchema = z.strictObject({
  supported: SemverRangeSchema,
  tested: z.array(ExactSemverSchema).min(1),
}).superRefine((range, context) => {
  if (new Set(range.tested).size !== range.tested.length) context.addIssue({ code: "custom", path: ["tested"], message: "Tested versions must be unique." });
});

const BrowserContractSchema = z.strictObject({ name: z.enum(["chromium", "firefox", "webkit"]), minimumVersion: NonEmptyTextSchema });

export const ReactCompatibilityContractSchema = z.strictObject({
  runtime: z.literal("react"),
  react: TestedVersionRangeSchema,
  typescript: TestedVersionRangeSchema,
  next: TestedVersionRangeSchema.optional(),
  node: SemverRangeSchema.optional(),
  browsers: z.array(BrowserContractSchema).min(1),
  rendering: z.strictObject({ ssr: z.enum(["supported", "required", "unsupported"]), hydration: z.enum(["none", "supported", "required"]), clientBoundary: z.boolean() }),
  styling: z.enum(["css-modules", "css", "inline-styles", "headless"]),
  requiredPackages: z.array(z.strictObject({ name: PackageNameSchema, version: SemverRangeSchema })).default([]),
  requiredCapabilities: z.array(z.enum(["css", "svg", "canvas-2d", "webgl", "webgl2", "resize-observer", "intersection-observer"])).default([]),
}).superRefine((contract, context) => {
  const browserNames = contract.browsers.map(({ name }) => name);
  if (new Set(browserNames).size !== browserNames.length) context.addIssue({ code: "custom", path: ["browsers"], message: "Browser declarations must be unique." });
  const packages = contract.requiredPackages.map(({ name }) => name);
  if (new Set(packages).size !== packages.length) context.addIssue({ code: "custom", path: ["requiredPackages"], message: "Required packages must be unique." });
});

export const CssCompatibilityContractSchema = z.strictObject({
  runtime: z.literal("css"),
  browsers: z.array(BrowserContractSchema).min(1),
  styling: z.literal("css"),
  requiredCapabilities: z.array(z.enum(["css", "svg"])).min(1),
}).superRefine((contract, context) => {
  const browserNames = contract.browsers.map(({ name }) => name);
  if (new Set(browserNames).size !== browserNames.length) context.addIssue({ code: "custom", path: ["browsers"], message: "Browser declarations must be unique." });
});

export const JsonCompatibilityContractSchema = z.strictObject({
  runtime: z.literal("json"),
  schemaVersion: NonEmptyTextSchema,
  consumers: z.array(z.enum(["agent", "node", "browser"])).min(1),
  node: SemverRangeSchema.optional(),
  requiredPackages: z.array(z.strictObject({ name: PackageNameSchema, version: SemverRangeSchema })).default([]),
}).superRefine((contract, context) => {
  if (new Set(contract.consumers).size !== contract.consumers.length) context.addIssue({ code: "custom", path: ["consumers"], message: "Consumers must be unique." });
  const packages = contract.requiredPackages.map(({ name }) => name);
  if (new Set(packages).size !== packages.length) context.addIssue({ code: "custom", path: ["requiredPackages"], message: "Required packages must be unique." });
});

export const CompatibilityContractSchema = z.discriminatedUnion("runtime", [
  ReactCompatibilityContractSchema,
  CssCompatibilityContractSchema,
  JsonCompatibilityContractSchema,
]);

export type CompatibilityContract = z.infer<typeof CompatibilityContractSchema>;

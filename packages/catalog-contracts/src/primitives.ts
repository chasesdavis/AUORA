import { z } from "zod";

export const CATALOG_SCHEMA_VERSION = "2.0" as const;

const identifierPattern = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/;
const exactSemverPattern = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
const digestPattern = /^sha256:[a-f0-9]{64}$/;
const relativePathPattern = /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))(?!.*\\)[\w@+.,() -]+(?:\/[\w@+.,() -]+)*$/u;

export const NamespaceSchema = z.string().min(1).max(64).regex(identifierPattern);
export const SlugSchema = z.string().min(1).max(64).regex(identifierPattern);
export const ExactSemverSchema = z.string().regex(exactSemverPattern, "Expected an exact semantic version, not a tag or range.");
export const Sha256DigestSchema = z.string().regex(digestPattern);
export const RelativePathSchema = z.string().min(1).max(512).regex(relativePathPattern, "Expected a safe relative path.");
export const IsoDateTimeSchema = z.string().datetime({ offset: true });
export const NonEmptyTextSchema = z.string().trim().min(1);

export const ArtifactRefSchema = z.strictObject({
  namespace: NamespaceSchema,
  slug: SlugSchema,
  version: ExactSemverSchema,
});

export const ArtifactRefStringSchema = z.string().superRefine((value, context) => {
  const match = /^([^/]+)\/([^@]+)@(.+)$/u.exec(value);
  if (!match || !ArtifactRefSchema.safeParse({ namespace: match[1], slug: match[2], version: match[3] }).success) {
    context.addIssue({ code: "custom", message: "Expected namespace/slug@exact-semver." });
  }
});

export const ArtifactFamilySchema = z.enum([
  "components",
  "sections",
  "templates",
  "motion",
  "mobile",
  "backgrounds",
  "agent-kits",
  "collections",
]);

export const PublicPathSchema = z.string().min(1).max(512).regex(/^\/(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))(?!.*\\)[A-Za-z0-9@+._~!$&'(),;=:\/-]+$/u, "Expected a safe origin-relative public path.");
export const PackageNameSchema = z.string().min(1).max(214).regex(/^(?:@[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*|[a-z0-9][a-z0-9._-]*)$/);

export type ArtifactRef = z.infer<typeof ArtifactRefSchema>;
export type ArtifactFamily = z.infer<typeof ArtifactFamilySchema>;

export function formatArtifactRef(ref: ArtifactRef): string {
  const parsed = ArtifactRefSchema.parse(ref);
  return `${parsed.namespace}/${parsed.slug}@${parsed.version}`;
}

export function parseArtifactRefString(value: string): ArtifactRef {
  ArtifactRefStringSchema.parse(value);
  const match = /^([^/]+)\/([^@]+)@(.+)$/u.exec(value);
  if (!match) throw new TypeError("Invalid artifact reference.");
  return ArtifactRefSchema.parse({ namespace: match[1], slug: match[2], version: match[3] });
}

export function artifactRefsEqual(left: ArtifactRef, right: ArtifactRef): boolean {
  return formatArtifactRef(left) === formatArtifactRef(right);
}

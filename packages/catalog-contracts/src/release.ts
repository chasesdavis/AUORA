import { z } from "zod";
import { ArtifactContractSchema } from "./artifact.js";
import { CompatibilityContractSchema } from "./compatibility.js";
import { DeliveryContractSchema } from "./delivery.js";
import { DesignGraphSchema } from "./design.js";
import { ReleaseDesignCiBundleV1Schema } from "./design-ci.js";
import { EvidenceBundleSchema, missingVerifiedEvidenceKinds } from "./evidence.js";
import { CandidateGateReportSchema } from "./gates.js";
import {
  ArtifactRefSchema,
  CATALOG_SCHEMA_VERSION,
  IsoDateTimeSchema,
  NonEmptyTextSchema,
  RelativePathSchema,
  Sha256DigestSchema,
  SlugSchema,
  artifactRefsEqual,
} from "./primitives.js";

export const SignatureSchema = z.strictObject({
  algorithm: z.literal("ed25519"),
  keyId: SlugSchema,
  value: z.string().length(86).regex(/^[A-Za-z0-9_-]+$/, "Expected an unpadded base64url Ed25519 signature."),
});

export const LicenseContractSchema = z.strictObject({
  spdx: z.string().min(2).max(80).regex(/^[A-Za-z0-9-.+() ]+$/),
  copyrightHolder: NonEmptyTextSchema,
  sourceOwned: z.boolean(),
  assetRightsComplete: z.boolean(),
});

const promptContractSchema = z.strictObject({
  path: RelativePathSchema,
  digest: Sha256DigestSchema,
  compilerVersion: NonEmptyTextSchema,
});

const commonReleaseShape = {
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  ref: ArtifactRefSchema,
  sourceDigest: Sha256DigestSchema,
  createdAt: IsoDateTimeSchema,
  artifact: ArtifactContractSchema,
  design: DesignGraphSchema,
  prompt: promptContractSchema,
  delivery: DeliveryContractSchema,
  compatibility: CompatibilityContractSchema,
  evidence: EvidenceBundleSchema,
  gateReport: CandidateGateReportSchema,
  license: LicenseContractSchema,
  changelog: z.array(z.string().trim().min(8)).min(1),
  designCi: ReleaseDesignCiBundleV1Schema.optional(),
} as const;

export const CandidateReleaseManifestV2Schema = z.strictObject({
  ...commonReleaseShape,
  status: z.literal("candidate"),
});

export const VerifiedReleaseManifestV2Schema = z.strictObject({
  ...commonReleaseShape,
  status: z.literal("verified"),
  releasedAt: IsoDateTimeSchema,
  signature: SignatureSchema,
});

export const YankedReleaseManifestV2Schema = z.strictObject({
  ...commonReleaseShape,
  status: z.literal("yanked"),
  releasedAt: IsoDateTimeSchema,
  signature: SignatureSchema,
  yankedAt: IsoDateTimeSchema,
  yankReason: z.string().trim().min(12),
  replacement: ArtifactRefSchema.optional(),
});

function validateRelease(release: z.infer<typeof CandidateReleaseManifestV2Schema> | z.infer<typeof VerifiedReleaseManifestV2Schema> | z.infer<typeof YankedReleaseManifestV2Schema>, context: z.RefinementCtx): void {
  if (!artifactRefsEqual(release.ref, release.artifact.ref)) context.addIssue({ code: "custom", path: ["artifact", "ref"], message: "Artifact must match the release reference." });
  if (!artifactRefsEqual(release.ref, release.evidence.artifactRef)) context.addIssue({ code: "custom", path: ["evidence", "artifactRef"], message: "Evidence must match the release reference." });
  if (!artifactRefsEqual(release.ref, release.gateReport.candidateRef)) context.addIssue({ code: "custom", path: ["gateReport", "candidateRef"], message: "Gate report must match the release reference." });
  if (release.sourceDigest !== release.artifact.sourceDigest || release.sourceDigest !== release.delivery.sourceDigest || release.sourceDigest !== release.evidence.sourceDigest || release.sourceDigest !== release.gateReport.sourceDigest) {
    context.addIssue({ code: "custom", path: ["sourceDigest"], message: "Artifact, delivery, evidence, and gate report must bind to one source digest." });
  }
  if (release.artifact.designGraphId !== release.design.id) context.addIssue({ code: "custom", path: ["design", "id"], message: "Design graph must match the artifact contract." });
  if (!release.artifact.sourceFiles.some(({ path, digest, role, mediaType }) => path === release.prompt.path && digest === release.prompt.digest && role === "docs" && (mediaType === "text/markdown" || mediaType === "application/json"))) {
    context.addIssue({ code: "custom", path: ["prompt"], message: "Prompt must reference a digest-bound Markdown or JSON docs source file." });
  }
  for (const [index, file] of release.delivery.files.entries()) {
    if (!release.artifact.sourceFiles.some(({ path, digest, mediaType }) => path === file.path && digest === file.digest && mediaType === file.mediaType)) context.addIssue({ code: "custom", path: ["delivery", "files", index], message: "Delivery files must be exact artifact source files." });
  }
  if (release.artifact.platform !== release.compatibility.runtime) context.addIssue({ code: "custom", path: ["compatibility", "runtime"], message: "Compatibility runtime must match the artifact platform." });
  const deliveryKinds = new Set(release.delivery.variants.map(({ kind }) => kind));
  if (release.artifact.platform === "react" && !["shadcn", "source-copy", "package"].some((kind) => deliveryKinds.has(kind as never))) context.addIssue({ code: "custom", path: ["delivery", "variants"], message: "React artifacts require a structured React delivery variant." });
  if (release.artifact.platform !== "react" && [...deliveryKinds].some((kind) => kind === "shadcn" || kind === "package")) context.addIssue({ code: "custom", path: ["delivery", "variants"], message: "CSS and JSON artifacts may not declare React package delivery." });
  if (release.artifact.kind === "design-ci-proof") {
    if (!release.designCi) {
      context.addIssue({ code: "custom", path: ["designCi"], message: "Design CI proof artifacts require signed runtime profiles and sidecars." });
    } else {
      const compatibilityProfiles = new Map(release.designCi.profiles.map((profile) => [profile.id, profile]));
      if (release.designCi.profiles.length !== 2 || compatibilityProfiles.get("next-app")?.appRoot !== "app" || compatibilityProfiles.get("next-src-app")?.appRoot !== "src/app") {
        context.addIssue({ code: "custom", path: ["designCi", "profiles"], message: "Design CI proof artifacts require exact next-app and next-src-app compatibility profiles." });
      }
    }
  }
  for (const [index, profile] of (release.designCi?.profiles ?? []).entries()) {
    const delivery = release.delivery.variants.find(({ id }) => id === profile.deliveryId);
    if (!delivery || delivery.kind !== "source-copy" || delivery.targetRoot !== profile.artifactRoot) {
      context.addIssue({ code: "custom", path: ["designCi", "profiles", index, "deliveryId"], message: "A Design CI profile must bind an exact source-copy delivery with the same artifact root." });
    }
    for (const [sidecarName, sidecar] of [["intentContract", profile.intentContract], ["assertionPlan", profile.assertionPlan]] as const) {
      if (!artifactRefsEqual(release.ref, sidecar.artifactRef)) {
        context.addIssue({ code: "custom", path: ["designCi", "profiles", index, sidecarName, "artifactRef"], message: "A Design CI sidecar must bind the release reference." });
      }
      if (release.sourceDigest !== sidecar.sourceDigest) {
        context.addIssue({ code: "custom", path: ["designCi", "profiles", index, sidecarName, "sourceDigest"], message: "A Design CI sidecar must bind the release source digest." });
      }
    }
  }
  if (release.status !== "candidate") {
    if (Date.parse(release.releasedAt) < Date.parse(release.createdAt)) context.addIssue({ code: "custom", path: ["releasedAt"], message: "Release time may not precede candidate creation." });
    if (!release.evidence.complete) context.addIssue({ code: "custom", path: ["evidence", "complete"], message: "Verified and yanked releases require complete evidence." });
    const missing = missingVerifiedEvidenceKinds(release.evidence);
    if (missing.length) context.addIssue({ code: "custom", path: ["evidence", "items"], message: `Missing passed evidence: ${missing.join(", ")}.` });
    if (release.gateReport.overall !== "passed" || release.gateReport.recommendation !== "eligible-for-human-review") context.addIssue({ code: "custom", path: ["gateReport"], message: "Verified and yanked releases require a passed candidate gate report." });
    if (!release.license.sourceOwned || !release.license.assetRightsComplete) context.addIssue({ code: "custom", path: ["license"], message: "Verified and yanked releases require complete source and asset rights." });
  }
  if (release.status === "yanked") {
    if (Date.parse(release.yankedAt) < Date.parse(release.releasedAt)) context.addIssue({ code: "custom", path: ["yankedAt"], message: "Yank time may not precede release time." });
    if (release.replacement && artifactRefsEqual(release.ref, release.replacement)) context.addIssue({ code: "custom", path: ["replacement"], message: "A yanked release may not replace itself." });
  }
}

export const ReleaseManifestV2Schema = z.discriminatedUnion("status", [
  CandidateReleaseManifestV2Schema,
  VerifiedReleaseManifestV2Schema,
  YankedReleaseManifestV2Schema,
]).superRefine(validateRelease);

export type ReleaseManifestV2 = z.infer<typeof ReleaseManifestV2Schema>;
export type CandidateReleaseManifestV2 = z.infer<typeof CandidateReleaseManifestV2Schema>;
export type VerifiedReleaseManifestV2 = z.infer<typeof VerifiedReleaseManifestV2Schema>;
export type YankedReleaseManifestV2 = z.infer<typeof YankedReleaseManifestV2Schema>;

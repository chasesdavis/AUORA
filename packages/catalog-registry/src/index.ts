import {
  ArtifactFamilySchema,
  ArtifactRefSchema,
  CatalogGenerationSchema,
  CompatibilityContractSchema,
  EvidenceKindSchema,
  ExactSemverSchema,
  IsoDateTimeSchema,
  ParameterSchema,
  PublicPathSchema,
  RelativePathSchema,
  Sha256DigestSchema,
  SlugSchema,
  VerifiedReleaseManifestV2Schema,
  formatArtifactRef,
  stableSerialize,
  type CatalogGeneration,
  type VerifiedReleaseManifestV2,
} from "@auora/catalog-contracts";
import {
  createCatalogGeneration,
  previousCatalogGeneration,
  sha256Digest,
  VerifiedReleaseEnvelope,
  type CatalogSigner,
} from "@auora/release-engine";
import { z } from "zod";

const ExportNameSchema = z.string().min(1).max(100).regex(/^[A-Za-z_$][A-Za-z0-9_$]*$/);

export const PublicFileReferenceSchema = z.strictObject({
  source: RelativePathSchema,
  target: RelativePathSchema,
  download: PublicPathSchema,
  checksum: Sha256DigestSchema,
  bytes: z.number().int().nonnegative(),
  mediaType: z.enum(["text/typescript", "text/typescript-jsx", "text/css", "application/json", "image/svg+xml"]),
  role: z.enum(["entry", "style", "runtime", "asset", "fixture", "types"]),
});

export const PublicFixtureReferenceSchema = z.strictObject({
  id: SlugSchema,
  title: z.string().trim().min(1),
  description: z.string().trim().min(8),
  source: RelativePathSchema,
  target: RelativePathSchema,
  download: PublicPathSchema,
  checksum: Sha256DigestSchema,
});

export const PublicParameterReferenceSchema = z.strictObject({
  target: RelativePathSchema,
  download: PublicPathSchema,
  checksum: Sha256DigestSchema,
  value: ParameterSchema,
});

export const PublicEvidenceReferenceSchema = z.strictObject({
  id: SlugSchema,
  kind: EvidenceKindSchema,
  download: PublicPathSchema,
  checksum: Sha256DigestSchema,
  outcome: z.literal("passed"),
  summary: z.string().trim().min(8),
  producedAt: IsoDateTimeSchema,
});

const PublicManifestReferenceSchema = z.strictObject({
  download: PublicPathSchema,
  checksum: Sha256DigestSchema,
});

const PublicEntryReferenceSchema = PublicFileReferenceSchema.extend({
  exportName: z.union([ExportNameSchema, z.null()]),
});

export const PublicReleaseRecordSchema = z.strictObject({
  schemaVersion: z.literal("2.0"),
  ref: ArtifactRefSchema,
  status: z.literal("verified"),
  releasedAt: IsoDateTimeSchema,
  family: ArtifactFamilySchema,
  kind: SlugSchema,
  platform: z.enum(["react", "css", "json"]),
  title: z.string().trim().min(1),
  description: z.string().trim().min(12),
  tags: z.array(SlugSchema),
  version: ExactSemverSchema,
  channel: z.union([z.literal("stable"), z.null()]),
  manifest: PublicManifestReferenceSchema,
  entry: PublicEntryReferenceSchema,
  files: z.array(PublicFileReferenceSchema).min(1),
  fixtures: z.array(PublicFixtureReferenceSchema).min(1),
  parameters: PublicParameterReferenceSchema,
  evidence: z.array(PublicEvidenceReferenceSchema).min(1),
  compatibility: CompatibilityContractSchema,
  license: z.strictObject({
    spdx: z.string().min(2).max(80),
    copyrightHolder: z.string().trim().min(1),
  }),
  changelog: z.array(z.string().trim().min(8)).min(1),
}).superRefine((record, context) => {
  if (record.version !== record.ref.version) {
    context.addIssue({ code: "custom", path: ["version"], message: "Public version must match the immutable artifact reference." });
  }
  const refs = record.files.map(({ source }) => source);
  if (new Set(refs).size !== refs.length) {
    context.addIssue({ code: "custom", path: ["files"], message: "Public file source references must be unique." });
  }
  const entry = record.files.find(({ source }) => source === record.entry.source);
  if (!entry || stableSerialize(entry) !== stableSerialize({
    source: record.entry.source,
    target: record.entry.target,
    download: record.entry.download,
    checksum: record.entry.checksum,
    bytes: record.entry.bytes,
    mediaType: record.entry.mediaType,
    role: record.entry.role,
  })) {
    context.addIssue({ code: "custom", path: ["entry"], message: "Entry must identify one exact public file reference." });
  }
});

const FilePublicationRouteSchema = z.strictObject({
  source: RelativePathSchema,
  target: RelativePathSchema,
  download: PublicPathSchema,
});

const EvidencePublicationRouteSchema = z.strictObject({
  id: SlugSchema,
  download: PublicPathSchema,
});

export const PublicationRouteSchema = z.strictObject({
  manifestDownload: PublicPathSchema,
  exportName: z.union([ExportNameSchema, z.null()]),
  channel: z.union([z.literal("stable"), z.null()]),
  files: z.array(FilePublicationRouteSchema).min(1),
  parameters: z.strictObject({ target: RelativePathSchema, download: PublicPathSchema }),
  evidence: z.array(EvidencePublicationRouteSchema).min(1),
});

export const PublicCatalogPayloadSchema = z.strictObject({
  schemaVersion: z.literal("2.0"),
  generation: CatalogGenerationSchema,
  records: z.array(PublicReleaseRecordSchema),
  payloadDigest: Sha256DigestSchema,
}).superRefine((payload, context) => {
  const recordRefs = payload.records.map(({ ref }) => formatArtifactRef(ref));
  if (new Set(recordRefs).size !== recordRefs.length) {
    context.addIssue({ code: "custom", path: ["records"], message: "Public catalog records must use unique immutable references." });
  }
  if (stableSerialize(recordRefs) !== stableSerialize([...recordRefs].sort())) {
    context.addIssue({ code: "custom", path: ["records"], message: "Public catalog records must be sorted by immutable reference." });
  }
  if (payload.generation.entries.length !== payload.records.length) {
    context.addIssue({ code: "custom", path: ["generation", "entries"], message: "Generation entries must match public records exactly." });
  }
  for (const [index, record] of payload.records.entries()) {
    const entry = payload.generation.entries.find(({ ref }) => formatArtifactRef(ref) === formatArtifactRef(record.ref));
    if (!entry || entry.status !== "verified" || entry.manifestPath !== record.manifest.download || entry.manifestDigest !== record.manifest.checksum) {
      context.addIssue({ code: "custom", path: ["records", index, "manifest"], message: "Record manifest must match its verified catalog generation entry." });
    }
  }
  if (payload.generation.aliases.some(({ channel }) => channel !== "stable")) {
    context.addIssue({ code: "custom", path: ["generation", "aliases"], message: "Public V2 payloads may not expose preview aliases." });
  }
});

export interface FilePublicationRoute {
  source: string;
  target: string;
  download: string;
}

export interface PublicationRoute {
  manifestDownload: string;
  exportName: string | null;
  channel: "stable" | null;
  files: readonly FilePublicationRoute[];
  parameters: { target: string; download: string };
  evidence: readonly { id: string; download: string }[];
}

export interface ReleasePublicationInput {
  release: VerifiedReleaseEnvelope;
  route: PublicationRoute;
}

export interface CreatePublicCatalogPayloadInput {
  id: string;
  sequence: number;
  createdAt: string;
  publications: readonly ReleasePublicationInput[];
  signer: CatalogSigner;
  previous?: PublicCatalogPayload;
}

export type PublicFileReference = z.infer<typeof PublicFileReferenceSchema>;
export type PublicReleaseRecord = z.infer<typeof PublicReleaseRecordSchema>;
export type PublicCatalogPayload = z.infer<typeof PublicCatalogPayloadSchema>;

function assertDigestAddressed(path: string, checksum: string, label: string): void {
  const digest = Sha256DigestSchema.parse(checksum).slice("sha256:".length);
  if (!path.includes(digest)) {
    throw new Error(`${label} must include its complete SHA-256 content digest.`);
  }
}

function assertExactRouteSet(actual: readonly string[], expected: readonly string[], label: string): void {
  if (new Set(actual).size !== actual.length) throw new Error(`${label} routes must use unique identifiers.`);
  const sortedActual = [...actual].sort();
  const sortedExpected = [...expected].sort();
  if (stableSerialize(sortedActual) !== stableSerialize(sortedExpected)) {
    throw new Error(`${label} routes must explicitly cover every required reference exactly once.`);
  }
}

interface CollisionReference {
  target?: string;
  download: string;
  checksum: string;
  label: string;
}

function assertCollisionSafe(references: readonly CollisionReference[]): void {
  for (const property of ["target", "download"] as const) {
    const seen = new Map<string, { checksum: string; label: string }>();
    for (const reference of references) {
      const path = reference[property];
      if (!path) continue;
      const existing = seen.get(path);
      if (existing && existing.checksum !== reference.checksum) {
        throw new Error(`${property} path ${path} would overwrite ${existing.label} with different content from ${reference.label}.`);
      }
      seen.set(path, { checksum: reference.checksum, label: reference.label });
    }
  }
}

function releaseDigest(release: VerifiedReleaseManifestV2): string {
  return sha256Digest(stableSerialize(release));
}

function payloadDigest(generation: CatalogGeneration, records: readonly PublicReleaseRecord[]): string {
  return sha256Digest(stableSerialize({
    schemaVersion: "2.0",
    generationId: generation.id,
    generationDigest: generation.generationDigest,
    records,
  }));
}

export function createPublicReleaseRecord(envelope: VerifiedReleaseEnvelope, rawRoute: PublicationRoute): PublicReleaseRecord {
  if (!(envelope instanceof VerifiedReleaseEnvelope)) {
    throw new TypeError("Public release records require a cryptographically verified release envelope.");
  }
  const release = VerifiedReleaseManifestV2Schema.parse(envelope.manifest);
  const route = PublicationRouteSchema.parse(rawRoute);
  const expectedExportName = release.artifact.exportName ?? null;
  if (route.exportName !== expectedExportName) {
    throw new Error("Publication exportName must be explicitly supplied and exactly match the verified artifact contract.");
  }

  const manifestChecksum = releaseDigest(release);
  assertDigestAddressed(route.manifestDownload, manifestChecksum, "Manifest download path");

  assertExactRouteSet(
    route.files.map(({ source }) => source),
    release.delivery.files.map(({ path }) => path),
    "File publication",
  );

  const fileRoutes = new Map(route.files.map((file) => [file.source, file]));
  const files = [...release.delivery.files]
    .sort((left, right) => left.path.localeCompare(right.path))
    .map((file) => {
      const binding = fileRoutes.get(file.path);
      if (!binding) throw new Error(`Missing explicit publication route for ${file.path}.`);
      assertDigestAddressed(binding.download, file.digest, `Download path for ${file.path}`);
      return PublicFileReferenceSchema.parse({
        source: file.path,
        target: binding.target,
        download: binding.download,
        checksum: file.digest,
        bytes: file.bytes,
        mediaType: file.mediaType,
        role: file.role,
      });
    });

  const parameterChecksum = sha256Digest(stableSerialize(release.artifact.parameters));
  assertDigestAddressed(route.parameters.download, parameterChecksum, "Parameter download path");

  assertExactRouteSet(
    route.evidence.map(({ id }) => id),
    release.evidence.items.map(({ id }) => id),
    "Evidence publication",
  );
  const evidenceRoutes = new Map(route.evidence.map((item) => [item.id, item]));
  const evidence = [...release.evidence.items]
    .sort((left, right) => left.id.localeCompare(right.id))
    .map((item) => {
      const binding = evidenceRoutes.get(item.id);
      if (!binding) throw new Error(`Missing explicit evidence route for ${item.id}.`);
      assertDigestAddressed(binding.download, item.evidenceDigest, `Evidence path for ${item.id}`);
      return PublicEvidenceReferenceSchema.parse({
        id: item.id,
        kind: item.kind,
        download: binding.download,
        checksum: item.evidenceDigest,
        outcome: item.outcome,
        summary: item.summary,
        producedAt: item.producedAt,
      });
    });

  const filesBySource = new Map(files.map((file) => [file.source, file]));
  const fixtures = [...release.artifact.fixtures]
    .sort((left, right) => left.id.localeCompare(right.id))
    .map((fixture) => {
      const file = filesBySource.get(fixture.path);
      if (!file || file.checksum !== fixture.digest || file.role !== "fixture") {
        throw new Error(`Fixture ${fixture.id} must be an explicitly routed delivery fixture.`);
      }
      return PublicFixtureReferenceSchema.parse({
        id: fixture.id,
        title: fixture.title,
        description: fixture.description,
        source: file.source,
        target: file.target,
        download: file.download,
        checksum: file.checksum,
      });
    });

  const entryFile = filesBySource.get(release.artifact.entryPath);
  if (!entryFile || entryFile.role !== "entry") throw new Error("Artifact entry must be an explicitly routed delivery entry file.");

  assertCollisionSafe([
    ...files.map((file) => ({ target: file.target, download: file.download, checksum: file.checksum, label: file.source })),
    { target: route.parameters.target, download: route.parameters.download, checksum: parameterChecksum, label: "parameters" },
    ...evidence.map((item) => ({ download: item.download, checksum: item.checksum, label: `evidence:${item.id}` })),
    { download: route.manifestDownload, checksum: manifestChecksum, label: "manifest" },
  ]);

  return PublicReleaseRecordSchema.parse({
    schemaVersion: "2.0",
    ref: release.ref,
    status: "verified",
    releasedAt: release.releasedAt,
    family: release.artifact.family,
    kind: release.artifact.kind,
    platform: release.artifact.platform,
    title: release.artifact.title,
    description: release.artifact.description,
    tags: [...release.artifact.tags].sort(),
    version: release.ref.version,
    channel: route.channel,
    manifest: { download: route.manifestDownload, checksum: manifestChecksum },
    entry: { ...entryFile, exportName: route.exportName },
    files,
    fixtures,
    parameters: {
      target: route.parameters.target,
      download: route.parameters.download,
      checksum: parameterChecksum,
      value: release.artifact.parameters,
    },
    evidence,
    compatibility: release.compatibility,
    license: {
      spdx: release.license.spdx,
      copyrightHolder: release.license.copyrightHolder,
    },
    changelog: release.changelog,
  });
}

export async function createPublicCatalogPayload(input: CreatePublicCatalogPayloadInput): Promise<PublicCatalogPayload> {
  const previous = input.previous ? parsePublicCatalogPayload(input.previous) : undefined;
  if (previous) {
    if (input.id === previous.generation.id) throw new Error("A catalog generation id must be immutable and unique.");
    if (input.sequence !== previous.generation.sequence + 1) throw new Error("A successor catalog generation must increment its predecessor sequence by one.");
  } else if (input.sequence !== 0) {
    throw new Error("A catalog generation without a predecessor must start at sequence zero.");
  }

  const records = input.publications
    .map(({ release, route }) => createPublicReleaseRecord(release, route))
    .sort((left, right) => formatArtifactRef(left.ref).localeCompare(formatArtifactRef(right.ref)));
  const refs = records.map(({ ref }) => formatArtifactRef(ref));
  if (new Set(refs).size !== refs.length) throw new Error("A public catalog cannot contain duplicate immutable artifact references.");

  assertCollisionSafe(records.flatMap((record) => [
    ...record.files.map((file) => ({ target: file.target, download: file.download, checksum: file.checksum, label: `${formatArtifactRef(record.ref)}:${file.source}` })),
    { target: record.parameters.target, download: record.parameters.download, checksum: record.parameters.checksum, label: `${formatArtifactRef(record.ref)}:parameters` },
    ...record.evidence.map((item) => ({ download: item.download, checksum: item.checksum, label: `${formatArtifactRef(record.ref)}:evidence:${item.id}` })),
    { download: record.manifest.download, checksum: record.manifest.checksum, label: `${formatArtifactRef(record.ref)}:manifest` },
  ]));

  const generation = await createCatalogGeneration({
    id: input.id,
    sequence: input.sequence,
    createdAt: input.createdAt,
    ...(previous ? { previousGenerationId: previous.generation.id } : {}),
    releases: records.map((record) => ({
      ref: record.ref,
      status: "verified",
      manifestPath: record.manifest.download,
      manifestDigest: record.manifest.checksum,
      ...(record.channel ? { channel: record.channel } : {}),
    })),
    signer: input.signer,
  });

  return PublicCatalogPayloadSchema.parse({
    schemaVersion: "2.0",
    generation,
    records,
    payloadDigest: payloadDigest(generation, records),
  });
}

export function parsePublicCatalogPayload(input: unknown): PublicCatalogPayload {
  const parsed = PublicCatalogPayloadSchema.parse(input);
  const expected = payloadDigest(parsed.generation, parsed.records);
  if (parsed.payloadDigest !== expected) throw new Error("Public catalog payload digest does not match its deterministic contents.");
  return parsed;
}

export function serializePublicCatalogPayload(input: unknown): string {
  return stableSerialize(parsePublicCatalogPayload(input));
}

export function previousPublicCatalogPayload(
  payloads: readonly PublicCatalogPayload[],
  activeGenerationId: string,
): PublicCatalogPayload {
  const parsed = payloads.map(parsePublicCatalogPayload);
  const targetId = previousCatalogGeneration(parsed.map(({ generation }) => generation), activeGenerationId);
  const active = parsed.find(({ generation }) => generation.id === activeGenerationId);
  const target = parsed.find(({ generation }) => generation.id === targetId);
  if (!active || !target) throw new Error(`Rollback payload ${targetId} is unavailable.`);
  if (target.generation.sequence + 1 !== active.generation.sequence) {
    throw new Error("Rollback target must be the immediately preceding catalog sequence.");
  }
  return target;
}

export type { CatalogSigner } from "@auora/release-engine";

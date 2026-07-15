import {
  CandidateGateReportSchema,
  CatalogGenerationSchema,
  formatArtifactRef,
  stableSerialize,
  type ArtifactRef,
  type CandidateGateReport,
  type CandidateGateResult,
  type CatalogGeneration,
} from "@auora/catalog-contracts";
import { sha256Digest } from "./digest.js";

export { sha256Digest } from "./digest.js";
export * from "./nacre-candidate.js";
export * from "./snapshot.js";
export * from "./source.js";

export interface CandidateGateInput {
  id: string;
  candidateRef: ArtifactRef;
  sourceDigest: string;
  gateVersion: string;
  evaluatedAt: string;
  gates: CandidateGateResult[];
}

export function buildCandidateGateReport(input: CandidateGateInput): CandidateGateReport {
  const blockingGateIds = input.gates
    .filter(({ blocking, status }) => blocking && status !== "passed")
    .map(({ id }) => id)
    .sort();
  const overall = input.gates.some(({ blocking, status }) => blocking && status === "failed")
    ? "failed"
    : input.gates.some(({ blocking, status }) => blocking && status === "not-run")
      ? "incomplete"
      : "passed";
  return CandidateGateReportSchema.parse({
    schemaVersion: "2.0",
    ...input,
    blockingGateIds,
    overall,
    recommendation: overall === "passed" ? "eligible-for-human-review" : "hold",
    humanApprovalRequired: true,
  });
}

export function assertEligibleForHumanReview(report: CandidateGateReport): void {
  const parsed = CandidateGateReportSchema.parse(report);
  if (parsed.overall !== "passed" || parsed.recommendation !== "eligible-for-human-review") {
    throw new Error(`Candidate ${formatArtifactRef(parsed.candidateRef)} is not eligible for human review.`);
  }
}

export interface GenerationReleaseInput {
  ref: ArtifactRef;
  status: "verified" | "yanked";
  manifestPath: string;
  manifestDigest: string;
  channel?: "stable" | "preview";
}

export interface CatalogSigner {
  keyId: string;
  sign(payload: string): Promise<string>;
}

export interface CreateCatalogGenerationInput {
  id: string;
  sequence: number;
  createdAt: string;
  previousGenerationId?: string;
  releases: readonly GenerationReleaseInput[];
  signer: CatalogSigner;
}

export async function createCatalogGeneration(input: CreateCatalogGenerationInput): Promise<CatalogGeneration> {
  const entries = [...input.releases]
    .map(({ ref, status, manifestPath, manifestDigest }) => ({ ref, status, manifestPath, manifestDigest }))
    .sort((left, right) => formatArtifactRef(left.ref).localeCompare(formatArtifactRef(right.ref)));
  const aliases = input.releases
    .filter(({ status, channel }) => status === "verified" && channel)
    .map(({ ref, channel }) => ({ namespace: ref.namespace, slug: ref.slug, channel, ref }))
    .sort((left, right) => `${left.namespace}/${left.slug}@${left.channel}`.localeCompare(`${right.namespace}/${right.slug}@${right.channel}`));
  const unsigned = {
    schemaVersion: "2.0" as const,
    id: input.id,
    sequence: input.sequence,
    createdAt: input.createdAt,
    ...(input.previousGenerationId ? { previousGenerationId: input.previousGenerationId } : {}),
    entryCount: entries.length,
    entries,
    aliases,
  };
  const generationDigest = sha256Digest(stableSerialize(unsigned));
  const value = await input.signer.sign(stableSerialize({ ...unsigned, generationDigest }));
  return CatalogGenerationSchema.parse({
    ...unsigned,
    generationDigest,
    signature: { algorithm: "ed25519", keyId: input.signer.keyId, value },
  });
}

export function previousCatalogGeneration(
  generations: readonly Pick<CatalogGeneration, "id" | "previousGenerationId">[],
  activeGenerationId: string,
): string {
  const active = generations.find(({ id }) => id === activeGenerationId);
  if (!active) throw new Error(`Unknown active catalog generation: ${activeGenerationId}.`);
  if (!active.previousGenerationId) throw new Error(`Catalog generation ${activeGenerationId} has no rollback target.`);
  if (!generations.some(({ id }) => id === active.previousGenerationId)) throw new Error(`Rollback target ${active.previousGenerationId} is unavailable.`);
  return active.previousGenerationId;
}

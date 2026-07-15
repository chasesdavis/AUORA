import { createPublicKey, generateKeyPairSync, sign, type KeyObject } from "node:crypto";
import {
  CatalogGenerationSchema,
  CandidateReleaseManifestV2Schema,
  REQUIRED_VERIFIED_EVIDENCE_KINDS,
  ReleaseManifestV2Schema,
  stableSerialize,
  type CandidateReleaseManifestV2,
  type CatalogGeneration,
  type VerifiedReleaseManifestV2,
} from "../../packages/catalog-contracts/src/index.js";
import {
  VerifiedCatalogSnapshot,
  VerifiedReleaseEnvelope,
  createCatalogGeneration,
  releaseSigningPayload,
  sha256Digest,
} from "../../packages/release-engine/src/index.js";
import { PUBLIC_RELEASE_CLAIM, TECHNICAL_PREVIEW_CLOCK, TECHNICAL_PREVIEW_SCOPE } from "./constants.js";

const RELEASE_KEY_ID = "technical-preview-release" as const;
const CATALOG_KEY_ID = "technical-preview-catalog" as const;

function signature(payload: string, privateKey: KeyObject): string {
  return sign(null, Buffer.from(payload), privateKey).toString("base64url");
}

function publicPem(key: KeyObject): string {
  return key.export({ format: "pem", type: "spki" }).toString();
}

export interface EphemeralTechnicalPreviewTrust {
  readonly scope: typeof TECHNICAL_PREVIEW_SCOPE;
  readonly publicReleaseClaim: typeof PUBLIC_RELEASE_CLAIM;
  readonly release: VerifiedReleaseManifestV2;
  readonly catalog: CatalogGeneration;
  readonly releaseEnvelope: VerifiedReleaseEnvelope;
  readonly snapshot: VerifiedCatalogSnapshot;
  readonly publicKeys: Readonly<Record<typeof RELEASE_KEY_ID | typeof CATALOG_KEY_ID, string>>;
  readonly trustRecord: {
    readonly scope: typeof TECHNICAL_PREVIEW_SCOPE;
    readonly publicReleaseClaim: typeof PUBLIC_RELEASE_CLAIM;
    readonly privateMaterialPersisted: false;
    readonly releaseKeyId: typeof RELEASE_KEY_ID;
    readonly catalogKeyId: typeof CATALOG_KEY_ID;
    readonly releaseManifestDigest: string;
    readonly catalogGenerationDigest: string;
    readonly prerequisiteDigests: readonly string[];
  };
}

function testEvidence(candidate: CandidateReleaseManifestV2, prerequisiteDigests: readonly string[]) {
  const prerequisites = [...new Set(prerequisiteDigests)].sort();
  if (prerequisites.length === 0 || prerequisites.some((digest) => !/^sha256:[a-f0-9]{64}$/u.test(digest))) {
    throw new Error("Ephemeral technical-preview trust requires at least one exact prerequisite digest.");
  }
  return REQUIRED_VERIFIED_EVIDENCE_KINDS.map((kind) => ({
    id: `test-${kind}`,
    kind,
    artifactRef: candidate.ref,
    sourceDigest: candidate.sourceDigest,
    evidenceDigest: sha256Digest(stableSerialize({
      kind,
      prerequisiteDigests: prerequisites,
      publicReleaseClaim: false,
      scope: TECHNICAL_PREVIEW_SCOPE,
    })),
    outcome: "passed" as const,
    summary: kind === "human-approval"
      ? "Harness-only authorization exercises trust plumbing; this is not human public-release approval."
      : `Harness-only ${kind} fixture permits the local trust-path test; it is not public release evidence.`,
    producedAt: TECHNICAL_PREVIEW_CLOCK,
    producer: { name: "@auora/consumer-harness", version: "0.1.0" },
    environment: {
      scope: TECHNICAL_PREVIEW_SCOPE,
      publicReleaseClaim: "false",
      evidenceSemantics: "cryptographic-test-fixture-only",
    },
  }));
}

/**
 * Creates a real cryptographically verified envelope for the repository-only
 * consumer harness. Private keys exist only in this stack frame and are never
 * returned or serialized. The resulting manifest is not admissible release
 * evidence; the wrapper and every evidence item retain that boundary.
 */
export async function createEphemeralTechnicalPreviewTrust(input: {
  candidate: unknown;
  prerequisiteDigests: readonly string[];
}): Promise<EphemeralTechnicalPreviewTrust> {
  const candidate = CandidateReleaseManifestV2Schema.parse(input.candidate);
  const releaseKeys = generateKeyPairSync("ed25519");
  const catalogKeys = generateKeyPairSync("ed25519");
  const evidenceItems = testEvidence(candidate, input.prerequisiteDigests);
  const evidence = {
    ...candidate.evidence,
    id: "technical-preview-test-evidence",
    complete: true,
    items: evidenceItems,
  };
  const gates = evidenceItems.map((item) => ({
    id: item.kind,
    status: "passed" as const,
    blocking: true,
    message: `Technical-preview test fixture supplied ${item.kind}; this is not a public release gate.`,
    evidenceIds: [item.id],
  }));
  const unsignedRelease = {
    ...candidate,
    status: "verified" as const,
    releasedAt: TECHNICAL_PREVIEW_CLOCK,
    evidence,
    gateReport: {
      ...candidate.gateReport,
      id: "technical-preview-test-gates",
      evaluatedAt: TECHNICAL_PREVIEW_CLOCK,
      gates,
      overall: "passed" as const,
      blockingGateIds: [] as string[],
      recommendation: "eligible-for-human-review" as const,
    },
    changelog: [
      ...candidate.changelog,
      "Ephemeral local signature fixture for the clean-consumer technical preview; no public release is claimed.",
    ],
  };
  const release = ReleaseManifestV2Schema.parse({
    ...unsignedRelease,
    signature: {
      algorithm: "ed25519",
      keyId: RELEASE_KEY_ID,
      value: signature(stableSerialize(unsignedRelease), releaseKeys.privateKey),
    },
  });
  if (release.status !== "verified") throw new Error("Expected an ephemeral verified test manifest.");
  const catalog = await createCatalogGeneration({
    id: "technical-preview-catalog",
    sequence: 0,
    createdAt: TECHNICAL_PREVIEW_CLOCK,
    releases: [{
      ref: release.ref,
      status: "verified",
      manifestPath: `/technical-preview-test-only/${release.ref.namespace}/${release.ref.slug}/${release.ref.version}.json`,
      manifestDigest: sha256Digest(stableSerialize(release)),
      channel: "stable",
    }],
    signer: {
      keyId: CATALOG_KEY_ID,
      async sign(payload) { return signature(payload, catalogKeys.privateKey); },
    },
  });
  CatalogGenerationSchema.parse(catalog);
  const publicKeys = {
    [RELEASE_KEY_ID]: publicPem(releaseKeys.publicKey),
    [CATALOG_KEY_ID]: publicPem(catalogKeys.publicKey),
  };
  const resolvePublicKey = (keyId: string): KeyObject | undefined => {
    const pem = publicKeys[keyId as keyof typeof publicKeys];
    return pem ? createPublicKey(pem) : undefined;
  };
  const snapshot = await VerifiedCatalogSnapshot.verify({ generation: catalog, manifests: [release], resolvePublicKey });
  const releaseEnvelope = await VerifiedReleaseEnvelope.verify(release, resolvePublicKey);
  return {
    scope: TECHNICAL_PREVIEW_SCOPE,
    publicReleaseClaim: PUBLIC_RELEASE_CLAIM,
    release,
    catalog,
    releaseEnvelope,
    snapshot,
    publicKeys,
    trustRecord: {
      scope: TECHNICAL_PREVIEW_SCOPE,
      publicReleaseClaim: PUBLIC_RELEASE_CLAIM,
      privateMaterialPersisted: false,
      releaseKeyId: RELEASE_KEY_ID,
      catalogKeyId: CATALOG_KEY_ID,
      releaseManifestDigest: sha256Digest(stableSerialize(release)),
      catalogGenerationDigest: catalog.generationDigest,
      prerequisiteDigests: [...new Set(input.prerequisiteDigests)].sort(),
    },
  };
}

export function verifyTechnicalPreviewReleaseSignature(input: {
  release: unknown;
  publicKeys: Readonly<Record<string, string>>;
}): Promise<VerifiedReleaseEnvelope> {
  return VerifiedReleaseEnvelope.verify(input.release, (keyId) => {
    const pem = input.publicKeys[keyId];
    return pem ? createPublicKey(pem) : undefined;
  });
}

export function releasePayloadDigest(release: VerifiedReleaseManifestV2): string {
  return sha256Digest(releaseSigningPayload(release));
}

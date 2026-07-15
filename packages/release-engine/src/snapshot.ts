import { verify as verifySignature, type KeyLike } from "node:crypto";
import {
  CatalogGenerationSchema,
  ReleaseManifestV2Schema,
  VerifiedReleaseManifestV2Schema,
  formatArtifactRef,
  stableSerialize,
  type CatalogGeneration,
  type ReleaseManifestV2,
  type VerifiedReleaseManifestV2,
} from "@auora/catalog-contracts";
import { sha256Digest } from "./digest.js";

export type PublicKeyResolver = (keyId: string) => KeyLike | undefined | Promise<KeyLike | undefined>;

export interface CatalogSnapshotInput {
  generation: unknown;
  manifests: readonly unknown[];
  resolvePublicKey: PublicKeyResolver;
}

export class VerifiedReleaseEnvelope {
  readonly #manifest: VerifiedReleaseManifestV2;

  private constructor(manifest: VerifiedReleaseManifestV2) {
    this.#manifest = cloneJson(manifest);
    Object.freeze(this);
  }

  static async verify(rawManifest: unknown, resolvePublicKey: PublicKeyResolver): Promise<VerifiedReleaseEnvelope> {
    const manifest = VerifiedReleaseManifestV2Schema.parse(rawManifest);
    await assertSignature(releaseSigningPayload(manifest), manifest.signature, resolvePublicKey);
    return new VerifiedReleaseEnvelope(manifest);
  }

  get manifest(): VerifiedReleaseManifestV2 {
    return cloneJson(this.#manifest);
  }
}

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function signatureBytes(value: string): Buffer {
  const bytes = Buffer.from(value, "base64url");
  if (bytes.byteLength !== 64) throw new Error("Expected a 64-byte Ed25519 signature.");
  return bytes;
}

async function assertSignature(
  payload: string,
  signature: { keyId: string; value: string },
  resolvePublicKey: PublicKeyResolver,
): Promise<void> {
  const key = await resolvePublicKey(signature.keyId);
  if (!key) throw new Error(`No trusted public key is configured for ${signature.keyId}.`);
  if (!verifySignature(null, Buffer.from(payload), key, signatureBytes(signature.value))) {
    throw new Error(`Ed25519 signature verification failed for ${signature.keyId}.`);
  }
}

export function releaseSigningPayload(release: ReleaseManifestV2): string {
  if (release.status === "candidate") throw new Error("Candidate releases are not signable public manifests.");
  const { signature: _signature, ...unsigned } = release;
  return stableSerialize(unsigned);
}

export function generationSigningPayload(generation: CatalogGeneration): string {
  const { signature: _signature, ...unsigned } = generation;
  return stableSerialize(unsigned);
}

export class VerifiedCatalogSnapshot {
  readonly #generation: CatalogGeneration;
  readonly #releases: readonly ReleaseManifestV2[];

  private constructor(generation: CatalogGeneration, releases: readonly ReleaseManifestV2[]) {
    this.#generation = cloneJson(generation);
    this.#releases = releases.map(cloneJson);
    Object.freeze(this);
  }

  static async verify(input: CatalogSnapshotInput): Promise<VerifiedCatalogSnapshot> {
    const generation = CatalogGenerationSchema.parse(input.generation);
    const releases = input.manifests.map((manifest) => ReleaseManifestV2Schema.parse(manifest));
    const byRef = new Map(releases.map((release) => [formatArtifactRef(release.ref), release] as const));
    if (byRef.size !== releases.length) throw new Error("Catalog snapshot manifests must use unique immutable references.");
    if (releases.length !== generation.entries.length) throw new Error("Catalog snapshot must contain exactly one manifest for every generation entry.");

    const { signature: _signature, generationDigest: _digest, ...unsignedGeneration } = generation;
    const expectedGenerationDigest = sha256Digest(stableSerialize(unsignedGeneration));
    if (generation.generationDigest !== expectedGenerationDigest) throw new Error("Catalog generation digest does not match its canonical payload.");
    await assertSignature(generationSigningPayload(generation), generation.signature, input.resolvePublicKey);

    for (const entry of generation.entries) {
      const refString = formatArtifactRef(entry.ref);
      const release = byRef.get(refString);
      if (!release) throw new Error(`Catalog manifest is missing for ${refString}.`);
      if (release.status === "candidate" || release.status !== entry.status) {
        throw new Error(`Catalog status does not match the signed manifest for ${refString}.`);
      }
      if (sha256Digest(stableSerialize(release)) !== entry.manifestDigest) {
        throw new Error(`Catalog manifest digest does not match ${refString}.`);
      }
      if (release.status === "verified") {
        await VerifiedReleaseEnvelope.verify(release, input.resolvePublicKey);
      } else {
        await assertSignature(releaseSigningPayload(release), release.signature, input.resolvePublicKey);
      }
    }

    return new VerifiedCatalogSnapshot(generation, releases);
  }

  get generation(): CatalogGeneration {
    return cloneJson(this.#generation);
  }

  listReleases(): ReleaseManifestV2[] {
    return this.#releases.map(cloneJson);
  }

  listVerifiedReleases(): VerifiedReleaseManifestV2[] {
    return this.#releases
      .filter((release): release is VerifiedReleaseManifestV2 => release.status === "verified")
      .map((release) => VerifiedReleaseManifestV2Schema.parse(cloneJson(release)));
  }
}

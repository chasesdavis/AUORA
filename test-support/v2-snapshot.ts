import { generateKeyPairSync, sign, type KeyObject } from "node:crypto";
import {
  ReleaseManifestV2Schema,
  stableSerialize,
  type CatalogGeneration,
  type VerifiedReleaseManifestV2,
} from "../packages/catalog-contracts/src/index.js";
import {
  VerifiedCatalogSnapshot,
  createCatalogGeneration,
  sha256Digest,
} from "../packages/release-engine/dist/index.js";
import { candidateRelease, timestamp } from "../packages/catalog-contracts/test/fixtures.js";

function signText(payload: string, privateKey: KeyObject): string {
  return sign(null, Buffer.from(payload), privateKey).toString("base64url");
}

export interface SignedSnapshotFixture {
  snapshot: VerifiedCatalogSnapshot;
  generation: CatalogGeneration;
  release: VerifiedReleaseManifestV2;
  releasePublicKey: KeyObject;
  catalogPublicKey: KeyObject;
  resolvePublicKey(keyId: string): KeyObject | undefined;
}

export async function createSignedSnapshotFixture(): Promise<SignedSnapshotFixture> {
  const releaseKeys = generateKeyPairSync("ed25519");
  const catalogKeys = generateKeyPairSync("ed25519");
  const { status: _status, ...candidate } = candidateRelease(true);
  const unsignedRelease = {
    ...candidate,
    status: "verified" as const,
    releasedAt: timestamp,
  };
  const release = ReleaseManifestV2Schema.parse({
    ...unsignedRelease,
    signature: {
      algorithm: "ed25519",
      keyId: "release-key",
      value: signText(stableSerialize(unsignedRelease), releaseKeys.privateKey),
    },
  });
  if (release.status !== "verified") throw new Error("Expected a verified fixture release.");

  const generation = await createCatalogGeneration({
    id: "catalog-one",
    sequence: 1,
    createdAt: timestamp,
    releases: [{
      ref: release.ref,
      status: "verified",
      manifestPath: "/r/v2/auora/signal-field/1.2.3.json",
      manifestDigest: sha256Digest(stableSerialize(release)),
      channel: "stable",
    }],
    signer: {
      keyId: "catalog-key",
      async sign(payload) {
        return signText(payload, catalogKeys.privateKey);
      },
    },
  });

  const resolvePublicKey = (keyId: string): KeyObject | undefined => {
    if (keyId === "release-key") return releaseKeys.publicKey;
    if (keyId === "catalog-key") return catalogKeys.publicKey;
    return undefined;
  };
  const snapshot = await VerifiedCatalogSnapshot.verify({
    generation,
    manifests: [release],
    resolvePublicKey,
  });

  return {
    snapshot,
    generation,
    release,
    releasePublicKey: releaseKeys.publicKey,
    catalogPublicKey: catalogKeys.publicKey,
    resolvePublicKey,
  };
}

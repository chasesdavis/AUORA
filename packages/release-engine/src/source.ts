import {
  ArtifactSourceFileSchema,
  DeliveryFileSchema,
  stableSerialize,
  type ArtifactContract,
  type DeliveryContract,
} from "@auora/catalog-contracts";
import { sha256Digest } from "./digest.js";

export interface SourceByteInput {
  path: string;
  bytes: string | Uint8Array;
  mediaType: ArtifactContract["sourceFiles"][number]["mediaType"];
  role: ArtifactContract["sourceFiles"][number]["role"];
  deliveryRole?: DeliveryContract["files"][number]["role"];
}

export interface DerivedSourceBundle {
  sourceDigest: string;
  sourceFiles: ArtifactContract["sourceFiles"];
  deliveryFiles: DeliveryContract["files"];
}

export interface DeliveredSourceDigestRecord {
  path: string;
  digest: string;
  mediaType: DeliveryContract["files"][number]["mediaType"];
  role: DeliveryContract["files"][number]["role"];
}

export function canonicalDeliveredSourceRecords(
  input: readonly DeliveredSourceDigestRecord[],
): DeliveredSourceDigestRecord[] {
  return input
    .map(({ path, digest, mediaType, role }) => ({ path, digest, mediaType, role }))
    .sort((left, right) => left.path.localeCompare(right.path));
}

export function deriveDeliveredSourceDigest(input: readonly DeliveredSourceDigestRecord[]): string {
  return sha256Digest(stableSerialize(canonicalDeliveredSourceRecords(input)));
}

function byteView(value: string | Uint8Array): Uint8Array {
  return typeof value === "string" ? new TextEncoder().encode(value) : new Uint8Array(value);
}

/** Derives every authoritative source digest from bytes; no caller digest is accepted. */
export function deriveSourceBundle(input: readonly SourceByteInput[]): DerivedSourceBundle {
  if (input.length === 0) throw new Error("A source bundle requires at least one file.");
  const paths = input.map(({ path }) => path);
  if (new Set(paths).size !== paths.length) throw new Error("Source bundle paths must be unique.");

  const records = input
    .map((file) => {
      const bytes = byteView(file.bytes);
      const digest = sha256Digest(bytes);
      const source = ArtifactSourceFileSchema.parse({
        path: file.path,
        digest,
        mediaType: file.mediaType,
        role: file.role,
      });
      const delivery = file.deliveryRole
        ? DeliveryFileSchema.parse({
            path: file.path,
            digest,
            bytes: bytes.byteLength,
            mediaType: file.mediaType,
            role: file.deliveryRole,
          })
        : undefined;
      return { source, delivery };
    })
    .sort((left, right) => left.source.path.localeCompare(right.source.path));

  const sourceFiles = records.map(({ source }) => source);
  const deliveryFiles = records.flatMap(({ delivery }) => delivery ? [delivery] : []);
  const sourceDigest = deriveDeliveredSourceDigest(deliveryFiles);
  return { sourceDigest, sourceFiles, deliveryFiles };
}

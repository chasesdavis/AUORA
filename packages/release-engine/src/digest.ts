import { createHash } from "node:crypto";
import { Sha256DigestSchema } from "@auora/catalog-contracts";

export function sha256Digest(input: string | Uint8Array): string {
  const digest = createHash("sha256").update(input).digest("hex");
  return Sha256DigestSchema.parse(`sha256:${digest}`);
}

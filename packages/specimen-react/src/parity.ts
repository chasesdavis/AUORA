import { Sha256DigestSchema } from "@auora/catalog-contracts";

export interface ExactSourceDigests {
  manifest: string;
  preview: string;
  displayedCode: string;
  installPayload: string;
}

export function verifyExactSourceParity(input: ExactSourceDigests): string {
  const parsed = Object.entries(input).map(([surface, digest]) => [surface, Sha256DigestSchema.parse(digest)] as const);
  const expected = parsed[0]?.[1];
  const mismatch = parsed.find(([, digest]) => digest !== expected);
  if (!expected || mismatch) {
    const surface = mismatch?.[0] ?? "manifest";
    throw new Error(`Exact-source parity failed at ${surface}.`);
  }
  return expected;
}

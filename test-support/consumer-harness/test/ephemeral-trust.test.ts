import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONSUMER_BRIDGE_SOURCE } from "../bridge.js";
import { sha256 } from "../canonical.js";
import { createEphemeralTechnicalPreviewTrust, verifyTechnicalPreviewReleaseSignature } from "../ephemeral-trust.js";

const projectRoot = path.resolve(import.meta.dirname, "../../..");
const candidatePath = path.join(projectRoot, "packages/artifacts-react/src/templates/nacre-control-plane/release/candidate-manifest.json");

describe("ephemeral technical-preview trust", () => {
  it("uses in-memory keys, verifies the release and catalog, and retains the non-release boundary", async () => {
    const candidate = JSON.parse(await readFile(candidatePath, "utf8")) as unknown;
    const trust = await createEphemeralTechnicalPreviewTrust({ candidate, prerequisiteDigests: [sha256("packed-archives-passed")] });
    expect(trust.publicReleaseClaim).toBe(false);
    expect(trust.trustRecord).toMatchObject({ privateMaterialPersisted: false, publicReleaseClaim: false });
    expect(Object.values(trust.publicKeys)).toHaveLength(2);
    expect(Object.values(trust.publicKeys).every((value) => value.includes("BEGIN PUBLIC KEY"))).toBe(true);
    expect(JSON.stringify(trust)).not.toContain("PRIVATE KEY");
    expect(trust.snapshot.listVerifiedReleases()).toHaveLength(1);
    await expect(verifyTechnicalPreviewReleaseSignature({ release: trust.release, publicKeys: trust.publicKeys })).resolves.toBeDefined();
  });

  it("does not accept a tampered signed manifest", async () => {
    const candidate = JSON.parse(await readFile(candidatePath, "utf8")) as unknown;
    const trust = await createEphemeralTechnicalPreviewTrust({ candidate, prerequisiteDigests: [sha256("packed-archives-passed")] });
    const tampered = { ...trust.release, changelog: [...trust.release.changelog, "Tampered after signing for a negative verification case."] };
    await expect(verifyTechnicalPreviewReleaseSignature({ release: tampered, publicKeys: trust.publicKeys })).rejects.toThrow(/signature verification failed/u);
  });
});

describe("clean-consumer bridge boundary", () => {
  it("injects only trust resolution while preserving production install and execution services", () => {
    expect(CONSUMER_BRIDGE_SOURCE).toContain("VerifiedCatalogSnapshot.verify");
    expect(CONSUMER_BRIDGE_SOURCE).toContain("VerifiedReleaseEnvelope.verify");
    expect(CONSUMER_BRIDGE_SOURCE).toContain("...defaultPublicExecutionServices");
    expect(CONSUMER_BRIDGE_SOURCE).not.toContain("installRelease:");
    expect(CONSUMER_BRIDGE_SOURCE).not.toContain("transactionId:");
  });
});

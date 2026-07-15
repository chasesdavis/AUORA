import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CandidateReleaseManifestV2Schema, stableSerialize } from "../../../packages/catalog-contracts/src/index.js";
import { createEphemeralTechnicalPreviewTrust } from "../ephemeral-trust.js";
import { reconstructAndVerifyOriginal } from "../original.js";
import {
  createCandidateVariant,
  createOriginalBaselineSidecars,
  rebindApprovalContract,
  rebindAssertionPlan,
} from "../release-variant.js";

const templateRoot = "packages/artifacts-react/src/templates/nacre-control-plane";

async function base(): Promise<{
  candidate: ReturnType<typeof CandidateReleaseManifestV2Schema.parse>;
  currentBytes: Map<string, Uint8Array>;
}> {
  const candidate = CandidateReleaseManifestV2Schema.parse(JSON.parse(await readFile(
    path.join(process.cwd(), templateRoot, "release/candidate-manifest.json"),
    "utf8",
  )) as unknown);
  const currentBytes = new Map(await Promise.all(candidate.delivery.files.map(async ({ path: filePath }) => [
    filePath,
    new Uint8Array(await readFile(path.join(process.cwd(), templateRoot, filePath))),
  ] as const)));
  return { candidate, currentBytes };
}

describe("technical-preview release variants", () => {
  it("creates a schema-valid Original release and cryptographically verifies it", async () => {
    const { candidate, currentBytes } = await base();
    const original = await reconstructAndVerifyOriginal(process.cwd());
    for (const [filePath, bytes] of original.bytesByPath) currentBytes.set(filePath, new TextEncoder().encode(bytes));
    const originalFixtureDigest = candidate.delivery.files.find(({ path: filePath }) => filePath === "intent/original-fixture.json")!.digest;
    const variant = createCandidateVariant({
      candidate,
      deliveryBytes: currentBytes,
      sidecars(sourceDigest) {
        return {
          "next-app": createOriginalBaselineSidecars({
            sourceDigest,
            artifactRoot: "app/auora/nacre-control-plane",
            artifactRef: candidate.ref,
            originalFixtureDigest,
            profileId: "next-app",
          }),
          "next-src-app": createOriginalBaselineSidecars({
            sourceDigest,
            artifactRoot: "src/app/auora/nacre-control-plane",
            artifactRef: candidate.ref,
            originalFixtureDigest,
            profileId: "next-src-app",
          }),
        };
      },
    });
    expect(variant.sourceDigest).not.toBe(candidate.sourceDigest);
    const trust = await createEphemeralTechnicalPreviewTrust({
      candidate: variant.candidate,
      prerequisiteDigests: [original.attestationDigest],
    });
    expect(trust.releaseEnvelope.manifest.sourceDigest).toBe(variant.sourceDigest);
    expect(trust.publicReleaseClaim).toBe(false);
  });

  it("records a same-source contract transition with distinct canonical sidecars", async () => {
    const { candidate, currentBytes } = await base();
    const original = await reconstructAndVerifyOriginal(process.cwd());
    for (const [filePath, bytes] of original.bytesByPath) currentBytes.set(filePath, new TextEncoder().encode(bytes));
    const currentContracts = {
      "next-app": JSON.parse(await readFile(path.join(process.cwd(), templateRoot, "intent/intent-contract.json"), "utf8")) as unknown,
      "next-src-app": JSON.parse(await readFile(path.join(process.cwd(), templateRoot, "intent/intent-contract.src-app.json"), "utf8")) as unknown,
    };
    const currentPlans = {
      "next-app": JSON.parse(await readFile(path.join(process.cwd(), templateRoot, "intent/assertion-plan.json"), "utf8")) as unknown,
      "next-src-app": JSON.parse(await readFile(path.join(process.cwd(), templateRoot, "intent/assertion-plan.src-app.json"), "utf8")) as unknown,
    };
    const variant = createCandidateVariant({
      candidate,
      deliveryBytes: currentBytes,
      ref: { ...candidate.ref, version: "1.1.0" },
      sidecars(sourceDigest, artifactRef) {
        const app = rebindApprovalContract({ contract: currentContracts["next-app"], sourceDigest, deliveryBytes: currentBytes, artifactRef });
        const srcApp = rebindApprovalContract({ contract: currentContracts["next-src-app"], sourceDigest, deliveryBytes: currentBytes, artifactRef });
        return {
          "next-app": { contract: app, plan: rebindAssertionPlan({ plan: currentPlans["next-app"], contract: app }) },
          "next-src-app": { contract: srcApp, plan: rebindAssertionPlan({ plan: currentPlans["next-src-app"], contract: srcApp }) },
        };
      },
    });
    expect(JSON.parse(variant.sidecarBytes["next-app"].intent)).toMatchObject({ sourceDigest: variant.sourceDigest });
    expect(variant.candidate.ref.version).toBe("1.1.0");
    expect(stableSerialize(JSON.parse(variant.sidecarBytes["next-app"].assertionPlan))).toBe(variant.sidecarBytes["next-app"].assertionPlan);
  });
});

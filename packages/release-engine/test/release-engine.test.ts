import { describe, expect, it } from "vitest";
import { createSignedSnapshotFixture } from "../../../test-support/v2-snapshot.js";
import { VerifiedCatalogSnapshot, buildCandidateGateReport, createCatalogGeneration, deriveDeliveredSourceDigest, deriveSourceBundle, previousCatalogGeneration, sha256Digest } from "../src/index.js";

const ref = { namespace: "auora", slug: "signal-button", version: "1.0.0" } as const;

describe("candidate gate reports", () => {
  it("derives incomplete and passed states instead of trusting caller flags", () => {
    const base = {
      id: "signal-gates",
      candidateRef: ref,
      sourceDigest: sha256Digest("source"),
      gateVersion: "1.0.0",
      evaluatedAt: "2026-07-14T12:00:00.000Z",
    };
    expect(buildCandidateGateReport({ ...base, gates: [{ id: "a11y", status: "not-run", blocking: true, message: "Accessibility has not been evaluated.", evidenceIds: [] }] })).toMatchObject({ overall: "incomplete", recommendation: "hold", blockingGateIds: ["a11y"] });
    expect(buildCandidateGateReport({ ...base, gates: [{ id: "a11y", status: "passed", blocking: true, message: "Accessibility evidence passed.", evidenceIds: ["a11y-evidence"] }] })).toMatchObject({ overall: "passed", recommendation: "eligible-for-human-review", blockingGateIds: [] });
  });
});

describe("source digest derivation", () => {
  const entry = { path: "source.tsx", bytes: "export const Signal = () => null;", mediaType: "text/typescript-jsx", role: "entry", deliveryRole: "entry" } as const;
  const fixture = { path: "fixture.json", bytes: '{"state":"ready"}', mediaType: "application/json", role: "fixture", deliveryRole: "fixture" } as const;
  const provenance = { path: "docs/proof.md", bytes: "Original proof.", mediaType: "text/markdown", role: "docs" } as const;

  it("derives stable file and aggregate digests from exact bytes", () => {
    const first = deriveSourceBundle([entry, fixture]);
    const reordered = deriveSourceBundle([fixture, entry]);
    expect(first).toEqual(reordered);
    expect(first.deliveryFiles.find(({ path }) => path === "source.tsx")?.bytes).toBe(33);
    expect(deriveDeliveredSourceDigest([...first.deliveryFiles].reverse())).toBe(first.sourceDigest);
    expect(deriveSourceBundle([{ ...entry, bytes: `${entry.bytes} ` }, fixture]).sourceDigest).not.toBe(first.sourceDigest);
  });

  it("rejects duplicate paths instead of allowing ambiguous digest ownership", () => {
    expect(() => deriveSourceBundle([entry, { ...fixture, path: entry.path }])).toThrow(/paths must be unique/);
  });

  it("tracks provenance bytes without mixing them into the delivered-source digest", () => {
    const first = deriveSourceBundle([entry, fixture, provenance]);
    const changedProof = deriveSourceBundle([entry, fixture, { ...provenance, bytes: "Revised proof." }]);
    expect(changedProof.sourceDigest).toBe(first.sourceDigest);
    expect(changedProof.sourceFiles).not.toEqual(first.sourceFiles);
    expect(first.deliveryFiles.map(({ path }) => path)).toEqual(["fixture.json", "source.tsx"]);
  });
});

describe("catalog generations", () => {
  it("sorts immutable releases, signs the canonical payload, and aliases only verified releases", async () => {
    const seen: string[] = [];
    const generation = await createCatalogGeneration({
      id: "catalog-2",
      sequence: 2,
      createdAt: "2026-07-14T12:00:00.000Z",
      previousGenerationId: "catalog-1",
      releases: [
        { ref: { namespace: "auora", slug: "quiet-field", version: "1.0.0" }, status: "yanked", manifestPath: "/r/v2/quiet-field.json", manifestDigest: sha256Digest("quiet") },
        { ref, status: "verified", manifestPath: "/r/v2/signal-button.json", manifestDigest: sha256Digest("signal"), channel: "stable" },
      ],
      signer: { keyId: "test-key", async sign(payload) { seen.push(payload); return "a".repeat(86); } },
    });
    expect(generation.entries.map(({ ref: entry }) => entry.slug)).toEqual(["quiet-field", "signal-button"]);
    expect(generation.aliases).toHaveLength(1);
    expect(seen).toHaveLength(1);
  });

  it("resolves rollback through an immutable previous-generation link", () => {
    expect(previousCatalogGeneration([{ id: "catalog-1" }, { id: "catalog-2", previousGenerationId: "catalog-1" }], "catalog-2")).toBe("catalog-1");
  });
});

describe("cryptographically verified catalog snapshots", () => {
  it("verifies real Ed25519 generation and release signatures", async () => {
    const fixture = await createSignedSnapshotFixture();
    expect(fixture.snapshot.generation.id).toBe("catalog-one");
    expect(fixture.snapshot.listVerifiedReleases()).toHaveLength(1);
  });

  it("rejects a tampered generation signature", async () => {
    const fixture = await createSignedSnapshotFixture();
    const tampered = {
      ...fixture.generation,
      signature: { ...fixture.generation.signature, value: "a".repeat(86) },
    };
    await expect(VerifiedCatalogSnapshot.verify({
      generation: tampered,
      manifests: [fixture.release],
      resolvePublicKey: fixture.resolvePublicKey,
    })).rejects.toThrow(/signature verification failed/);
  });

  it("rejects tampered, missing, and extra manifests", async () => {
    const fixture = await createSignedSnapshotFixture();
    const tampered = {
      ...fixture.release,
      artifact: { ...fixture.release.artifact, title: "Tampered title" },
    };
    await expect(VerifiedCatalogSnapshot.verify({
      generation: fixture.generation,
      manifests: [tampered],
      resolvePublicKey: fixture.resolvePublicKey,
    })).rejects.toThrow(/manifest digest/);
    await expect(VerifiedCatalogSnapshot.verify({
      generation: fixture.generation,
      manifests: [],
      resolvePublicKey: fixture.resolvePublicKey,
    })).rejects.toThrow(/exactly one manifest/);
    await expect(VerifiedCatalogSnapshot.verify({
      generation: fixture.generation,
      manifests: [fixture.release, fixture.release],
      resolvePublicKey: fixture.resolvePublicKey,
    })).rejects.toThrow(/unique immutable references/);
  });

  it("rejects untrusted signing keys", async () => {
    const fixture = await createSignedSnapshotFixture();
    await expect(VerifiedCatalogSnapshot.verify({
      generation: fixture.generation,
      manifests: [fixture.release],
      resolvePublicKey: () => undefined,
    })).rejects.toThrow(/No trusted public key/);
  });
});

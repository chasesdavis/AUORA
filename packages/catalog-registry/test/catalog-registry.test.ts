import { generateKeyPairSync, sign } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  createPublicCatalogPayload,
  createPublicReleaseRecord,
  parsePublicCatalogPayload,
  previousPublicCatalogPayload,
  serializePublicCatalogPayload,
  type CatalogSigner,
} from "../src/index.js";
import { publicationRoute, timestamp, verifiedRelease } from "./fixtures.js";

const catalogKeys = generateKeyPairSync("ed25519");
const signer: CatalogSigner = {
  keyId: "catalog-key",
  async sign(payload) {
    return sign(null, Buffer.from(payload), catalogKeys.privateKey).toString("base64url");
  },
};

describe("verified public release records", () => {
  it("publishes exact explicit targets, downloads, checksums, fixtures, parameters, and evidence", async () => {
    const { release, envelope } = await verifiedRelease();
    const route = publicationRoute(release);
    const record = createPublicReleaseRecord(envelope, route);

    expect(record.status).toBe("verified");
    expect(record.entry.exportName).toBe("SignalField");
    expect(record.entry.target).toBe("components/auora/signal-field.tsx");
    expect(record.entry.download).toContain(record.entry.checksum.slice(7));
    expect(record.fixtures).toEqual([
      expect.objectContaining({ id: "default", checksum: release.artifact.fixtures[0]?.digest }),
    ]);
    expect(record.parameters.download).toContain(record.parameters.checksum.slice(7));
    expect(record.evidence).toHaveLength(release.evidence.items.length);
    expect(record.evidence.every(({ download, checksum }) => download.includes(checksum.slice(7)))).toBe(true);
  });

  it("rejects structural lookalikes, preview routes, guessed exports, incomplete route sets, and non-addressed downloads", async () => {
    const { release, envelope } = await verifiedRelease();
    const route = publicationRoute(release);
    expect(() => createPublicReleaseRecord(release as never, route)).toThrow(/cryptographically verified release envelope/);
    expect(() => createPublicReleaseRecord({ manifest: release } as never, route)).toThrow(/cryptographically verified release envelope/);
    await expect(createPublicCatalogPayload({
      id: "structural-lookalike",
      sequence: 0,
      createdAt: timestamp,
      signer,
      publications: [{ release: { manifest: release } as never, route }],
    })).rejects.toThrow(/cryptographically verified release envelope/);
    expect(() => createPublicReleaseRecord(envelope, { ...route, channel: "preview" } as never)).toThrow();
    expect(() => createPublicReleaseRecord(envelope, { ...route, exportName: "SignalFieldGuess" })).toThrow(/exportName/);
    expect(() => createPublicReleaseRecord(envelope, { ...route, files: route.files.slice(0, 1) })).toThrow(/cover every required reference/);
    expect(() => createPublicReleaseRecord(envelope, {
      ...route,
      files: route.files.map((file, index) => index === 0 ? { ...file, download: "/content/latest/source.tsx" } : file),
    })).toThrow(/complete SHA-256/);
  });
});

describe("deterministic catalog generations", () => {
  it("allows shared targets only when their content digests match", async () => {
    const first = await verifiedRelease({ slug: "signal-one", entryContent: "shared" });
    const second = await verifiedRelease({ slug: "signal-two", entryContent: "shared" });
    const sharedTarget = "components/auora/shared.tsx";
    await expect(createPublicCatalogPayload({
      id: "catalog-zero",
      sequence: 0,
      createdAt: timestamp,
      signer,
      publications: [
        { release: first.envelope, route: publicationRoute(first.release, { entryTarget: sharedTarget }) },
        { release: second.envelope, route: publicationRoute(second.release, { entryTarget: sharedTarget }) },
      ],
    })).resolves.toMatchObject({ generation: { entryCount: 2 } });

    const conflicting = await verifiedRelease({ slug: "signal-three", entryContent: "different" });
    await expect(createPublicCatalogPayload({
      id: "catalog-conflict",
      sequence: 0,
      createdAt: timestamp,
      signer,
      publications: [
        { release: first.envelope, route: publicationRoute(first.release, { entryTarget: sharedTarget }) },
        { release: conflicting.envelope, route: publicationRoute(conflicting.release, { entryTarget: sharedTarget }) },
      ],
    })).rejects.toThrow(/overwrite.*different content/);
  });

  it("builds deterministic successor payloads and resolves the immediate rollback target", async () => {
    const { release, envelope } = await verifiedRelease();
    const publication = { release: envelope, route: publicationRoute(release) };
    const genesis = await createPublicCatalogPayload({
      id: "catalog-zero",
      sequence: 0,
      createdAt: timestamp,
      signer,
      publications: [publication],
    });
    const repeat = await createPublicCatalogPayload({
      id: "catalog-zero",
      sequence: 0,
      createdAt: timestamp,
      signer,
      publications: [publication],
    });
    expect(repeat).toEqual(genesis);
    expect(serializePublicCatalogPayload(repeat)).toBe(serializePublicCatalogPayload(genesis));

    const successor = await createPublicCatalogPayload({
      id: "catalog-one",
      sequence: 1,
      createdAt: "2026-07-14T13:00:00.000Z",
      signer,
      previous: genesis,
      publications: [publication],
    });
    expect(successor.generation.previousGenerationId).toBe(genesis.generation.id);
    expect(previousPublicCatalogPayload([genesis, successor], successor.generation.id)).toEqual(genesis);
    await expect(createPublicCatalogPayload({
      id: "catalog-three",
      sequence: 3,
      createdAt: timestamp,
      signer,
      previous: successor,
      publications: [publication],
    })).rejects.toThrow(/increment.*by one/);
  });

  it("detects payload mutation after generation", async () => {
    const { release, envelope } = await verifiedRelease();
    const payload = await createPublicCatalogPayload({
      id: "catalog-zero",
      sequence: 0,
      createdAt: timestamp,
      signer,
      publications: [{ release: envelope, route: publicationRoute(release) }],
    });
    const tampered = {
      ...payload,
      records: payload.records.map((record) => ({ ...record, title: `${record.title} changed` })),
    };
    expect(() => parsePublicCatalogPayload(tampered)).toThrow(/digest does not match/);
  });
});

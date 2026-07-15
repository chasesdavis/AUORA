import { describe, expect, it } from "vitest";
import { createSignedSnapshotFixture } from "../../../test-support/v2-snapshot.js";
import { createAuoraCatalogV2 } from "./catalog-v2.js";

describe("createAuoraCatalogV2", () => {
  it("starts empty when no trusted snapshot is supplied", () => {
    const catalog = createAuoraCatalogV2();
    expect(catalog.size).toBe(0);
    expect(catalog.list()).toEqual([]);
    expect(catalog.search({ text: "signal" })).toMatchObject({ total: 0, hits: [] });
  });

  it("rejects structural lookalikes and raw release arrays", () => {
    expect(() => createAuoraCatalogV2([] as never)).toThrow(/cryptographically verified/);
    expect(() => createAuoraCatalogV2({ listVerifiedReleases: () => [] } as never)).toThrow(/cryptographically verified/);
  });

  it("searches only releases carried by a verified snapshot", async () => {
    const { snapshot } = await createSignedSnapshotFixture();
    const catalog = createAuoraCatalogV2(snapshot);
    expect(catalog.size).toBe(1);
    expect(catalog.search({ text: "signal" }).hits[0]?.refString).toBe("auora/signal-field@1.2.3");
    expect(catalog.get("auora/signal-field@1.2.3")?.status).toBe("verified");
    expect(catalog.resolve("auora/signal-field@stable")?.ref.version).toBe("1.2.3");
    expect(catalog.planDelivery("auora/signal-field@stable", "shadcn")).toMatchObject({
      variant: { kind: "shadcn" },
      sourceDigest: expect.stringMatching(/^sha256:/),
    });
  });
});

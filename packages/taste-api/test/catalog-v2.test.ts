import { createAuoraCatalogV2 } from "@auora/sdk/v2-node";
import { describe, expect, it } from "vitest";
import { createSignedSnapshotFixture } from "../../../test-support/v2-snapshot.js";
import { createAuoraCatalogApiV2 } from "../src/catalog-v2.js";

describe("V2 catalog Fetch adapter", () => {
  it("serves search and exact releases from an injected trusted catalog", async () => {
    const { snapshot } = await createSignedSnapshotFixture();
    const api = createAuoraCatalogApiV2({
      catalog: createAuoraCatalogV2(snapshot),
      requestIdFactory: () => "request-v2",
    });

    const search = await api.handle(new Request("https://auora.test/v2/catalog?text=signal"));
    expect(search.status).toBe(200);
    expect(await search.json()).toMatchObject({
      ok: true,
      requestId: "request-v2",
      data: { total: 1, hits: [{ refString: "auora/signal-field@1.2.3" }] },
    });

    const release = await api.handle(new Request("https://auora.test/v2/releases/auora/signal-field/1.2.3"));
    expect(release.status).toBe(200);
    expect(release.headers.get("cache-control")).toContain("immutable");
    expect(release.headers.get("etag")).toMatch(/^"[a-f0-9]{64}"$/);
    expect(await release.json()).toMatchObject({ ok: true, data: { status: "verified" } });

    const alias = await api.handle(new Request("https://auora.test/v2/artifacts/auora/signal-field?channel=stable"));
    expect(alias.status).toBe(200);
    expect(await alias.json()).toMatchObject({ ok: true, data: { ref: { version: "1.2.3" } } });

    const deliveries = await api.handle(new Request("https://auora.test/v2/releases/auora/signal-field/1.2.3/deliveries"));
    expect(await deliveries.json()).toMatchObject({ ok: true, data: { variants: [{ id: "shadcn" }] } });

    const validated = await api.handle(new Request("https://auora.test/v2/design/validate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        schemaVersion: "2.0",
        id: "api-brief",
        family: "sections",
        kind: "proof-section",
        name: "Proof section",
        objective: "Bind a product claim to evidence that a reviewer can inspect.",
        audience: ["product reviewers"],
        contentRequirements: ["Claim", "Evidence"],
        constraints: ["No external assets"],
        targetPlatforms: ["web"],
        assetPolicy: "no-external-assets",
      }),
    }));
    expect(validated.status).toBe(200);
    expect(await validated.json()).toMatchObject({ ok: true, data: { id: "api-brief" } });
  });

  it("is read-only and fails closed when no trusted snapshot is injected", async () => {
    const api = createAuoraCatalogApiV2({ requestIdFactory: () => "request-v2" });
    const missing = await api.handle(new Request("https://auora.test/v2/releases/auora/signal-field/1.2.3"));
    expect(missing.status).toBe(404);
    const write = await api.handle(new Request("https://auora.test/v2/catalog", { method: "POST" }));
    expect(write.status).toBe(405);
  });
});

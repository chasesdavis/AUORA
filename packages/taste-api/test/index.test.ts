import { describe, expect, it, vi } from "vitest";
import { createAuoraApi, createAuoraService, type AuoraService } from "../src/index.js";

const brief = {
  schemaVersion: "1.0" as const,
  id: "api-evidence-page",
  artifact: "landing-page" as const,
  name: "Evidence Page",
  objective: "Explain how an artifact earns release confidence",
  primaryAction: "Read the evidence",
  audience: ["design engineers"],
  content: {
    headline: "A release is a chain of evidence.",
    summary: "Compile one traceable landing-page design contract.",
    blocks: [],
    callsToAction: ["Read the evidence"],
  },
  brand: { voice: ["precise"], colors: ["ink", "paper", "signal-white"], typeNotes: [] },
  requirements: {
    responsive: true,
    accessibility: true,
    reducedMotion: true,
    breakpoints: ["sm", "lg"],
    states: ["default", "hover", "focus-visible", "loading", "empty", "error"],
  },
  mustInclude: [],
  avoid: ["copied product names"],
  assetPolicy: "no-external-assets" as const,
};

describe("createAuoraService", () => {
  it("lists and filters defensive public artifact records", async () => {
    const service = createAuoraService();
    const all = await service.listArtifacts();
    expect(all.total).toBeGreaterThanOrEqual(10);
    const components = await service.listArtifacts({ family: "Components", q: "evidence" });
    expect(components.items.every(({ family }) => family === "Components")).toBe(true);
    const tagged = await service.listArtifacts({ maturity: "preview", tags: ["React"], limit: 1, offset: 1 });
    expect(tagged.items).toHaveLength(1);
    expect(tagged.items[0]?.tags).toContain("React");
    expect(tagged.total).toBeGreaterThan(1);
    expect((await service.listArtifacts({ maturity: "ready" })).total).toBe(0);
    expect((await service.listArtifacts({ maturity: "lab" })).total).toBe(16);
    components.items[0]?.tags.push("mutated");
    expect((await service.listArtifacts({ q: "mutated" })).items).toEqual([]);

    const motionPreviews = await service.listArtifacts({ family: "Motion", maturity: "preview" });
    expect(motionPreviews.items.length).toBeGreaterThan(0);
    expect(motionPreviews.items.every(({ family, maturity }) => family === "Motion" && maturity === "preview")).toBe(true);
  });

  it("compiles deterministically and evaluates without inventing release evidence", async () => {
    const service = createAuoraService();
    const first = await service.compileDesign({ brief, policy: { variationKey: "api-test" } });
    const second = await service.compileDesign({ brief, policy: { variationKey: "api-test" } });
    expect(first).toEqual(second);
    const forged = await service.compileDesign({
      brief,
      options: { compilerVersion: "caller-controlled-version" } as never,
    });
    expect(forged.artifact.metadata.compilerVersion).toBe(first.artifact.metadata.compilerVersion);
    expect(forged.artifact.metadata.compilerVersion).not.toBe("caller-controlled-version");
    const evaluation = await service.evaluateDesign(first);
    expect(evaluation.draftReady).toBe(true);
    expect(evaluation.quality.publishable).toBe(false);
    expect(evaluation.originality.issues.map(({ code }) => code)).toEqual(
      expect.arrayContaining(["missing-text-evidence", "missing-visual-evidence", "missing-provenance"]),
    );
  });

  it("uses typed not-found and validation errors", async () => {
    const service = createAuoraService();
    await expect(service.getArtifact("does-not-exist")).rejects.toThrow(/not found/i);
    await expect(service.compileDesign({ brief: { id: "incomplete" } as never })).rejects.toThrow(
      /does not match the AUORA contract/i,
    );
  });
});

describe("createAuoraApi", () => {
  const requestIdFactory = () => "request-test-001";

  it("serves list, detail, compile, and evaluate envelopes", async () => {
    const api = createAuoraApi({ requestIdFactory });
    const list = await api.handle(new Request("https://auora.local/v1/artifacts?limit=2"));
    expect(list.status).toBe(200);
    await expect(list.json()).resolves.toMatchObject({ ok: true, requestId: "request-test-001", data: { limit: 2 } });

    const detail = await api.handle(new Request("https://auora.local/v1/artifacts/signal-table"));
    await expect(detail.json()).resolves.toMatchObject({ ok: true, data: { slug: "signal-table" } });

    const compile = await api.handle(new Request("https://auora.local/v1/design/compile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ brief, policy: { variationKey: "fetch-test" } }),
    }));
    const compiled = (await compile.json()) as { data: unknown; ok: boolean };
    expect(compiled.ok).toBe(true);

    const evaluate = await api.handle(new Request("https://auora.local/v1/design/evaluate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(compiled.data),
    }));
    await expect(evaluate.json()).resolves.toMatchObject({
      ok: true,
      data: { quality: { publishable: false } },
    });
  });

  it("never turns caller-asserted evidence into API publication authority", async () => {
    const api = createAuoraApi({ requestIdFactory });
    const compile = await api.handle(new Request("https://auora.local/v1/design/compile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ brief, policy: { variationKey: "api-untrusted-evidence" } }),
    }));
    const compiled = (await compile.json()) as { data: Record<string, unknown> };
    const evaluate = await api.handle(new Request("https://auora.local/v1/design/evaluate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...compiled.data,
        originality: {
          text: { status: "measured", maxSimilarity: 0, method: "caller assertion", evidenceId: "x" },
          visual: { status: "measured", maxSimilarity: 0, method: "caller assertion", evidenceId: "x" },
          provenance: { status: "verified", complete: true, evidenceId: "x" },
        },
      }),
    }));

    await expect(evaluate.json()).resolves.toMatchObject({
      ok: true,
      data: { quality: { publishable: false } },
    });
  });

  it("enforces bearer auth without leaking route behavior", async () => {
    const api = createAuoraApi({
      authorize: (request) => request.headers.get("authorization") === "Bearer test-token-with-32-characters-long",
      requestIdFactory,
    });
    const denied = await api.handle(new Request("https://auora.local/v1/artifacts"));
    expect(denied.status).toBe(401);
    await expect(denied.json()).resolves.toEqual({
      ok: false,
      error: {
        code: "unauthorized",
        message: "Authentication is required.",
        requestId: "request-test-001",
      },
    });
  });

  it("supports a custom base path, response headers, and forbidden authorization", async () => {
    const api = createAuoraApi({
      basePath: "/design/v1",
      responseHeaders: { "cache-control": "no-store" },
      authorize: () => ({ authorized: false, status: 403 }),
      requestIdFactory,
    });
    const forbidden = await api.handle(new Request("https://auora.local/design/v1/artifacts"));
    expect(forbidden.status).toBe(403);
    expect(forbidden.headers.get("cache-control")).toBe("no-store");
    await expect(forbidden.json()).resolves.toMatchObject({ error: { code: "forbidden" } });
  });

  it("rejects oversized, malformed, and mistyped bodies", async () => {
    const api = createAuoraApi({ maxBodyBytes: 32, requestIdFactory });
    const oversized = await api.handle(new Request("https://auora.local/v1/design/compile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ brief }),
    }));
    expect(oversized.status).toBe(413);

    const normalApi = createAuoraApi({ requestIdFactory });
    const malformed = await normalApi.handle(new Request("https://auora.local/v1/design/compile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{bad",
    }));
    expect(malformed.status).toBe(400);

    const unsupported = await normalApi.handle(new Request("https://auora.local/v1/design/compile", {
      method: "POST",
      body: "{}",
    }));
    expect(unsupported.status).toBe(415);
  });

  it("returns stable validation, method, not-found, and internal error envelopes", async () => {
    const api = createAuoraApi({ requestIdFactory });
    const invalid = await api.handle(new Request("https://auora.local/v1/design/compile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ brief: { id: "only-an-id" } }),
    }));
    const invalidBody = (await invalid.json()) as { error: { issues?: unknown[] } };
    expect(invalid.status).toBe(422);
    expect(invalidBody.error.issues?.length).toBeGreaterThan(0);

    const wrongMethod = await api.handle(new Request("https://auora.local/v1/artifacts", { method: "POST" }));
    expect(wrongMethod.status).toBe(405);
    expect(wrongMethod.headers.get("allow")).toBe("GET");

    const missing = await api.handle(new Request("https://auora.local/nope"));
    expect(missing.status).toBe(404);

    const onError = vi.fn();
    const throwingService = {
      ...createAuoraService(),
      listArtifacts: async () => { throw new Error("secret internals"); },
    } satisfies AuoraService;
    const guarded = createAuoraApi({ service: throwingService, requestIdFactory, onError });
    const failure = await guarded.handle(new Request("https://auora.local/v1/artifacts"));
    expect(failure.status).toBe(500);
    expect(await failure.text()).not.toContain("secret internals");
    expect(onError).toHaveBeenCalledOnce();
  });
});

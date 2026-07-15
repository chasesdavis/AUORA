import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { createAuoraCatalogV2 } from "@auora/sdk/v2-node";
import { createAuoraCatalogServiceV2 } from "@auora/taste-api/catalog-node";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createSignedSnapshotFixture } from "../../../test-support/v2-snapshot.js";
import {
  AUORA_ARTIFACTS_RESOURCE,
  AUORA_ARTIFACT_RESOURCE_TEMPLATE,
  AUORA_TOOL_NAMES,
  AUORA_V2_CATALOG_RESOURCE,
  AUORA_V2_RELEASE_RESOURCE_TEMPLATE,
  createAuoraMcpServer,
} from "../src/index.js";

const brief = {
  id: "mcp-section",
  artifact: "section",
  name: "Evidence handoff",
  objective: "Show the evidence required for a safe handoff",
  primaryAction: "Review evidence",
  audience: ["design engineers"],
  content: { blocks: [], callsToAction: ["Review evidence"] },
  brand: { voice: ["precise"], colors: ["ink", "paper", "signal-white"], typeNotes: [] },
  mustInclude: [],
  avoid: [],
  assetPolicy: "no-external-assets",
};

const briefV2 = {
  schemaVersion: "2.0",
  id: "mcp-v2-brief",
  family: "components",
  kind: "action-control",
  name: "Evidence action",
  objective: "Create an action whose progress and recovery remain inspectable.",
  audience: ["design engineers"],
  primaryAction: "Run the evidence check",
  contentRequirements: ["Progress state", "Recovery guidance"],
  constraints: ["No external assets"],
  targetPlatforms: ["web"],
  assetPolicy: "no-external-assets",
};

describe("AUORA MCP server", () => {
  let client: Client;
  let server: ReturnType<typeof createAuoraMcpServer>;

  beforeEach(async () => {
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: "auora-test-client", version: "1.0.0" });
    const { snapshot } = await createSignedSnapshotFixture();
    server = createAuoraMcpServer({
      v2Service: createAuoraCatalogServiceV2({ catalog: createAuoraCatalogV2(snapshot) }),
    });
    await server.connect(serverTransport);
    await client.connect(clientTransport);
  });

  afterEach(async () => {
    await client.close();
    await server.close();
  });

  it("advertises the compatible V1 and verified V2 tools with read-only annotations", async () => {
    const result = await client.listTools();
    expect(result.tools.map(({ name }) => name)).toEqual(AUORA_TOOL_NAMES);
    expect(result.tools.every(({ annotations }) => annotations?.readOnlyHint === true)).toBe(true);
    expect(client.getServerVersion()).toMatchObject({ name: "auora-taste", version: "0.1.0" });
    expect(client.getInstructions()).not.toMatch(/hosted|private corpus/i);
  });

  it("searches, inspects, plans, and validates through the verified V2 plane", async () => {
    const search = await client.callTool({ name: "auora_v2_search_catalog", arguments: { text: "signal" } });
    expect(search.structuredContent).toMatchObject({ total: 1, hits: [{ refString: "auora/signal-field@1.2.3" }] });

    const release = await client.callTool({ name: "auora_v2_get_release", arguments: { ref: "auora/signal-field@1.2.3" } });
    expect(release.structuredContent).toMatchObject({ status: "verified" });

    const delivery = await client.callTool({ name: "auora_v2_plan_delivery", arguments: { ref: "auora/signal-field@1.2.3", deliveryId: "shadcn" } });
    expect(delivery.structuredContent).toMatchObject({ variant: { kind: "shadcn" } });

    const validated = await client.callTool({ name: "auora_v2_validate_design_brief", arguments: briefV2 });
    expect(validated.structuredContent).toMatchObject({ id: "mcp-v2-brief", schemaVersion: "2.0" });
  });

  it("lists, gets, compiles, and evaluates through MCP", async () => {
    const list = await client.callTool({ name: "auora_list_artifacts", arguments: { family: "Components", limit: 2 } });
    expect(list.isError).not.toBe(true);
    expect(list.structuredContent).toMatchObject({ limit: 2 });

    const get = await client.callTool({ name: "auora_get_artifact", arguments: { slug: "signal-table" } });
    expect(get.structuredContent).toMatchObject({ slug: "signal-table", license: "MIT" });

    const compile = await client.callTool({
      name: "auora_compile_design_brief",
      arguments: { brief, policy: { variationKey: "mcp-test" } },
    });
    expect(compile.isError).not.toBe(true);
    expect(compile.structuredContent).toMatchObject({ brief: { id: "mcp-section" }, artifact: { kind: "section" } });

    const evaluate = await client.callTool({
      name: "auora_evaluate_artifact",
      arguments: compile.structuredContent as Record<string, unknown> | undefined,
    });
    expect(evaluate.structuredContent).toMatchObject({ quality: { publishable: false } });
  });

  it("returns safe tool errors for invalid input", async () => {
    const result = await client.callTool({ name: "auora_get_artifact", arguments: { slug: "not-published" } });
    expect(result.isError).toBe(true);
    const content = result.content as unknown[];
    expect(content[0]).toMatchObject({ type: "text" });
    expect(JSON.stringify(content)).not.toContain("stack");

    const malformed = await client.callTool({ name: "auora_get_artifact", arguments: { slug: "Bad Slug" } });
    expect(malformed.isError).toBe(true);
    expect(JSON.stringify(malformed.content)).toContain("invalid_request");
  });

  it("never turns caller-asserted evidence into MCP publication authority", async () => {
    const compile = await client.callTool({
      name: "auora_compile_design_brief",
      arguments: { brief, policy: { variationKey: "mcp-untrusted-evidence" } },
    });
    const evaluate = await client.callTool({
      name: "auora_evaluate_artifact",
      arguments: {
        ...(compile.structuredContent as Record<string, unknown>),
        originality: {
          text: { status: "measured", maxSimilarity: 0, method: "caller assertion", evidenceId: "x" },
          visual: { status: "measured", maxSimilarity: 0, method: "caller assertion", evidenceId: "x" },
          provenance: { status: "verified", complete: true, evidenceId: "x" },
        },
      },
    });

    expect(evaluate.structuredContent).toMatchObject({ quality: { publishable: false } });
  });

  it("publishes the catalog resource and artifact template", async () => {
    const resources = await client.listResources();
    expect(resources.resources).toContainEqual(expect.objectContaining({ uri: AUORA_ARTIFACTS_RESOURCE }));
    expect(resources.resources).toContainEqual(expect.objectContaining({ uri: AUORA_V2_CATALOG_RESOURCE }));

    const templates = await client.listResourceTemplates();
    expect(templates.resourceTemplates).toContainEqual(
      expect.objectContaining({ uriTemplate: AUORA_ARTIFACT_RESOURCE_TEMPLATE }),
    );
    expect(templates.resourceTemplates).toContainEqual(
      expect.objectContaining({ uriTemplate: AUORA_V2_RELEASE_RESOURCE_TEMPLATE }),
    );

    const catalog = await client.readResource({ uri: AUORA_ARTIFACTS_RESOURCE });
    expect(catalog.contents[0]).toMatchObject({ mimeType: "application/json" });

    const artifact = await client.readResource({ uri: "auora://artifacts/signal-table" });
    expect(JSON.parse((artifact.contents[0] as { text: string }).text)).toMatchObject({ slug: "signal-table" });

    const v2Catalog = await client.readResource({ uri: AUORA_V2_CATALOG_RESOURCE });
    expect(JSON.parse((v2Catalog.contents[0] as { text: string }).text)).toMatchObject({ total: 1 });
    const v2Release = await client.readResource({ uri: "auora://v2/releases/auora/signal-field/1.2.3" });
    expect(JSON.parse((v2Release.contents[0] as { text: string }).text)).toMatchObject({ status: "verified" });

    await expect(client.readResource({ uri: "auora://private-corpus" })).rejects.toThrow();
  });
});

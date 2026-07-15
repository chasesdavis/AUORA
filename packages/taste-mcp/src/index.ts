import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  ListResourcesRequestSchema,
  ListResourceTemplatesRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ReadResourceRequestSchema,
  type Tool,
} from "@modelcontextprotocol/sdk/types.js";
import {
  AuoraError,
  CompileDesignInputSchema,
  EvaluateDesignInputSchema,
  ListArtifactsInputSchema,
  createAuoraService,
  invalidRequest,
  type AuoraService,
} from "@auora/taste-api";
import {
  createAuoraCatalogServiceV2,
  type AuoraCatalogServiceV2,
} from "@auora/taste-api/catalog-node";
import { DesignBriefV2Schema } from "@auora/catalog-contracts";
import { CatalogSearchQuerySchema } from "@auora/catalog-index";
import { ZodError, z } from "zod";

export const AUORA_MCP_VERSION = "0.1.0";
export const AUORA_ARTIFACTS_RESOURCE = "auora://artifacts";
export const AUORA_ARTIFACT_RESOURCE_TEMPLATE = "auora://artifacts/{slug}";
export const AUORA_V2_CATALOG_RESOURCE = "auora://v2/catalog";
export const AUORA_V2_RELEASE_RESOURCE_TEMPLATE = "auora://v2/releases/{namespace}/{slug}/{version}";

export const AUORA_TOOL_NAMES = [
  "auora_list_artifacts",
  "auora_get_artifact",
  "auora_compile_design_brief",
  "auora_evaluate_artifact",
  "auora_v2_search_catalog",
  "auora_v2_get_release",
  "auora_v2_plan_delivery",
  "auora_v2_validate_design_brief",
] as const;

const GetArtifactInputSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
});
const V2ReleaseInputSchema = z.strictObject({
  ref: z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+@(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/),
});
const V2DeliveryInputSchema = V2ReleaseInputSchema.extend({
  deliveryId: z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/),
});

function inputSchema(schema: z.ZodType): Tool["inputSchema"] {
  return z.toJSONSchema(schema) as Tool["inputSchema"];
}

const toolAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

export const AUORA_TOOLS: Tool[] = [
  {
    name: "auora_list_artifacts",
    title: "List AUORA artifacts",
    description: "List legacy AUORA preview records across components, sections, templates, mobile flows, backgrounds, and agent kits.",
    inputSchema: inputSchema(ListArtifactsInputSchema),
    annotations: toolAnnotations,
  },
  {
    name: "auora_get_artifact",
    title: "Get an AUORA artifact",
    description: "Get one legacy AUORA preview record by its stable slug.",
    inputSchema: inputSchema(GetArtifactInputSchema),
    annotations: toolAnnotations,
  },
  {
    name: "auora_compile_design_brief",
    title: "Compile an AUORA design brief",
    description: "Normalize a DesignBrief, plan a deterministic DesignIntent, and compile an implementation prompt or background specification.",
    inputSchema: inputSchema(CompileDesignInputSchema),
    annotations: toolAnnotations,
  },
  {
    name: "auora_evaluate_artifact",
    title: "Evaluate an AUORA artifact",
    description: "Evaluate a linked brief, intent, and compiled artifact. Measured originality and provenance evidence must be supplied by the caller; missing evidence remains blocking.",
    inputSchema: inputSchema(EvaluateDesignInputSchema),
    annotations: toolAnnotations,
  },
  {
    name: "auora_v2_search_catalog",
    title: "Search the verified AUORA V2 catalog",
    description: "Search only releases loaded from a cryptographically verified V2 catalog snapshot.",
    inputSchema: inputSchema(CatalogSearchQuerySchema),
    annotations: toolAnnotations,
  },
  {
    name: "auora_v2_get_release",
    title: "Inspect an immutable AUORA V2 release",
    description: "Read one exact, signed V2 release by namespace/slug@version.",
    inputSchema: inputSchema(V2ReleaseInputSchema),
    annotations: toolAnnotations,
  },
  {
    name: "auora_v2_plan_delivery",
    title: "Plan an AUORA V2 delivery",
    description: "Return a read-only delivery plan for an exact signed release; this tool never writes or installs files.",
    inputSchema: inputSchema(V2DeliveryInputSchema),
    annotations: toolAnnotations,
  },
  {
    name: "auora_v2_validate_design_brief",
    title: "Validate an AUORA V2 design brief",
    description: "Validate a provider-neutral V2 design brief without compiling, signing, or publishing it.",
    inputSchema: inputSchema(DesignBriefV2Schema),
    annotations: toolAnnotations,
  },
];

function jsonRecord(value: unknown): Record<string, unknown> {
  return JSON.parse(JSON.stringify(value)) as Record<string, unknown>;
}

function toolSuccess(value: unknown) {
  const structuredContent = jsonRecord(value);
  return {
    content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }],
    structuredContent,
  };
}

function toolFailure(error: unknown) {
  const normalized = error instanceof ZodError ? invalidRequest(error) : error;
  const safe = normalized instanceof AuoraError
    ? { code: normalized.code, message: normalized.message, ...(normalized.issues ? { issues: normalized.issues } : {}) }
    : { code: "internal_error", message: "The AUORA operation could not be completed." };
  return {
    isError: true,
    content: [{ type: "text" as const, text: JSON.stringify({ error: safe }, null, 2) }],
  };
}

function parseArtifactUri(uri: string): string | null {
  if (!uri.startsWith(`${AUORA_ARTIFACTS_RESOURCE}/`)) return null;
  try {
    const slug = decodeURIComponent(uri.slice(`${AUORA_ARTIFACTS_RESOURCE}/`.length));
    return /^[a-z0-9-]+$/.test(slug) ? slug : null;
  } catch {
    return null;
  }
}

async function listCompleteCatalog(service: AuoraService) {
  const items: Awaited<ReturnType<AuoraService["listArtifacts"]>>["items"] = [];
  let offset = 0;
  let total = Number.POSITIVE_INFINITY;
  while (offset < total) {
    const page = await service.listArtifacts({ limit: 100, offset });
    total = page.total;
    items.push(...page.items);
    if (page.items.length === 0) break;
    offset += page.items.length;
  }
  return { items, total: Number.isFinite(total) ? total : items.length, limit: items.length, offset: 0 };
}

export interface AuoraMcpOptions {
  service?: AuoraService;
  v2Service?: AuoraCatalogServiceV2;
}

export function createAuoraMcpServer(options: AuoraMcpOptions = {}): Server {
  const service = options.service ?? createAuoraService();
  const v2Service = options.v2Service ?? createAuoraCatalogServiceV2();
  const server = new Server(
    { name: "auora-taste", version: AUORA_MCP_VERSION },
    {
      capabilities: { tools: {}, resources: {} },
      instructions: "Use V1 tools to inspect legacy preview records or evaluate deterministic contracts. Use V2 tools only for cryptographically verified releases. Treat publishable=false and missing evidence as real blockers.",
    },
  );

  server.setRequestHandler(ListToolsRequestSchema, () => ({ tools: AUORA_TOOLS }));

  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    try {
      switch (params.name) {
        case "auora_list_artifacts":
          return toolSuccess(await service.listArtifacts((params.arguments ?? {}) as never));
        case "auora_get_artifact": {
          const { slug } = GetArtifactInputSchema.parse(params.arguments ?? {});
          return toolSuccess(await service.getArtifact(slug));
        }
        case "auora_compile_design_brief":
          return toolSuccess(await service.compileDesign(params.arguments as never));
        case "auora_evaluate_artifact":
          return toolSuccess(await service.evaluateDesign(params.arguments as never));
        case "auora_v2_search_catalog":
          return toolSuccess(await v2Service.search(params.arguments as never));
        case "auora_v2_get_release": {
          const { ref } = V2ReleaseInputSchema.parse(params.arguments ?? {});
          return toolSuccess(await v2Service.get(ref));
        }
        case "auora_v2_plan_delivery": {
          const { ref, deliveryId } = V2DeliveryInputSchema.parse(params.arguments ?? {});
          return toolSuccess(await v2Service.planDelivery(ref, deliveryId));
        }
        case "auora_v2_validate_design_brief":
          return toolSuccess(await v2Service.validateDesignBrief(params.arguments ?? {}));
        default:
          throw new McpError(ErrorCode.MethodNotFound, `Unknown AUORA tool: ${params.name}`);
      }
    } catch (error) {
      if (error instanceof McpError) throw error;
      return toolFailure(error);
    }
  });

  server.setRequestHandler(ListResourcesRequestSchema, () => ({
    resources: [
      {
        uri: AUORA_ARTIFACTS_RESOURCE,
        name: "AUORA artifact catalog",
        title: "Legacy preview catalog",
        description: "The current presentation-only V1 preview records across all library families.",
        mimeType: "application/json",
      },
      {
        uri: AUORA_V2_CATALOG_RESOURCE,
        name: "AUORA V2 catalog",
        title: "Cryptographically verified release catalog",
        description: "The releases available from the injected signed V2 catalog snapshot.",
        mimeType: "application/json",
      },
    ],
  }));

  server.setRequestHandler(ListResourceTemplatesRequestSchema, () => ({
    resourceTemplates: [
      {
        uriTemplate: AUORA_ARTIFACT_RESOURCE_TEMPLATE,
        name: "AUORA artifact manifest",
        title: "Artifact manifest by slug",
        description: "A legacy preview record's metadata, delivery declaration, state notes, and accessibility notes.",
        mimeType: "application/json",
      },
      {
        uriTemplate: AUORA_V2_RELEASE_RESOURCE_TEMPLATE,
        name: "AUORA V2 release",
        title: "Signed release by immutable reference",
        description: "A cryptographically verified V2 release manifest by namespace, slug, and exact version.",
        mimeType: "application/json",
      },
    ],
  }));

  server.setRequestHandler(ReadResourceRequestSchema, async ({ params }) => {
    if (params.uri === AUORA_ARTIFACTS_RESOURCE) {
      return {
        contents: [{
          uri: params.uri,
          mimeType: "application/json",
          text: JSON.stringify(await listCompleteCatalog(service), null, 2),
        }],
      };
    }

    if (params.uri === AUORA_V2_CATALOG_RESOURCE) {
      return {
        contents: [{
          uri: params.uri,
          mimeType: "application/json",
          text: JSON.stringify(await v2Service.search({ limit: 100, offset: 0 }), null, 2),
        }],
      };
    }

    const v2Match = /^auora:\/\/v2\/releases\/([^/]+)\/([^/]+)\/([^/]+)$/u.exec(params.uri);
    if (v2Match) {
      try {
        const ref = `${decodeURIComponent(v2Match[1]!)}\/${decodeURIComponent(v2Match[2]!)}@${decodeURIComponent(v2Match[3]!)}`;
        return {
          contents: [{
            uri: params.uri,
            mimeType: "application/json",
            text: JSON.stringify(await v2Service.get(ref), null, 2),
          }],
        };
      } catch (error) {
        if (error instanceof AuoraError) throw new McpError(error.code === "not_found" ? ErrorCode.InvalidParams : ErrorCode.InternalError, error.message);
        throw new McpError(ErrorCode.InvalidParams, "The V2 release resource reference is invalid.");
      }
    }

    const slug = parseArtifactUri(params.uri);
    if (!slug) throw new McpError(ErrorCode.InvalidParams, `Unsupported AUORA resource URI: ${params.uri}`);
    try {
      return {
        contents: [{
          uri: params.uri,
          mimeType: "application/json",
          text: JSON.stringify(await service.getArtifact(slug), null, 2),
        }],
      };
    } catch (error) {
      if (error instanceof AuoraError) {
        throw new McpError(error.code === "not_found" ? ErrorCode.InvalidParams : ErrorCode.InternalError, error.message);
      }
      throw new McpError(ErrorCode.InternalError, "The AUORA resource could not be read.");
    }
  });

  return server;
}

export async function runAuoraMcpStdio(options: AuoraMcpOptions = {}): Promise<Server> {
  const server = createAuoraMcpServer(options);
  await server.connect(new StdioServerTransport());
  return server;
}

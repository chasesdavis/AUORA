import {
  createAuoraCatalogV2,
  type AuoraCatalogV2,
  type CatalogSearchQuery,
  type CatalogSearchResult,
  type DeliveryPlanV2,
  type VerifiedReleaseManifestV2,
} from "@auora/sdk/v2-node";
import { DesignBriefV2Schema, stableSerialize, type DesignBriefV2 } from "@auora/catalog-contracts";
import { sha256Digest } from "@auora/release-engine";
import { ZodError } from "zod";
import { AuoraApiError, invalidRequest } from "./errors.js";

export interface AuoraCatalogServiceV2 {
  search(input?: CatalogSearchQuery): Promise<CatalogSearchResult>;
  get(ref: string): Promise<VerifiedReleaseManifestV2>;
  resolve(refOrAlias: string): Promise<VerifiedReleaseManifestV2>;
  planDelivery(refOrAlias: string, deliveryId: string): Promise<DeliveryPlanV2>;
  validateDesignBrief(input: unknown): Promise<DesignBriefV2>;
}

export interface AuoraCatalogServiceV2Options {
  catalog?: AuoraCatalogV2;
}

export function createAuoraCatalogServiceV2(
  options: AuoraCatalogServiceV2Options = {},
): AuoraCatalogServiceV2 {
  const catalog = options.catalog ?? createAuoraCatalogV2();
  return Object.freeze({
    async search(input: CatalogSearchQuery = {}): Promise<CatalogSearchResult> {
      try {
        return catalog.search(input);
      } catch (error) {
        if (error instanceof ZodError) throw invalidRequest(error);
        throw error;
      }
    },
    async get(ref: string): Promise<VerifiedReleaseManifestV2> {
      try {
        const release = catalog.get(ref);
        if (!release) throw new AuoraApiError("not_found", `Verified release “${ref}” was not found.`, 404);
        return release;
      } catch (error) {
        if (error instanceof AuoraApiError) throw error;
        if (error instanceof ZodError) throw invalidRequest(error);
        throw new AuoraApiError("invalid_request", "Release references use namespace/slug@exact-semver.", 422, { cause: error });
      }
    },
    async resolve(refOrAlias: string): Promise<VerifiedReleaseManifestV2> {
      const release = catalog.resolve(refOrAlias);
      if (!release) throw new AuoraApiError("not_found", `Verified release or alias “${refOrAlias}” was not found.`, 404);
      return release;
    },
    async planDelivery(refOrAlias: string, deliveryId: string): Promise<DeliveryPlanV2> {
      const plan = catalog.planDelivery(refOrAlias, deliveryId);
      if (!plan) throw new AuoraApiError("not_found", `Delivery “${deliveryId}” was not found for “${refOrAlias}”.`, 404);
      return plan;
    },
    async validateDesignBrief(input: unknown): Promise<DesignBriefV2> {
      try {
        return DesignBriefV2Schema.parse(input);
      } catch (error) {
        if (error instanceof ZodError) throw invalidRequest(error);
        throw error;
      }
    },
  });
}

export interface AuoraCatalogApiV2Options extends AuoraCatalogServiceV2Options {
  service?: AuoraCatalogServiceV2;
  basePath?: string;
  authorize?: (request: Request) => boolean | Promise<boolean>;
  requestIdFactory?: () => string;
  responseHeaders?: HeadersInit;
  onError?: (error: unknown, request: Request, requestId: string) => void;
}

export interface AuoraCatalogApiV2 {
  service: AuoraCatalogServiceV2;
  handle(request: Request): Promise<Response>;
}

function normalizeBasePath(value: string): string {
  const path = `${value.startsWith("/") ? "" : "/"}${value}`.replace(/\/+$/u, "");
  if (!path || path === "/") throw new TypeError("basePath must identify a non-root path.");
  return path;
}

function headers(requestId: string, defaults: HeadersInit): Headers {
  const result = new Headers(defaults);
  result.set("content-type", "application/json; charset=utf-8");
  result.set("x-request-id", requestId);
  result.set("x-content-type-options", "nosniff");
  return result;
}

function response(data: unknown, requestId: string, defaults: HeadersInit, status = 200, extras: HeadersInit = {}): Response {
  const responseHeaders = headers(requestId, defaults);
  new Headers(extras).forEach((value, name) => responseHeaders.set(name, value));
  return new Response(JSON.stringify({ ok: true, data, requestId }), {
    status,
    headers: responseHeaders,
  });
}

function errorResponse(error: AuoraApiError, requestId: string, defaults: HeadersInit): Response {
  return new Response(JSON.stringify({
    ok: false,
    error: {
      code: error.code,
      message: error.message,
      requestId,
      ...(error.issues ? { issues: error.issues } : {}),
    },
  }), {
    status: error.status,
    headers: headers(requestId, defaults),
  });
}

function normalizedError(error: unknown): AuoraApiError {
  if (error instanceof AuoraApiError) return error;
  if (error instanceof ZodError) return invalidRequest(error);
  return new AuoraApiError("internal_error", "The V2 catalog request could not be completed.", 500, { cause: error });
}

export function createAuoraCatalogApiV2(options: AuoraCatalogApiV2Options = {}): AuoraCatalogApiV2 {
  const service = options.service ?? createAuoraCatalogServiceV2(options);
  const basePath = normalizeBasePath(options.basePath ?? "/v2");
  const defaults = options.responseHeaders ?? {};

  const handle = async (request: Request): Promise<Response> => {
    const requestId = (options.requestIdFactory ?? (() => globalThis.crypto.randomUUID()))();
    try {
      if (options.authorize && !(await options.authorize(request))) {
        throw new AuoraApiError("unauthorized", "Authentication is required.", 401);
      }
      const url = new URL(request.url);
      if (url.pathname !== basePath && !url.pathname.startsWith(`${basePath}/`)) {
        throw new AuoraApiError("not_found", "Route not found.", 404);
      }
      const segments = url.pathname.slice(basePath.length).split("/").filter(Boolean).map(decodeURIComponent);

      if ((segments.length === 1 && segments[0] === "catalog") || (segments.length === 2 && segments[0] === "catalog" && segments[1] === "search")) {
        if (request.method !== "GET") throw new AuoraApiError("method_not_allowed", "Catalog search accepts GET requests.", 405);
        return response(await service.search({
          ...(url.searchParams.has("text") ? { text: url.searchParams.get("text") ?? "" } : {}),
          ...(url.searchParams.getAll("family").length ? { families: url.searchParams.getAll("family") as CatalogSearchQuery["families"] } : {}),
          ...(url.searchParams.getAll("platform").length ? { platforms: url.searchParams.getAll("platform") as CatalogSearchQuery["platforms"] } : {}),
          ...(url.searchParams.getAll("tag").length ? { tags: url.searchParams.getAll("tag") } : {}),
          ...(url.searchParams.has("limit") ? { limit: Number(url.searchParams.get("limit")) } : {}),
          ...(url.searchParams.has("offset") ? { offset: Number(url.searchParams.get("offset")) } : {}),
        }), requestId, defaults, 200, { "cache-control": "public, max-age=60" });
      }

      if (segments.length === 4 && segments[0] === "releases") {
        if (request.method !== "GET") throw new AuoraApiError("method_not_allowed", "Release inspection accepts GET requests.", 405);
        const [, namespace, slug, version] = segments;
        const release = await service.get(`${namespace}/${slug}@${version}`);
        return response(release, requestId, defaults, 200, {
          "cache-control": "public, max-age=31536000, immutable",
          etag: `"${sha256Digest(stableSerialize(release)).slice("sha256:".length)}"`,
        });
      }

      if (segments.length === 5 && segments[0] === "releases" && segments[4] === "deliveries") {
        if (request.method !== "GET") throw new AuoraApiError("method_not_allowed", "Delivery inspection accepts GET requests.", 405);
        const [, namespace, slug, version] = segments;
        const release = await service.get(`${namespace}/${slug}@${version}`);
        return response(release.delivery, requestId, defaults, 200, {
          "cache-control": "public, max-age=31536000, immutable",
          etag: `"${sha256Digest(stableSerialize(release.delivery)).slice("sha256:".length)}"`,
        });
      }

      if (segments.length === 3 && segments[0] === "artifacts") {
        if (request.method !== "GET") throw new AuoraApiError("method_not_allowed", "Artifact alias resolution accepts GET requests.", 405);
        const [, namespace, slug] = segments;
        const channel = url.searchParams.get("channel") ?? "stable";
        if (channel !== "stable" && channel !== "preview") throw new AuoraApiError("invalid_request", "Channel must be stable or preview.", 422);
        return response(await service.resolve(`${namespace}/${slug}@${channel}`), requestId, defaults, 200, {
          "cache-control": "public, max-age=60",
        });
      }

      if (segments.length === 2 && segments[0] === "design" && segments[1] === "validate") {
        if (request.method !== "POST") throw new AuoraApiError("method_not_allowed", "Design validation accepts POST requests.", 405);
        const contentType = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLowerCase();
        if (contentType !== "application/json") throw new AuoraApiError("unsupported_media_type", "Use Content-Type: application/json.", 415);
        const body = await request.text();
        if (new TextEncoder().encode(body).byteLength > 262_144) throw new AuoraApiError("payload_too_large", "V2 validation bodies are limited to 262144 bytes.", 413);
        let input: unknown;
        try {
          input = JSON.parse(body) as unknown;
        } catch (error) {
          throw new AuoraApiError("invalid_json", "The request body is not valid JSON.", 400, { cause: error });
        }
        return response(await service.validateDesignBrief(input), requestId, defaults);
      }

      throw new AuoraApiError("not_found", "Route not found.", 404);
    } catch (error) {
      const normalized = normalizedError(error);
      if (normalized.status >= 500) options.onError?.(error, request, requestId);
      return errorResponse(normalized, requestId, defaults);
    }
  };

  return Object.freeze({ service, handle });
}

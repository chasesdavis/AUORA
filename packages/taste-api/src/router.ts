import { ZodError } from "zod";
import { AuoraApiError, invalidRequest } from "./errors.js";
import type { AuoraService } from "./service.js";
import { createAuoraService } from "./service.js";
import type { AuoraIssue } from "./schemas.js";

const DEFAULT_BODY_LIMIT_BYTES = 1024 * 1024;

export interface AuoraAuthorizationContext {
  requestId: string;
  pathname: string;
  method: string;
}

export type AuoraAuthorizationResult =
  | boolean
  | { authorized: boolean; status?: 401 | 403 };

export interface AuoraApiOptions {
  basePath?: string;
  service?: AuoraService;
  authorize?: (
    request: Request,
    context: AuoraAuthorizationContext,
  ) => AuoraAuthorizationResult | Promise<AuoraAuthorizationResult>;
  requestIdFactory?: () => string;
  maxBodyBytes?: number;
  responseHeaders?: HeadersInit;
  onError?: (error: unknown, request: Request, requestId: string) => void;
}

export interface AuoraApi {
  service: AuoraService;
  handle(request: Request): Promise<Response>;
}

function normalizeBasePath(value: string): string {
  const withLeadingSlash = value.startsWith("/") ? value : `/${value}`;
  const normalized = withLeadingSlash.replace(/\/+$/u, "");
  if (!normalized || normalized === "/") throw new TypeError("basePath must identify a non-root path.");
  return normalized;
}

function responseHeaders(requestId: string, defaults: HeadersInit, extras: HeadersInit = {}): Headers {
  const result = new Headers(defaults);
  new Headers(extras).forEach((value, name) => result.set(name, value));
  result.set("content-type", "application/json; charset=utf-8");
  result.set("x-request-id", requestId);
  result.set("x-content-type-options", "nosniff");
  return result;
}

function success(data: unknown, requestId: string, defaults: HeadersInit, status = 200): Response {
  return new Response(JSON.stringify({ ok: true, data, requestId }), {
    status,
    headers: responseHeaders(requestId, defaults),
  });
}

function failure(
  error: AuoraApiError,
  requestId: string,
  defaults: HeadersInit,
  extraHeaders: HeadersInit = {},
): Response {
  const details: { code: string; message: string; requestId: string; issues?: AuoraIssue[] } = {
    code: error.code,
    message: error.message,
    requestId,
    ...(error.issues ? { issues: error.issues } : {}),
  };
  return new Response(JSON.stringify({ ok: false, error: details }), {
    status: error.status,
    headers: responseHeaders(requestId, defaults, extraHeaders),
  });
}

async function readJson(request: Request, limit: number): Promise<unknown> {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0]?.trim().toLocaleLowerCase();
  if (contentType !== "application/json") {
    throw new AuoraApiError("unsupported_media_type", "Use Content-Type: application/json.", 415);
  }

  const contentLength = request.headers.get("content-length");
  const declaredLength = contentLength === null ? null : Number(contentLength);
  if (declaredLength !== null && Number.isFinite(declaredLength) && declaredLength > limit) {
    throw new AuoraApiError("payload_too_large", `Request bodies are limited to ${limit} bytes.`, 413);
  }

  if (!request.body) throw new AuoraApiError("invalid_json", "A JSON request body is required.", 400);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > limit) {
      await reader.cancel();
      throw new AuoraApiError("payload_too_large", `Request bodies are limited to ${limit} bytes.`, 413);
    }
    chunks.push(value);
  }

  const bytes = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as unknown;
  } catch (error) {
    throw new AuoraApiError("invalid_json", "The request body is not valid JSON.", 400, { cause: error });
  }
}

function methodNotAllowed(methods: readonly string[]): never {
  throw new AuoraApiError("method_not_allowed", `Use ${methods.join(" or ")} for this route.`, 405, {
    details: { allow: [...methods] },
  });
}

function normalizeError(error: unknown): AuoraApiError {
  if (error instanceof AuoraApiError) return error;
  if (error instanceof ZodError) return invalidRequest(error);
  return new AuoraApiError("internal_error", "The request could not be completed.", 500, { cause: error });
}

function authorizationFailure(result: AuoraAuthorizationResult): AuoraApiError | null {
  const authorized = typeof result === "boolean" ? result : result.authorized;
  if (authorized) return null;
  const status = typeof result === "boolean" ? 401 : result.status ?? 401;
  return status === 403
    ? new AuoraApiError("forbidden", "This credential cannot perform the requested operation.", 403)
    : new AuoraApiError("unauthorized", "Authentication is required.", 401);
}

export function createAuoraApi(options: AuoraApiOptions = {}): AuoraApi {
  const service = options.service ?? createAuoraService();
  const maxBodyBytes = options.maxBodyBytes ?? DEFAULT_BODY_LIMIT_BYTES;
  const basePath = normalizeBasePath(options.basePath ?? "/v1");
  const defaultHeaders = options.responseHeaders ?? {};
  if (!Number.isSafeInteger(maxBodyBytes) || maxBodyBytes < 1) {
    throw new TypeError("maxBodyBytes must be a positive safe integer.");
  }

  const handle = async (request: Request): Promise<Response> => {
    const requestId = (options.requestIdFactory ?? (() => globalThis.crypto.randomUUID()))();
    try {
      const url = new URL(request.url);
      if (url.pathname !== basePath && !url.pathname.startsWith(`${basePath}/`)) {
        throw new AuoraApiError("not_found", "Route not found.", 404);
      }

      if (options.authorize) {
        const denied = authorizationFailure(await options.authorize(request, {
          requestId,
          pathname: url.pathname,
          method: request.method,
        }));
        if (denied) throw denied;
      }

      const relativePath = url.pathname.slice(basePath.length);
      const segments = relativePath.split("/").filter(Boolean);

      if (segments.length === 1 && segments[0] === "artifacts") {
        if (request.method !== "GET") methodNotAllowed(["GET"]);
        return success(
          await service.listArtifacts({
            ...(url.searchParams.has("family") ? { family: url.searchParams.get("family") ?? undefined } : {}),
            ...(url.searchParams.has("maturity") ? { maturity: url.searchParams.get("maturity") ?? undefined } : {}),
            ...(url.searchParams.getAll("tag").length ? { tags: url.searchParams.getAll("tag") } : {}),
            ...(url.searchParams.has("q") ? { q: url.searchParams.get("q") ?? undefined } : {}),
            ...(url.searchParams.has("limit") ? { limit: url.searchParams.get("limit") ?? undefined } : {}),
            ...(url.searchParams.has("offset") ? { offset: url.searchParams.get("offset") ?? undefined } : {}),
          } as never),
          requestId,
          defaultHeaders,
        );
      }

      if (segments.length === 2 && segments[0] === "artifacts") {
        if (request.method !== "GET") methodNotAllowed(["GET"]);
        return success(await service.getArtifact(segments[1]!), requestId, defaultHeaders);
      }

      if (segments.length === 2 && segments[0] === "design" && segments[1] === "compile") {
        if (request.method !== "POST") methodNotAllowed(["POST"]);
        return success(await service.compileDesign((await readJson(request, maxBodyBytes)) as never), requestId, defaultHeaders);
      }

      if (segments.length === 2 && segments[0] === "design" && segments[1] === "evaluate") {
        if (request.method !== "POST") methodNotAllowed(["POST"]);
        return success(await service.evaluateDesign((await readJson(request, maxBodyBytes)) as never), requestId, defaultHeaders);
      }

      throw new AuoraApiError("not_found", "Route not found.", 404);
    } catch (error) {
      const normalized = normalizeError(error);
      if (normalized.status >= 500) options.onError?.(error, request, requestId);
      const allow = normalized.code === "method_not_allowed"
        ? { allow: ((normalized.details?.allow as string[] | undefined) ?? []).join(", ") }
        : {};
      return failure(normalized, requestId, defaultHeaders, allow);
    }
  };

  return Object.freeze({ service, handle });
}

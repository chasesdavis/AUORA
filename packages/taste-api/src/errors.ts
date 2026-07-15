import { ZodError } from "zod";
import type { AuoraErrorCode, AuoraIssue } from "./schemas.js";

export class AuoraApiError extends Error {
  readonly code: AuoraErrorCode;
  readonly status: number;
  readonly issues: AuoraIssue[] | undefined;
  readonly details: Record<string, unknown> | undefined;

  constructor(
    code: AuoraErrorCode,
    message: string,
    status: number,
    options: { cause?: unknown; issues?: AuoraIssue[]; details?: Record<string, unknown> } = {},
  ) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    this.name = "AuoraApiError";
    this.code = code;
    this.status = status;
    this.issues = options.issues;
    this.details = options.details;
  }
}

export function zodIssues(error: ZodError): AuoraIssue[] {
  return error.issues.map((issue) => ({
    code: issue.code,
    message: issue.message,
    path: issue.path.map((part) => (typeof part === "symbol" ? String(part) : part)),
  }));
}

export function invalidRequest(error: ZodError): AuoraApiError {
  return new AuoraApiError("invalid_request", "The request does not match the AUORA contract.", 422, {
    cause: error,
    issues: zodIssues(error),
  });
}

export { AuoraApiError as AuoraError };

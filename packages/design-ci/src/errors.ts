export type DesignCiErrorCode =
  | "UNSUPPORTED_PROJECT"
  | "INVALID_CONFIG"
  | "INVALID_REPORT"
  | "INVALID_PATH"
  | "PATH_COLLISION"
  | "PATH_ESCAPE"
  | "SYMLINK_REJECTED"
  | "FILE_COLLISION"
  | "PREIMAGE_MISMATCH"
  | "POSTIMAGE_MISMATCH"
  | "TRANSACTION_EXISTS"
  | "TRANSACTION_FAILED"
  | "RECOVERY_REQUIRED";

const exitByCode: Record<DesignCiErrorCode, number> = {
  UNSUPPORTED_PROJECT: 2,
  INVALID_CONFIG: 2,
  INVALID_REPORT: 2,
  INVALID_PATH: 2,
  PATH_COLLISION: 4,
  PATH_ESCAPE: 4,
  SYMLINK_REJECTED: 4,
  FILE_COLLISION: 5,
  PREIMAGE_MISMATCH: 5,
  POSTIMAGE_MISMATCH: 6,
  TRANSACTION_EXISTS: 5,
  TRANSACTION_FAILED: 6,
  RECOVERY_REQUIRED: 6,
};

export class DesignCiError extends Error {
  readonly exitCode: number;
  readonly details: Readonly<Record<string, string>>;

  constructor(code: DesignCiErrorCode, message: string, details: Record<string, string> = {}) {
    super(message);
    this.name = "DesignCiError";
    this.code = code;
    this.exitCode = exitByCode[code];
    this.details = Object.freeze({ ...details });
  }

  readonly code: DesignCiErrorCode;
}

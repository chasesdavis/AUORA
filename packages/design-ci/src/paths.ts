import { lstat, realpath } from "node:fs/promises";
import path from "node:path";
import { DesignCiError } from "./errors.js";

const windowsReserved = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/iu;
const windowsInvalid = /[<>:"|?*]/u;

export function canonicalRelativePath(input: string): string {
  if (typeof input !== "string" || input.length === 0 || input.includes("\0")) {
    throw new DesignCiError("INVALID_PATH", "A destination path must be a non-empty string without NUL bytes.");
  }
  if (input !== input.normalize("NFC")) {
    throw new DesignCiError("INVALID_PATH", "A destination path must already use Unicode NFC normalization.", { path: input });
  }
  if (input.includes("\\") || path.posix.isAbsolute(input) || path.win32.isAbsolute(input)) {
    throw new DesignCiError("INVALID_PATH", "A destination path must be relative and use forward slashes.", { path: input });
  }

  const segments = input.split("/");
  for (const segment of segments) {
    if (!segment || segment === "." || segment === ".." || segment.trim() !== segment) {
      throw new DesignCiError("INVALID_PATH", "A destination path contains an empty, dot, traversal, or padded segment.", { path: input });
    }
    if (segment.endsWith(".") || segment.endsWith(" ") || windowsReserved.test(segment) || windowsInvalid.test(segment)) {
      throw new DesignCiError("INVALID_PATH", "A destination path contains a platform-reserved segment.", { path: input, segment });
    }
  }

  const normalized = path.posix.normalize(input);
  if (normalized !== input || normalized.startsWith("../")) {
    throw new DesignCiError("INVALID_PATH", "A destination path is not canonical.", { path: input });
  }
  if (normalized === ".auora/recovery" || normalized.startsWith(".auora/recovery/")) {
    throw new DesignCiError("INVALID_PATH", "Consumer writes may not target AUORA transaction recovery data.", { path: input });
  }
  return normalized;
}

export function assertNoCanonicalCollisions(paths: readonly string[]): string[] {
  const canonical = paths.map(canonicalRelativePath);
  const seen = new Map<string, string>();
  for (const value of canonical) {
    const collisionKey = value.normalize("NFC").toLocaleLowerCase("en-US");
    const previous = seen.get(collisionKey);
    if (previous) {
      throw new DesignCiError("PATH_COLLISION", "Destination paths collide after case and Unicode normalization.", {
        first: previous,
        second: value,
      });
    }
    seen.set(collisionKey, value);
  }
  return canonical;
}

async function optionalLstat(filePath: string) {
  try {
    return await lstat(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export async function safeDestination(root: string, relativePath: string): Promise<{ root: string; relativePath: string; absolutePath: string }> {
  const canonical = canonicalRelativePath(relativePath);
  const rootPath = await realpath(root);
  const absolutePath = path.resolve(rootPath, ...canonical.split("/"));
  if (absolutePath !== rootPath && !absolutePath.startsWith(`${rootPath}${path.sep}`)) {
    throw new DesignCiError("PATH_ESCAPE", "A destination resolves outside the consumer root.", { path: canonical });
  }

  const segments = canonical.split("/");
  let current = rootPath;
  for (const segment of segments) {
    current = path.join(current, segment);
    const stat = await optionalLstat(current);
    if (!stat) continue;
    if (stat.isSymbolicLink()) {
      throw new DesignCiError("SYMLINK_REJECTED", "A destination or one of its parents is a symbolic link.", { path: canonical });
    }
  }
  return { root: rootPath, relativePath: canonical, absolutePath };
}

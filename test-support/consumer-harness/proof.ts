import { realpathSync } from "node:fs";
import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { canonicalJson, prettyJson, sha256 } from "./canonical.js";
import { PUBLIC_RELEASE_CLAIM, TECHNICAL_PREVIEW_SCOPE } from "./constants.js";

export interface SanitizationContext {
  readonly workspaceRoot: string;
  readonly consumerRoots: readonly string[];
  readonly loopbackPorts?: readonly number[];
}

function replaceAllLiteral(value: string, target: string, replacement: string): string {
  return target ? value.split(target).join(replacement) : value;
}

function pathAliases(value: string): string[] {
  const resolved = path.resolve(value);
  const aliases = new Set([resolved]);
  for (const resolveRealPath of [
    (target: string) => realpathSync(target),
    (target: string) => realpathSync.native(target),
  ]) {
    try { aliases.add(resolveRealPath(resolved)); } catch { /* The declared logical path remains authoritative. */ }
  }
  return [...aliases];
}

export function sanitizeProofText(value: string, context: SanitizationContext): string {
  const replacements = [
    ...pathAliases(context.workspaceRoot).map((target) => ({ target, replacement: "<workspace>" })),
    ...context.consumerRoots.flatMap((root) => pathAliases(root).map((target) => ({ target, replacement: "<consumer>" }))),
  ].sort((left, right) => right.target.length - left.target.length || left.target.localeCompare(right.target));
  let sanitized = value;
  for (const { target, replacement } of replacements) sanitized = replaceAllLiteral(sanitized, target, replacement);
  for (const port of context.loopbackPorts ?? []) sanitized = sanitized.replaceAll(`127.0.0.1:${port}`, "127.0.0.1:<port>");
  if (/\/Users\/[A-Za-z0-9._-]+|\/home\/[A-Za-z0-9._-]+|[A-Za-z]:\\Users\\/u.test(sanitized)) {
    throw new Error("Sanitized proof still contains an absolute user-home path.");
  }
  const temporaryRoots = pathAliases(os.tmpdir());
  if (temporaryRoots.some((root) => sanitized === root || sanitized.includes(`${root}${path.sep}`))
    || /\/(?:private\/)?(?:var\/folders|tmp)\//u.test(sanitized)
    || /\/private<(?:consumer|workspace)>/u.test(sanitized)) {
    throw new Error("Sanitized proof still contains an absolute temporary path or a partially replaced native-path alias.");
  }
  if (/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/u.test(sanitized)) {
    throw new Error("Sanitized proof may not contain private key material.");
  }
  return sanitized;
}

export function sanitizeProofValue(value: unknown, context: SanitizationContext): unknown {
  if (typeof value === "string") return sanitizeProofText(value, context);
  if (Array.isArray(value)) return value.map((item) => sanitizeProofValue(item, context));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined)
      .map(([key, item]) => [key, sanitizeProofValue(item, context)]));
  }
  return value;
}

function safeProofPath(value: string): string {
  if (!value || path.isAbsolute(value) || value.includes("\\") || value.split("/").some((segment) => !segment || segment === "." || segment === "..")) {
    throw new Error(`Unsafe proof path: ${value}`);
  }
  return value;
}

async function directoryExists(value: string): Promise<boolean> {
  try {
    return (await stat(value)).isDirectory();
  } catch {
    return false;
  }
}

export interface ImmutableProofResult {
  readonly bundleDigest: string;
  readonly directory: string;
  readonly integrityPath: string;
  readonly files: readonly { path: string; digest: string; bytes: number }[];
}

export async function writeImmutableProofBundle(input: {
  root: string;
  files: Readonly<Record<string, string | Uint8Array>>;
  metadata: Readonly<Record<string, unknown>>;
}): Promise<ImmutableProofResult> {
  const fileRecords = Object.entries(input.files).map(([relativePath, bytes]) => {
    const proofPath = safeProofPath(relativePath);
    const buffer = typeof bytes === "string" ? new TextEncoder().encode(bytes) : new Uint8Array(bytes);
    return { path: proofPath, digest: sha256(buffer), bytes: buffer.byteLength, contents: buffer };
  }).sort((left, right) => left.path.localeCompare(right.path));
  if (new Set(fileRecords.map(({ path: filePath }) => filePath)).size !== fileRecords.length) throw new Error("Proof file paths must be unique.");
  const envelope = {
    schemaVersion: "auora.technical-preview-proof/1.0.0",
    scope: TECHNICAL_PREVIEW_SCOPE,
    publicReleaseClaim: PUBLIC_RELEASE_CLAIM,
    metadata: input.metadata,
    files: fileRecords.map(({ contents: _contents, ...record }) => record),
  };
  const bundleDigest = sha256(canonicalJson(envelope));
  const directory = path.join(input.root, bundleDigest.slice("sha256:".length));
  const integrity = { ...envelope, bundleDigest };
  const integrityText = prettyJson(integrity);
  if (await directoryExists(directory)) {
    const actual = await readFile(path.join(directory, "integrity.json"), "utf8");
    if (actual !== integrityText) throw new Error(`Immutable proof collision at ${bundleDigest}.`);
    return { bundleDigest, directory, integrityPath: path.join(directory, "integrity.json"), files: fileRecords.map(({ contents: _contents, ...record }) => record) };
  }
  await mkdir(input.root, { recursive: true });
  const temporary = path.join(input.root, `.tmp-${bundleDigest.slice(-24)}-${process.pid}`);
  await rm(temporary, { recursive: true, force: true });
  await mkdir(temporary, { recursive: true });
  try {
    for (const record of fileRecords) {
      const destination = path.join(temporary, record.path);
      await mkdir(path.dirname(destination), { recursive: true });
      await writeFile(destination, record.contents);
    }
    await writeFile(path.join(temporary, "integrity.json"), integrityText, { encoding: "utf8", mode: 0o644 });
    await rename(temporary, directory);
  } catch (error) {
    await rm(temporary, { recursive: true, force: true });
    throw error;
  }
  return { bundleDigest, directory, integrityPath: path.join(directory, "integrity.json"), files: fileRecords.map(({ contents: _contents, ...record }) => record) };
}

export async function validateImmutableProofBundle(directory: string): Promise<ImmutableProofResult> {
  const integrityPath = path.join(directory, "integrity.json");
  const integrity = JSON.parse(await readFile(integrityPath, "utf8")) as {
    schemaVersion: string;
    scope: string;
    publicReleaseClaim: boolean;
    metadata: unknown;
    bundleDigest: string;
    files: Array<{ path: string; digest: string; bytes: number }>;
  };
  if (integrity.schemaVersion !== "auora.technical-preview-proof/1.0.0" || integrity.scope !== TECHNICAL_PREVIEW_SCOPE || integrity.publicReleaseClaim !== false) {
    throw new Error("Proof bundle does not preserve the technical-preview release boundary.");
  }
  const files = [...integrity.files].sort((left, right) => left.path.localeCompare(right.path));
  for (const file of files) {
    const contents = await readFile(path.join(directory, safeProofPath(file.path)));
    if (contents.byteLength !== file.bytes || sha256(contents) !== file.digest) throw new Error(`Proof file integrity failed: ${file.path}`);
  }
  const envelope = {
    schemaVersion: integrity.schemaVersion,
    scope: integrity.scope,
    publicReleaseClaim: integrity.publicReleaseClaim,
    metadata: integrity.metadata,
    files,
  };
  if (sha256(canonicalJson(envelope)) !== integrity.bundleDigest) throw new Error("Proof bundle digest does not match its canonical envelope.");
  return { bundleDigest: integrity.bundleDigest, directory, integrityPath, files };
}

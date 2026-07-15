import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  AssertionPlanV1Schema,
  IntentContractV1Schema,
  ReleaseDesignCiAssertionPlanSidecarV1Schema,
  ReleaseDesignCiIntentSidecarV1Schema,
  artifactRefsEqual,
  formatArtifactRef,
  parseArtifactRefString,
  stableSerialize,
  type ReleaseDesignCiAssertionPlanSidecarV1,
  type ReleaseDesignCiIntentSidecarV1,
  type ReleaseDesignCiProfileV1,
  type VerifiedReleaseManifestV2,
} from "@auora/catalog-contracts";
import { VerifiedReleaseEnvelope, sha256Digest } from "@auora/release-engine";
import { DesignCiError } from "./errors.js";
import { canonicalRelativePath, safeDestination } from "./paths.js";
import { parseProjectConfig, type AuoraProjectConfigV1 } from "./project.js";
import {
  commitFileTransaction,
  prepareFileTransaction,
  type FileTransactionPlan,
  type FileTransactionResult,
} from "./transaction.js";

export const AUORA_INSTALL_LOCK_PATH = ".auora/lock.json" as const;

export interface ResolvedReleaseFile {
  path: string;
  bytes: string | Uint8Array;
}

export type SourceCopyDelivery = Extract<
  VerifiedReleaseManifestV2["delivery"]["variants"][number],
  { kind: "source-copy" }
>;

/** Resolves the signed delivery plus the two sidecars for one concrete profile. */
export type ReleaseByteResolver = (
  release: VerifiedReleaseManifestV2,
  delivery: SourceCopyDelivery,
  profile: ReleaseDesignCiProfileV1,
) => Promise<readonly ResolvedReleaseFile[]>;

export interface ExactSourceInstallInput {
  root: string;
  release: VerifiedReleaseEnvelope;
  projectConfig: AuoraProjectConfigV1;
  resolveBytes: ReleaseByteResolver;
  lockContext: {
    catalogGeneration: { id: string; digest: string };
    versions: {
      cli: string;
      contracts: string;
      evaluator: string;
      adapter: string;
      browser: string;
      browserRevision: string;
    };
  };
  transactionId?: string;
}

export interface InstallLockFile {
  sourcePath: string;
  targetPath: string;
  digest: string;
  bytes: number;
  mediaType: VerifiedReleaseManifestV2["delivery"]["files"][number]["mediaType"];
  role: VerifiedReleaseManifestV2["delivery"]["files"][number]["role"];
}

export interface ExactSourceInstallLock {
  schemaVersion: "auora.lock/1.0.0";
  catalogGeneration: { id: string; digest: string };
  artifactRef: string;
  sourceDigest: string;
  releaseManifestDigest: string;
  releasedAt: string;
  profile: Pick<ReleaseDesignCiProfileV1, "id" | "adapter" | "appRoot" | "artifactRoot" | "route">;
  delivery: {
    id: string;
    kind: "source-copy";
    targetRoot: string;
  };
  files: InstallLockFile[];
  sidecars: {
    intentContract: ReleaseDesignCiIntentSidecarV1;
    assertionPlan: ReleaseDesignCiAssertionPlanSidecarV1;
  };
  versions: ExactSourceInstallInput["lockContext"]["versions"];
}

export interface ExactSourceInstallPlan {
  artifactRef: string;
  sourceDigest: string;
  profileId: string;
  deliveryId: string;
  intentPath: string;
  assertionPlanPath: string;
  lockPath: typeof AUORA_INSTALL_LOCK_PATH;
  lock: ExactSourceInstallLock;
  transaction: FileTransactionPlan;
}

export interface ExactSourceInstallResult {
  artifactRef: string;
  sourceDigest: string;
  profileId: string;
  deliveryId: string;
  intentPath: string;
  assertionPlanPath: string;
  lockPath: typeof AUORA_INSTALL_LOCK_PATH;
  transaction: FileTransactionResult;
}

function installFailure(reason: string, message: string, details: Record<string, string> = {}): DesignCiError {
  return new DesignCiError("TRANSACTION_FAILED", message, { reason, ...details });
}

function byteView(value: string | Uint8Array): Uint8Array {
  if (typeof value === "string") return new TextEncoder().encode(value);
  if (value instanceof Uint8Array) return new Uint8Array(value);
  throw installFailure("INVALID_RELEASE_BYTES", "Resolved release bytes must be strings or Uint8Array values.");
}

function targetPath(targetRoot: string, sourcePath: string): string {
  return targetRoot === "." ? sourcePath : `${targetRoot}/${sourcePath}`;
}

function transactionId(): string {
  return `install-${randomUUID()}`;
}

function validateLockContext(context: ExactSourceInstallInput["lockContext"]): void {
  if (!context || !/^[a-z0-9](?:[a-z0-9-]{0,126}[a-z0-9])?$/u.test(context.catalogGeneration?.id ?? "")) {
    throw installFailure("INVALID_LOCK_CONTEXT", "The exact catalog generation id is required for the immutable lock.");
  }
  if (!/^sha256:[a-f0-9]{64}$/u.test(context.catalogGeneration.digest)) {
    throw installFailure("INVALID_LOCK_CONTEXT", "The exact catalog generation digest is required for the immutable lock.");
  }
  const semver = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u;
  for (const [name, version] of Object.entries(context.versions)) {
    if (name === "browserRevision") {
      if (!version.trim()) throw installFailure("INVALID_LOCK_CONTEXT", "The browser revision may not be empty.");
    } else if (!semver.test(version)) {
      throw installFailure("INVALID_LOCK_CONTEXT", `The immutable ${name} version must be exact semantic versioning.`, { actual: version });
    }
  }
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function exactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
}

function exactSemver(value: unknown): value is string {
  return typeof value === "string" && /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/u.test(value);
}

function shaDigest(value: unknown): value is string {
  return typeof value === "string" && /^sha256:[a-f0-9]{64}$/u.test(value);
}

function parseExistingLock(value: unknown): ExactSourceInstallLock {
  if (!object(value) || !exactKeys(value, [
    "schemaVersion", "catalogGeneration", "artifactRef", "sourceDigest", "releaseManifestDigest",
    "releasedAt", "profile", "delivery", "files", "sidecars", "versions",
  ])) {
    throw installFailure("EXISTING_LOCK_INVALID", "The existing immutable install lock is malformed.");
  }
  const generation = value.catalogGeneration;
  const profile = value.profile;
  const delivery = value.delivery;
  const sidecars = value.sidecars;
  const versions = value.versions;
  if (
    value.schemaVersion !== "auora.lock/1.0.0"
    || !object(generation) || !exactKeys(generation, ["id", "digest"])
    || typeof generation.id !== "string" || !/^[a-z0-9](?:[a-z0-9-]{0,126}[a-z0-9])?$/u.test(generation.id)
    || !shaDigest(generation.digest)
    || typeof value.artifactRef !== "string"
    || !shaDigest(value.sourceDigest)
    || !shaDigest(value.releaseManifestDigest)
    || typeof value.releasedAt !== "string" || !Number.isFinite(Date.parse(value.releasedAt))
    || !object(profile) || !exactKeys(profile, ["id", "adapter", "appRoot", "artifactRoot", "route"])
    || typeof profile.id !== "string" || !/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/u.test(profile.id)
    || profile.adapter !== "next-app-router"
    || (profile.appRoot !== "app" && profile.appRoot !== "src/app")
    || typeof profile.route !== "string"
    || typeof profile.artifactRoot !== "string" || profile.artifactRoot !== `${profile.appRoot}${profile.route}`
    || !object(delivery) || !exactKeys(delivery, ["id", "kind", "targetRoot"])
    || typeof delivery.id !== "string" || delivery.kind !== "source-copy"
    || delivery.targetRoot !== profile.artifactRoot
    || !Array.isArray(value.files) || value.files.length === 0
    || !object(sidecars) || !exactKeys(sidecars, ["intentContract", "assertionPlan"])
    || !object(versions) || !exactKeys(versions, ["cli", "contracts", "evaluator", "adapter", "browser", "browserRevision"])
  ) {
    throw installFailure("EXISTING_LOCK_INVALID", "The existing immutable install lock does not match auora.lock/1.0.0.");
  }
  try {
    parseArtifactRefString(value.artifactRef);
    canonicalRelativePath(profile.artifactRoot);
  } catch {
    throw installFailure("EXISTING_LOCK_INVALID", "The existing lock contains a noncanonical artifact identity or path.");
  }
  const mediaTypes = new Set(["text/typescript", "text/typescript-jsx", "text/css", "application/json", "image/svg+xml"]);
  const roles = new Set(["entry", "style", "runtime", "asset", "fixture", "types"]);
  const files: InstallLockFile[] = [];
  for (const file of value.files) {
    if (
      !object(file) || !exactKeys(file, ["sourcePath", "targetPath", "digest", "bytes", "mediaType", "role"])
      || typeof file.sourcePath !== "string" || typeof file.targetPath !== "string"
      || !shaDigest(file.digest)
      || typeof file.bytes !== "number" || !Number.isSafeInteger(file.bytes) || file.bytes < 0
      || typeof file.mediaType !== "string" || !mediaTypes.has(file.mediaType)
      || typeof file.role !== "string" || !roles.has(file.role)
    ) {
      throw installFailure("EXISTING_LOCK_INVALID", "The existing lock contains an invalid exact-source file record.");
    }
    try {
      canonicalRelativePath(file.sourcePath);
      canonicalRelativePath(file.targetPath);
    } catch {
      throw installFailure("EXISTING_LOCK_INVALID", "The existing lock contains a noncanonical exact-source path.");
    }
    if (file.targetPath !== targetPath(delivery.targetRoot as string, file.sourcePath)) {
      throw installFailure("EXISTING_LOCK_INVALID", "The existing lock rewrites an exact-source target outside its signed profile.");
    }
    files.push(file as unknown as InstallLockFile);
  }
  const sourcePaths = files.map(({ sourcePath }) => sourcePath);
  const targetPaths = files.map(({ targetPath: destination }) => destination);
  if (
    new Set(sourcePaths).size !== files.length
    || new Set(targetPaths).size !== files.length
    || sourcePaths.some((sourcePath, index) => index > 0 && sourcePaths[index - 1]!.localeCompare(sourcePath) >= 0)
  ) {
    throw installFailure("EXISTING_LOCK_INVALID", "The existing lock source records must be uniquely and canonically ordered.");
  }
  const intent = ReleaseDesignCiIntentSidecarV1Schema.safeParse(sidecars.intentContract);
  const assertionPlan = ReleaseDesignCiAssertionPlanSidecarV1Schema.safeParse(sidecars.assertionPlan);
  if (!intent.success || !assertionPlan.success) {
    throw installFailure("EXISTING_LOCK_INVALID", "The existing lock contains invalid signed Design CI sidecar descriptors.");
  }
  if (
    formatArtifactRef(intent.data.artifactRef) !== value.artifactRef
    || formatArtifactRef(assertionPlan.data.artifactRef) !== value.artifactRef
    || intent.data.sourceDigest !== value.sourceDigest
    || assertionPlan.data.sourceDigest !== value.sourceDigest
    || assertionPlan.data.intentContractId !== intent.data.id
    || assertionPlan.data.intentContractDigest !== intent.data.digest
  ) {
    throw installFailure("EXISTING_LOCK_INVALID", "The existing lock sidecars do not bind its exact artifact origin.");
  }
  const currentDigest = sha256Digest(stableSerialize(files.map(({ sourcePath, digest, mediaType, role }) => ({
    path: sourcePath,
    digest,
    mediaType,
    role,
  }))));
  if (currentDigest !== value.sourceDigest) {
    throw installFailure("EXISTING_LOCK_INVALID", "The existing lock source digest does not match its canonical delivery records.");
  }
  for (const name of ["cli", "contracts", "evaluator", "adapter", "browser"] as const) {
    if (!exactSemver(versions[name])) {
      throw installFailure("EXISTING_LOCK_INVALID", `The existing lock contains a non-exact ${name} version.`);
    }
  }
  if (typeof versions.browserRevision !== "string" || !versions.browserRevision.trim()) {
    throw installFailure("EXISTING_LOCK_INVALID", "The existing lock has no exact browser revision.");
  }
  return value as unknown as ExactSourceInstallLock;
}

interface ExistingInstall {
  lock: ExactSourceInstallLock;
  lockDigest: string;
  expectedPreimages: Map<string, string>;
}

function upgradePreimage(existing: ExistingInstall, relativePath: string): string {
  const digest = existing.expectedPreimages.get(relativePath);
  if (!digest) {
    throw installFailure("UPGRADE_SOURCE_SET_MISMATCH", "The verified upgrade targets a path not tracked by the existing immutable lock.", { path: relativePath });
  }
  return digest;
}

async function exactInstalledBytes(root: string, relativePath: string, digest: string, bytes: number, kind: string): Promise<void> {
  let current: Uint8Array;
  try {
    const destination = await safeDestination(root, relativePath);
    current = await readFile(destination.absolutePath);
  } catch (error) {
    if (error instanceof DesignCiError) throw error;
    throw installFailure("UPGRADE_PREIMAGE_MISMATCH", `The installed ${kind} is missing or unreadable.`, { path: relativePath });
  }
  const currentDigest = sha256Digest(current);
  if (currentDigest !== digest || current.byteLength !== bytes) {
    throw installFailure("UPGRADE_PREIMAGE_MISMATCH", `The installed ${kind} no longer matches the immutable lock.`, {
      path: relativePath,
      expected: digest,
      actual: currentDigest,
    });
  }
}

function compareSemver(left: string, right: string): number {
  const parse = (value: string) => {
    const [withoutBuild] = value.split("+");
    const [core = "", prerelease] = withoutBuild!.split("-");
    return { core: core.split(".").map(Number), prerelease: prerelease?.split(".") };
  };
  const a = parse(left);
  const b = parse(right);
  for (let index = 0; index < 3; index += 1) {
    const difference = (a.core[index] ?? 0) - (b.core[index] ?? 0);
    if (difference !== 0) return Math.sign(difference);
  }
  if (!a.prerelease && !b.prerelease) return 0;
  if (!a.prerelease) return 1;
  if (!b.prerelease) return -1;
  const length = Math.max(a.prerelease.length, b.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    const leftPart = a.prerelease[index];
    const rightPart = b.prerelease[index];
    if (leftPart === undefined) return -1;
    if (rightPart === undefined) return 1;
    if (leftPart === rightPart) continue;
    const leftNumber = /^\d+$/u.test(leftPart) ? Number(leftPart) : undefined;
    const rightNumber = /^\d+$/u.test(rightPart) ? Number(rightPart) : undefined;
    if (leftNumber !== undefined && rightNumber !== undefined) return Math.sign(leftNumber - rightNumber);
    if (leftNumber !== undefined) return -1;
    if (rightNumber !== undefined) return 1;
    return leftPart.localeCompare(rightPart);
  }
  return 0;
}

async function existingInstall(input: {
  root: string;
  config: AuoraProjectConfigV1;
  manifest: VerifiedReleaseManifestV2;
  profile: ReleaseDesignCiProfileV1;
}): Promise<ExistingInstall | undefined> {
  let raw: Uint8Array;
  try {
    const destination = await safeDestination(input.root, AUORA_INSTALL_LOCK_PATH);
    raw = await readFile(destination.absolutePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    if (error instanceof DesignCiError) throw error;
    throw installFailure("EXISTING_LOCK_INVALID", "The existing install lock could not be read safely.");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(raw)) as unknown;
  } catch {
    throw installFailure("EXISTING_LOCK_INVALID", "The existing install lock is not valid UTF-8 JSON.");
  }
  const lock = parseExistingLock(parsed);
  const canonicalLock = `${stableSerialize(lock)}\n`;
  if (new TextDecoder().decode(raw) !== canonicalLock) {
    throw installFailure("EXISTING_LOCK_INVALID", "The existing immutable lock bytes are not canonical.");
  }
  if (
    lock.profile.adapter !== input.config.adapter
    || lock.profile.appRoot !== input.config.appRoot
    || lock.profile.artifactRoot !== input.config.artifactRoot
    || lock.profile.route !== input.config.route
    || lock.profile.id !== input.profile.id
    || lock.delivery.id !== input.profile.deliveryId
    || lock.sidecars.intentContract.installPath !== input.config.intentPath
    || lock.sidecars.assertionPlan.installPath !== input.config.assertionPlanPath
  ) {
    throw installFailure("UPGRADE_PROFILE_MISMATCH", "The initialized project and existing lock do not match the selected signed profile.");
  }
  const oldRef = parseArtifactRefString(lock.artifactRef);
  if (oldRef.namespace !== input.manifest.ref.namespace || oldRef.slug !== input.manifest.ref.slug) {
    throw installFailure("UPGRADE_ARTIFACT_MISMATCH", "A verified upgrade may not replace a different artifact family.");
  }
  const nextRef = formatArtifactRef(input.manifest.ref);
  const nextManifestDigest = sha256Digest(stableSerialize(input.manifest));
  if (lock.artifactRef === nextRef && lock.releaseManifestDigest !== nextManifestDigest) {
    throw installFailure("IMMUTABLE_REF_MISMATCH", "The same immutable artifact reference resolved to a different signed manifest.");
  }
  if (lock.artifactRef !== nextRef && compareSemver(input.manifest.ref.version, oldRef.version) <= 0) {
    throw installFailure("UPGRADE_NOT_FORWARD", "Exact-source replacement requires a strictly newer verified artifact version.", {
      current: lock.artifactRef,
      requested: nextRef,
    });
  }
  if (Date.parse(input.manifest.releasedAt) < Date.parse(lock.releasedAt)) {
    throw installFailure("UPGRADE_NOT_FORWARD", "The requested verified release predates the installed release.");
  }

  const expectedPreimages = new Map<string, string>();
  for (const file of lock.files) {
    await exactInstalledBytes(input.root, file.targetPath, file.digest, file.bytes, "source file");
    expectedPreimages.set(file.targetPath, file.digest);
  }
  for (const [kind, descriptor] of [
    ["intent sidecar", lock.sidecars.intentContract],
    ["assertion-plan sidecar", lock.sidecars.assertionPlan],
  ] as const) {
    await exactInstalledBytes(input.root, descriptor.installPath, descriptor.digest, descriptor.bytes, kind);
    expectedPreimages.set(descriptor.installPath, descriptor.digest);
  }
  const lockDigest = sha256Digest(raw);
  expectedPreimages.set(AUORA_INSTALL_LOCK_PATH, lockDigest);
  return { lock, lockDigest, expectedPreimages };
}

function selectProfile(manifest: VerifiedReleaseManifestV2, config: AuoraProjectConfigV1): {
  profile: ReleaseDesignCiProfileV1;
  delivery: SourceCopyDelivery;
} {
  const profiles = manifest.designCi?.profiles;
  if (!profiles?.length) {
    throw installFailure("DESIGN_CI_PROFILE_REQUIRED", "The verified release has no signed Design CI installation profile.");
  }
  const matches = profiles.filter((profile) =>
    profile.adapter === config.adapter
    && profile.appRoot === config.appRoot
    && profile.artifactRoot === config.artifactRoot
    && profile.route === config.route
    && profile.intentContract.installPath === config.intentPath
    && profile.assertionPlan.installPath === config.assertionPlanPath
  );
  if (matches.length !== 1) {
    throw installFailure(
      matches.length === 0 ? "DESIGN_CI_PROFILE_MISMATCH" : "DESIGN_CI_PROFILE_AMBIGUOUS",
      matches.length === 0
        ? "No signed Design CI profile exactly matches the initialized project config."
        : "More than one signed Design CI profile matches the initialized project config.",
      { appRoot: config.appRoot, matches: String(matches.length) },
    );
  }
  const profile = matches[0]!;
  const delivery = manifest.delivery.variants.find(({ id }) => id === profile.deliveryId);
  if (!delivery || delivery.kind !== "source-copy" || delivery.targetRoot !== profile.artifactRoot) {
    throw installFailure("DESIGN_CI_DELIVERY_MISMATCH", "The selected Design CI profile does not bind an exact source-copy delivery.", {
      profileId: profile.id,
      deliveryId: profile.deliveryId,
    });
  }
  return { profile, delivery };
}

function resolvedFileMap(input: readonly ResolvedReleaseFile[], expectedPaths: readonly string[]): Map<string, ResolvedReleaseFile> {
  if (!Array.isArray(input)) {
    throw installFailure("INVALID_RELEASE_SET", "The byte resolver must return a complete array of release files and sidecars.");
  }
  const duplicates = new Set<string>();
  const byPath = new Map<string, ResolvedReleaseFile>();
  for (const file of input) {
    if (!file || typeof file.path !== "string") {
      throw installFailure("INVALID_RELEASE_SET", "Every resolved release file requires a path and bytes.");
    }
    if (byPath.has(file.path)) duplicates.add(file.path);
    else byPath.set(file.path, file);
  }
  const declared = new Set(expectedPaths);
  if (declared.size !== expectedPaths.length) {
    throw installFailure("RELEASE_PATH_COLLISION", "Signed delivery and sidecar bundle paths must be distinct.");
  }
  const missing = [...declared].filter((filePath) => !byPath.has(filePath)).sort();
  const extra = [...byPath.keys()].filter((filePath) => !declared.has(filePath)).sort();
  if (duplicates.size > 0 || missing.length > 0 || extra.length > 0) {
    throw installFailure("RELEASE_SET_MISMATCH", "Resolved bytes must exactly match the complete signed delivery and selected sidecars.", {
      missing: missing.join(",") || "none",
      extra: extra.join(",") || "none",
      duplicates: [...duplicates].sort().join(",") || "none",
    });
  }
  return byPath;
}

function exactBytes(
  resolved: Map<string, ResolvedReleaseFile>,
  descriptor: { bundlePath: string; digest: string; bytes: number },
  kind: string,
): Uint8Array {
  const file = resolved.get(descriptor.bundlePath);
  if (!file) throw installFailure("RELEASE_SET_MISMATCH", `The ${kind} sidecar is missing.`, { path: descriptor.bundlePath });
  const bytes = byteView(file.bytes);
  const digest = sha256Digest(bytes);
  if (digest !== descriptor.digest) {
    throw installFailure("SIDECAR_DIGEST_MISMATCH", `The ${kind} sidecar does not match its signed digest.`, {
      path: descriptor.bundlePath,
      expected: descriptor.digest,
      actual: digest,
    });
  }
  if (bytes.byteLength !== descriptor.bytes) {
    throw installFailure("SIDECAR_SIZE_MISMATCH", `The ${kind} sidecar does not match its signed byte count.`, {
      path: descriptor.bundlePath,
      expected: String(descriptor.bytes),
      actual: String(bytes.byteLength),
    });
  }
  return bytes;
}

function jsonValue(bytes: Uint8Array, kind: string): unknown {
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown;
  } catch {
    throw installFailure("SIDECAR_INVALID_JSON", `The signed ${kind} sidecar is not valid UTF-8 JSON.`);
  }
}

function validateSidecars(input: {
  manifest: VerifiedReleaseManifestV2;
  profile: ReleaseDesignCiProfileV1;
  resolved: Map<string, ResolvedReleaseFile>;
}): { intentBytes: Uint8Array; assertionPlanBytes: Uint8Array } {
  const intentBytes = exactBytes(input.resolved, input.profile.intentContract, "intent contract");
  const assertionPlanBytes = exactBytes(input.resolved, input.profile.assertionPlan, "assertion plan");
  const parsedIntent = IntentContractV1Schema.safeParse(jsonValue(intentBytes, "intent contract"));
  if (!parsedIntent.success) {
    throw installFailure("INTENT_CONTRACT_INVALID", "The signed intent sidecar does not match IntentContractV1.");
  }
  const intent = parsedIntent.data;
  const parsedPlan = AssertionPlanV1Schema.safeParse(jsonValue(assertionPlanBytes, "assertion plan"));
  if (!parsedPlan.success) {
    throw installFailure("ASSERTION_PLAN_INVALID", "The signed assertion sidecar does not match AssertionPlanV1.");
  }
  const plan = parsedPlan.data;
  const intentDigest = sha256Digest(stableSerialize(intent));
  const planDigest = sha256Digest(stableSerialize(plan));
  if (intentDigest !== input.profile.intentContract.digest || planDigest !== input.profile.assertionPlan.digest) {
    throw installFailure("SIDECAR_NOT_CANONICAL", "Design CI sidecars must use their exact canonical JSON serialization.", {
      intentExpected: input.profile.intentContract.digest,
      intentActual: intentDigest,
      planExpected: input.profile.assertionPlan.digest,
      planActual: planDigest,
    });
  }
  if (
    input.profile.intentContract.id !== intent.id
    || input.profile.intentContract.schemaId !== intent.schemaId
    || !artifactRefsEqual(input.manifest.ref, intent.artifactRef)
    || !artifactRefsEqual(input.profile.intentContract.artifactRef, intent.artifactRef)
    || input.manifest.sourceDigest !== intent.sourceDigest
    || input.profile.intentContract.sourceDigest !== intent.sourceDigest
  ) {
    throw installFailure("INTENT_CONTRACT_BINDING_MISMATCH", "The intent sidecar does not bind the selected release origin exactly.");
  }
  if (
    input.profile.assertionPlan.id !== plan.id
    || input.profile.assertionPlan.schemaId !== plan.schemaId
    || !artifactRefsEqual(input.manifest.ref, plan.artifactRef)
    || !artifactRefsEqual(input.profile.assertionPlan.artifactRef, plan.artifactRef)
    || input.manifest.sourceDigest !== plan.sourceDigest
    || input.profile.assertionPlan.sourceDigest !== plan.sourceDigest
    || plan.intentContractId !== intent.id
    || input.profile.assertionPlan.intentContractId !== intent.id
    || plan.intentContractDigest !== intentDigest
    || input.profile.assertionPlan.intentContractDigest !== intentDigest
  ) {
    throw installFailure("ASSERTION_PLAN_BINDING_MISMATCH", "The assertion plan does not bind the exact intent contract and release origin.");
  }
  return { intentBytes, assertionPlanBytes };
}

export async function prepareExactSourceInstall(input: ExactSourceInstallInput): Promise<ExactSourceInstallPlan> {
  validateLockContext(input.lockContext);
  if (!(input.release instanceof VerifiedReleaseEnvelope)) {
    throw installFailure("UNVERIFIED_RELEASE", "Exact-source installation requires a verified release envelope.");
  }
  const config = parseProjectConfig(input.projectConfig);
  const manifest = input.release.manifest;
  const { profile, delivery } = selectProfile(manifest, config);
  const existing = await existingInstall({ root: input.root, config, manifest, profile });
  if (existing) {
    const previousTargets = existing.lock.files.map(({ targetPath: destination }) => destination).sort();
    const nextTargets = manifest.delivery.files.map(({ path: sourcePath }) => targetPath(delivery.targetRoot, sourcePath)).sort();
    if (stableSerialize(previousTargets) !== stableSerialize(nextTargets)) {
      throw installFailure(
        "UPGRADE_SOURCE_SET_MISMATCH",
        "The verified upgrade changes the installed source target set; stale or untracked files are not permitted.",
      );
    }
  }
  const expectedPaths = [
    ...manifest.delivery.files.map(({ path: filePath }) => filePath),
    profile.intentContract.bundlePath,
    profile.assertionPlan.bundlePath,
  ];
  const resolved = resolvedFileMap(await input.resolveBytes(manifest, delivery, profile), expectedPaths);

  const verifiedFiles = manifest.delivery.files.map((declared) => {
    const resolvedFile = resolved.get(declared.path);
    if (!resolvedFile) {
      throw installFailure("RELEASE_SET_MISMATCH", "A declared delivery file has no resolved bytes.", { path: declared.path });
    }
    const bytes = byteView(resolvedFile.bytes);
    const digest = sha256Digest(bytes);
    if (digest !== declared.digest) {
      throw installFailure("SOURCE_DIGEST_MISMATCH", "Resolved release bytes do not match the signed delivery digest.", {
        path: declared.path,
        expected: declared.digest,
        actual: digest,
      });
    }
    if (bytes.byteLength !== declared.bytes) {
      throw installFailure("SOURCE_SIZE_MISMATCH", "Resolved release bytes do not match the signed delivery byte count.", {
        path: declared.path,
        expected: String(declared.bytes),
        actual: String(bytes.byteLength),
      });
    }
    return { declared, bytes, targetPath: targetPath(delivery.targetRoot, declared.path) };
  }).sort((left, right) => left.declared.path.localeCompare(right.declared.path));

  const canonicalDeliveryRecords = verifiedFiles.map(({ declared }) => ({
    path: declared.path,
    digest: declared.digest,
    mediaType: declared.mediaType,
    role: declared.role,
  }));
  const currentSourceDigest = sha256Digest(stableSerialize(canonicalDeliveryRecords));
  if (currentSourceDigest !== manifest.sourceDigest) {
    throw installFailure("SOURCE_BUNDLE_DIGEST_MISMATCH", "The signed source digest does not match the canonical delivery record set.", {
      expected: manifest.sourceDigest,
      actual: currentSourceDigest,
    });
  }
  const sidecars = validateSidecars({ manifest, profile, resolved });

  const artifactRef = formatArtifactRef(manifest.ref);
  const lock: ExactSourceInstallLock = {
    schemaVersion: "auora.lock/1.0.0",
    catalogGeneration: { ...input.lockContext.catalogGeneration },
    artifactRef,
    sourceDigest: manifest.sourceDigest,
    releaseManifestDigest: sha256Digest(stableSerialize(manifest)),
    releasedAt: manifest.releasedAt,
    profile: {
      id: profile.id,
      adapter: profile.adapter,
      appRoot: profile.appRoot,
      artifactRoot: profile.artifactRoot,
      route: profile.route,
    },
    delivery: { id: delivery.id, kind: delivery.kind, targetRoot: delivery.targetRoot },
    files: verifiedFiles.map(({ declared, targetPath: destination }) => ({
      sourcePath: declared.path,
      targetPath: destination,
      digest: declared.digest,
      bytes: declared.bytes,
      mediaType: declared.mediaType,
      role: declared.role,
    })),
    sidecars: {
      intentContract: { ...profile.intentContract },
      assertionPlan: { ...profile.assertionPlan },
    },
    versions: { ...input.lockContext.versions },
  };
  const transaction = await prepareFileTransaction({
    id: input.transactionId ?? transactionId(),
    root: input.root,
    mutations: [
      ...verifiedFiles.map(({ bytes, targetPath: destination }) => ({
        path: destination,
        bytes,
        ...(existing ? { expectedPreimage: upgradePreimage(existing, destination) } : {}),
      })),
      {
        path: profile.intentContract.installPath,
        bytes: sidecars.intentBytes,
        ...(existing ? { expectedPreimage: upgradePreimage(existing, profile.intentContract.installPath) } : {}),
      },
      {
        path: profile.assertionPlan.installPath,
        bytes: sidecars.assertionPlanBytes,
        ...(existing ? { expectedPreimage: upgradePreimage(existing, profile.assertionPlan.installPath) } : {}),
      },
      {
        path: AUORA_INSTALL_LOCK_PATH,
        bytes: `${stableSerialize(lock)}\n`,
        ...(existing ? { expectedPreimage: existing.lockDigest } : {}),
      },
    ],
  });
  return {
    artifactRef,
    sourceDigest: manifest.sourceDigest,
    profileId: profile.id,
    deliveryId: delivery.id,
    intentPath: profile.intentContract.installPath,
    assertionPlanPath: profile.assertionPlan.installPath,
    lockPath: AUORA_INSTALL_LOCK_PATH,
    lock,
    transaction,
  };
}

export async function installExactSourceRelease(
  input: ExactSourceInstallInput & { dryRun?: boolean },
): Promise<ExactSourceInstallResult> {
  const plan = await prepareExactSourceInstall(input);
  const transaction = await commitFileTransaction(plan.transaction, input.dryRun === undefined ? {} : { dryRun: input.dryRun });
  return {
    artifactRef: plan.artifactRef,
    sourceDigest: plan.sourceDigest,
    profileId: plan.profileId,
    deliveryId: plan.deliveryId,
    intentPath: plan.intentPath,
    assertionPlanPath: plan.assertionPlanPath,
    lockPath: plan.lockPath,
    transaction,
  };
}

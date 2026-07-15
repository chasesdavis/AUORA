import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  AssertionPlanV1Schema,
  CheckReportV1Schema,
  IntentContractV1Schema,
  PatchProposalV1Schema,
  ReleaseDesignCiAssertionPlanSidecarV1Schema,
  ReleaseDesignCiIntentSidecarV1Schema,
  artifactRefsEqual,
  formatArtifactRef,
  stableSerialize,
  type AssertionPlanV1,
  type CheckReportV1,
  type IntentContractV1,
  type PatchProposalV1,
} from "@auora/catalog-contracts";
import {
  DesignCiError,
  applyAndRecheck,
  commitFileTransaction,
  createAssertionPlanV1Runner,
  createPlaywrightBrowserDriver,
  evaluateIntentContractV1,
  installExactSourceRelease,
  parseProjectConfig,
  prepareFileTransaction,
  probeIntentContractV1WithChromium,
  safeDestination,
  validateLoopbackUrl,
  writeCheckRun,
  writeRepairBrief,
  type ApplyAndRecheckInput,
  type ApplyAndRecheckResult,
  type AuoraProjectConfigV1,
  type EvaluateIntentContractV1Input,
  type ExactSourceInstallInput,
  type ExactSourceInstallLock,
  type ExactSourceInstallResult,
  type FileTransactionResult,
  type ScenarioObservationV1,
} from "@auora/design-ci";
import { deriveDeliveredSourceDigest } from "@auora/release-engine";
import { AUORA_CLI_VERSION, validatePublicLoopbackUrl, type PublicCommand, type Reporter } from "./public-command.js";
import type { PublicRuntimeContext } from "./public-runtime.js";

const CONFIG_PATH = ".auora/config.json" as const;
const LOCK_PATH = ".auora/lock.json" as const;
const NACRE_FAMILY = "auora/nacre-control-plane" as const;
const SHA256 = /^sha256:[a-f0-9]{64}$/u;
const SAFE_ID = /^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/u;
const SAFE_GENERATION_ID = /^[a-z0-9](?:[a-z0-9-]{0,126}[a-z0-9])?$/u;

export type ExecutablePublicCommand = Exclude<PublicCommand, { kind: "help" | "version" | "init" | "browser-install" }>;

export type PublicExecutionErrorCode =
  | "UNSUPPORTED_ARTIFACT"
  | "VERIFIED_RELEASE_UNAVAILABLE"
  | "PROJECT_STATE_MISSING"
  | "INVALID_PROJECT_STATE"
  | "LOCK_BINDING_MISMATCH"
  | "CURRENT_SOURCE_UNREADABLE";

const PUBLIC_EXIT_CODES: Record<PublicExecutionErrorCode, number> = {
  UNSUPPORTED_ARTIFACT: 2,
  VERIFIED_RELEASE_UNAVAILABLE: 3,
  PROJECT_STATE_MISSING: 2,
  INVALID_PROJECT_STATE: 2,
  LOCK_BINDING_MISMATCH: 4,
  CURRENT_SOURCE_UNREADABLE: 4,
};

export class PublicExecutionError extends Error {
  readonly exitCode: number;
  readonly details: Readonly<Record<string, string>>;

  constructor(
    readonly code: PublicExecutionErrorCode,
    message: string,
    details: Record<string, string> = {},
  ) {
    super(message);
    this.name = "PublicExecutionError";
    this.exitCode = PUBLIC_EXIT_CODES[code];
    this.details = Object.freeze({ ...details });
  }
}

/** Compatibility alias for consumers of the pre-profile CLI type export. */
export type ProjectInstallLockV1 = ExactSourceInstallLock;

export interface LoadedProjectState {
  config: AuoraProjectConfigV1;
  lock: ExactSourceInstallLock;
  intent: IntentContractV1;
  assertionPlan: AssertionPlanV1;
  intentContractDigest: string;
}

export interface TrustedReleaseResolution {
  release: ExactSourceInstallInput["release"];
  resolveBytes: ExactSourceInstallInput["resolveBytes"];
  lockContext: ExactSourceInstallInput["lockContext"];
}

export interface PublicCheckProbeResult {
  observations: readonly ScenarioObservationV1[];
  browser: CheckReportV1["environment"]["browser"];
  producer: EvaluateIntentContractV1Input["probe"]["producer"];
  adapter: EvaluateIntentContractV1Input["probe"]["adapter"];
}

export interface PublicExecutionServices {
  readJson(root: string, relativePath: string, label: string): Promise<unknown>;
  readBytes(root: string, relativePath: string, label: string): Promise<Uint8Array>;
  resolveTrustedRelease(reference: string): Promise<TrustedReleaseResolution>;
  installRelease(input: ExactSourceInstallInput & { dryRun?: boolean }): Promise<ExactSourceInstallResult>;
  deriveCurrentSourceDigest(root: string, lock: ExactSourceInstallLock): Promise<string>;
  probe(input: {
    contract: IntentContractV1;
    assertionPlan: AssertionPlanV1;
    intentContractDigest: string;
    artifactRoot: string;
    sourceDigest: string;
    url: string;
  }): Promise<PublicCheckProbeResult>;
  evaluate(input: EvaluateIntentContractV1Input): CheckReportV1;
  writeCheck(input: Parameters<typeof writeCheckRun>[0]): ReturnType<typeof writeCheckRun>;
  writeReporters(input: { root: string; runId: string; report: CheckReportV1; paths: readonly string[] }): Promise<{
    paths: string[];
    transaction: FileTransactionResult;
  }>;
  writeBrief(input: Parameters<typeof writeRepairBrief>[0]): ReturnType<typeof writeRepairBrief>;
  applyRepair(input: ApplyAndRecheckInput): Promise<ApplyAndRecheckResult>;
  now(): string;
}

export interface PublicExecutionResult {
  exitCode: number;
  output: unknown;
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function exactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean {
  const actual = Object.keys(value).sort();
  const sortedExpected = [...expected].sort();
  return actual.length === sortedExpected.length && actual.every((key, index) => key === sortedExpected[index]);
}

function isIsoDateTime(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value)) && value.includes("T");
}

function isCanonicalRelativePath(value: string): boolean {
  return value.length > 0
    && !value.startsWith("/")
    && !value.includes("\\")
    && !value.includes("\0")
    && value.split("/").every((segment) => segment.length > 0 && segment !== "." && segment !== "..");
}

function invalidState(message: string, details: Record<string, string> = {}): PublicExecutionError {
  return new PublicExecutionError("INVALID_PROJECT_STATE", message, details);
}

export function parseProjectInstallLock(value: unknown): ProjectInstallLockV1 {
  if (!object(value) || !exactKeys(value, [
    "schemaVersion",
    "catalogGeneration",
    "artifactRef",
    "sourceDigest",
    "releaseManifestDigest",
    "releasedAt",
    "profile",
    "delivery",
    "files",
    "sidecars",
    "versions",
  ])) {
    throw invalidState(".auora/lock.json does not match auora.lock/1.0.0.");
  }
  const generation = value.catalogGeneration;
  const profile = value.profile;
  const delivery = value.delivery;
  const sidecars = value.sidecars;
  const versions = value.versions;
  const files = value.files;
  if (
    value.schemaVersion !== "auora.lock/1.0.0"
    || !object(generation)
    || !exactKeys(generation, ["id", "digest"])
    || typeof generation.id !== "string"
    || !SAFE_GENERATION_ID.test(generation.id)
    || typeof generation.digest !== "string"
    || !SHA256.test(generation.digest)
    || typeof value.artifactRef !== "string"
    || !/^auora\/nacre-control-plane@(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u.test(value.artifactRef)
    || typeof value.sourceDigest !== "string"
    || !SHA256.test(value.sourceDigest)
    || typeof value.releaseManifestDigest !== "string"
    || !SHA256.test(value.releaseManifestDigest)
    || !isIsoDateTime(value.releasedAt)
    || !object(profile)
    || !exactKeys(profile, ["id", "adapter", "appRoot", "artifactRoot", "route"])
    || typeof profile.id !== "string"
    || !SAFE_ID.test(profile.id)
    || profile.adapter !== "next-app-router"
    || (profile.appRoot !== "app" && profile.appRoot !== "src/app")
    || typeof profile.artifactRoot !== "string"
    || profile.artifactRoot !== `${profile.appRoot}/auora/nacre-control-plane`
    || profile.route !== "/auora/nacre-control-plane"
    || !object(delivery)
    || !exactKeys(delivery, ["id", "kind", "targetRoot"])
    || typeof delivery.id !== "string"
    || !SAFE_ID.test(delivery.id)
    || delivery.kind !== "source-copy"
    || typeof delivery.targetRoot !== "string"
    || !Array.isArray(files)
    || files.length === 0
    || !object(sidecars)
    || !exactKeys(sidecars, ["intentContract", "assertionPlan"])
    || !object(versions)
    || !exactKeys(versions, ["cli", "contracts", "evaluator", "adapter", "browser", "browserRevision"])
  ) {
    throw invalidState(".auora/lock.json does not match auora.lock/1.0.0.");
  }

  const mediaTypes = new Set(["text/typescript", "text/typescript-jsx", "text/css", "application/json", "image/svg+xml"]);
  const roles = new Set(["entry", "style", "runtime", "asset", "fixture", "types"]);
  const parsedFiles: ExactSourceInstallLock["files"] = [];
  for (const candidate of files) {
    if (
      !object(candidate)
      || !exactKeys(candidate, ["sourcePath", "targetPath", "digest", "bytes", "mediaType", "role"])
      || typeof candidate.sourcePath !== "string"
      || !isCanonicalRelativePath(candidate.sourcePath)
      || typeof candidate.targetPath !== "string"
      || candidate.targetPath !== `${delivery.targetRoot}/${candidate.sourcePath}`
      || typeof candidate.digest !== "string"
      || !SHA256.test(candidate.digest)
      || typeof candidate.bytes !== "number"
      || !Number.isSafeInteger(candidate.bytes)
      || candidate.bytes < 0
      || typeof candidate.mediaType !== "string"
      || !mediaTypes.has(candidate.mediaType)
      || typeof candidate.role !== "string"
      || !roles.has(candidate.role)
    ) {
      throw invalidState(".auora/lock.json contains an invalid exact-source file record.");
    }
    parsedFiles.push(candidate as unknown as ExactSourceInstallLock["files"][number]);
  }
  if (
    new Set(parsedFiles.map(({ sourcePath }) => sourcePath)).size !== parsedFiles.length
    || new Set(parsedFiles.map(({ targetPath }) => targetPath)).size !== parsedFiles.length
  ) {
    throw invalidState(".auora/lock.json contains duplicate source or target paths.");
  }

  const exactSemver = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u;
  for (const name of ["cli", "contracts", "evaluator", "adapter", "browser"] as const) {
    if (typeof versions[name] !== "string" || !exactSemver.test(versions[name])) {
      throw invalidState(`.auora/lock.json contains a non-exact ${name} version.`);
    }
  }
  if (typeof versions.browserRevision !== "string" || !versions.browserRevision.trim()) {
    throw invalidState(".auora/lock.json requires a non-empty browser revision.");
  }
  const intentSidecar = ReleaseDesignCiIntentSidecarV1Schema.safeParse(sidecars.intentContract);
  const assertionSidecar = ReleaseDesignCiAssertionPlanSidecarV1Schema.safeParse(sidecars.assertionPlan);
  if (!intentSidecar.success || !assertionSidecar.success) {
    throw invalidState(".auora/lock.json contains invalid signed Design CI sidecar descriptors.");
  }
  if (
    formatArtifactRef(intentSidecar.data.artifactRef) !== value.artifactRef
    || formatArtifactRef(assertionSidecar.data.artifactRef) !== value.artifactRef
    || intentSidecar.data.sourceDigest !== value.sourceDigest
    || assertionSidecar.data.sourceDigest !== value.sourceDigest
    || assertionSidecar.data.intentContractId !== intentSidecar.data.id
    || assertionSidecar.data.intentContractDigest !== intentSidecar.data.digest
  ) {
    throw new PublicExecutionError("LOCK_BINDING_MISMATCH", "The install lock sidecars do not bind its exact artifact origin and intent contract.");
  }
  return value as unknown as ProjectInstallLockV1;
}

function sha256(input: string | Uint8Array): string {
  return `sha256:${createHash("sha256").update(input).digest("hex")}`;
}

async function readProjectBytes(root: string, relativePath: string, label: string): Promise<Uint8Array> {
  try {
    const destination = await safeDestination(root, relativePath);
    return new Uint8Array(await readFile(destination.absolutePath));
  } catch (error) {
    if (error instanceof DesignCiError) throw error;
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      throw new PublicExecutionError("PROJECT_STATE_MISSING", `${label} is missing.`, { path: relativePath });
    }
    throw new PublicExecutionError("PROJECT_STATE_MISSING", `${label} could not be read safely.`, { path: relativePath });
  }
}

function parseJsonBytes(bytes: Uint8Array, label: string, relativePath: string): unknown {
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown;
  } catch {
    throw invalidState(`${label} is not valid JSON.`, { path: relativePath });
  }
}

async function readProjectJson(root: string, relativePath: string, label: string): Promise<unknown> {
  return parseJsonBytes(await readProjectBytes(root, relativePath, label), label, relativePath);
}

function lockedOriginSourceDigest(lock: ExactSourceInstallLock): string {
  return deriveDeliveredSourceDigest(lock.files
    .map(({ sourcePath: path, digest, mediaType, role }) => ({ path, digest, mediaType, role })));
}

function parseCanonicalSidecar<T>(input: {
  bytes: Uint8Array;
  descriptor: { digest: string; bytes: number };
  label: string;
  path: string;
  parse(value: unknown): T;
}): T {
  const value = parseJsonBytes(input.bytes, input.label, input.path);
  const parsed = input.parse(value);
  const canonical = stableSerialize(parsed);
  if (
    input.bytes.byteLength !== input.descriptor.bytes
    || sha256(input.bytes) !== input.descriptor.digest
    || sha256(canonical) !== input.descriptor.digest
    || new TextDecoder().decode(input.bytes) !== canonical
  ) {
    throw new PublicExecutionError(
      "LOCK_BINDING_MISMATCH",
      `${input.label} no longer matches the exact canonical signed sidecar bytes.`,
      { path: input.path, expectedDigest: input.descriptor.digest, actualDigest: sha256(input.bytes) },
    );
  }
  return parsed;
}

function validateAssertionPlanCases(plan: AssertionPlanV1, intent: IntentContractV1): void {
  const scenarios = new Set(intent.scenarios.map(({ id }) => id));
  for (const assertionCase of plan.cases) {
    if (!scenarios.has(assertionCase.scenarioId)) {
      throw new PublicExecutionError("LOCK_BINDING_MISMATCH", "The assertion plan references a scenario outside the signed intent contract.", {
        planId: plan.id,
        scenarioId: assertionCase.scenarioId,
      });
    }
    if (assertionCase.kind === "requested-behavior") {
      const assertion = intent.requestedChange.assertions.find(({ id }) => id === assertionCase.assertionId);
      const rule = intent.rules.find((candidate) => candidate.kind === "requested-behavior" && candidate.assertionId === assertionCase.assertionId);
      if (!assertion || !rule || assertion.scenarioId !== assertionCase.scenarioId || rule.scenarioId !== assertionCase.scenarioId) {
        throw new PublicExecutionError("LOCK_BINDING_MISMATCH", "The assertion plan does not bind one requested behavior in its declared scenario.", {
          planId: plan.id,
          assertionId: assertionCase.assertionId,
        });
      }
      continue;
    }
    const rule = intent.rules.find(({ id }) => id === assertionCase.ruleId);
    if (!rule || rule.kind !== "interaction-state" || rule.scenarioId !== assertionCase.scenarioId) {
      throw new PublicExecutionError("LOCK_BINDING_MISMATCH", "The assertion plan does not bind one interaction-state rule in its declared scenario.", {
        planId: plan.id,
        ruleId: assertionCase.ruleId,
      });
    }
  }
}

export async function loadProjectState(
  root: string,
  services: Pick<PublicExecutionServices, "readJson" | "readBytes">,
): Promise<LoadedProjectState> {
  const config = parseProjectConfig(await services.readJson(root, CONFIG_PATH, "AUORA project config"));
  const lock = parseProjectInstallLock(await services.readJson(root, LOCK_PATH, "AUORA install lock"));
  if (
    lock.profile.adapter !== config.adapter
    || lock.profile.appRoot !== config.appRoot
    || lock.profile.artifactRoot !== config.artifactRoot
    || lock.profile.route !== config.route
    || lock.delivery.targetRoot !== config.artifactRoot
    || lock.sidecars.intentContract.installPath !== config.intentPath
    || lock.sidecars.assertionPlan.installPath !== config.assertionPlanPath
  ) {
    throw new PublicExecutionError("LOCK_BINDING_MISMATCH", "The initialized config and signed install profile do not match exactly.", {
      profileId: lock.profile.id,
      appRoot: config.appRoot,
    });
  }
  const declaredOriginDigest = lockedOriginSourceDigest(lock);
  if (declaredOriginDigest !== lock.sourceDigest) {
    throw new PublicExecutionError("LOCK_BINDING_MISMATCH", "The complete locked delivery set does not derive the exact release origin digest.", {
      expected: lock.sourceDigest,
      actual: declaredOriginDigest,
    });
  }
  const intentBytes = await services.readBytes(root, config.intentPath, "AUORA intent contract");
  const intent = parseCanonicalSidecar({
    bytes: intentBytes,
    descriptor: lock.sidecars.intentContract,
    label: "The AUORA intent contract",
    path: config.intentPath,
    parse(value) {
      const parsed = IntentContractV1Schema.safeParse(value);
      if (!parsed.success) throw invalidState("The AUORA intent contract does not match IntentContractV1.", { path: config.intentPath });
      return parsed.data;
    },
  });
  const intentContractDigest = sha256(stableSerialize(intent));
  const assertionPlanBytes = await services.readBytes(root, config.assertionPlanPath, "AUORA assertion plan");
  const assertionPlan = parseCanonicalSidecar({
    bytes: assertionPlanBytes,
    descriptor: lock.sidecars.assertionPlan,
    label: "The AUORA assertion plan",
    path: config.assertionPlanPath,
    parse(value) {
      const parsed = AssertionPlanV1Schema.safeParse(value);
      if (!parsed.success) throw invalidState("The AUORA assertion plan does not match AssertionPlanV1.", { path: config.assertionPlanPath });
      return parsed.data;
    },
  });
  if (
    formatArtifactRef(intent.artifactRef) !== lock.artifactRef
    || intent.sourceDigest !== lock.sourceDigest
    || !artifactRefsEqual(assertionPlan.artifactRef, intent.artifactRef)
    || assertionPlan.sourceDigest !== lock.sourceDigest
    || assertionPlan.intentContractId !== intent.id
    || assertionPlan.intentContractDigest !== intentContractDigest
    || lock.sidecars.intentContract.id !== intent.id
    || lock.sidecars.assertionPlan.id !== assertionPlan.id
  ) {
    throw new PublicExecutionError(
      "LOCK_BINDING_MISMATCH",
      "The project lock, intent contract, and assertion plan do not bind one exact artifact origin.",
      {
        lockArtifactRef: lock.artifactRef,
        intentArtifactRef: formatArtifactRef(intent.artifactRef),
        lockSourceDigest: lock.sourceDigest,
        intentSourceDigest: intent.sourceDigest,
      },
    );
  }
  validateAssertionPlanCases(assertionPlan, intent);
  return { config, lock, intent, assertionPlan, intentContractDigest };
}

export async function deriveCurrentSourceDigest(root: string, lock: ExactSourceInstallLock): Promise<string> {
  const records: Array<{
    path: string;
    digest: string;
    mediaType: ExactSourceInstallLock["files"][number]["mediaType"];
    role: ExactSourceInstallLock["files"][number]["role"];
  }> = [];
  for (const file of [...lock.files].sort((left, right) => left.sourcePath.localeCompare(right.sourcePath))) {
    try {
      const destination = await safeDestination(root, file.targetPath);
      const bytes = await readFile(destination.absolutePath);
      records.push({ path: file.sourcePath, digest: sha256(bytes), mediaType: file.mediaType, role: file.role });
    } catch (error) {
      if (error instanceof DesignCiError) throw error;
      throw new PublicExecutionError(
        "CURRENT_SOURCE_UNREADABLE",
        "An exact-source file from .auora/lock.json could not be read.",
        { path: file.targetPath },
      );
    }
  }
  return deriveDeliveredSourceDigest(records);
}

function browserVersion(executablePath: string): Promise<{ version: string; revision: string }> {
  return new Promise((resolve) => {
    const child = spawn(executablePath, ["--version"], { stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    let settled = false;
    const timer = setTimeout(() => child.kill("SIGKILL"), 5_000);
    child.stdout.on("data", (chunk: Buffer) => { if (output.length < 4_096) output += chunk.toString("utf8"); });
    child.stderr.on("data", (chunk: Buffer) => { if (output.length < 4_096) output += chunk.toString("utf8"); });
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const match = output.match(/(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?/u);
      resolve(match
        ? { version: `${match[1]}.${match[2]}.${match[3]}`, revision: `chromium-${match[0]}` }
        : { version: "0.0.0", revision: "unavailable" });
    };
    child.once("error", finish);
    child.once("close", finish);
  });
}

async function probeWithChromium(input: {
  contract: IntentContractV1;
  assertionPlan: AssertionPlanV1;
  intentContractDigest: string;
  artifactRoot: string;
  sourceDigest: string;
  url: string;
}): Promise<PublicCheckProbeResult> {
  const driver = createPlaywrightBrowserDriver();
  let executablePath: string | undefined;
  let browser = { name: "chromium" as const, version: "0.0.0", revision: "unavailable" };
  try {
    executablePath = await driver.managedExecutablePath();
    await driver.preflightExecutable(executablePath);
    browser = { name: "chromium", ...await browserVersion(executablePath) };
  } catch {
    // The browser adapter emits environment-error observations; no download occurs here.
  }
  const observations = await probeIntentContractV1WithChromium({
    contract: input.contract,
    sourceDigest: input.sourceDigest,
    url: input.url,
    artifactRoot: input.artifactRoot,
    driver,
    runRequestedBehavior: createAssertionPlanV1Runner({
      plan: input.assertionPlan,
      sourceDigest: input.sourceDigest,
      intentContractDigest: input.intentContractDigest,
      artifactRoot: input.artifactRoot,
    }),
    ...(executablePath === undefined ? {} : { browserExecutablePath: executablePath }),
  });
  return {
    observations,
    browser,
    producer: { name: "@auora/design-ci", version: AUORA_CLI_VERSION },
    adapter: { name: "@auora/next-app-router", version: AUORA_CLI_VERSION },
  };
}

async function unavailableRelease(reference: string): Promise<never> {
  throw new PublicExecutionError(
    "VERIFIED_RELEASE_UNAVAILABLE",
    "This CLI build contains no trusted signed Nacre release material. Installation was not attempted.",
    { reference, action: "Use an AUORA distribution that bundles the signed Nacre release, catalog generation, public key, and exact source bytes." },
  );
}

async function writeJsonReporters(input: {
  root: string;
  runId: string;
  report: CheckReportV1;
  paths: readonly string[];
}): Promise<{ paths: string[]; transaction: FileTransactionResult }> {
  const paths = [...new Set(input.paths)].sort();
  if (paths.length === 0) throw invalidState("At least one JSON reporter path is required.");
  if (paths.some((reportPath) => !reportPath.startsWith(".auora/reports/") || !reportPath.endsWith(".json"))) {
    throw new DesignCiError("INVALID_PATH", "JSON check reporters may write only canonical .json files below .auora/reports.");
  }
  const idSuffix = sha256(input.runId).slice("sha256:".length, "sha256:".length + 24);
  const transaction = await prepareFileTransaction({
    id: `reporters-${idSuffix}`,
    root: input.root,
    mutations: paths.map((reportPath) => ({
      path: reportPath,
      bytes: `${stableSerialize(input.report)}\n`,
      mode: 0o600,
    })),
  });
  return { paths, transaction: await commitFileTransaction(transaction) };
}

export const defaultPublicExecutionServices: PublicExecutionServices = {
  readJson: readProjectJson,
  readBytes: readProjectBytes,
  resolveTrustedRelease: unavailableRelease,
  installRelease(input) { return installExactSourceRelease(input); },
  deriveCurrentSourceDigest,
  probe: probeWithChromium,
  evaluate: evaluateIntentContractV1,
  writeCheck(input) { return writeCheckRun(input); },
  writeReporters: writeJsonReporters,
  writeBrief(input) { return writeRepairBrief(input); },
  applyRepair(input) { return applyAndRecheck(input); },
  now() { return new Date().toISOString(); },
};

function runId(input: { intentContractId: string; sourceDigest: string; startedAt: string }): string {
  const timestamp = input.startedAt.replace(/\D/gu, "").slice(0, 17);
  const suffix = sha256(stableSerialize(input)).slice("sha256:".length, "sha256:".length + 16);
  return `check-${timestamp}-${suffix}`;
}

function exactTime(value: string, label: string): string {
  if (!isIsoDateTime(value)) throw invalidState(`The runtime ${label} clock did not return an ISO timestamp.`);
  return new Date(value).toISOString();
}

function checkExit(result: CheckReportV1["result"]): number {
  if (result === "passed") return 0;
  if (result === "failed") return 1;
  if (result === "stale") return 4;
  return 3;
}

function checkHuman(report: CheckReportV1, reportPath: string): string {
  return [
    `AUORA CHECK_${report.result.toLocaleUpperCase("en-US").replaceAll("-", "_")} · ${report.result}`,
    `Run: ${report.runId}`,
    `Artifact: ${formatArtifactRef(report.artifactRef)}`,
    `Current source: ${report.sourceDigest}`,
    `Report: ${reportPath}`,
    "",
  ].join("\n");
}

function githubValue(value: string, property = false): string {
  const encoded = value
    .replaceAll("%", "%25")
    .replaceAll("\r", "%0D")
    .replaceAll("\n", "%0A");
  return property ? encoded.replaceAll(":", "%3A").replaceAll(",", "%2C") : encoded;
}

export function renderGitHubReporter(report: CheckReportV1): string {
  const lines: string[] = [];
  for (const result of [...report.designResults, ...report.requestedBehaviorResults]) {
    if (result.result === "passed" || result.result === "aligned") continue;
    const level = result.result === "failed" || result.result === "drift" ? "error" : "warning";
    const target = result.target?.resolution === "resolved" ? result.target : undefined;
    const properties = [
      `title=${githubValue(`AUORA ${result.ruleId}`, true)}`,
      ...(target ? [`file=${githubValue(target.source.path, true)}`, `line=${target.source.start.line}`] : []),
    ].join(",");
    lines.push(`::${level} ${properties}::${githubValue(result.message)}`);
  }
  if (lines.length === 0) {
    lines.push(`::notice title=AUORA check::${githubValue(`Run ${report.runId} passed all evaluated rules.`)}`);
  }
  return `${lines.join("\n")}\n`;
}

function renderCheckReporters(
  report: CheckReportV1,
  reportPath: string,
  reporters: readonly Reporter[],
): string {
  return reporters.map((reporter) => {
    if (reporter === "human") return checkHuman(report, reportPath);
    if (reporter === "github") return renderGitHubReporter(report);
    return "";
  }).join("");
}

async function performCheck(input: {
  root: string;
  command: Extract<ExecutablePublicCommand, { kind: "check" }>;
  services: PublicExecutionServices;
}): Promise<{ report: CheckReportV1; reportPath: string; reporterPaths: string[]; exitCode: number }> {
  const state = await loadProjectState(input.root, input.services);
  const sourceDigest = await input.services.deriveCurrentSourceDigest(input.root, state.lock);
  const url = input.command.url ?? `http://127.0.0.1:3000${state.config.route}`;
  validateLoopbackUrl(url);
  const startedAt = exactTime(input.services.now(), "start");
  const checkRunId = runId({ intentContractId: state.intent.id, sourceDigest, startedAt });
  const probed = await input.services.probe({
    contract: state.intent,
    assertionPlan: state.assertionPlan,
    intentContractDigest: state.intentContractDigest,
    artifactRoot: state.config.artifactRoot,
    sourceDigest,
    url,
  });
  const observedCompletion = exactTime(input.services.now(), "completion");
  const completedAt = Date.parse(observedCompletion) < Date.parse(startedAt) ? startedAt : observedCompletion;
  const durationMs = Math.max(0, Date.parse(completedAt) - Date.parse(startedAt));
  const report = input.services.evaluate({
    contract: state.intent,
    intentContractDigest: state.intentContractDigest,
    runId: checkRunId,
    sourceDigest,
    startedAt,
    completedAt,
    environment: {
      nodeVersion: process.versions.node,
      operatingSystem: process.platform,
      architecture: process.arch,
      browser: probed.browser,
      adapter: probed.adapter,
      locale: "en-US",
      timezone: "UTC",
      externalNetworkBlocked: true,
      mode: input.command.ci ? "production" : "development",
    },
    probe: { producer: probed.producer, adapter: probed.adapter, durationMs },
    observations: probed.observations,
    coverageEvidenceAttestationId: `coverage-${checkRunId}`,
  });
  const parsedReport = CheckReportV1Schema.parse(report);
  const written = await input.services.writeCheck({ root: input.root, report: parsedReport, intent: state.intent });
  const reporterPaths = [...new Set(input.command.reporters
    .filter((reporter) => reporter.startsWith("json:"))
    .map((reporter) => reporter.slice("json:".length)))].sort();
  if (reporterPaths.length > 0) {
    await input.services.writeReporters({ root: input.root, runId: parsedReport.runId, report: parsedReport, paths: reporterPaths });
  }
  return { report: parsedReport, reportPath: written.reportPath, reporterPaths, exitCode: checkExit(parsedReport.result) };
}

async function executeAdd(
  command: Extract<ExecutablePublicCommand, { kind: "add" }>,
  context: PublicRuntimeContext,
  services: PublicExecutionServices,
): Promise<PublicExecutionResult> {
  if (!command.reference.startsWith(`${NACRE_FAMILY}@`)) {
    throw new PublicExecutionError("UNSUPPORTED_ARTIFACT", `AUORA v0.1 can install only ${NACRE_FAMILY}.`, { reference: command.reference });
  }
  const projectConfig = parseProjectConfig(await services.readJson(context.cwd, CONFIG_PATH, "AUORA project config"));
  const resolved = await services.resolveTrustedRelease(command.reference);
  const exactRef = formatArtifactRef(resolved.release.manifest.ref);
  if (!exactRef.startsWith(`${NACRE_FAMILY}@`)) {
    throw new PublicExecutionError("LOCK_BINDING_MISMATCH", "The verified release resolver returned a different artifact family.", { requested: command.reference, resolved: exactRef });
  }
  if (!command.reference.endsWith("@stable") && command.reference !== exactRef) {
    throw new PublicExecutionError("LOCK_BINDING_MISMATCH", "The verified release resolver returned a different immutable reference.", { requested: command.reference, resolved: exactRef });
  }
  const result = await services.installRelease({
    root: context.cwd,
    release: resolved.release,
    projectConfig,
    resolveBytes: resolved.resolveBytes,
    lockContext: resolved.lockContext,
    transactionId: `install-nacre-${resolved.release.manifest.ref.version.replace(/[^a-z0-9]+/gu, "-")}`,
    ...(command.dryRun ? { dryRun: true } : {}),
  });
  const output = {
    ok: true,
    command: "add",
    sourceChanged: result.transaction.status === "committed" && result.transaction.changedPaths.length > 0,
    dryRun: command.dryRun,
    requestedRef: command.reference,
    artifactRef: result.artifactRef,
    sourceDigest: result.sourceDigest,
    profileId: result.profileId,
    deliveryId: result.deliveryId,
    intentPath: result.intentPath,
    assertionPlanPath: result.assertionPlanPath,
    lockPath: result.lockPath,
    transaction: result.transaction,
  };
  return {
    exitCode: 0,
    output: command.json ? output : [
      `AUORA ADD_OK · ${command.dryRun ? "Verified dry run" : "Verified exact-source install"}`,
      `Artifact: ${result.artifactRef}`,
      `Source: ${result.sourceDigest}`,
      `Profile: ${result.profileId}`,
      `Lock: ${result.lockPath}`,
      "",
    ].join("\n"),
  };
}

async function executeCheck(
  command: Extract<ExecutablePublicCommand, { kind: "check" }>,
  context: PublicRuntimeContext,
  services: PublicExecutionServices,
): Promise<PublicExecutionResult> {
  const checked = await performCheck({ root: context.cwd, command, services });
  const reporters = [...new Set(command.reporters)];
  const output = {
    ok: checked.report.result === "passed",
    command: "check",
    sourceChanged: false,
    result: checked.report.result,
    runId: checked.report.runId,
    artifactRef: formatArtifactRef(checked.report.artifactRef),
    sourceDigest: checked.report.sourceDigest,
    reportPath: checked.reportPath,
    reporters,
    reporterPaths: checked.reporterPaths,
  };
  return {
    exitCode: checked.exitCode,
    output: command.json ? output : renderCheckReporters(checked.report, checked.reportPath, reporters),
  };
}

async function executeExplain(
  command: Extract<ExecutablePublicCommand, { kind: "explain" }>,
  context: PublicRuntimeContext,
  services: PublicExecutionServices,
): Promise<PublicExecutionResult> {
  const state = await loadProjectState(context.cwd, services);
  const reportPath = `.auora/runs/${command.runId}/report.json`;
  const report = await services.readJson(context.cwd, reportPath, "AUORA check report");
  const result = await services.writeBrief({ root: context.cwd, report, intent: state.intent });
  const output = {
    ok: true,
    command: "explain",
    sourceChanged: false,
    runId: command.runId,
    briefPath: result.briefPath,
    proposalPath: result.brief.next.proposalPath,
  };
  return {
    exitCode: 0,
    output: command.json ? output : [
      "AUORA EXPLAIN_OK · Sanitized proposal-only repair brief written",
      `Run: ${command.runId}`,
      `Brief: ${result.briefPath}`,
      `Proposal: ${result.brief.next.proposalPath}`,
      "",
    ].join("\n"),
  };
}

async function executeApply(
  command: Extract<ExecutablePublicCommand, { kind: "apply" }>,
  context: PublicRuntimeContext,
  services: PublicExecutionServices,
): Promise<PublicExecutionResult> {
  if (command.url) validatePublicLoopbackUrl(command.url);
  const state = await loadProjectState(context.cwd, services);
  const proposalResult = PatchProposalV1Schema.safeParse(await services.readJson(context.cwd, command.proposalPath, "AUORA patch proposal"));
  if (!proposalResult.success) throw invalidState("The patch proposal does not match PatchProposalV1.", { path: command.proposalPath });
  const proposal: PatchProposalV1 = proposalResult.data;
  const beforeReport = await services.readJson(context.cwd, `.auora/runs/${proposal.baseRunId}/report.json`, "AUORA before report");
  const result = await services.applyRepair({
    root: context.cwd,
    beforeReport,
    proposal,
    intentContract: state.intent,
    humanApproval: command.yes,
    transactionId: `apply-${proposal.id}`,
    ...(command.dryRun ? { dryRun: true } : {}),
    async recheck() {
      const checked = await performCheck({
        root: context.cwd,
        command: {
          kind: "check",
          ci: true,
          reporters: ["human"],
          json: true,
          ...(command.url ? { url: command.url } : {}),
        },
        services,
      });
      return checked.report;
    },
  });
  const sourceChanged = result.status === "accepted";
  const exitCode = result.status === "rejected" ? 5 : 0;
  const output = {
    ok: result.status !== "rejected",
    command: "apply",
    sourceChanged,
    status: result.status,
    proposalId: proposal.id,
    beforeRunId: proposal.baseRunId,
    afterRunId: result.afterReport?.runId ?? null,
    delta: result.delta,
    application: result.application,
    rollback: result.rollback,
  };
  return {
    exitCode,
    output: command.json ? output : [
      `AUORA APPLY_${result.status.toLocaleUpperCase("en-US").replaceAll("-", "_")} · ${result.status}`,
      `Proposal: ${proposal.id}`,
      `Source changed: ${sourceChanged ? "yes" : "no"}`,
      ...(result.afterReport ? [`Recheck: ${result.afterReport.runId}`] : []),
      "",
    ].join("\n"),
  };
}

export async function executePublicCommand(
  command: ExecutablePublicCommand,
  context: PublicRuntimeContext,
  services: PublicExecutionServices = defaultPublicExecutionServices,
): Promise<PublicExecutionResult> {
  if (command.kind === "add") return executeAdd(command, context, services);
  if (command.kind === "check") return executeCheck(command, context, services);
  if (command.kind === "explain") return executeExplain(command, context, services);
  return executeApply(command, context, services);
}

import { createPublicKey } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  CheckReportV1Schema,
  stableSerialize,
  type CheckReportV1,
} from "../../packages/catalog-contracts/src/index.js";
import { nacreControlPlaneParameters } from "../../packages/artifacts-react/src/templates/nacre-control-plane/parameters.js";
import {
  VerifiedCatalogSnapshot,
  VerifiedReleaseEnvelope,
  buildNacreCandidate,
  sha256Digest,
} from "../../packages/release-engine/src/index.js";
import { prettyJson } from "./canonical.js";
import { PUBLIC_RELEASE_CLAIM, TECHNICAL_PREVIEW_SCOPE } from "./constants.js";
import { INTENTIONAL_DRIFT_RULE_IDS } from "./proposal.js";
import { validateImmutableProofBundle } from "./proof.js";
import { reconstructAndVerifyOriginal } from "./original.js";

export const TECHNICAL_PREVIEW_POINTER_PATH = "data/evidence/nacre/technical-preview.json" as const;
const POINTER_SCHEMA_VERSION = "auora.technical-preview-pointer/1.0.0" as const;
const PROOF_PREFIX = "runs/technical-preview/consumer" as const;

export interface TechnicalPreviewPointer {
  readonly schemaVersion: typeof POINTER_SCHEMA_VERSION;
  readonly scope: typeof TECHNICAL_PREVIEW_SCOPE;
  readonly publicReleaseClaim: typeof PUBLIC_RELEASE_CLAIM;
  readonly generatedAt: string;
  readonly source: { readonly ref: string; readonly digest: string };
  readonly proof: {
    readonly bundleDigest: string;
    readonly relativeDirectory: string;
    readonly integrityPath: string;
  };
  readonly gates: {
    readonly exactDriftRuleIds: readonly string[];
    readonly requestedBehaviorPassCount: number;
    readonly repairedResult: "passed";
    readonly independentResult: "passed";
    readonly rollbackStatus: "rolled-back";
    readonly acceptedRepairStatus: "accepted";
    readonly requestedBehaviorSurvival: "preserved";
  };
  readonly frames: {
    readonly original: { readonly report: string; readonly screenshot: string };
    readonly transition: { readonly attestation: string };
    readonly drift: { readonly report: string; readonly screenshot: string };
    readonly rollback: { readonly record: string };
    readonly repaired: { readonly report: string; readonly screenshot: string };
    readonly independent: { readonly report: string };
  };
  readonly timings: { readonly totalMs: number; readonly path: string };
}

function repoPath(...segments: string[]): string {
  return segments.join("/");
}

async function readJson(filePath: string): Promise<unknown> {
  return JSON.parse(await readFile(filePath, "utf8")) as unknown;
}

function exactDrift(report: CheckReportV1): void {
  const actual = report.designResults
    .filter(({ result }) => result === "failed" || result === "drift")
    .map(({ ruleId }) => ruleId)
    .sort();
  const expected = [...INTENTIONAL_DRIFT_RULE_IDS].sort();
  if (stableSerialize(actual) !== stableSerialize(expected)) throw new Error("Technical-preview pointer requires exactly the five declared drift rules.");
}

function allRequestedPassed(report: CheckReportV1, exactCount: number): void {
  if (report.requestedBehaviorResults.length !== exactCount || report.requestedBehaviorResults.some(({ result }) => result !== "passed")) {
    throw new Error(`Technical-preview pointer requires exactly ${exactCount} passing requested behaviors.`);
  }
}

function allDesignPassed(report: CheckReportV1): void {
  if (report.result !== "passed" || report.designResults.some(({ result }) => result !== "passed" && result !== "aligned")) {
    throw new Error("Technical-preview pointer requires a fully passing design report.");
  }
}

function object(value: unknown, label: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`Technical-preview ${label} must be an object.`);
  return value as Record<string, unknown>;
}

async function verifyTrustAttestation(input: {
  readonly value: unknown;
  readonly label: string;
  readonly expectedRef: string;
  readonly expectedSourceDigest: string;
  readonly prerequisiteDigests: readonly string[];
}): Promise<void> {
  const attestation = object(input.value, `${input.label} trust attestation`);
  const trustRecord = object(attestation.trustRecord, `${input.label} trust record`);
  const publicKeys = object(attestation.publicKeys, `${input.label} public keys`);
  if (attestation.scope !== TECHNICAL_PREVIEW_SCOPE
    || attestation.publicReleaseClaim !== false
    || trustRecord.scope !== TECHNICAL_PREVIEW_SCOPE
    || trustRecord.publicReleaseClaim !== false
    || trustRecord.privateMaterialPersisted !== false) {
    throw new Error(`Technical-preview ${input.label} trust attestation crossed the non-release boundary.`);
  }
  const resolvePublicKey = (keyId: string) => {
    const pem = publicKeys[keyId];
    return typeof pem === "string" ? createPublicKey(pem) : undefined;
  };
  const release = await VerifiedReleaseEnvelope.verify(attestation.release, resolvePublicKey);
  await VerifiedCatalogSnapshot.verify({ generation: attestation.catalog, manifests: [release.manifest], resolvePublicKey });
  const ref = `${release.manifest.ref.namespace}/${release.manifest.ref.slug}@${release.manifest.ref.version}`;
  const catalog = object(attestation.catalog, `${input.label} catalog generation`);
  const prerequisites = Array.isArray(trustRecord.prerequisiteDigests)
    ? [...trustRecord.prerequisiteDigests].sort()
    : [];
  if (ref !== input.expectedRef
    || release.manifest.sourceDigest !== input.expectedSourceDigest
    || trustRecord.releaseManifestDigest !== sha256Digest(stableSerialize(attestation.release))
    || trustRecord.catalogGenerationDigest !== catalog.generationDigest
    || stableSerialize(prerequisites) !== stableSerialize([...input.prerequisiteDigests].sort())) {
    throw new Error(`Technical-preview ${input.label} trust attestation is not bound to the declared source and prerequisites.`);
  }
}

export function assertCurrentCandidateDigest(pointerDigest: string, currentCandidateDigest: string): void {
  if (pointerDigest !== currentCandidateDigest) {
    throw new Error("Technical-preview evidence is stale because the current Nacre candidate source digest has changed.");
  }
}

function exactProofRelativeDirectory(projectRoot: string, proofDirectory: string, bundleDigest: string): string {
  const relative = path.relative(projectRoot, proofDirectory).split(path.sep).join("/");
  const expected = `${PROOF_PREFIX}/${bundleDigest.slice("sha256:".length)}`;
  if (relative !== expected) throw new Error("Technical-preview proof directory is not the content-addressed repository path.");
  return relative;
}

export async function deriveTechnicalPreviewPointer(input: {
  readonly projectRoot: string;
  readonly proofDirectory: string;
}): Promise<TechnicalPreviewPointer> {
  const proof = await validateImmutableProofBundle(input.proofDirectory);
  const relativeDirectory = exactProofRelativeDirectory(input.projectRoot, input.proofDirectory, proof.bundleDigest);
  const integrity = await readJson(path.join(input.proofDirectory, "integrity.json")) as {
    readonly metadata?: {
      readonly intendedDriftRuleIds?: unknown;
      readonly requestedBehaviorCount?: unknown;
      readonly refs?: unknown;
      readonly publicReleaseClaim?: unknown;
    };
  };
  if (stableSerialize(integrity.metadata?.intendedDriftRuleIds) !== stableSerialize([...INTENTIONAL_DRIFT_RULE_IDS])
    || integrity.metadata?.requestedBehaviorCount !== 6
    || stableSerialize(integrity.metadata?.refs) !== stableSerialize(["auora/nacre-control-plane@1.0.0", "auora/nacre-control-plane@1.1.0"])
    || integrity.metadata?.publicReleaseClaim !== false) {
    throw new Error("Technical-preview integrity metadata does not match the closed journey contract.");
  }
  const knownFiles = new Set(proof.files.map(({ path: filePath }) => filePath));
  const required = [
    "attestations/original.json",
    "attestations/contract-transition.json",
    "attestations/trust-baseline.json",
    "attestations/trust-requested.json",
    "repair/apply.json",
    "repair/rollback-drill.json",
    "reports/original.json",
    "reports/drift.json",
    "reports/repaired.json",
    "reports/independent-recheck.json",
    "screenshots/original-desktop.png",
    "screenshots/drift-mobile.png",
    "screenshots/repaired-desktop.png",
    "timings.json",
  ] as const;
  if (required.some((filePath) => !knownFiles.has(filePath))) throw new Error("Technical-preview proof is missing a pointer-required file.");

  const absolute = (relative: string) => path.join(input.proofDirectory, relative);
  const [original, drift, repaired, independent] = await Promise.all([
    readJson(absolute("reports/original.json")).then((value) => CheckReportV1Schema.parse(value)),
    readJson(absolute("reports/drift.json")).then((value) => CheckReportV1Schema.parse(value)),
    readJson(absolute("reports/repaired.json")).then((value) => CheckReportV1Schema.parse(value)),
    readJson(absolute("reports/independent-recheck.json")).then((value) => CheckReportV1Schema.parse(value)),
  ]);
  if (original.result !== "passed") throw new Error("Technical-preview Original report must pass.");
  if (drift.result !== "failed") throw new Error("Technical-preview drift report must fail.");
  exactDrift(drift);
  allRequestedPassed(drift, 6);
  allDesignPassed(repaired);
  allRequestedPassed(repaired, 6);
  allDesignPassed(independent);
  allRequestedPassed(independent, 6);
  if (original.artifactRef.namespace !== "auora" || original.artifactRef.slug !== "nacre-control-plane" || original.artifactRef.version !== "1.0.0"
    || drift.artifactRef.namespace !== "auora" || drift.artifactRef.slug !== "nacre-control-plane" || drift.artifactRef.version !== "1.1.0") {
    throw new Error("Technical-preview Original and drift reports do not bind the exact transition refs.");
  }
  if (repaired.sourceDigest !== independent.sourceDigest
    || repaired.artifactRef.namespace !== "auora"
    || repaired.artifactRef.slug !== "nacre-control-plane"
    || repaired.artifactRef.version !== "1.1.0"
    || stableSerialize(repaired.artifactRef) !== stableSerialize(independent.artifactRef)) {
    throw new Error("Technical-preview repaired and independent reports must bind the same requested release source.");
  }
  const currentCandidate = await buildNacreCandidate(input.projectRoot, nacreControlPlaneParameters);
  assertCurrentCandidateDigest(independent.sourceDigest, currentCandidate.candidateManifest.sourceDigest);
  const transition = await readJson(absolute("attestations/contract-transition.json")) as {
    readonly scope?: unknown;
    readonly publicReleaseClaim?: unknown;
    readonly sourceDigest?: unknown;
    readonly transitionDigest?: unknown;
    readonly from?: { readonly ref?: unknown; readonly contractId?: unknown; readonly contractDigest?: unknown };
    readonly to?: { readonly ref?: unknown; readonly contractId?: unknown; readonly contractDigest?: unknown };
  };
  const { transitionDigest, ...transitionPayload } = transition;
  if (transition.scope !== TECHNICAL_PREVIEW_SCOPE
    || transition.publicReleaseClaim !== false
    || transition.sourceDigest !== original.sourceDigest
    || transitionDigest !== sha256Digest(stableSerialize(transitionPayload))
    || transition.from?.ref !== "auora/nacre-control-plane@1.0.0"
    || transition.from?.contractId !== original.intentContractId
    || transition.from?.contractDigest !== original.intentContractDigest
    || transition.to?.ref !== "auora/nacre-control-plane@1.1.0"
    || transition.to?.contractId !== drift.intentContractId
    || transition.to?.contractDigest !== drift.intentContractDigest
    || drift.intentContractId !== repaired.intentContractId
    || drift.intentContractDigest !== repaired.intentContractDigest
    || repaired.intentContractId !== independent.intentContractId
    || repaired.intentContractDigest !== independent.intentContractDigest) {
    throw new Error("Technical-preview transition attestation does not bind Original to the requested contract ref.");
  }
  const [originalAttestation, reconstructedOriginal, baselineTrust, requestedTrust] = await Promise.all([
    readJson(absolute("attestations/original.json")),
    reconstructAndVerifyOriginal(input.projectRoot),
    readJson(absolute("attestations/trust-baseline.json")),
    readJson(absolute("attestations/trust-requested.json")),
  ]);
  const originalRecord = object(originalAttestation, "Original attestation");
  if (originalRecord.attestationDigest !== reconstructedOriginal.attestationDigest
    || originalRecord.snapshotId !== reconstructedOriginal.snapshotId
    || originalRecord.declaredSnapshotDigest !== reconstructedOriginal.declaredSnapshotDigest
    || stableSerialize(originalRecord.fileDigests) !== stableSerialize(reconstructedOriginal.fileDigests)) {
    throw new Error("Technical-preview Original attestation does not match the frozen reconstructed source.");
  }
  await Promise.all([
    verifyTrustAttestation({
      value: baselineTrust,
      label: "Original",
      expectedRef: "auora/nacre-control-plane@1.0.0",
      expectedSourceDigest: original.sourceDigest,
      prerequisiteDigests: [reconstructedOriginal.attestationDigest],
    }),
    verifyTrustAttestation({
      value: requestedTrust,
      label: "requested",
      expectedRef: "auora/nacre-control-plane@1.1.0",
      expectedSourceDigest: original.sourceDigest,
      prerequisiteDigests: [reconstructedOriginal.attestationDigest, String(transitionDigest)],
    }),
  ]);
  const runIds = new Set([original.runId, drift.runId, repaired.runId, independent.runId]);
  if (runIds.size !== 4) throw new Error("Technical-preview reports must come from four distinct runs.");

  const rollbackRecord = await readJson(absolute("repair/rollback-drill.json")) as {
    readonly result?: {
      readonly status?: unknown;
      readonly beforeRunId?: unknown;
      readonly rollback?: { readonly status?: unknown };
    };
  };
  const applyRecord = await readJson(absolute("repair/apply.json")) as {
    readonly status?: unknown;
    readonly beforeRunId?: unknown;
    readonly afterRunId?: unknown;
    readonly delta?: { readonly requestedBehaviorSurvival?: unknown };
    readonly rollback?: unknown;
  };
  if (rollbackRecord?.result?.status !== "rejected"
    || rollbackRecord?.result?.beforeRunId !== drift.runId
    || rollbackRecord?.result?.rollback?.status !== "rolled-back") {
    throw new Error("Technical-preview pointer requires a rejected repair with exact transactional rollback.");
  }
  if (applyRecord?.status !== "accepted"
    || applyRecord?.beforeRunId !== drift.runId
    || applyRecord?.afterRunId !== repaired.runId
    || applyRecord?.delta?.requestedBehaviorSurvival !== "preserved"
    || applyRecord?.rollback !== null) {
    throw new Error("Technical-preview pointer requires an accepted repair with requested-behavior survival.");
  }
  const timings = await readJson(absolute("timings.json")) as Record<string, unknown>;
  if (!Number.isInteger(timings.total) || Number(timings.total) < 1) throw new Error("Technical-preview proof has no honest total timing.");

  const link = (relative: string) => repoPath(relativeDirectory, relative);
  return {
    schemaVersion: POINTER_SCHEMA_VERSION,
    scope: TECHNICAL_PREVIEW_SCOPE,
    publicReleaseClaim: PUBLIC_RELEASE_CLAIM,
    generatedAt: independent.completedAt,
    source: {
      ref: `${independent.artifactRef.namespace}/${independent.artifactRef.slug}@${independent.artifactRef.version}`,
      digest: independent.sourceDigest,
    },
    proof: {
      bundleDigest: proof.bundleDigest,
      relativeDirectory,
      integrityPath: link("integrity.json"),
    },
    gates: {
      exactDriftRuleIds: [...INTENTIONAL_DRIFT_RULE_IDS],
      requestedBehaviorPassCount: 6,
      repairedResult: "passed",
      independentResult: "passed",
      rollbackStatus: "rolled-back",
      acceptedRepairStatus: "accepted",
      requestedBehaviorSurvival: "preserved",
    },
    frames: {
      original: { report: link("reports/original.json"), screenshot: link("screenshots/original-desktop.png") },
      transition: { attestation: link("attestations/contract-transition.json") },
      drift: { report: link("reports/drift.json"), screenshot: link("screenshots/drift-mobile.png") },
      rollback: { record: link("repair/rollback-drill.json") },
      repaired: { report: link("reports/repaired.json"), screenshot: link("screenshots/repaired-desktop.png") },
      independent: { report: link("reports/independent-recheck.json") },
    },
    timings: { totalMs: Number(timings.total), path: link("timings.json") },
  };
}

export async function writeTechnicalPreviewPointer(input: {
  readonly projectRoot: string;
  readonly proofDirectory: string;
}): Promise<{ readonly pointer: TechnicalPreviewPointer; readonly pointerPath: string }> {
  const pointer = await deriveTechnicalPreviewPointer(input);
  const pointerPath = path.join(input.projectRoot, TECHNICAL_PREVIEW_POINTER_PATH);
  await mkdir(path.dirname(pointerPath), { recursive: true });
  await writeFile(pointerPath, prettyJson(pointer), { encoding: "utf8", mode: 0o644 });
  return { pointer, pointerPath };
}

export async function validateTechnicalPreviewPointer(projectRoot: string): Promise<TechnicalPreviewPointer> {
  const pointerPath = path.join(projectRoot, TECHNICAL_PREVIEW_POINTER_PATH);
  const pointerText = await readFile(pointerPath, "utf8");
  const untrusted = JSON.parse(pointerText) as {
    readonly schemaVersion?: unknown;
    readonly scope?: unknown;
    readonly publicReleaseClaim?: unknown;
    readonly proof?: { readonly bundleDigest?: unknown; readonly relativeDirectory?: unknown };
  };
  const bundleDigest = typeof untrusted.proof?.bundleDigest === "string" ? untrusted.proof.bundleDigest : "";
  const relativeDirectory = typeof untrusted.proof?.relativeDirectory === "string" ? untrusted.proof.relativeDirectory : "";
  if (untrusted?.schemaVersion !== POINTER_SCHEMA_VERSION
    || untrusted?.scope !== TECHNICAL_PREVIEW_SCOPE
    || untrusted?.publicReleaseClaim !== false
    || !/^sha256:[a-f0-9]{64}$/u.test(bundleDigest)
    || relativeDirectory !== `${PROOF_PREFIX}/${bundleDigest.slice("sha256:".length)}`) {
    throw new Error("Technical-preview evidence pointer is malformed or exceeds the non-release boundary.");
  }
  const proofDirectory = path.join(projectRoot, relativeDirectory);
  const derived = await deriveTechnicalPreviewPointer({ projectRoot, proofDirectory });
  if (pointerText !== prettyJson(derived)) throw new Error("Technical-preview evidence pointer is noncanonical or does not match its immutable proof.");
  return derived;
}

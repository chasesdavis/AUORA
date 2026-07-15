import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

type UnknownRecord = Record<string, unknown>;

interface PointerFrames {
  original: { report: string; screenshot: string };
  transition: { attestation: string };
  drift: { report: string; screenshot: string };
  rollback: { record: string };
  repaired: { report: string; screenshot: string };
  independent: { report: string };
}

interface TechnicalPreviewPointer {
  schemaVersion: "auora.technical-preview-pointer/1.0.0";
  scope: "technical-preview-test-only";
  publicReleaseClaim: false;
  generatedAt: string;
  source: { ref: string; digest: string };
  proof: { bundleDigest: string; relativeDirectory: string; integrityPath: string };
  gates: {
    exactDriftRuleIds: string[];
    requestedBehaviorPassCount: number;
    repairedResult: "passed";
    independentResult: "passed";
    rollbackStatus: "rolled-back";
    acceptedRepairStatus: "accepted";
    requestedBehaviorSurvival: "preserved";
  };
  frames: PointerFrames;
  timings: { totalMs: number; path: string };
}

export interface TechnicalPreviewStage {
  id: "original" | "transition" | "drift" | "rollback" | "repaired" | "independent";
  index: string;
  title: string;
  state: string;
  tone: "success" | "warning" | "error";
  summary: string;
  evidencePath: string;
}

export interface TechnicalPreviewEvidence {
  scope: "technical-preview-test-only";
  publicReleaseClaim: false;
  generatedAt: string;
  sourceRef: string;
  sourceDigest: string;
  bundleDigest: string;
  integrityPath: string;
  relativeDirectory: string;
  requestedBehaviorPassCount: number;
  exactDriftRuleIds: string[];
  stages: TechnicalPreviewStage[];
}

function record(value: unknown, label: string): UnknownRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`Invalid AUORA technical-preview ${label}.`);
  return value as UnknownRecord;
}

function records(value: unknown, label: string): UnknownRecord[] {
  if (!Array.isArray(value)) throw new Error(`Invalid AUORA technical-preview ${label}.`);
  return value.map((item, index) => record(item, `${label} item ${index + 1}`));
}

function text(value: unknown, label: string): string {
  if (typeof value !== "string" || !value) throw new Error(`Invalid AUORA technical-preview ${label}.`);
  return value;
}

function repositoryRoot(): string {
  const candidates = [process.cwd(), path.resolve(process.cwd(), "../..")];
  const root = candidates.find((candidate) => existsSync(path.join(candidate, "data/evidence/nacre/technical-preview.json")));
  if (!root) throw new Error("Missing data/evidence/nacre/technical-preview.json. Run `pnpm consumer:preview` before building the Store.");
  return root;
}

function safeRepositoryPath(root: string, relativePath: string): string {
  if (path.isAbsolute(relativePath) || relativePath.includes("\\")) throw new Error(`Unsafe AUORA evidence path: ${relativePath}`);
  const resolved = path.resolve(root, relativePath);
  const relative = path.relative(root, resolved);
  if (!relative || relative.startsWith("..") || path.isAbsolute(relative)) throw new Error(`Unsafe AUORA evidence path: ${relativePath}`);
  return resolved;
}

function jsonFile(root: string, relativePath: string, label: string): UnknownRecord {
  const filePath = safeRepositoryPath(root, relativePath);
  if (!existsSync(filePath)) throw new Error(`Missing AUORA ${label}: ${relativePath}`);
  return record(JSON.parse(readFileSync(filePath, "utf8")) as unknown, label);
}

function parsePointer(value: unknown): TechnicalPreviewPointer {
  const pointer = record(value, "pointer");
  if (pointer.schemaVersion !== "auora.technical-preview-pointer/1.0.0" || pointer.scope !== "technical-preview-test-only" || pointer.publicReleaseClaim !== false) {
    throw new Error("The AUORA technical-preview pointer crossed its release boundary.");
  }
  const source = record(pointer.source, "source binding");
  const proof = record(pointer.proof, "proof binding");
  const gates = record(pointer.gates, "gate summary");
  const frames = record(pointer.frames, "frame summary");
  const original = record(frames.original, "Original frame");
  const transition = record(frames.transition, "contract transition frame");
  const drift = record(frames.drift, "drift frame");
  const rollback = record(frames.rollback, "rollback frame");
  const repaired = record(frames.repaired, "repaired frame");
  const independent = record(frames.independent, "independent frame");
  const timings = record(pointer.timings, "timings");
  const exactDriftRuleIds = gates.exactDriftRuleIds;
  if (!Array.isArray(exactDriftRuleIds) || exactDriftRuleIds.length !== 5 || exactDriftRuleIds.some((id) => typeof id !== "string" || !id)) {
    throw new Error("AUORA technical preview must bind exactly five drift rule IDs.");
  }
  if (gates.requestedBehaviorPassCount !== 6 || gates.repairedResult !== "passed" || gates.independentResult !== "passed" || gates.rollbackStatus !== "rolled-back" || gates.acceptedRepairStatus !== "accepted" || gates.requestedBehaviorSurvival !== "preserved") {
    throw new Error("AUORA technical-preview gate summary is incomplete.");
  }
  if (typeof timings.totalMs !== "number" || !Number.isFinite(timings.totalMs) || timings.totalMs < 0) throw new Error("Invalid AUORA technical-preview timing.");
  return {
    schemaVersion: pointer.schemaVersion,
    scope: pointer.scope,
    publicReleaseClaim: pointer.publicReleaseClaim,
    generatedAt: text(pointer.generatedAt, "generation timestamp"),
    source: { ref: text(source.ref, "source ref"), digest: text(source.digest, "source digest") },
    proof: {
      bundleDigest: text(proof.bundleDigest, "bundle digest"),
      relativeDirectory: text(proof.relativeDirectory, "proof directory"),
      integrityPath: text(proof.integrityPath, "integrity path"),
    },
    gates: {
      exactDriftRuleIds: exactDriftRuleIds as string[],
      requestedBehaviorPassCount: 6,
      repairedResult: "passed",
      independentResult: "passed",
      rollbackStatus: "rolled-back",
      acceptedRepairStatus: "accepted",
      requestedBehaviorSurvival: "preserved",
    },
    frames: {
      original: { report: text(original.report, "Original report path"), screenshot: text(original.screenshot, "Original screenshot path") },
      transition: { attestation: text(transition.attestation, "transition attestation path") },
      drift: { report: text(drift.report, "drift report path"), screenshot: text(drift.screenshot, "drift screenshot path") },
      rollback: { record: text(rollback.record, "rollback record path") },
      repaired: { report: text(repaired.report, "repaired report path"), screenshot: text(repaired.screenshot, "repaired screenshot path") },
      independent: { report: text(independent.report, "independent report path") },
    },
    timings: { totalMs: timings.totalMs, path: text(timings.path, "timings path") },
  };
}

export function loadTechnicalPreviewEvidence(): TechnicalPreviewEvidence {
  const root = repositoryRoot();
  const pointerPath = path.join(root, "data/evidence/nacre/technical-preview.json");
  const pointer = parsePointer(JSON.parse(readFileSync(pointerPath, "utf8")) as unknown);

  const original = jsonFile(root, pointer.frames.original.report, "Original report");
  const transition = jsonFile(root, pointer.frames.transition.attestation, "contract transition attestation");
  const drift = jsonFile(root, pointer.frames.drift.report, "drift report");
  const rollback = jsonFile(root, pointer.frames.rollback.record, "rollback record");
  const repaired = jsonFile(root, pointer.frames.repaired.report, "repaired report");
  const independent = jsonFile(root, pointer.frames.independent.report, "independent recheck report");
  for (const asset of [pointer.frames.original.screenshot, pointer.frames.drift.screenshot, pointer.frames.repaired.screenshot, pointer.proof.integrityPath, pointer.timings.path]) {
    if (!existsSync(safeRepositoryPath(root, asset))) throw new Error(`Missing AUORA technical-preview evidence: ${asset}`);
  }

  const originalResult = text(original.result, "Original result");
  const driftResult = text(drift.result, "drift result");
  const repairedResult = text(repaired.result, "repaired result");
  const independentResult = text(independent.result, "independent result");
  if (originalResult !== "passed" || driftResult !== "failed" || repairedResult !== "passed" || independentResult !== "passed") {
    throw new Error("AUORA technical-preview reports do not match the declared proof sequence.");
  }
  const driftFindings = records(drift.designResults, "drift design results")
    .filter((result) => result.result === "failed" || result.result === "drift");
  const failedFindings = driftFindings.filter((result) => result.result === "failed" && result.enforcement === "hard");
  const softDriftFindings = driftFindings.filter((result) => result.result === "drift" && result.enforcement === "soft");
  const findingIds = driftFindings.map((result) => text(result.ruleId, "drift rule ID")).sort();
  const declaredFindingIds = [...pointer.gates.exactDriftRuleIds].sort();
  if (driftFindings.length !== 5
    || failedFindings.length + softDriftFindings.length !== driftFindings.length
    || JSON.stringify(findingIds) !== JSON.stringify(declaredFindingIds)) {
    throw new Error("AUORA technical-preview drift findings do not match the declared five-rule split.");
  }
  const transitionAuthorization = text(transition.authorization, "contract transition authorization");
  if (transitionAuthorization !== "human-recorded-approval-queue-request") throw new Error("AUORA technical preview is missing the recorded approval-queue contract transition.");
  const rollbackResult = record(rollback.result, "rollback result");
  const rollbackStatus = record(rollbackResult.rollback, "rollback status");
  if (rollbackResult.status !== "rejected" || rollbackStatus.status !== "rolled-back") throw new Error("AUORA CSS-only partial repair did not prove rejection and rollback.");

  return {
    scope: pointer.scope,
    publicReleaseClaim: pointer.publicReleaseClaim,
    generatedAt: pointer.generatedAt,
    sourceRef: pointer.source.ref,
    sourceDigest: pointer.source.digest,
    bundleDigest: pointer.proof.bundleDigest,
    integrityPath: pointer.proof.integrityPath,
    relativeDirectory: pointer.proof.relativeDirectory,
    requestedBehaviorPassCount: pointer.gates.requestedBehaviorPassCount,
    exactDriftRuleIds: pointer.gates.exactDriftRuleIds,
    stages: [
      { id: "original", index: "01", title: "Original", state: "Passed", tone: "success", summary: "The reconstructed baseline passed its original contract before the product request changed.", evidencePath: pointer.frames.original.report },
      { id: "transition", index: "02", title: "Requested contract", state: "Recorded", tone: "warning", summary: "The approval-queue request became an explicit, human-recorded contract transition.", evidencePath: pointer.frames.transition.attestation },
      { id: "drift", index: "03", title: "Behavior-complete drift", state: "5 findings", tone: "error", summary: `Exactly ${failedFindings.length} hard failures and ${softDriftFindings.length} soft drift findings were recorded while all ${pointer.gates.requestedBehaviorPassCount} requested behaviors passed.`, evidencePath: pointer.frames.drift.report },
      { id: "rollback", index: "04", title: "Partial repair", state: "Rolled back", tone: "warning", summary: "A CSS-only repair was rejected, then its exact writes were transactionally rolled back.", evidencePath: pointer.frames.rollback.record },
      { id: "repaired", index: "05", title: "Full repair", state: "Accepted", tone: "success", summary: "The bounded full repair passed and preserved the approval queue and its requested behavior.", evidencePath: pointer.frames.repaired.report },
      { id: "independent", index: "06", title: "Independent recheck", state: "Passed", tone: "success", summary: "A separate fresh check passed against the repaired source and unchanged requested contract.", evidencePath: pointer.frames.independent.report },
    ],
  };
}

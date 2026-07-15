import { access, mkdir, mkdtemp, readFile, realpath, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { chromium } from "@playwright/test";
import {
  CheckReportV1Schema,
  IntentContractV1Schema,
  PatchProposalV1Schema,
  stableSerialize,
  type CheckReportV1,
} from "../../packages/catalog-contracts/src/index.js";
import { nacreControlPlaneParameters } from "../../packages/artifacts-react/src/templates/nacre-control-plane/parameters.js";
import { buildNacreCandidate, sha256Digest } from "../../packages/release-engine/src/index.js";
import { CONSUMER_BRIDGE_SOURCE, technicalPreviewPayload, writeConsumerTrustPayload } from "./bridge.js";
import { prettyJson, sha256 } from "./canonical.js";
import { PUBLIC_RELEASE_CLAIM, TECHNICAL_PREVIEW_SCOPE } from "./constants.js";
import { createNacreDriftFrames } from "./drift.js";
import { createEphemeralTechnicalPreviewTrust } from "./ephemeral-trust.js";
import { reconstructAndVerifyOriginal } from "./original.js";
import { packAuditedAuoraArchives } from "./pack.js";
import { createIntentionalDriftProposal, INTENTIONAL_DRIFT_RULE_IDS } from "./proposal.js";
import {
  createCandidateVariant,
  createOriginalBaselineSidecars,
  rebindApprovalContract,
  rebindAssertionPlan,
} from "./release-variant.js";
import { runCommand, startManagedServer, type CommandResult, type ManagedServer } from "./process.js";
import { sanitizeProofValue, validateImmutableProofBundle, writeImmutableProofBundle } from "./proof.js";
import { writeConsumerTemplate } from "./template.js";

const TEMPLATE_ROOT = "packages/artifacts-react/src/templates/nacre-control-plane" as const;
const BASELINE_REF = "auora/nacre-control-plane@1.0.0" as const;
const REQUESTED_REF = "auora/nacre-control-plane@1.1.0" as const;
const PROFILE_ID = "next-app" as const;

interface JourneyCommand extends CommandResult {
  readonly label: string;
}

export interface ConsumerPreviewResult {
  readonly proofDirectory: string;
  readonly bundleDigest: string;
  readonly baselineRunId: string;
  readonly driftRunId: string;
  readonly repairedRunId: string;
  readonly independentRunId: string;
  readonly timings: Readonly<Record<string, number>>;
}

function jsonOutput(result: CommandResult): any {
  const value = result.stdout.trim();
  if (!value) throw new Error(`Expected JSON stdout from ${result.command}.`);
  return JSON.parse(value) as unknown;
}

async function exists(filePath: string): Promise<boolean> {
  try { await access(filePath); return true; } catch { return false; }
}

async function screenshot(url: string, viewport: { width: number; height: number }): Promise<Uint8Array> {
  const executablePath = chromium.executablePath();
  const browser = await chromium.launch({ executablePath, headless: true });
  try {
    const page = await browser.newPage({ viewport });
    await page.goto(url, { waitUntil: "networkidle", timeout: 30_000 });
    return new Uint8Array(await page.screenshot({ type: "png", fullPage: true }));
  } finally {
    await browser.close();
  }
}

function exactReportResults(report: CheckReportV1, expectedResult: "passed" | "failed"): void {
  if (report.result !== expectedResult) {
    const design = report.designResults
      .filter(({ result }) => result !== "passed" && result !== "aligned")
      .map(({ ruleId, result, actual }) => `${ruleId}=${result} (${actual.summary})`)
      .join(", ");
    const requested = report.requestedBehaviorResults
      .filter(({ result }) => result !== "passed")
      .map(({ ruleId, result, actual }) => `${ruleId}=${result} (${actual.summary})`)
      .join(", ");
    throw new Error(`Expected ${expectedResult} check, received ${report.result}; design: ${design || "none"}; requested: ${requested || "none"}.`);
  }
  if (expectedResult === "failed") {
    const failures = report.designResults
      .filter(({ result }) => result === "failed" || result === "drift")
      .map(({ ruleId }) => ruleId)
      .sort();
    const expected = [...INTENTIONAL_DRIFT_RULE_IDS].sort();
    if (stableSerialize(failures) !== stableSerialize(expected)) {
      throw new Error(`Drift check did not produce exactly five intended failures: ${failures.join(", ") || "none"}.`);
    }
    for (const result of report.designResults.filter(({ ruleId }) => expected.includes(ruleId as never))) {
      if (result.target?.resolution !== "resolved") throw new Error(`Drift rule ${result.ruleId} lacks a resolved source target.`);
    }
  }
  if (report.requestedBehaviorResults.some(({ result }) => result !== "passed")) {
    const outcomes = report.requestedBehaviorResults
      .map(({ ruleId, result, actual, target }) => [
        `${ruleId}=${result}`,
        `actual=${actual.summary}`,
        target ? `target=${target.locator.value}:${target.resolution}` : "target=none",
      ].join(" [") + "]")
      .join(", ");
    throw new Error(`Every requested approval-queue behavior must pass independently: ${outcomes}.`);
  }
}

async function loadReport(root: string, runId: string): Promise<CheckReportV1> {
  return CheckReportV1Schema.parse(JSON.parse(await readFile(path.join(root, `.auora/runs/${runId}/report.json`), "utf8")) as unknown);
}

export async function runConsumerTechnicalPreview(projectRoot: string): Promise<ConsumerPreviewResult> {
  const started = performance.now();
  const temporaryRoot = await mkdtemp(path.join(os.tmpdir(), "auora-clean-consumer-"));
  const packRoot = path.join(temporaryRoot, "packs");
  const consumerRoot = path.join(temporaryRoot, "consumer");
  const timings: Record<string, number> = {};
  const commands: JourneyCommand[] = [];
  const loopbackPorts: number[] = [];
  let server: ManagedServer | undefined;
  const timed = async <T>(label: string, action: () => Promise<T>): Promise<T> => {
    const before = performance.now();
    try { return await action(); } finally { timings[label] = Math.max(0, Math.round(performance.now() - before)); }
  };
  const command = async (label: string, commandName: string, args: readonly string[], options: { allowFailure?: boolean; timeoutMs?: number } = {}) => {
    const result = await timed(label, () => runCommand({
      command: commandName,
      args,
      cwd: consumerRoot,
      ...(options.allowFailure === undefined ? {} : { allowFailure: options.allowFailure }),
      timeoutMs: options.timeoutMs ?? 180_000,
    }));
    commands.push({ ...result, label });
    return result;
  };
  const bridge = (label: string, trustPath: string, args: readonly string[], allowFailure = false) => command(
    label,
    process.execPath,
    [".auora/consumer-bridge.mjs", "trusted-cli", trustPath, ...args],
    { allowFailure, timeoutMs: 180_000 },
  );

  try {
    await Promise.all([mkdir(packRoot, { recursive: true }), mkdir(consumerRoot, { recursive: true })]);
    const candidateBuild = await timed("candidate", () => buildNacreCandidate(projectRoot, nacreControlPlaneParameters));
    const original = await timed("original-reconstruction", () => reconstructAndVerifyOriginal(projectRoot));
    const currentBytes = new Map(await Promise.all(candidateBuild.candidateManifest.delivery.files.map(async ({ path: filePath }) => [
      filePath,
      new Uint8Array(await readFile(path.join(projectRoot, TEMPLATE_ROOT, filePath))),
    ] as const)));
    const originalBytes = new Map(currentBytes);
    for (const [filePath, bytes] of original.bytesByPath) originalBytes.set(filePath, new TextEncoder().encode(bytes));
    const originalFixtureDigest = sha256Digest(originalBytes.get("intent/original-fixture.json")!);

    const baselineVariant = createCandidateVariant({
      candidate: candidateBuild.candidateManifest,
      ref: { ...candidateBuild.candidateManifest.ref, version: "1.0.0" },
      deliveryBytes: originalBytes,
      sidecars(sourceDigest, artifactRef) {
        return {
          "next-app": createOriginalBaselineSidecars({ sourceDigest, artifactRoot: "app/auora/nacre-control-plane", artifactRef, originalFixtureDigest, profileId: "next-app" }),
          "next-src-app": createOriginalBaselineSidecars({ sourceDigest, artifactRoot: "src/app/auora/nacre-control-plane", artifactRef, originalFixtureDigest, profileId: "next-src-app" }),
        };
      },
    });
    const requestedVariant = createCandidateVariant({
      candidate: candidateBuild.candidateManifest,
      ref: { ...candidateBuild.candidateManifest.ref, version: "1.1.0" },
      deliveryBytes: originalBytes,
      sidecars(sourceDigest, artifactRef) {
        const app = rebindApprovalContract({ contract: candidateBuild.intentContracts["next-app"], sourceDigest, deliveryBytes: originalBytes, artifactRef });
        const srcApp = rebindApprovalContract({ contract: candidateBuild.intentContracts["next-src-app"], sourceDigest, deliveryBytes: originalBytes, artifactRef });
        return {
          "next-app": { contract: app, plan: rebindAssertionPlan({ plan: candidateBuild.assertionPlans["next-app"], contract: app }) },
          "next-src-app": { contract: srcApp, plan: rebindAssertionPlan({ plan: candidateBuild.assertionPlans["next-src-app"], contract: srcApp }) },
        };
      },
    });
    if (baselineVariant.sourceDigest !== requestedVariant.sourceDigest) throw new Error("Contract transition releases must carry identical Original source bytes.");
    const baselineContract = IntentContractV1Schema.parse(JSON.parse(baselineVariant.sidecarBytes[PROFILE_ID].intent));
    const requestedContract = IntentContractV1Schema.parse(JSON.parse(requestedVariant.sidecarBytes[PROFILE_ID].intent));
    const transition = {
      schemaVersion: "auora.technical-preview-contract-transition/1.0.0",
      scope: TECHNICAL_PREVIEW_SCOPE,
      publicReleaseClaim: PUBLIC_RELEASE_CLAIM,
      authorization: "human-recorded-approval-queue-request",
      recordedAt: "2026-07-14T14:32:00.000Z",
      from: { ref: BASELINE_REF, contractId: baselineContract.id, contractDigest: sha256Digest(stableSerialize(baselineContract)) },
      to: { ref: REQUESTED_REF, contractId: requestedContract.id, contractDigest: sha256Digest(stableSerialize(requestedContract)) },
      sourceDigest: baselineVariant.sourceDigest,
    } as const;
    const transitionDigest = sha256Digest(stableSerialize(transition));
    const baselineTrust = await createEphemeralTechnicalPreviewTrust({
      candidate: baselineVariant.candidate,
      prerequisiteDigests: [original.attestationDigest],
    });
    const requestedTrust = await createEphemeralTechnicalPreviewTrust({
      candidate: requestedVariant.candidate,
      prerequisiteDigests: [original.attestationDigest, transitionDigest],
    });

    const archives = await timed("pack", () => packAuditedAuoraArchives({ projectRoot, destination: packRoot }));
    await writeConsumerTemplate({ root: consumerRoot, archives, appRoot: "app" });
    await command("install", "pnpm", ["install", "--offline"], { timeoutMs: 240_000 });
    await mkdir(path.join(consumerRoot, ".auora"), { recursive: true });
    await writeFile(path.join(consumerRoot, ".auora/consumer-bridge.mjs"), CONSUMER_BRIDGE_SOURCE, "utf8");
    await writeConsumerTrustPayload(consumerRoot, ".auora/trust-baseline.json", technicalPreviewPayload({ trust: baselineTrust, variant: baselineVariant, profileId: PROFILE_ID }));
    await writeConsumerTrustPayload(consumerRoot, ".auora/trust-requested.json", technicalPreviewPayload({ trust: requestedTrust, variant: requestedVariant, profileId: PROFILE_ID }));

    await command("init", "pnpm", ["exec", "auora", "init", "--json"]);
    const failClosed = await command("default-resolver-fail-closed", "pnpm", ["exec", "auora", "add", BASELINE_REF, "--json"], { allowFailure: true });
    if (failClosed.exitCode !== 3 || !failClosed.stderr.includes("VERIFIED_RELEASE_UNAVAILABLE") || await exists(path.join(consumerRoot, ".auora/lock.json"))) {
      throw new Error("The public default resolver did not fail closed without source mutation.");
    }
    await bridge("baseline-add", ".auora/trust-baseline.json", ["add", BASELINE_REF, "--json"]);
    const historicalAdapterPath = "app/auora/nacre-control-plane/fixture.js";
    const historicalAdapterBytes = [
      "// AUORA technical-preview historical-frame adapter only.",
      'export * from "./fixture";',
      "",
    ].join("\n");
    await writeFile(path.join(consumerRoot, historicalAdapterPath), historicalAdapterBytes, "utf8");
    const historicalAdapter = {
      schemaVersion: "auora.technical-preview-historical-adapter/1.0.0",
      scope: TECHNICAL_PREVIEW_SCOPE,
      publicReleaseClaim: PUBLIC_RELEASE_CLAIM,
      path: historicalAdapterPath,
      digest: sha256(historicalAdapterBytes),
      reason: "The immutable Original source retains its historical ./fixture.js specifier; the adapter re-exports the frozen fixture without changing locked source bytes.",
      removalBoundary: "before-auora-nacre-control-plane-1.1.0",
    } as const;
    await command("baseline-typecheck", "pnpm", ["typecheck"]);
    await command("baseline-build", "pnpm", ["build"], { timeoutMs: 240_000 });
    server = await timed("baseline-server", () => startManagedServer({ command: "pnpm", args: ["exec", "next", "dev", "-H", "127.0.0.1"], cwd: consumerRoot, healthPath: "/auora/nacre-control-plane", timeoutMs: 90_000 }));
    loopbackPorts.push(server.port);
    const baselineCheck = await bridge("baseline-check", ".auora/trust-baseline.json", ["check", "--url", `${server.origin}/auora/nacre-control-plane`, "--ci", "--json"]);
    const baselineOutput = jsonOutput(baselineCheck);
    const baselineReport = await loadReport(consumerRoot, baselineOutput.runId);
    exactReportResults(baselineReport, "passed");
    const baselineScreenshot = await screenshot(`${server.origin}/auora/nacre-control-plane`, { width: 1440, height: 900 });
    await server.stop();
    server = undefined;
    await rm(path.join(consumerRoot, historicalAdapterPath));
    if (await exists(path.join(consumerRoot, historicalAdapterPath))) throw new Error("Historical-frame adapter remained after the Original phase.");

    await bridge("requested-contract-add", ".auora/trust-requested.json", ["add", REQUESTED_REF, "--json"]);
    await writeFile(path.join(consumerRoot, ".auora/contract-transition.json"), prettyJson({ ...transition, transitionDigest }), "utf8");
    const frames = createNacreDriftFrames(currentBytes);
    const agentMutations = ["fixture.ts", "source.tsx", "styles.css"].map((filePath) => ({
      path: `app/auora/nacre-control-plane/${filePath}`,
      expectedPreimage: sha256(originalBytes.get(filePath)!),
      base64: Buffer.from(frames.drift.get(filePath)!).toString("base64"),
    }));
    await writeFile(path.join(consumerRoot, ".auora/agent-edit.json"), prettyJson({
      scope: TECHNICAL_PREVIEW_SCOPE,
      publicReleaseClaim: PUBLIC_RELEASE_CLAIM,
      transactionId: "agent-requested-approval-queue-drift",
      mutations: agentMutations,
    }), { encoding: "utf8", mode: 0o600 });
    await command("agent-edit", process.execPath, [".auora/consumer-bridge.mjs", "agent-edit", ".auora/agent-edit.json"]);
    await command("drift-typecheck", "pnpm", ["typecheck"]);
    await command("drift-build", "pnpm", ["build"], { timeoutMs: 240_000 });
    server = await timed("drift-server", () => startManagedServer({ command: "pnpm", args: ["exec", "next", "dev", "-H", "127.0.0.1"], cwd: consumerRoot, healthPath: "/auora/nacre-control-plane", timeoutMs: 90_000 }));
    loopbackPorts.push(server.port);
    const driftCheck = await bridge("drift-check", ".auora/trust-requested.json", ["check", "--url", `${server.origin}/auora/nacre-control-plane`, "--ci", "--json"], true);
    if (driftCheck.exitCode !== 1) throw new Error(`Drift check must exit 1, received ${driftCheck.exitCode}.`);
    const driftOutput = jsonOutput(driftCheck);
    const driftReport = await loadReport(consumerRoot, driftOutput.runId);
    exactReportResults(driftReport, "failed");
    if (driftReport.requestedBehaviorResults.length !== 6) throw new Error("Drift proof must cover exactly six requested behaviors.");
    const driftScreenshot = await screenshot(`${server.origin}/auora/nacre-control-plane`, { width: 320, height: 800 });
    const explain = await bridge("explain", ".auora/trust-requested.json", ["explain", driftReport.runId, "--json"]);
    const explainOutput = jsonOutput(explain);

    const rollbackTarget = new Map(frames.drift);
    rollbackTarget.set("styles.css", frames.repaired.get("styles.css")!);
    const rollbackProposal = await createIntentionalDriftProposal({
      beforeReport: driftReport,
      intentContract: requestedContract,
      driftBytes: frames.drift,
      repairedBytes: rollbackTarget,
      proposalId: "rollback-drill-incomplete-repair",
      editFiles: ["styles.css"],
    });
    const rollbackProposalPath = ".auora/proposals/rollback-drill.json";
    await mkdir(path.join(consumerRoot, ".auora/proposals"), { recursive: true });
    await writeFile(path.join(consumerRoot, rollbackProposalPath), prettyJson(rollbackProposal), "utf8");
    const rollbackApply = await bridge("rollback-drill", ".auora/trust-requested.json", [
      "apply",
      rollbackProposalPath,
      "--yes",
      "--url",
      `${server.origin}/auora/nacre-control-plane`,
      "--json",
    ], true);
    if (rollbackApply.exitCode !== 5) throw new Error(`Rejected rollback drill must exit 5, received ${rollbackApply.exitCode}.`);
    const rollbackOutput = jsonOutput(rollbackApply);
    if (rollbackOutput.status !== "rejected" || rollbackOutput.rollback?.status !== "rolled-back") throw new Error("Rejected repair did not prove transactional rollback.");
    const rolledBackStyles = await readFile(path.join(consumerRoot, "app/auora/nacre-control-plane/styles.css"));
    if (sha256(rolledBackStyles) !== sha256(frames.drift.get("styles.css")!)) throw new Error("Rollback did not restore the exact drift preimage.");

    const proposal = await createIntentionalDriftProposal({
      beforeReport: driftReport,
      intentContract: requestedContract,
      driftBytes: frames.drift,
      repairedBytes: frames.repaired,
    });
    PatchProposalV1Schema.parse(proposal);
    const proposalPath = explainOutput.proposalPath as string;
    await mkdir(path.dirname(path.join(consumerRoot, proposalPath)), { recursive: true });
    await writeFile(path.join(consumerRoot, proposalPath), prettyJson(proposal), "utf8");
    const apply = await bridge("apply", ".auora/trust-requested.json", [
      "apply",
      proposalPath,
      "--yes",
      "--url",
      `${server.origin}/auora/nacre-control-plane`,
      "--json",
    ]);
    const applyOutput = jsonOutput(apply);
    if (applyOutput.status !== "accepted" || applyOutput.delta?.requestedBehaviorSurvival !== "preserved") {
      throw new Error("Accepted repair did not preserve all requested behaviors.");
    }
    const repairedReport = await loadReport(consumerRoot, applyOutput.afterRunId);
    exactReportResults(repairedReport, "passed");

    // The accepted apply is verified against the mutation server by the CLI. Start a
    // separate process for the independent recheck so neither Fast Refresh state nor
    // a transient development overlay can become part of the final proof frame.
    await server.stop();
    server = undefined;
    server = await timed("independent-server", () => startManagedServer({
      command: "pnpm",
      args: ["exec", "next", "dev", "-H", "127.0.0.1"],
      cwd: consumerRoot,
      healthPath: "/auora/nacre-control-plane",
      timeoutMs: 90_000,
    }));
    loopbackPorts.push(server.port);
    const independent = await bridge("independent-recheck", ".auora/trust-requested.json", ["check", "--url", `${server.origin}/auora/nacre-control-plane`, "--ci", "--json"]);
    const independentOutput = jsonOutput(independent);
    const independentReport = await loadReport(consumerRoot, independentOutput.runId);
    exactReportResults(independentReport, "passed");
    const repairedScreenshot = await screenshot(`${server.origin}/auora/nacre-control-plane`, { width: 1440, height: 900 });
    await server.stop();
    server = undefined;
    await command("repaired-typecheck", "pnpm", ["typecheck"]);
    await command("repaired-build", "pnpm", ["build"], { timeoutMs: 240_000 });

    timings.total = Math.max(0, Math.round(performance.now() - started));
    const sanitization = {
      workspaceRoot: projectRoot,
      consumerRoots: [temporaryRoot, await realpath(temporaryRoot), consumerRoot, await realpath(consumerRoot)],
      loopbackPorts,
    };
    const safeCommands = sanitizeProofValue(commands.map((result) => ({
      label: result.label,
      command: path.basename(result.command),
      args: result.args,
      exitCode: result.exitCode,
      signal: result.signal,
      stdout: result.stdout,
      stderr: result.stderr,
      durationMs: result.durationMs,
    })), sanitization);
    const safe = (value: unknown) => prettyJson(sanitizeProofValue(value, sanitization));
    const proof = await writeImmutableProofBundle({
      root: path.join(projectRoot, "runs/technical-preview/consumer"),
      metadata: {
        journey: "original-contract-transition-drift-repair",
        refs: [BASELINE_REF, REQUESTED_REF],
        publicReleaseClaim: false,
        requestedBehaviorCount: 6,
        intendedDriftRuleIds: [...INTENTIONAL_DRIFT_RULE_IDS],
      },
      files: {
        "attestations/original.json": safe({
          snapshotId: original.snapshotId,
          declaredSnapshotDigest: original.declaredSnapshotDigest,
          attestationDigest: original.attestationDigest,
          fileDigests: original.fileDigests,
        }),
        "attestations/contract-transition.json": safe({ ...transition, transitionDigest }),
        "attestations/historical-frame-adapter.json": safe({ ...historicalAdapter, removedBeforeRequestedPhase: true }),
        "attestations/trust-baseline.json": safe({
          scope: baselineTrust.scope,
          publicReleaseClaim: baselineTrust.publicReleaseClaim,
          trustRecord: baselineTrust.trustRecord,
          release: baselineTrust.release,
          catalog: baselineTrust.catalog,
          publicKeys: baselineTrust.publicKeys,
        }),
        "attestations/trust-requested.json": safe({
          scope: requestedTrust.scope,
          publicReleaseClaim: requestedTrust.publicReleaseClaim,
          trustRecord: requestedTrust.trustRecord,
          release: requestedTrust.release,
          catalog: requestedTrust.catalog,
          publicKeys: requestedTrust.publicKeys,
        }),
        "commands/journey.json": safe(safeCommands),
        "reports/original.json": safe(baselineReport),
        "reports/drift.json": safe(driftReport),
        "reports/repaired.json": safe(repairedReport),
        "reports/independent-recheck.json": safe(independentReport),
        "repair/brief.json": safe(JSON.parse(await readFile(path.join(consumerRoot, explainOutput.briefPath), "utf8")) as unknown),
        "repair/proposal.json": safe(proposal),
        "repair/rollback-drill.json": safe({ proposal: rollbackProposal, result: rollbackOutput }),
        "repair/apply.json": safe(applyOutput),
        "screenshots/original-desktop.png": baselineScreenshot,
        "screenshots/drift-mobile.png": driftScreenshot,
        "screenshots/repaired-desktop.png": repairedScreenshot,
        "timings.json": safe(timings),
      },
    });
    await validateImmutableProofBundle(proof.directory);
    return {
      proofDirectory: proof.directory,
      bundleDigest: proof.bundleDigest,
      baselineRunId: baselineReport.runId,
      driftRunId: driftReport.runId,
      repairedRunId: repairedReport.runId,
      independentRunId: independentReport.runId,
      timings,
    };
  } finally {
    await server?.stop();
    await rm(temporaryRoot, { recursive: true, force: true });
  }
}

import {
  CheckReportV1Schema,
  IntentContractV1Schema,
  PatchProposalV1Schema,
  stableSerialize,
  type CheckReportV1,
} from "@auora/catalog-contracts";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type { FileTransactionResult } from "@auora/design-ci";
import { describe, expect, it, vi } from "vitest";
import {
  designCiDigest,
  assertionPlanV1,
  intentContractV1,
  passingCheckReportV1,
  patchProposalV1,
  resolvedIssueTargetV1,
} from "../../catalog-contracts/test/design-ci-fixtures.js";
import {
  defaultPublicExecutionServices,
  deriveCurrentSourceDigest,
  executePublicCommand,
  loadProjectState,
  PublicExecutionError,
  renderGitHubReporter,
  type ProjectInstallLockV1,
  type PublicExecutionServices,
} from "../src/public-execution.js";

const sha256 = (value: string): string => `sha256:${createHash("sha256").update(value).digest("hex")}`;
const root = "/consumer";
const sourceFileDigest = designCiDigest("3");
const originSourceDigest = sha256(stableSerialize([{
  path: "page.tsx",
  digest: sourceFileDigest,
  mediaType: "text/typescript-jsx",
  role: "entry",
}]));
const intent = IntentContractV1Schema.parse({ ...structuredClone(intentContractV1), sourceDigest: originSourceDigest });
const intentBytes = stableSerialize(intent);
const intentDigest = sha256(intentBytes);
const assertionPlan = {
  ...structuredClone(assertionPlanV1),
  sourceDigest: originSourceDigest,
  intentContractId: intent.id,
  intentContractDigest: intentDigest,
};
const assertionPlanBytes = stableSerialize(assertionPlan);

const config = {
  schemaVersion: "auora.project-config/1.0.0",
  adapter: "next-app-router",
  projectRoot: ".",
  appRoot: "app",
  artifactRoot: "app/auora/nacre-control-plane",
  route: "/auora/nacre-control-plane",
  intentPath: ".auora/contracts/nacre-control-plane.intent.json",
  assertionPlanPath: ".auora/contracts/nacre-control-plane.assertion-plan.json",
  browser: { name: "chromium", installMode: "explicit" },
} as const;

const lock: ProjectInstallLockV1 = {
  schemaVersion: "auora.lock/1.0.0",
  catalogGeneration: { id: "nacre-generation", digest: designCiDigest("1") },
  artifactRef: "auora/nacre-control-plane@0.1.0",
  sourceDigest: intent.sourceDigest,
  releaseManifestDigest: designCiDigest("2"),
  releasedAt: "2026-07-14T12:00:00.000Z",
  profile: {
    id: "next-app",
    adapter: "next-app-router",
    appRoot: "app",
    artifactRoot: "app/auora/nacre-control-plane",
    route: "/auora/nacre-control-plane",
  },
  delivery: { id: "source", kind: "source-copy", targetRoot: "app/auora/nacre-control-plane" },
  files: [{
    sourcePath: "page.tsx",
    targetPath: "app/auora/nacre-control-plane/page.tsx",
    digest: sourceFileDigest,
    bytes: 12,
    mediaType: "text/typescript-jsx",
    role: "entry",
  }],
  sidecars: {
    intentContract: {
      bundlePath: "sidecars/app.intent.json",
      digest: intentDigest,
      bytes: Buffer.byteLength(intentBytes),
      mediaType: "application/json",
      installPath: config.intentPath,
      schemaId: intent.schemaId,
      id: intent.id,
      artifactRef: intent.artifactRef,
      sourceDigest: intent.sourceDigest,
    },
    assertionPlan: {
      bundlePath: "sidecars/app.assertion-plan.json",
      digest: sha256(assertionPlanBytes),
      bytes: Buffer.byteLength(assertionPlanBytes),
      mediaType: "application/json",
      installPath: config.assertionPlanPath,
      schemaId: "auora.design-ci.assertion-plan",
      id: assertionPlan.id,
      artifactRef: intent.artifactRef,
      sourceDigest: intent.sourceDigest,
      intentContractId: intent.id,
      intentContractDigest: intentDigest,
    },
  },
  versions: {
    cli: "0.1.0",
    contracts: "0.1.0",
    evaluator: "0.1.0",
    adapter: "0.1.0",
    browser: "140.0.0",
    browserRevision: "r140",
  },
};

function projectJson(extra: Record<string, unknown> = {}) {
  const values: Record<string, unknown> = {
    ".auora/config.json": config,
    ".auora/lock.json": lock,
    [config.intentPath]: intent,
    [config.assertionPlanPath]: assertionPlan,
    ...extra,
  };
  return vi.fn(async (_root: string, relativePath: string) => {
    if (!(relativePath in values)) throw new Error(`unexpected read: ${relativePath}`);
    return structuredClone(values[relativePath]);
  });
}

function projectBytes(extra: Record<string, string> = {}) {
  const values: Record<string, string> = {
    [config.intentPath]: intentBytes,
    [config.assertionPlanPath]: assertionPlanBytes,
    ...extra,
  };
  return vi.fn(async (_root: string, relativePath: string) => {
    const value = values[relativePath];
    if (value === undefined) throw new Error(`unexpected byte read: ${relativePath}`);
    return new TextEncoder().encode(value);
  });
}

function reportFrom(input: Parameters<PublicExecutionServices["evaluate"]>[0]): CheckReportV1 {
  return CheckReportV1Schema.parse({
    ...structuredClone(passingCheckReportV1),
    runId: input.runId,
    intentContractId: intent.id,
    intentContractDigest: input.intentContractDigest,
    artifactRef: intent.artifactRef,
    sourceDigest: input.sourceDigest,
    startedAt: input.startedAt,
    completedAt: input.completedAt,
    environment: input.environment,
    freshness: { status: "fresh", checkedAt: input.completedAt },
    probe: {
      producer: input.probe.producer,
      adapter: input.probe.adapter,
      scenarioIds: [intent.scenarios[0]!.id],
      startedAt: input.startedAt,
      completedAt: input.completedAt,
      durationMs: input.probe.durationMs,
    },
  });
}

function transaction(id: string, status: "committed" | "dry-run" | "rolled-back" = "committed"): FileTransactionResult {
  return { id, status, changedPaths: [], noOpPaths: [], journalPath: status === "dry-run" ? null : `.auora/recovery/${id}/journal.json` };
}

function services(overrides: Partial<PublicExecutionServices> = {}): PublicExecutionServices {
  const timestamps = ["2026-07-14T12:00:00.000Z", "2026-07-14T12:00:01.000Z"];
  return {
    readJson: projectJson(),
    readBytes: projectBytes(),
    async resolveTrustedRelease() { throw new Error("not used"); },
    async installRelease() { throw new Error("not used"); },
    async deriveCurrentSourceDigest() { return designCiDigest("4"); },
    async probe() {
      return {
        observations: [],
        browser: { name: "chromium", version: "140.0.0", revision: "r140" },
        producer: { name: "@auora/design-ci", version: "0.1.0" },
        adapter: { name: "@auora/next-app-router", version: "0.1.0" },
      };
    },
    evaluate: reportFrom,
    async writeCheck(input) {
      const report = CheckReportV1Schema.parse(input.report);
      return { reportPath: `.auora/runs/${report.runId}/report.json`, transaction: transaction(`report-${report.runId}`) };
    },
    async writeReporters(input) {
      return { paths: [...input.paths].sort(), transaction: transaction(`reporters-${input.runId}`) };
    },
    async writeBrief() { throw new Error("not used"); },
    async applyRepair() { throw new Error("not used"); },
    now() { return timestamps.shift() ?? "2026-07-14T12:00:01.000Z"; },
    ...overrides,
  };
}

const context = { cwd: root, stdout() {}, stderr() {} };

describe("public command execution", () => {
  it("installs only the exact verified Nacre release returned by the trusted resolver", async () => {
    const installRelease = vi.fn(async () => ({
      artifactRef: "auora/nacre-control-plane@0.1.0",
      sourceDigest: intent.sourceDigest,
      profileId: "next-app",
      deliveryId: "source",
      intentPath: config.intentPath,
      assertionPlanPath: config.assertionPlanPath,
      lockPath: ".auora/lock.json" as const,
      transaction: { ...transaction("install-nacre-0-1-0"), changedPaths: [".auora/lock.json"] },
    }));
    const runtime = services({
      async resolveTrustedRelease() {
        return {
          release: { manifest: { ref: intent.artifactRef } } as never,
          resolveBytes: async () => [],
          lockContext: {} as never,
        };
      },
      installRelease,
    });

    const result = await executePublicCommand(
      { kind: "add", reference: "auora/nacre-control-plane@stable", dryRun: false, json: true },
      context,
      runtime,
    );

    expect(result.exitCode).toBe(0);
    expect(result.output).toMatchObject({ ok: true, artifactRef: "auora/nacre-control-plane@0.1.0", sourceChanged: true });
    expect(installRelease).toHaveBeenCalledOnce();
    expect(installRelease).toHaveBeenCalledWith(expect.objectContaining({
      root,
      projectConfig: config,
      transactionId: "install-nacre-0-1-0",
    }));
  });

  it("loads exact project bindings, probes loopback Chromium, evaluates, and writes one check report", async () => {
    const readJson = projectJson();
    const readBytes = projectBytes();
    const probe = vi.fn(services().probe);
    const evaluate = vi.fn(reportFrom);
    const writeCheck = vi.fn(services().writeCheck);
    const runtime = services({ readJson, readBytes, probe, evaluate, writeCheck });

    const result = await executePublicCommand(
      { kind: "check", ci: true, reporters: ["human"], json: true },
      context,
      runtime,
    );

    expect(result.exitCode).toBe(0);
    expect(result.output).toMatchObject({ ok: true, command: "check", sourceChanged: false, result: "passed" });
    expect(readJson.mock.calls.map((call) => call[1])).toEqual([
      ".auora/config.json",
      ".auora/lock.json",
    ]);
    expect(readBytes.mock.calls.map((call) => call[1])).toEqual([
      config.intentPath,
      config.assertionPlanPath,
    ]);
    expect(probe).toHaveBeenCalledWith(expect.objectContaining({
      assertionPlan: expect.objectContaining({ id: assertionPlan.id }),
      intentContractDigest: intentDigest,
      artifactRoot: config.artifactRoot,
      sourceDigest: designCiDigest("4"),
      url: "http://127.0.0.1:3000/auora/nacre-control-plane",
    }));
    expect(evaluate).toHaveBeenCalledWith(expect.objectContaining({
      sourceDigest: designCiDigest("4"),
      intentContractDigest: sha256(stableSerialize(intent)),
    }));
    expect(writeCheck).toHaveBeenCalledOnce();
  });

  it.each(["app", "src/app"] as const)("loads the exact signed profile for the %s App Router root", async (appRoot) => {
    const selectedConfig = {
      ...config,
      appRoot,
      artifactRoot: `${appRoot}/auora/nacre-control-plane`,
    } as const;
    const selectedLock: ProjectInstallLockV1 = {
      ...lock,
      profile: { ...lock.profile, id: appRoot === "app" ? "next-app" : "next-src-app", appRoot, artifactRoot: selectedConfig.artifactRoot },
      delivery: { ...lock.delivery, id: appRoot === "app" ? "next-app-source" : "next-src-app-source", targetRoot: selectedConfig.artifactRoot },
      files: lock.files.map((file) => ({ ...file, targetPath: `${selectedConfig.artifactRoot}/${file.sourcePath}` })),
    };
    const readJson = vi.fn(async (_root: string, relativePath: string) => {
      if (relativePath === ".auora/config.json") return selectedConfig;
      if (relativePath === ".auora/lock.json") return selectedLock;
      throw new Error(`unexpected read: ${relativePath}`);
    });
    const loaded = await loadProjectState(root, { readJson, readBytes: projectBytes() });
    expect(loaded.config.appRoot).toBe(appRoot);
    expect(loaded.lock.profile.id).toBe(appRoot === "app" ? "next-app" : "next-src-app");
    expect(loaded.assertionPlan.id).toBe(assertionPlan.id);

    const probe = vi.fn(services().probe);
    const checked = await executePublicCommand(
      { kind: "check", ci: true, reporters: [], json: true },
      context,
      services({ readJson, readBytes: projectBytes(), probe }),
    );
    expect(checked.exitCode).toBe(0);
    expect(probe).toHaveBeenCalledWith(expect.objectContaining({ artifactRoot: selectedConfig.artifactRoot }));
  });

  it("rejects missing or tampered assertion-plan bytes before a browser probe", async () => {
    const missingPlan = projectBytes();
    missingPlan.mockImplementation(async (_root, relativePath) => {
      if (relativePath === config.assertionPlanPath) {
        throw new PublicExecutionError("PROJECT_STATE_MISSING", "AUORA assertion plan is missing.", { path: relativePath });
      }
      return new TextEncoder().encode(intentBytes);
    });
    await expect(loadProjectState(root, { readJson: projectJson(), readBytes: missingPlan })).rejects.toMatchObject({
      code: "PROJECT_STATE_MISSING",
    });

    const tamperedPlan = projectBytes({ [config.assertionPlanPath]: `${assertionPlanBytes} ` });
    await expect(loadProjectState(root, { readJson: projectJson(), readBytes: tamperedPlan })).rejects.toMatchObject({
      code: "LOCK_BINDING_MISMATCH",
    });

    const unboundPlan = {
      ...assertionPlan,
      cases: assertionPlan.cases.map((item) => ({ ...item, assertionId: "unknown-request" })),
    };
    const unboundBytes = stableSerialize(unboundPlan);
    const unboundLock: ProjectInstallLockV1 = {
      ...lock,
      sidecars: {
        ...lock.sidecars,
        assertionPlan: {
          ...lock.sidecars.assertionPlan,
          digest: sha256(unboundBytes),
          bytes: Buffer.byteLength(unboundBytes),
        },
      },
    };
    await expect(loadProjectState(root, {
      readJson: projectJson({ ".auora/lock.json": unboundLock }),
      readBytes: projectBytes({ [config.assertionPlanPath]: unboundBytes }),
    })).rejects.toMatchObject({ code: "LOCK_BINDING_MISMATCH" });
  });

  it("rejects a lock profile that differs from initialized config", async () => {
    const mismatchedLock: ProjectInstallLockV1 = {
      ...lock,
      profile: { ...lock.profile, id: "next-src-app", appRoot: "src/app", artifactRoot: "src/app/auora/nacre-control-plane" },
      delivery: { ...lock.delivery, id: "next-src-app-source", targetRoot: "src/app/auora/nacre-control-plane" },
      files: lock.files.map((file) => ({ ...file, targetPath: `src/app/auora/nacre-control-plane/${file.sourcePath}` })),
    };
    await expect(loadProjectState(root, {
      readJson: projectJson({ ".auora/lock.json": mismatchedLock }),
      readBytes: projectBytes(),
    })).rejects.toMatchObject({ code: "LOCK_BINDING_MISMATCH" });
  });

  it("derives baseline current source from the same complete delivery record universe as origin", async () => {
    const consumer = await mkdtemp(path.join(os.tmpdir(), "auora-cli-origin-parity-"));
    try {
      const pageBytes = "export default function Page() { return null; }\n";
      const digest = sha256(pageBytes);
      const baseline = sha256(stableSerialize([{ path: "page.tsx", digest, mediaType: "text/typescript-jsx", role: "entry" }]));
      const targetPath = "app/auora/nacre-control-plane/page.tsx";
      await mkdir(path.dirname(path.join(consumer, targetPath)), { recursive: true });
      await writeFile(path.join(consumer, targetPath), pageBytes);
      const baselineLock: ProjectInstallLockV1 = {
        ...lock,
        sourceDigest: baseline,
        files: [{ ...lock.files[0]!, targetPath, digest, bytes: Buffer.byteLength(pageBytes) }],
      };
      expect(await deriveCurrentSourceDigest(consumer, baselineLock)).toBe(baselineLock.sourceDigest);
    } finally {
      await rm(consumer, { recursive: true, force: true });
    }
  });

  it("emits escaped GitHub commands and transactionally writes explicit JSON reporters", async () => {
    const writeReporters = vi.fn(services().writeReporters);
    const result = await executePublicCommand(
      {
        kind: "check",
        ci: true,
        reporters: ["github", "json:.auora/reports/ci-check.json"],
        json: false,
      },
      context,
      services({ writeReporters }),
    );

    expect(result.exitCode).toBe(0);
    expect(result.output).toEqual(expect.stringContaining("::notice title=AUORA check::"));
    expect(result.output).not.toEqual(expect.stringContaining("AUORA CHECK_PASSED"));
    expect(writeReporters).toHaveBeenCalledOnce();
    expect(writeReporters).toHaveBeenCalledWith(expect.objectContaining({
      root,
      paths: [".auora/reports/ci-check.json"],
    }));
  });

  it("writes JSON reporters below .auora transactionally and escapes GitHub annotation newlines", async () => {
    const consumer = await mkdtemp(path.join(os.tmpdir(), "auora-cli-reporters-"));
    try {
      const report = CheckReportV1Schema.parse(structuredClone(passingCheckReportV1));
      const written = await defaultPublicExecutionServices.writeReporters({
        root: consumer,
        runId: report.runId,
        report,
        paths: [".auora/reports/check.json"],
      });
      expect(written.transaction.status).toBe("committed");
      expect(JSON.parse(await readFile(path.join(consumer, ".auora/reports/check.json"), "utf8"))).toEqual(report);
      await expect(defaultPublicExecutionServices.writeReporters({
        root: consumer,
        runId: report.runId,
        report,
        paths: ["app/report.json"],
      })).rejects.toMatchObject({ code: "INVALID_PATH" });

      const failed = CheckReportV1Schema.parse({
        ...structuredClone(report),
        result: "failed",
        designResults: [{
          ...structuredClone(report.designResults[0]),
          result: "failed",
          target: structuredClone(resolvedIssueTargetV1),
          message: "Heading failed.\n::error injected",
        }],
      });
      const github = renderGitHubReporter(failed);
      expect(github).toContain("%0A::error injected");
      expect(github).not.toContain("\n::error injected");
    } finally {
      await rm(consumer, { recursive: true, force: true });
    }
  });

  it("loads an existing run and delegates sanitized proposal-only brief writing", async () => {
    const readJson = projectJson({ ".auora/runs/nacre-run-1/report.json": passingCheckReportV1 });
    const writeBrief = vi.fn(async () => ({
      brief: { next: { proposalPath: ".auora/proposals/nacre-run-1.json" } } as never,
      briefPath: ".auora/runs/nacre-run-1/repair-brief.json",
      transaction: transaction("explain-nacre-run-1"),
    }));

    const result = await executePublicCommand(
      { kind: "explain", runId: "nacre-run-1", json: true },
      context,
      services({ readJson, writeBrief }),
    );

    expect(result.exitCode).toBe(0);
    expect(result.output).toMatchObject({
      ok: true,
      sourceChanged: false,
      briefPath: ".auora/runs/nacre-run-1/repair-brief.json",
    });
    expect(writeBrief).toHaveBeenCalledWith(expect.objectContaining({ root, intent }));
  });

  it("invokes transactional apply plus independent recheck exactly once and returns accepted state", async () => {
    const intentDigest = sha256(stableSerialize(intent));
    const proposal = PatchProposalV1Schema.parse({
      ...structuredClone(patchProposalV1),
      intentContractDigest: intentDigest,
      baseSourceDigest: designCiDigest("4"),
    });
    const readJson = projectJson({
      "proposal.json": proposal,
      [`.auora/runs/${proposal.baseRunId}/report.json`]: passingCheckReportV1,
    });
    const writeCheck = vi.fn(services().writeCheck);
    const probe = vi.fn(services().probe);
    const acceptRepair = async (input: Parameters<PublicExecutionServices["applyRepair"]>[0]) => {
      const afterReport = CheckReportV1Schema.parse(await input.recheck({} as never));
      return {
        status: "accepted",
        application: {
          proposalId: proposal.id,
          artifactRef: lock.artifactRef,
          intentContractId: intent.id,
          intentContractDigest: intentDigest,
          baseSourceDigest: proposal.baseSourceDigest,
          postimages: [],
          transaction: transaction(`apply-${proposal.id}`),
        },
        afterReport,
        delta: { result: "accepted" },
        rollback: null,
      } as never;
    };
    const applyRepair = vi.fn(acceptRepair);

    const result = await executePublicCommand(
      { kind: "apply", proposalPath: "proposal.json", url: "http://127.0.0.1:43123/auora/nacre-control-plane", dryRun: false, yes: true, json: true },
      context,
      services({ readJson, writeCheck, probe, applyRepair }),
    );

    expect(result.exitCode).toBe(0);
    expect(result.output).toMatchObject({ ok: true, status: "accepted", sourceChanged: true, proposalId: proposal.id });
    expect(applyRepair).toHaveBeenCalledOnce();
    expect(applyRepair).toHaveBeenCalledWith(expect.objectContaining({
      root,
      humanApproval: true,
      transactionId: `apply-${proposal.id}`,
    }));
    expect(writeCheck).toHaveBeenCalledOnce();
    expect(probe).toHaveBeenCalledWith(expect.objectContaining({
      url: "http://127.0.0.1:43123/auora/nacre-control-plane",
    }));

    const defaultProbe = vi.fn(services().probe);
    const defaultApplyRepair = vi.fn(acceptRepair);
    await executePublicCommand(
      { kind: "apply", proposalPath: "proposal.json", dryRun: false, yes: true, json: true },
      context,
      services({ readJson, probe: defaultProbe, applyRepair: defaultApplyRepair }),
    );
    expect(defaultProbe).toHaveBeenCalledWith(expect.objectContaining({
      url: "http://127.0.0.1:3000/auora/nacre-control-plane",
    }));
  });

  it("rejects an unsafe apply recheck URL before reading project state or invoking mutation", async () => {
    const readJson = vi.fn(projectJson());
    const applyRepair = vi.fn(services().applyRepair);
    await expect(executePublicCommand(
      { kind: "apply", proposalPath: "proposal.json", url: "https://example.com", dryRun: false, yes: true, json: true },
      context,
      services({ readJson, applyRepair }),
    )).rejects.toMatchObject({ code: "INVALID_ARGUMENT" });
    expect(readJson).not.toHaveBeenCalled();
    expect(applyRepair).not.toHaveBeenCalled();
  });
});

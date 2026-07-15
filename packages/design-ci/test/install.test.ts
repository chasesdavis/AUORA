import { generateKeyPairSync, sign } from "node:crypto";
import { mkdir, mkdtemp, readFile, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  AssertionPlanV1Schema,
  IntentContractV1Schema,
  VerifiedReleaseManifestV2Schema,
  stableSerialize,
  type AssertionPlanV1,
  type IntentContractV1,
  type ReleaseDesignCiProfileV1,
  type VerifiedReleaseManifestV2,
} from "@auora/catalog-contracts";
import { VerifiedReleaseEnvelope, sha256Digest } from "@auora/release-engine";
import { describe, expect, it } from "vitest";
import { assertionPlanV1, intentContractV1 } from "../../catalog-contracts/test/design-ci-fixtures.js";
import { candidateRelease, timestamp } from "../../catalog-contracts/test/fixtures.js";
import {
  commitFileTransaction,
  createProjectConfig,
  installExactSourceRelease,
  prepareExactSourceInstall,
  type AuoraProjectConfigV1,
  type ResolvedReleaseFile,
} from "../src/index.js";

const delivered = [
  {
    path: "source.tsx",
    bytes: "export function SignalField() { return <main>Signal</main>; }\n",
    mediaType: "text/typescript-jsx" as const,
    role: "entry" as const,
  },
  {
    path: "fixture.ts",
    bytes: "export const fixture = { state: \"default\" };\n",
    mediaType: "text/typescript" as const,
    role: "fixture" as const,
  },
] as const;

const lockContext = {
  catalogGeneration: { id: "generation-1", digest: `sha256:${"a".repeat(64)}` },
  versions: {
    cli: "0.1.0",
    contracts: "1.0.0",
    evaluator: "0.1.0",
    adapter: "0.1.0",
    browser: "123.0.0",
    browserRevision: "chromium-1234",
  },
} as const;

async function temporaryConsumer(): Promise<string> {
  return mkdtemp(path.join(os.tmpdir(), "auora-profile-install-"));
}

function config(appRoot: "app" | "src/app"): AuoraProjectConfigV1 {
  return createProjectConfig({
    root: "/consumer",
    nodeVersion: "22.18.0",
    pnpmVersion: "9.15.9",
    nextVersion: "16.2.10",
    reactVersion: "19.2.4",
    typescriptVersion: "5.9.3",
    appRoot,
  });
}

interface FixtureOptions {
  profiles?: "both" | "app-only" | "none";
  invalidPlanBinding?: boolean;
  declaredByteDelta?: number;
  sidecarByteDelta?: number;
  sourceDigestOverride?: string;
  version?: string;
  contractRevision?: string;
}

function sidecar(
  appRoot: "app" | "src/app",
  sourceDigest: string,
  artifactRef: { namespace: string; slug: string; version: string },
  invalidPlanBinding = false,
  sidecarByteDelta = 0,
  contractRevision = "",
) {
  const artifactRoot = `${appRoot}/auora/nacre-control-plane`;
  const suffix = appRoot === "app" ? "app" : "src-app";
  const intent = IntentContractV1Schema.parse({
    ...intentContractV1,
    artifactRef,
    sourceDigest,
    requestedChange: {
      ...intentContractV1.requestedChange,
      description: `${intentContractV1.requestedChange.description}${contractRevision ? ` ${contractRevision}` : ""}`,
    },
    allowedPaths: [`${artifactRoot}/source.tsx`, `${artifactRoot}/fixture.ts`],
    fixtures: [{ id: "default", path: `${artifactRoot}/fixture.ts`, digest: sha256Digest(delivered[1].bytes) }],
  });
  const intentBytes = stableSerialize(intent);
  const intentDigest = sha256Digest(intentBytes);
  const plan = AssertionPlanV1Schema.parse({
    ...assertionPlanV1,
    id: `signal-${suffix}-assertions`,
    artifactRef,
    sourceDigest,
    intentContractId: intent.id,
    intentContractDigest: invalidPlanBinding ? `sha256:${"f".repeat(64)}` : intentDigest,
  });
  const planBytes = stableSerialize(plan);
  const profile: ReleaseDesignCiProfileV1 = {
    id: `next-${suffix}`,
    adapter: "next-app-router",
    appRoot,
    deliveryId: `source-${suffix}`,
    artifactRoot,
    route: "/auora/nacre-control-plane",
    intentContract: {
      bundlePath: `sidecars/${suffix}.intent.json`,
      digest: intentDigest,
      bytes: Buffer.byteLength(intentBytes) + sidecarByteDelta,
      mediaType: "application/json",
      installPath: ".auora/contracts/nacre-control-plane.intent.json",
      schemaId: intent.schemaId,
      id: intent.id,
      artifactRef: intent.artifactRef,
      sourceDigest,
    },
    assertionPlan: {
      bundlePath: `sidecars/${suffix}.assertion-plan.json`,
      digest: sha256Digest(planBytes),
      bytes: Buffer.byteLength(planBytes),
      mediaType: "application/json",
      installPath: ".auora/contracts/nacre-control-plane.assertion-plan.json",
      schemaId: plan.schemaId,
      id: plan.id,
      artifactRef: plan.artifactRef,
      sourceDigest,
      intentContractId: intent.id,
      intentContractDigest: intentDigest,
    },
  };
  return { profile, intent, plan, intentBytes, planBytes };
}

async function verifiedFixture(options: FixtureOptions = {}) {
  const base = candidateRelease(true);
  const { status: _status, ...candidate } = base;
  const artifactRef = { ...candidate.ref, version: options.version ?? candidate.ref.version };
  const deliveryFiles = delivered.map((file, index) => ({
    path: file.path,
    digest: sha256Digest(file.bytes),
    bytes: Buffer.byteLength(file.bytes) + (index === 0 ? options.declaredByteDelta ?? 0 : 0),
    mediaType: file.mediaType,
    role: file.role,
  }));
  const derivedSourceDigest = sha256Digest(stableSerialize(deliveryFiles
    .map(({ path: filePath, digest, mediaType, role }) => ({ path: filePath, digest, mediaType, role }))
    .sort((left, right) => left.path.localeCompare(right.path))));
  const sourceDigest = options.sourceDigestOverride ?? derivedSourceDigest;
  const sourceFiles = base.artifact.sourceFiles.map((file) => {
    const resolved = delivered.find(({ path: filePath }) => filePath === file.path);
    return resolved ? { ...file, digest: sha256Digest(resolved.bytes) } : file;
  });
  const fixtures = candidate.artifact.fixtures.map((fixture) => {
    const source = sourceFiles.find(({ path: filePath }) => filePath === fixture.path);
    return source ? { ...fixture, digest: source.digest } : fixture;
  });
  const app = sidecar("app", sourceDigest, artifactRef, options.invalidPlanBinding, options.sidecarByteDelta, options.contractRevision);
  const srcApp = sidecar("src/app", sourceDigest, artifactRef, options.invalidPlanBinding, options.sidecarByteDelta, options.contractRevision);
  const selectedProfiles = options.profiles === "app-only" ? [app] : [app, srcApp];
  const deliveryVariants = selectedProfiles.map(({ profile }) => ({
    id: profile.deliveryId,
    kind: "source-copy" as const,
    targetRoot: profile.artifactRoot,
  }));
  const unsigned = {
    ...candidate,
    ref: artifactRef,
    sourceDigest,
    artifact: { ...candidate.artifact, ref: artifactRef, sourceDigest, sourceFiles, fixtures },
    delivery: { ...candidate.delivery, sourceDigest, files: deliveryFiles, variants: deliveryVariants },
    evidence: {
      ...candidate.evidence,
      artifactRef,
      sourceDigest,
      items: candidate.evidence.items.map((item) => ({ ...item, artifactRef, sourceDigest })),
    },
    gateReport: { ...candidate.gateReport, candidateRef: artifactRef, sourceDigest },
    ...(options.profiles === "none" ? {} : { designCi: { schemaVersion: "1.0.0" as const, profiles: selectedProfiles.map(({ profile }) => profile) } }),
    status: "verified" as const,
    releasedAt: timestamp,
  };
  const keys = generateKeyPairSync("ed25519");
  const manifest = VerifiedReleaseManifestV2Schema.parse({
    ...unsigned,
    signature: {
      algorithm: "ed25519",
      keyId: "release-key",
      value: sign(null, Buffer.from(stableSerialize(unsigned)), keys.privateKey).toString("base64url"),
    },
  });
  const envelope = await VerifiedReleaseEnvelope.verify(manifest, (keyId) => keyId === "release-key" ? keys.publicKey : undefined);
  const resolved: ResolvedReleaseFile[] = [
    ...delivered.map(({ path: filePath, bytes }) => ({ path: filePath, bytes })),
    ...selectedProfiles.flatMap(({ profile, intentBytes, planBytes }) => [
      { path: profile.intentContract.bundlePath, bytes: intentBytes },
      { path: profile.assertionPlan.bundlePath, bytes: planBytes },
    ]),
  ];
  return { envelope, manifest, resolved, app, srcApp };
}

function resolver(files: readonly ResolvedReleaseFile[]) {
  return async (_release: VerifiedReleaseManifestV2, _delivery: unknown, profile: ReleaseDesignCiProfileV1) => {
    const sidecarPaths = new Set([profile.intentContract.bundlePath, profile.assertionPlan.bundlePath]);
    return files.filter(({ path: filePath }) => delivered.some(({ path: sourcePath }) => sourcePath === filePath) || sidecarPaths.has(filePath));
  };
}

describe("profile-bound exact-source release install", () => {
  it.each(["app", "src/app"] as const)("atomically installs source and exact JSON sidecars for %s", async (appRoot) => {
    const root = await temporaryConsumer();
    await writeFile(path.join(root, "consumer.txt"), "preserve me\n");
    const fixture = await verifiedFixture();
    const result = await installExactSourceRelease({
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config(appRoot),
      resolveBytes: resolver(fixture.resolved),
      transactionId: `install-${appRoot.replace("/", "-")}`,
    });

    const artifactRoot = `${appRoot}/auora/nacre-control-plane`;
    expect(result).toMatchObject({ profileId: appRoot === "app" ? "next-app" : "next-src-app", intentPath: config(appRoot).intentPath, assertionPlanPath: config(appRoot).assertionPlanPath });
    expect(result.transaction.changedPaths).toEqual([
      ".auora/contracts/nacre-control-plane.assertion-plan.json",
      ".auora/contracts/nacre-control-plane.intent.json",
      ".auora/lock.json",
      `${artifactRoot}/fixture.ts`,
      `${artifactRoot}/source.tsx`,
    ]);
    expect(await readFile(path.join(root, artifactRoot, "source.tsx"), "utf8")).toBe(delivered[0].bytes);
    const lock = JSON.parse(await readFile(path.join(root, ".auora/lock.json"), "utf8")) as Record<string, unknown>;
    expect(lock).toMatchObject({
      schemaVersion: "auora.lock/1.0.0",
      sourceDigest: fixture.manifest.sourceDigest,
      profile: { appRoot, artifactRoot },
      sidecars: {
        intentContract: { installPath: config(appRoot).intentPath },
        assertionPlan: { installPath: config(appRoot).assertionPlanPath },
      },
    });
    expect(await readFile(path.join(root, "consumer.txt"), "utf8")).toBe("preserve me\n");
  });

  it("rejects a release without a signed Design CI profile before resolving bytes", async () => {
    const root = await temporaryConsumer();
    const fixture = await verifiedFixture({ profiles: "none" });
    let called = false;
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config("app"),
      resolveBytes: async () => { called = true; return fixture.resolved; },
    })).rejects.toMatchObject({ details: { reason: "DESIGN_CI_PROFILE_REQUIRED" } });
    expect(called).toBe(false);
  });

  it("rejects a project config that has no exact signed profile", async () => {
    const root = await temporaryConsumer();
    const fixture = await verifiedFixture({ profiles: "app-only" });
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config("src/app"),
      resolveBytes: resolver(fixture.resolved),
    })).rejects.toMatchObject({ details: { reason: "DESIGN_CI_PROFILE_MISMATCH" } });
  });

  it.each([
    ["missing", (files: ResolvedReleaseFile[], selected: string) => files.filter(({ path: filePath }) => filePath !== selected), "RELEASE_SET_MISMATCH"],
    ["extra", (files: ResolvedReleaseFile[]) => [...files, { path: "sidecars/extra.json", bytes: "{}" }], "RELEASE_SET_MISMATCH"],
    ["tampered", (files: ResolvedReleaseFile[], selected: string) => files.map((file) => file.path === selected ? { ...file, bytes: "{}" } : file), "SIDECAR_DIGEST_MISMATCH"],
  ] as const)("rejects %s sidecar bytes before planning writes", async (_name, mutate, reason) => {
    const root = await temporaryConsumer();
    const fixture = await verifiedFixture();
    const selected = fixture.app.profile.intentContract.bundlePath;
    const selectedPaths = new Set([
      ...delivered.map(({ path: filePath }) => filePath),
      fixture.app.profile.intentContract.bundlePath,
      fixture.app.profile.assertionPlan.bundlePath,
    ]);
    const files = mutate(fixture.resolved.filter(({ path: filePath }) => selectedPaths.has(filePath)), selected);
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config("app"),
      resolveBytes: async () => files,
    })).rejects.toMatchObject({ details: { reason } });
    await expect(readFile(path.join(root, ".auora/lock.json"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("rejects a plan payload that does not cross-bind the exact intent", async () => {
    const root = await temporaryConsumer();
    const fixture = await verifiedFixture({ invalidPlanBinding: true });
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(fixture.resolved),
    })).rejects.toMatchObject({ details: { reason: "ASSERTION_PLAN_BINDING_MISMATCH" } });
  });

  it("rejects a signed sidecar byte count that does not match the exact payload", async () => {
    const root = await temporaryConsumer();
    const fixture = await verifiedFixture({ sidecarByteDelta: 1 });
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(fixture.resolved),
    })).rejects.toMatchObject({ details: { reason: "SIDECAR_SIZE_MISMATCH" } });
  });

  it("rejects a signed source digest that is not the canonical delivery record digest", async () => {
    const root = await temporaryConsumer();
    const fixture = await verifiedFixture({ sourceDigestOverride: `sha256:${"9".repeat(64)}` });
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(fixture.resolved),
    })).rejects.toMatchObject({ details: { reason: "SOURCE_BUNDLE_DIGEST_MISMATCH" } });
  });

  it("performs a side-effect-free dry run and is idempotent after commit", async () => {
    const root = await temporaryConsumer();
    const fixture = await verifiedFixture();
    const input = {
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(fixture.resolved),
    } as const;
    const dryRun = await installExactSourceRelease({ ...input, transactionId: "install-dry", dryRun: true });
    expect(dryRun.transaction.status).toBe("dry-run");
    await expect(readFile(path.join(root, ".auora/lock.json"))).rejects.toMatchObject({ code: "ENOENT" });
    await installExactSourceRelease({ ...input, transactionId: "install-first" });
    const second = await installExactSourceRelease({ ...input, transactionId: "install-second" });
    expect(second.transaction).toMatchObject({ status: "committed", changedPaths: [] });
    expect(second.transaction.noOpPaths).toHaveLength(5);
  });

  it("atomically upgrades a verified exact ref when every locked preimage is intact", async () => {
    const root = await temporaryConsumer();
    const first = await verifiedFixture({ version: "1.0.0" });
    const next = await verifiedFixture({ version: "1.1.0" });
    await installExactSourceRelease({
      root,
      lockContext,
      release: first.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(first.resolved),
      transactionId: "install-1-0-0",
    });
    const upgraded = await installExactSourceRelease({
      root,
      lockContext,
      release: next.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(next.resolved),
      transactionId: "upgrade-1-1-0",
    });

    expect(upgraded.transaction).toMatchObject({
      status: "committed",
      changedPaths: [
        ".auora/contracts/nacre-control-plane.assertion-plan.json",
        ".auora/contracts/nacre-control-plane.intent.json",
        ".auora/lock.json",
      ],
    });
    expect(upgraded.transaction.noOpPaths).toEqual([
      "app/auora/nacre-control-plane/fixture.ts",
      "app/auora/nacre-control-plane/source.tsx",
    ]);
    const lock = JSON.parse(await readFile(path.join(root, ".auora/lock.json"), "utf8")) as { artifactRef: string; releaseManifestDigest: string };
    expect(lock).toMatchObject({
      artifactRef: "auora/signal-field@1.1.0",
      releaseManifestDigest: sha256Digest(stableSerialize(next.manifest)),
    });
  });

  it.each(["source", "intent", "plan", "lock-noncanonical", "lock-malformed"] as const)("rejects a verified upgrade after %s preimage tampering without further writes", async (kind) => {
    const root = await temporaryConsumer();
    const first = await verifiedFixture({ version: "1.0.0" });
    const next = await verifiedFixture({ version: "1.1.0" });
    await installExactSourceRelease({
      root,
      lockContext,
      release: first.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(first.resolved),
      transactionId: `install-before-${kind}-tamper`,
    });
    const lockPath = path.join(root, ".auora/lock.json");
    const intentPath = path.join(root, ".auora/contracts/nacre-control-plane.intent.json");
    const planPath = path.join(root, ".auora/contracts/nacre-control-plane.assertion-plan.json");
    const sourcePath = path.join(root, "app/auora/nacre-control-plane/source.tsx");
    if (kind === "source") {
      await writeFile(sourcePath, "consumer tamper\n");
    } else if (kind === "intent") {
      await writeFile(intentPath, "{}\n");
    } else if (kind === "plan") {
      await writeFile(planPath, "{}\n");
    } else if (kind === "lock-noncanonical") {
      await writeFile(lockPath, `${await readFile(lockPath, "utf8")} `);
    } else {
      await writeFile(lockPath, "{malformed\n");
    }
    const lockBefore = await readFile(lockPath, "utf8");
    const intentBefore = await readFile(intentPath, "utf8");
    const planBefore = await readFile(planPath, "utf8");
    const sourceBefore = await readFile(sourcePath, "utf8");
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: next.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(next.resolved),
      transactionId: `blocked-${kind}-upgrade`,
    })).rejects.toMatchObject({
      details: { reason: kind.startsWith("lock") ? "EXISTING_LOCK_INVALID" : "UPGRADE_PREIMAGE_MISMATCH" },
    });
    expect(await readFile(lockPath, "utf8")).toBe(lockBefore);
    expect(await readFile(intentPath, "utf8")).toBe(intentBefore);
    expect(await readFile(planPath, "utf8")).toBe(planBefore);
    expect(await readFile(sourcePath, "utf8")).toBe(sourceBefore);
  });

  it("rejects a different signed manifest for the same immutable exact ref", async () => {
    const root = await temporaryConsumer();
    const first = await verifiedFixture({ version: "1.0.0" });
    const conflicting = await verifiedFixture({ version: "1.0.0", contractRevision: "Conflicting immutable revision." });
    await installExactSourceRelease({
      root,
      lockContext,
      release: first.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(first.resolved),
      transactionId: "install-before-same-ref-conflict",
    });
    const lockPath = path.join(root, ".auora/lock.json");
    const lockBefore = await readFile(lockPath, "utf8");
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: conflicting.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(conflicting.resolved),
      transactionId: "blocked-same-ref-conflict",
    })).rejects.toMatchObject({ details: { reason: "IMMUTABLE_REF_MISMATCH" } });
    expect(await readFile(lockPath, "utf8")).toBe(lockBefore);
  });

  it("rejects a verified downgrade without changing the installed ref", async () => {
    const root = await temporaryConsumer();
    const current = await verifiedFixture({ version: "1.1.0" });
    const older = await verifiedFixture({ version: "1.0.0" });
    await installExactSourceRelease({
      root,
      lockContext,
      release: current.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(current.resolved),
      transactionId: "install-before-downgrade",
    });
    const lockPath = path.join(root, ".auora/lock.json");
    const lockBefore = await readFile(lockPath, "utf8");
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: older.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(older.resolved),
      transactionId: "blocked-downgrade",
    })).rejects.toMatchObject({ details: { reason: "UPGRADE_NOT_FORWARD" } });
    expect(await readFile(lockPath, "utf8")).toBe(lockBefore);
  });

  it("rolls back already-applied lock and sidecars when a parent becomes a symlink", async () => {
    const root = await temporaryConsumer();
    const outside = await temporaryConsumer();
    const fixture = await verifiedFixture();
    const plan = await prepareExactSourceInstall({
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(fixture.resolved),
      transactionId: "install-rollback",
    });
    await symlink(outside, path.join(root, "app"));
    await expect(commitFileTransaction(plan.transaction)).rejects.toMatchObject({ code: "SYMLINK_REJECTED" });
    await expect(readFile(path.join(root, ".auora/lock.json"))).rejects.toMatchObject({ code: "ENOENT" });
    await expect(readFile(path.join(root, ".auora/contracts/nacre-control-plane.intent.json"))).rejects.toMatchObject({ code: "ENOENT" });
    await expect(readFile(path.join(outside, "auora/nacre-control-plane/source.tsx"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("rejects a concurrent destination creation before any install write", async () => {
    const root = await temporaryConsumer();
    const fixture = await verifiedFixture();
    const plan = await prepareExactSourceInstall({
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(fixture.resolved),
      transactionId: "install-concurrent",
    });
    await mkdir(path.join(root, "app/auora/nacre-control-plane"), { recursive: true });
    await writeFile(path.join(root, "app/auora/nacre-control-plane/source.tsx"), "consumer work\n");
    await expect(commitFileTransaction(plan.transaction)).rejects.toMatchObject({ code: "PREIMAGE_MISMATCH" });
    expect(await readFile(path.join(root, "app/auora/nacre-control-plane/source.tsx"), "utf8")).toBe("consumer work\n");
    await expect(readFile(path.join(root, ".auora/lock.json"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("rejects a declared source byte-count mismatch before planning", async () => {
    const root = await temporaryConsumer();
    const fixture = await verifiedFixture({ declaredByteDelta: 1 });
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: fixture.envelope,
      projectConfig: config("app"),
      resolveBytes: resolver(fixture.resolved),
    })).rejects.toMatchObject({ details: { reason: "SOURCE_SIZE_MISMATCH" } });
  });

  it("requires the verified release envelope capability", async () => {
    const root = await temporaryConsumer();
    const fixture = await verifiedFixture();
    await expect(prepareExactSourceInstall({
      root,
      lockContext,
      release: fixture.manifest as unknown as VerifiedReleaseEnvelope,
      projectConfig: config("app"),
      resolveBytes: resolver(fixture.resolved),
    })).rejects.toMatchObject({ details: { reason: "UNVERIFIED_RELEASE" } });
  });
});

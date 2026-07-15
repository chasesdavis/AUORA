import { mkdir, mkdtemp, readFile, realpath, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { sha256 } from "../canonical.js";
import { PACKED_PACKAGE_NAMES } from "../constants.js";
import { allocateLoopbackPort, runCommand, startManagedServer } from "../process.js";
import { assertCurrentCandidateDigest } from "../pointer.js";
import { sanitizeProofText, validateImmutableProofBundle, writeImmutableProofBundle } from "../proof.js";
import { reconstructAndVerifyOriginal } from "../original.js";
import { consumerPackageManifest, writeConsumerTemplate, type PackedArchiveReference } from "../template.js";

const temporaryDirectories: string[] = [];

async function temporary(prefix: string): Promise<string> {
  const directory = await mkdtemp(path.join(os.tmpdir(), prefix));
  temporaryDirectories.push(directory);
  return directory;
}

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

function archives(root: string): PackedArchiveReference[] {
  return PACKED_PACKAGE_NAMES.map((name, index) => ({
    name,
    archivePath: path.join(root, `${index}.tgz`),
    digest: sha256(name),
  }));
}

describe("clean consumer foundation", () => {
  it("writes an exact Node 22/pnpm 9/Next 16/React 19/TS 5 App Router template", async () => {
    const root = await temporary("auora-consumer-template-");
    const result = await writeConsumerTemplate({ root, archives: archives(root), appRoot: "src/app" });
    expect(result.appRoot).toBe("src/app");
    expect(result.files).toContain("src/app/layout.tsx");
    const manifest = JSON.parse(await readFile(path.join(root, "package.json"), "utf8")) as Record<string, any>;
    expect(manifest.packageManager).toBe("pnpm@9.15.9");
    expect(manifest.dependencies).toMatchObject({ next: "16.2.10", react: "19.2.4", "react-dom": "19.2.4" });
    expect(manifest.devDependencies.typescript).toBe("5.9.3");
    expect(Object.keys(manifest.pnpm.overrides).sort()).toEqual([...PACKED_PACKAGE_NAMES].sort());
  });

  it("rejects incomplete archive sets", async () => {
    const root = await temporary("auora-consumer-manifest-");
    expect(() => consumerPackageManifest(archives(root).slice(1))).toThrow(/exactly the four/u);
  });

  it("sanitizes known roots and ports and rejects unknown home paths", () => {
    const sanitized = sanitizeProofText(
      "/workspace/project at /tmp/consumer on http://127.0.0.1:43123",
      { workspaceRoot: "/workspace/project", consumerRoots: ["/tmp/consumer"], loopbackPorts: [43123] },
    );
    expect(sanitized).toBe("<workspace> at <consumer> on http://127.0.0.1:<port>");
    expect(() => sanitizeProofText("/Users/someone/private.txt", {
      workspaceRoot: "/workspace/project",
      consumerRoots: [],
    })).toThrow(/absolute user-home/u);
  });

  it("replaces nested logical and native-realpath aliases longest-first and rejects residual temporary paths", async () => {
    const root = await temporary("auora-proof-alias-");
    const consumer = path.join(root, "consumer");
    await mkdir(consumer);
    const nativeConsumer = await realpath(consumer);
    const sanitized = sanitizeProofText(`${nativeConsumer}/.auora/recovery/apply/journal.json`, {
      workspaceRoot: process.cwd(),
      consumerRoots: [root, consumer],
    });
    expect(sanitized).toBe("<consumer>/.auora/recovery/apply/journal.json");
    expect(sanitized).not.toContain("/private<consumer>");
    expect(() => sanitizeProofText(path.join(os.tmpdir(), "unknown-consumer", "journal.json"), {
      workspaceRoot: process.cwd(),
      consumerRoots: [],
    })).toThrow(/absolute temporary path/u);
  });

  it("rejects an immutable proof pointer after current candidate source drift", () => {
    expect(() => assertCurrentCandidateDigest(`sha256:${"a".repeat(64)}`, `sha256:${"b".repeat(64)}`)).toThrow(/evidence is stale/u);
    expect(() => assertCurrentCandidateDigest(`sha256:${"a".repeat(64)}`, `sha256:${"a".repeat(64)}`)).not.toThrow();
  });

  it("writes content-addressed proof bundles once and validates every byte", async () => {
    const root = await temporary("auora-proof-bundle-");
    const first = await writeImmutableProofBundle({
      root,
      metadata: { journey: "baseline-drift-repair", publicReleaseClaim: false },
      files: {
        "reports/baseline.json": "{\"result\":\"passed\"}\n",
        "screenshots/mobile.png": new Uint8Array([1, 2, 3]),
      },
    });
    const second = await writeImmutableProofBundle({
      root,
      metadata: { journey: "baseline-drift-repair", publicReleaseClaim: false },
      files: {
        "reports/baseline.json": "{\"result\":\"passed\"}\n",
        "screenshots/mobile.png": new Uint8Array([1, 2, 3]),
      },
    });
    expect(second.bundleDigest).toBe(first.bundleDigest);
    await expect(validateImmutableProofBundle(first.directory)).resolves.toMatchObject({ bundleDigest: first.bundleDigest });
  });

  it("allocates a loopback port and manages a child server lifecycle", async () => {
    const port = await allocateLoopbackPort();
    expect(port).toBeGreaterThan(0);
    const root = await temporary("auora-managed-server-");
    const source = [
      "const http=require('node:http');",
      "const server=http.createServer((_req,res)=>{res.statusCode=200;res.end('ok')});",
      "server.listen(Number(process.env.PORT),'127.0.0.1');",
      "const stop=()=>server.close(()=>process.exit(0));",
      "process.on('SIGTERM',stop);process.on('SIGINT',stop);",
    ].join("");
    const server = await startManagedServer({ command: process.execPath, args: ["-e", source], cwd: root, timeoutMs: 10_000 });
    await expect(fetch(server.origin)).resolves.toMatchObject({ status: 200 });
    await server.stop();
  });

  it("captures expected command failures without throwing when requested", async () => {
    const root = await temporary("auora-command-");
    const result = await runCommand({ command: process.execPath, args: ["-e", "process.stderr.write('nope');process.exit(3)"], cwd: root, allowFailure: true });
    expect(result).toMatchObject({ exitCode: 3, stderr: "nope" });
  });

  it("hard-gates the reconstructed Nacre Original against all three frozen digests", async () => {
    const original = await reconstructAndVerifyOriginal(process.cwd());
    expect(original.fileDigests).toEqual({
      "fixture.ts": "sha256:f3c000154adbe77fb65b9100c59482af320b2e28c8331af2c1b9726af213a0bb",
      "source.tsx": "sha256:1459bfe1daa2941ef407f6402ffc4b6adca9ed18ae1de199b51806825866ff79",
      "styles.css": "sha256:7e3a65de7e6e0d19b84776f9f2097bdb83a05d255068e6910319eeb494cbdfbf",
    });
  });
});

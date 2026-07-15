import { describe, expect, it, vi } from "vitest";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { DesignCiError } from "@auora/design-ci";
import { resolvePlaywrightCliPath, runPublicCli, type PublicRuntimeServices } from "../src/public-runtime.js";

function harness(cwd = "/consumer") {
  let stdout = "";
  let stderr = "";
  return {
    context: { cwd, stdout(value: string) { stdout += value; }, stderr(value: string) { stderr += value; } },
    output: () => ({ stdout, stderr }),
  };
}

function services(overrides: Partial<PublicRuntimeServices> = {}): PublicRuntimeServices {
  return {
    async readProjectSkill() { return "# proposal only\n"; },
    async initialize() {
      return {
        inspection: { root: "/consumer", nodeVersion: "22.0.0", pnpmVersion: "9.0.0", nextVersion: "16.0.0", reactVersion: "19.0.0", typescriptVersion: "5.9.0", appRoot: "app" },
        config: {} as never,
        transaction: { id: "init-v1", status: "committed", changedPaths: [".auora/config.json"], noOpPaths: [], journalPath: ".auora/recovery/init-v1/journal.json" },
      };
    },
    async installChromium() {},
    ...overrides,
  };
}

describe("public runtime", () => {
  it("discovers Playwright through its supported package manifest and declared bin", async () => {
    const cliPath = await resolvePlaywrightCliPath();
    expect(cliPath).toMatch(/[/\\]playwright[/\\]cli\.js$/u);
  });

  it("renders help and version without services", async () => {
    const first = harness();
    expect(await runPublicCli(["--help"], first.context, services())).toBe(0);
    expect(first.output().stdout).toContain("Design CI");
    const second = harness();
    expect(await runPublicCli(["--version"], second.context, services())).toBe(0);
    expect(second.output().stdout).toBe("0.1.0\n");
  });

  it("initializes through the fail-closed service", async () => {
    const io = harness();
    const initialize = vi.fn(services().initialize);
    expect(await runPublicCli(["init"], io.context, services({ initialize }))).toBe(0);
    expect(initialize).toHaveBeenCalledWith(expect.objectContaining({ root: "/consumer", skillText: "# proposal only\n" }));
    expect(io.output()).toMatchObject({ stderr: "" });
    expect(io.output().stdout).toContain("INIT_OK");
  });

  it("installs Chromium only after the explicit command", async () => {
    const io = harness();
    const installChromium = vi.fn(async () => {});
    expect(await runPublicCli(["browser", "install", "chromium", "--with-deps"], io.context, services({ installChromium }))).toBe(0);
    expect(installChromium).toHaveBeenCalledWith({ withDeps: true });
  });

  it("returns stable invocation errors without writes", async () => {
    const io = harness();
    expect(await runPublicCli(["check", "--url", "https://example.com"], io.context, services())).toBe(2);
    expect(JSON.parse(io.output().stderr)).toMatchObject({ ok: false, error: { code: "INVALID_INVOCATION", sourceChanged: false } });
  });

  it("rejects an unsafe apply recheck URL before delegating mutation", async () => {
    const io = harness();
    const execute = vi.fn(async () => ({ exitCode: 0, output: {} }));
    expect(await runPublicCli(
      ["apply", "proposal.json", "--url", "https://example.com", "--yes", "--json"],
      io.context,
      services({ execute }),
    )).toBe(2);
    expect(execute).not.toHaveBeenCalled();
    expect(JSON.parse(io.output().stderr)).toMatchObject({
      ok: false,
      error: { code: "INVALID_INVOCATION", sourceChanged: false },
    });
  });

  it("delegates the remaining public commands through one bounded interface", async () => {
    const io = harness();
    const execute = vi.fn(async () => ({ exitCode: 1, output: { ok: false, result: "failed" } }));
    expect(await runPublicCli(["check", "--json"], io.context, services({ execute }))).toBe(1);
    expect(execute).toHaveBeenCalledWith(expect.objectContaining({ kind: "check" }), io.context);
    expect(JSON.parse(io.output().stdout)).toMatchObject({ result: "failed" });
  });

  it("fails closed with a stable actionable error when the default build has no signed Nacre release", async () => {
    const consumer = await mkdtemp(path.join(os.tmpdir(), "auora-cli-fail-closed-"));
    try {
      await mkdir(path.join(consumer, ".auora"), { recursive: true });
      await writeFile(path.join(consumer, ".auora/config.json"), JSON.stringify({
        schemaVersion: "auora.project-config/1.0.0",
        adapter: "next-app-router",
        projectRoot: ".",
        appRoot: "app",
        artifactRoot: "app/auora/nacre-control-plane",
        route: "/auora/nacre-control-plane",
        intentPath: ".auora/contracts/nacre-control-plane.intent.json",
        assertionPlanPath: ".auora/contracts/nacre-control-plane.assertion-plan.json",
        browser: { name: "chromium", installMode: "explicit" },
      }));
      const io = harness(consumer);
      expect(await runPublicCli(["add", "auora/nacre-control-plane@stable", "--json"], io.context)).toBe(3);
      expect(io.output().stdout).toBe("");
      expect(JSON.parse(io.output().stderr)).toMatchObject({
        ok: false,
        error: {
          code: "VERIFIED_RELEASE_UNAVAILABLE",
          sourceChanged: false,
          details: { reference: "auora/nacre-control-plane@stable" },
        },
      });
    } finally {
      await rm(consumer, { recursive: true, force: true });
    }
  });

  it("never claims source is unchanged when manual transaction recovery is required", async () => {
    const io = harness();
    const execute = vi.fn(async () => {
      throw new DesignCiError("RECOVERY_REQUIRED", "Manual recovery is required.", { id: "apply-nacre-proposal" });
    });
    expect(await runPublicCli(["apply", "proposal.json", "--json"], io.context, services({ execute }))).toBe(6);
    expect(JSON.parse(io.output().stderr)).toMatchObject({
      ok: false,
      error: {
        code: "RECOVERY_REQUIRED",
        sourceChanged: "unknown",
        recovery: {
          required: true,
          transactionId: "apply-nacre-proposal",
          journalPath: ".auora/recovery/apply-nacre-proposal/journal.json",
        },
      },
    });
  });
});

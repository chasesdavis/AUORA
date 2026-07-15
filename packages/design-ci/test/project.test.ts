import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createProjectConfig, initializeProject, inspectSupportedProject, parseProjectConfig } from "../src/project.js";

async function project(overrides: Record<string, unknown> = {}) {
  const root = await mkdtemp(path.join(tmpdir(), "auora-project-"));
  const manifest = {
    packageManager: "pnpm@9.15.9",
    dependencies: { next: "16.2.10", react: "19.2.4" },
    devDependencies: { typescript: "^5.9.3" },
    ...overrides,
  };
  await writeFile(path.join(root, "package.json"), JSON.stringify(manifest));
  await mkdir(path.join(root, "app"));
  return root;
}

async function srcProject() {
  const root = await project();
  await mkdir(path.join(root, "src", "app"), { recursive: true });
  await rm(path.join(root, "app"), { recursive: true });
  return root;
}

describe("supported project preflight", () => {
  it("accepts only the frozen v0.1 adapter stack", async () => {
    const root = await project();
    const result = await inspectSupportedProject({ root, nodeVersion: "22.18.0" });
    expect(result).toMatchObject({ appRoot: "app", pnpmVersion: "9.15.9", nextVersion: "16.2.10", reactVersion: "19.2.4" });
  });

  it("detects the concrete src/app profile without rewriting it", async () => {
    const root = await srcProject();
    await expect(inspectSupportedProject({ root, nodeVersion: "22.18.0" })).resolves.toMatchObject({ appRoot: "src/app" });
  });

  it("rejects ambiguous dual App Router roots", async () => {
    const root = await project();
    await mkdir(path.join(root, "src", "app"), { recursive: true });
    await expect(inspectSupportedProject({ root, nodeVersion: "22.18.0" })).rejects.toMatchObject({ code: "UNSUPPORTED_PROJECT" });
  });

  it.each([
    ["Node", { nodeVersion: "20.19.0" }, {}],
    ["pnpm", { nodeVersion: "22.18.0" }, { packageManager: "pnpm@10.0.0" }],
    ["Next.js", { nodeVersion: "22.18.0" }, { dependencies: { next: "15.4.0", react: "19.2.4" } }],
    ["React", { nodeVersion: "22.18.0" }, { dependencies: { next: "16.2.10", react: "18.3.0" } }],
  ])("rejects unsupported %s before writing", async (_label, runtime, manifest) => {
    const root = await project(manifest);
    await expect(inspectSupportedProject({ root, ...runtime })).rejects.toMatchObject({ code: "UNSUPPORTED_PROJECT" });
  });
});

describe("project config and init", () => {
  it("round-trips a strict project config", async () => {
    const root = await project();
    const inspection = await inspectSupportedProject({ root, nodeVersion: "22.3.0" });
    const config = createProjectConfig(inspection);
    expect(parseProjectConfig(config)).toEqual(config);
    expect(config.assertionPlanPath).toBe(".auora/contracts/nacre-control-plane.assertion-plan.json");
    expect(() => parseProjectConfig({ ...config, surprise: true })).toThrowError(expect.objectContaining({ code: "INVALID_CONFIG" }));
    expect(() => parseProjectConfig({ ...config, intentPath: ".auora/contracts/../stolen.json" })).toThrowError(expect.objectContaining({ code: "INVALID_CONFIG" }));
    expect(() => parseProjectConfig({ ...config, artifactRoot: "app/elsewhere" })).toThrowError(expect.objectContaining({ code: "INVALID_CONFIG" }));
  });

  it("writes config and proposal-only skill transactionally and idempotently", async () => {
    const root = await project();
    const skillText = "# design-with-auora\n\nReturn PatchProposalV1 only. Never edit source directly.\n";
    const first = await initializeProject({ root, nodeVersion: "22.2.0", skillText });
    expect(first.transaction.status).toBe("committed");
    expect(first.transaction.changedPaths).toEqual([".auora/config.json", ".auora/skills/design-with-auora/SKILL.md"]);
    expect(JSON.parse(await readFile(path.join(root, ".auora/config.json"), "utf8"))).toEqual(first.config);
    const second = await initializeProject({ root, nodeVersion: "22.2.0", skillText });
    expect(second.transaction.noOpPaths).toEqual([".auora/config.json", ".auora/skills/design-with-auora/SKILL.md"]);
  });

  it("does not write when preflight fails", async () => {
    const root = await project({ packageManager: "npm@11" });
    await expect(initializeProject({ root, nodeVersion: "22.2.0", skillText: "proposal only" })).rejects.toMatchObject({ code: "UNSUPPORTED_PROJECT" });
    await expect(readFile(path.join(root, ".auora/config.json"))).rejects.toMatchObject({ code: "ENOENT" });
  });
});

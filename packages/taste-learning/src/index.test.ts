import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { curriculum, runLearning } from "./index.js";

const casesFile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../evals/cases/design-cases.json");

describe("learning loop", () => {
  it("builds a one-variable 60-pass curriculum", () => {
    const passes = curriculum(60);
    expect(passes).toHaveLength(60);
    expect(passes.every((pass) => pass.artifact && pass.field && pass.value && pass.hypothesis)).toBe(true);
  });

  it("records deterministic champion/challenger decisions", async () => {
    const outDir = await mkdtemp(path.join(tmpdir(), "auora-learning-"));
    const fixed = () => new Date("2026-07-13T00:00:00.000Z");
    const report = await runLearning({ passes: 12, casesFile, outDir, now: fixed });
    expect(report.completedPasses).toBe(12);
    expect(report.authority).toBe("policy-experiment-only");
    expect(report.releaseAuthority).toBe("none");
    expect(report.passes.every((pass) => pass.decision.length > 0)).toBe(true);
    expect(report.championScore.allDeterministicChecksPass).toBe(true);
    expect(report.passes.some((pass) => pass.decision.includes("repaired deterministic check"))).toBe(true);
    expect(JSON.parse(await readFile(path.join(outDir, "report.json"), "utf8"))).toEqual(report);
  });
});

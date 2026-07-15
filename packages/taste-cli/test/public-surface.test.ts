import { describe, expect, it } from "vitest";
import { runCli } from "../src/runner.js";

function harness() {
  let stdout = "";
  let stderr = "";
  return {
    context: {
      cwd: "/consumer",
      stdout(value: string) { stdout += value; },
      stderr(value: string) { stderr += value; },
    },
    output: () => ({ stdout, stderr }),
  };
}

describe("published CLI surface", () => {
  it("lists only the six approved public command families", async () => {
    const io = harness();
    expect(await runCli(["--help"], io.context)).toBe(0);
    expect(io.output().stdout).toContain("auora init");
    expect(io.output().stdout).toContain("auora browser install chromium");
    expect(io.output().stdout).toContain("auora add");
    expect(io.output().stdout).toContain("auora check");
    expect(io.output().stdout).toContain("auora explain");
    expect(io.output().stdout).toContain("auora apply");
    expect(io.output().stdout).not.toMatch(/generate-starters|\bcompile\b|\bv2\b|learning|catalog search/u);
  });

  it.each(["compile", "generate-starters", "v2"])("rejects the removed %s command through the public parser", async (command) => {
    const io = harness();
    expect(await runCli([command], io.context)).toBe(2);
    expect(io.output().stdout).toBe("");
    expect(JSON.parse(io.output().stderr)).toMatchObject({
      ok: false,
      error: { code: "INVALID_INVOCATION", sourceChanged: false },
    });
  });
});

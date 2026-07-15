import { readFile } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createNacreDriftFrames } from "../drift.js";

const templateRoot = "packages/artifacts-react/src/templates/nacre-control-plane";

describe("Nacre intentional drift transform", () => {
  it("keeps repaired bytes immutable and changes only source placement plus scoped styles", async () => {
    const repaired = new Map<string, string>(await Promise.all(
      ["fixture.ts", "source.tsx", "styles.css"].map(async (filePath) => [
        filePath,
        await readFile(path.join(process.cwd(), templateRoot, filePath), "utf8"),
      ] as const),
    ));
    const frames = createNacreDriftFrames(repaired);
    const source = frames.drift.get("source.tsx") as string;
    const styles = frames.drift.get("styles.css") as string;
    expect(frames.repaired.get("source.tsx")).toBe(repaired.get("source.tsx"));
    expect(source).toContain('stage.id === "request"');
    expect(source.indexOf('data-auora-node={stage.nodeId}')).toBeLessThan(source.indexOf('stage.id === "request"'));
    expect(source).toContain('"nacreControlPlane--intentionalDrift"');
    expect(styles).toContain("min-inline-size: 880px");
    expect(styles).toContain("padding-block-start: 420px");
    expect(frames.drift.get("fixture.ts")).toBe(repaired.get("fixture.ts"));
  });
});

import { describe, expect, it } from "vitest";
import {
  deterministicHash,
  parseDesignBrief,
  stableStringify,
} from "../src/index.js";

describe("taste-core", () => {
  it("normalizes a brief with safe delivery defaults", () => {
    const brief = parseDesignBrief({
      id: "brief-core",
      artifact: "section",
      name: "Core contract",
      objective: "Provide a stable typed input",
      audience: ["SDK users"],
      content: {},
    });

    expect(brief.requirements.reducedMotion).toBe(true);
    expect(brief.requirements.breakpoints).toEqual(["sm", "md", "lg"]);
    expect(brief.assetPolicy).toBe("rights-safe-generated");
  });

  it("hashes objects independently of key insertion order", () => {
    expect(stableStringify({ b: 2, a: 1 })).toBe(stableStringify({ a: 1, b: 2 }));
    expect(deterministicHash({ b: 2, a: 1 })).toBe(deterministicHash({ a: 1, b: 2 }));
  });
});

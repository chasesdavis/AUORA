import { describe, expect, it } from "vitest";
import { assertNoCanonicalCollisions, canonicalRelativePath, DesignCiError } from "../src/index.js";

describe("canonical consumer paths", () => {
  it("accepts one normalized forward-slash path", () => {
    expect(canonicalRelativePath("src/components/nacre.tsx")).toBe("src/components/nacre.tsx");
  });

  it.each([
    "",
    "/tmp/source.tsx",
    "../source.tsx",
    "src/../source.tsx",
    "src//source.tsx",
    "src\\source.tsx",
    "src/ source.tsx",
    "src/source.tsx ",
    "src/con.tsx",
    "src/file?.tsx",
    ".auora/recovery/run/journal.json",
  ])("rejects unsafe path %s", (value) => {
    expect(() => canonicalRelativePath(value)).toThrow(DesignCiError);
  });

  it("rejects case-fold and Unicode-normalized collisions", () => {
    expect(() => assertNoCanonicalCollisions(["src/Nacre.tsx", "src/nacre.tsx"])).toThrow(/collide/u);
    expect(() => assertNoCanonicalCollisions(["src/café.tsx", "src/cafe\u0301.tsx"])).toThrow(DesignCiError);
  });
});

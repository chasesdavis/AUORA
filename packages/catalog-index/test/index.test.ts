import { describe, expect, it } from "vitest";
import { createCatalogIndex, type CatalogSearchRecord } from "../src/index.js";

const records: CatalogSearchRecord[] = [
  {
    ref: { namespace: "auora", slug: "signal-button", version: "1.0.0" },
    status: "verified",
    family: "components",
    platform: "react",
    title: "Signal Button",
    description: "An action surface with legible pending and completion states.",
    tags: ["action", "status"],
    techniqueFamilies: ["boundary-signal", "evidence-relay"],
  },
  {
    ref: { namespace: "auora", slug: "quiet-field", version: "1.0.0" },
    status: "verified",
    family: "backgrounds",
    platform: "css",
    title: "Quiet Field",
    description: "A protected contrast field for editorial copy.",
    tags: ["background", "contrast"],
    techniqueFamilies: ["quiet-field", "depth-ledger"],
    renderingTier: 0,
  },
  {
    ref: { namespace: "auora", slug: "old-signal", version: "0.9.0" },
    status: "yanked",
    family: "components",
    platform: "react",
    title: "Old Signal",
    description: "Withdrawn candidate.",
    tags: ["action"],
    techniqueFamilies: ["boundary-signal"],
  },
];

describe("catalog index", () => {
  it("searches deterministically and excludes yanked releases", () => {
    const index = createCatalogIndex(records);
    expect(index.search({ text: "signal" }).hits.map(({ refString }) => refString)).toEqual([
      "auora/signal-button@1.0.0",
    ]);
  });

  it("applies family, platform, and tag filters", () => {
    const result = createCatalogIndex(records).search({
      families: ["backgrounds"],
      platforms: ["css"],
      tags: ["contrast"],
    });
    expect(result.total).toBe(1);
    expect(result.hits[0]?.refString).toBe("auora/quiet-field@1.0.0");
  });

  it("rejects duplicate immutable references", () => {
    expect(() => createCatalogIndex([...records, records[0]!])).toThrow(/unique immutable references/u);
  });
});

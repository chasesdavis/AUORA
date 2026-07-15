import { describe, expect, it } from "vitest";
import { createAuoraSdk } from "./index.js";

const brief = {
  id: "sdk-source-workspace",
  artifact: "landing-page" as const,
  name: "Source workspace",
  objective: "Explain a verifiable research workflow",
  primaryAction: "Open a workspace",
  audience: ["independent researchers"],
  content: { blocks: [], callsToAction: ["Open a workspace"] },
  brand: { voice: ["quiet", "precise"], colors: ["ink", "paper"], typeNotes: [] },
  mustInclude: ["source states", "mobile reading order"],
  avoid: ["invented metrics"],
  assetPolicy: "no-external-assets" as const,
};

describe("createAuoraSdk", () => {
  it("runs a deterministic local design pipeline", () => {
    const auora = createAuoraSdk({ policy: { variationKey: "sdk-test" } });
    expect(auora.run(brief)).toEqual(auora.run(brief));
  });

  it("keeps publication blocked when external evidence is absent", () => {
    const result = createAuoraSdk().run(brief);
    expect(result.evaluation.draftReady).toBe(true);
    expect(result.evaluation.quality.publishable).toBe(false);
    expect(result.evaluation.originality.passed).toBe(false);
  });

  it("exposes defensive public registry records", () => {
    const auora = createAuoraSdk();
    const items = auora.listArtifacts();
    expect(items.length).toBeGreaterThan(0);
    const slug = items[0]!.slug;
    items[0]!.tags.push("mutated");
    expect(auora.getArtifact(slug)?.tags).not.toContain("mutated");
  });
});

import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  candidateBatchTwo,
  causalTooltipParameters,
  continuityDockParameters,
  draftArtifactCandidates,
  integrationFlowlineParameters,
  lumenThreadfieldParameters,
  proofEightCandidates,
  quietFieldParameters,
  signalButtonFixtures,
  signalButtonParameters,
} from "../src/index.js";

describe("draft artifact candidates", () => {
  it("keeps every pilot candidate quarantined", () => {
    expect(proofEightCandidates).toHaveLength(8);
    expect(candidateBatchTwo).toHaveLength(4);
    expect(draftArtifactCandidates).toHaveLength(12);
    expect(new Set(draftArtifactCandidates.map(({ id }) => id)).size).toBe(12);
    for (const candidate of draftArtifactCandidates) {
      expect(candidate.status).toBe("candidate");
      expect(candidate.publishable).toBe(false);
      expect(Object.values(candidate.evidence).every((status) => status === "not-run")).toBe(true);
      expect(candidate.techniqueFamilies.length).toBeGreaterThanOrEqual(2);
      expect(candidate.taskSpecificDecisions.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("ships three validated presets per pilot", () => {
    expect(signalButtonParameters.presets.map(({ id }) => id)).toEqual(["quiet", "processing", "confirmed"]);
    expect(quietFieldParameters.presets.map(({ id }) => id)).toEqual(["left-reading", "center-reading", "right-reading"]);
    expect(signalButtonFixtures.map(({ id }) => id)).toEqual(["default", "pending", "success", "error"]);
    expect(continuityDockParameters.presets.map(({ id }) => id)).toEqual(["active-work", "compact-return", "minimized"]);
    expect(causalTooltipParameters.presets.map(({ id }) => id)).toEqual(["contrast-review", "dependency-delay", "token-shift"]);
    expect(integrationFlowlineParameters.presets.map(({ id }) => id)).toEqual(["package-route", "contract-route", "verification-route"]);
    expect(lumenThreadfieldParameters.presets.map(({ id }) => id)).toEqual(["lateral-whisper", "central-veil", "warm-threshold"]);
  });

  it("includes reduced-motion and forced-color fallbacks in exact CSS source", async () => {
    const signalCss = await readFile(new URL("../src/components/signal-button/styles.css", import.meta.url), "utf8");
    const fieldCss = await readFile(new URL("../src/backgrounds/quiet-field/styles.css", import.meta.url), "utf8");
    const batchCss = await Promise.all([
      "../src/components/continuity-dock/styles.css",
      "../src/components/causal-tooltip/styles.css",
      "../src/sections/integration-flowline/styles.css",
      "../src/backgrounds/lumen-threadfield/styles.css",
    ].map((path) => readFile(new URL(path, import.meta.url), "utf8")));
    for (const source of [signalCss, fieldCss, ...batchCss]) {
      expect(source).toContain("prefers-reduced-motion");
      expect(source).toContain("forced-colors");
    }
  });

  it("uses canonical JSON entries for declarative agent kits and collections", async () => {
    for (const path of [
      "../src/agent-kits/brief-synthesis/contract.json",
      "../src/collections/product-launch/collection.json",
    ]) {
      const contract = JSON.parse(await readFile(new URL(path, import.meta.url), "utf8")) as Record<string, unknown>;
      expect(contract.schemaVersion).toBe("2.0");
      expect(contract.platform).toBe("json");
      expect(contract.publishable).toBe(false);
    }
    expect(proofEightCandidates.filter(({ platform }) => platform === "json").every(({ entryPath }) => entryPath.endsWith(".json"))).toBe(true);
  });
});

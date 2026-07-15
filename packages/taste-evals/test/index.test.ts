import { describe, expect, it } from "vitest";
import { compileArtifact } from "@auora/taste-compiler";
import { planDesign } from "@auora/taste-planner";
import {
  evaluateAccessibility,
  evaluateArtifact,
  evaluateBatchDiversity,
  evaluateOriginality,
  evaluateReducedMotion,
  evaluateResponsiveRequirements,
  evaluateTaskBinding,
} from "../src/index.js";

const brief = {
  id: "brief-eval",
  artifact: "section" as const,
  name: "Decision section",
  objective: "Explain one benefit and offer a next step",
  audience: ["evaluators"],
  content: { blocks: [], callsToAction: ["Continue"] },
};
const intent = planDesign(brief, { motion: "subtle" });
const artifact = compileArtifact(intent);

describe("deterministic evaluators", () => {
  it("recognizes accessibility, reduced-motion, and responsive requirements", () => {
    expect(evaluateAccessibility({ intent, artifact }).passed).toBe(true);
    expect(evaluateReducedMotion({ intent, artifact }).passed).toBe(true);
    expect(evaluateResponsiveRequirements({ intent, artifact }).passed).toBe(true);
  });

  it("blocks missing provenance and copied markers", () => {
    const report = evaluateOriginality(
      { intent, artifact },
      { forbiddenNames: ["implementation-ready"], text: { status: "not-run" }, visual: { status: "not-run" }, provenance: { status: "not-run" } },
    );

    expect(report.passed).toBe(false);
    expect(report.issues.map(({ code }) => code)).toEqual(expect.arrayContaining(["copied-name", "missing-text-evidence", "missing-visual-evidence", "missing-provenance"]));
  });

  it("passes the contract gates without granting publication authority", () => {
    const result = evaluateArtifact({
      brief,
      intent,
      artifact,
      originality: {
        text: { status: "measured", maxSimilarity: 0.05, method: "normalized six-token containment", evidenceId: "text-evidence-1" },
        visual: { status: "measured", maxSimilarity: 0.1, method: "perceptual render embedding", evidenceId: "visual-evidence-1" },
        provenance: { status: "verified", complete: true, evidenceId: "trace-evidence-1" },
      },
    });

    expect(result.originality.passed).toBe(true);
    expect(result.quality.score).toBeGreaterThanOrEqual(80);
    expect(result.quality.gates.every(({ passed }) => passed)).toBe(true);
    expect(result.rubric.passed).toBe(true);
    expect(result.rubric.dimensions.every(({ score }) => score >= 14)).toBe(true);
    expect(result.quality.passed).toBe(true);
    expect(result.quality.publishable).toBe(false);
    expect(result.quality.recommendations).toContain(
      "Publication requires independently verified render evidence and an explicit human release decision outside the contract evaluator.",
    );
  });

  it("does not trust caller-supplied evidence IDs as publication authority", () => {
    const result = evaluateArtifact({
      brief,
      intent,
      artifact,
      originality: {
        text: { status: "measured", maxSimilarity: 0, method: "caller assertion", evidenceId: "x" },
        visual: { status: "measured", maxSimilarity: 0, method: "caller assertion", evidenceId: "x" },
        provenance: { status: "verified", complete: true, evidenceId: "x" },
      },
    });

    expect(result.quality.publishable).toBe(false);
  });

  it("fails a repetitive artifact batch even when individual schemas pass", () => {
    const report = evaluateBatchDiversity([artifact, artifact, artifact]);
    expect(report.passed).toBe(false);
    expect(report.maxPairContainment).toBe(1);
    expect(report.maxDuplicateStructuralSignature).toBe(3);
  });

  it("rejects a schema-valid section that drops its edge and action contracts", () => {
    if (artifact.kind === "background") throw new Error("Expected a section prompt artifact.");
    const weakened = {
      ...artifact,
      sections: { ...artifact.sections, composition: ["generic content region"], behavior: ["generic interaction"] },
    };
    expect(evaluateTaskBinding({ brief, intent, artifact: weakened }).passed).toBe(false);
  });

  it("applies accessibility and responsive checks to decorative backgrounds", () => {
    const backgroundBrief = { ...brief, id: "brief-background", artifact: "background" as const };
    const backgroundIntent = planDesign(backgroundBrief);
    const background = compileArtifact(backgroundIntent);

    expect(evaluateAccessibility({ intent: backgroundIntent, artifact: background }).passed).toBe(true);
    expect(evaluateResponsiveRequirements({ intent: backgroundIntent, artifact: background }).passed).toBe(true);
  });

  it("accepts an explicitly requested 30fps low-power background budget", () => {
    const backgroundBrief = {
      ...brief,
      id: "brief-background-30fps",
      artifact: "background" as const,
      mustInclude: ["30fps low-power mode"],
    };
    const backgroundIntent = planDesign(backgroundBrief);
    const background = compileArtifact(backgroundIntent);
    const result = evaluateArtifact({
      brief: backgroundBrief,
      intent: backgroundIntent,
      artifact: background,
      originality: {
        text: { status: "measured", maxSimilarity: 0.05, method: "containment", evidenceId: "text-30fps" },
        visual: { status: "measured", maxSimilarity: 0.1, method: "perceptual", evidenceId: "visual-30fps" },
        provenance: { status: "verified", complete: true, evidenceId: "provenance-30fps" },
      },
    });

    expect(background.kind).toBe("background");
    if (background.kind !== "background") return;
    expect(background.performanceBudget.targetFps).toBe(30);
    expect(result.quality.gates.find(({ id }) => id === "feasibility")?.passed).toBe(true);
  });
});

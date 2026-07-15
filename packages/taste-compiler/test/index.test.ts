import { describe, expect, it } from "vitest";
import type { ArtifactKind } from "@auora/taste-core";
import { planDesign } from "@auora/taste-planner";
import { compileArtifact } from "../src/index.js";

function intentFor(artifact: ArtifactKind) {
  return planDesign({
    id: `brief-${artifact}`,
    artifact,
    name: `A ${artifact}`,
    objective: "Help a visitor complete one clear task",
    audience: ["busy product teams"],
    content: { blocks: [], callsToAction: ["Continue"] },
  });
}

describe("compileArtifact", () => {
  it.each(["landing-page", "section", "mobile-flow"] as const)("compiles a deterministic %s prompt", (kind) => {
    const intent = intentFor(kind);
    const artifact = compileArtifact(intent);

    expect(artifact).toEqual(compileArtifact(intent));
    expect(artifact.kind).toBe(kind);
    expect("prompt" in artifact && artifact.prompt).toContain("prefers-reduced-motion");
    expect("prompt" in artifact && artifact.prompt).toContain("RESPONSIVE DELIVERY");
  });

  it("compiles a layered, progressively enhanced background", () => {
    const artifact = compileArtifact(intentFor("background"));

    expect(artifact.kind).toBe("background");
    expect("layers" in artifact && artifact.layers.length).toBeGreaterThanOrEqual(3);
    expect("reducedMotionFallback" in artifact && artifact.reducedMotionFallback).toContain("static");
  });

  it("honors a connected-screen count and names the recovery destination", () => {
    const intent = planDesign({
      id: "brief-four-connected",
      artifact: "mobile-flow",
      name: "Pantry Relay",
      objective: "Claim a delivery while offline",
      audience: ["community volunteers"],
      primaryAction: "Claim this delivery",
      content: { blocks: [], callsToAction: ["Claim this delivery"] },
      mustInclude: ["four connected screens", "offline handoff recovery", "proof-of-delivery receipt"],
    });
    const artifact = compileArtifact(intent);

    expect(artifact.kind).toBe("mobile-flow");
    if (artifact.kind !== "mobile-flow") return;
    const screenNumbers = new Set([...artifact.prompt.matchAll(/Screen\s+(\d+)/g)].map((match) => match[1]));
    expect(screenNumbers).toEqual(new Set(["1", "2", "3", "4"]));
    expect(artifact.sections.composition).toContainEqual(expect.stringMatching(/failure routes to Screen 3 — offline handoff recovery/i));
    expect(artifact.sections.composition.some((line) => /→ offline handoff recovery only after local validation/i.test(line))).toBe(false);
    expect(artifact.sections.composition).toContainEqual(expect.stringMatching(/normal success path bypasses this screen/i));
  });

  it("keeps primary background motion when a static fallback is requested and honors the fps budget", () => {
    const intent = planDesign({
      id: "brief-background-motion-budget",
      artifact: "background",
      name: "Night Platform",
      objective: "Keep a transit sign readable while a direction cue moves at the edge",
      audience: ["night passengers"],
      primaryAction: "Support sign reading",
      content: { blocks: [], callsToAction: [] },
      mustInclude: ["direction cue loop", "static print fallback", "30fps low-power mode"],
    });
    const artifact = compileArtifact(intent);

    expect(artifact.kind).toBe("background");
    if (artifact.kind !== "background") return;
    expect(artifact.motion.loopSeconds).not.toBeNull();
    expect(artifact.layers.some(({ animated }) => animated)).toBe(true);
    expect(artifact.performanceBudget.targetFps).toBe(30);
    expect(artifact.implementationPrompt).toContain("Target 30fps");
  });

  it("emits one bounded layer for every layer-bound background requirement", () => {
    const intent = planDesign({
      id: "brief-background-multiple-layers",
      artifact: "background",
      name: "Archive Weft Plane",
      objective: "Create an archival textile field with a reserved notice bay",
      audience: ["archive visitors"],
      primaryAction: "Support archive reading",
      content: { blocks: [], callsToAction: [] },
      mustInclude: ["no identifiable motif", "rights-notice bay", "square and portrait crops"],
    });
    const artifact = compileArtifact(intent);

    expect(artifact.kind).toBe("background");
    if (artifact.kind !== "background") return;
    const layerText = artifact.layers.map(({ description }) => description).join("\n");
    expect(layerText).toContain("layer-1 implements “no identifiable motif”");
    expect(layerText).toContain("layer-2 implements “rights-notice bay”");
  });

  it("resolves domain-specific mobile recovery and accessible reorder mechanics", () => {
    const intent = planDesign({
      id: "brief-mobile-semantic-recovery",
      artifact: "mobile-flow",
      name: "Trail Check",
      objective: "Reconcile a field report before submission",
      audience: ["trail stewards"],
      primaryAction: "Submit report",
      content: { blocks: [], callsToAction: ["Submit report"] },
      mustInclude: ["duplicate merge recovery", "reorder gesture with a non-gesture alternative", "platform-change recovery with staff acknowledgment"],
    });
    const artifact = compileArtifact(intent);

    expect(artifact.kind).toBe("mobile-flow");
    if (artifact.kind !== "mobile-flow") return;
    expect(artifact.prompt).toMatch(/local and remote values side by side/i);
    expect(artifact.prompt).toMatch(/keep local, keep remote, or choose per field/i);
    expect(artifact.prompt).toMatch(/Move up and Move down controls/i);
    expect(artifact.prompt).toMatch(/logical focus order/i);
    expect(artifact.prompt).toMatch(/polite live region/i);
    expect(artifact.prompt).toMatch(/replacement-platform selector/i);
    expect(artifact.prompt).toMatch(/renewed staff acknowledgment/i);
  });

  it("emits numeric directional safe zones and removes forbidden particle layers", () => {
    const intent = planDesign({
      id: "brief-background-safe-zone",
      artifact: "background",
      name: "Reading Tide",
      objective: "Protect copy while a quiet field shifts",
      audience: ["long-form readers"],
      primaryAction: "Support reading",
      content: { blocks: [], callsToAction: [] },
      mustInclude: ["left contrast-safe column", "top departure-safe zone", "slow edge drift"],
      avoid: ["particles"],
    });
    const artifact = compileArtifact(intent);

    expect(artifact.kind).toBe("background");
    if (artifact.kind !== "background") return;
    expect(artifact.canvas.contrastSafeRegion).toMatch(/x 6%–42% \(36% width; 6% left inset\)/i);
    expect(artifact.canvas.contrastSafeRegion).toMatch(/y 6%–38% \(32% height; 6% top inset\)/i);
    expect(artifact.layers.some(({ kind }) => kind === "particles")).toBe(false);
  });

  it("separates runtime motion from a static reduced-motion binding", () => {
    const intent = planDesign({
      id: "brief-background-reduced-motion",
      artifact: "background",
      name: "Score Room",
      objective: "Move score bands without compromising a still fallback",
      audience: ["rehearsal teams"],
      primaryAction: "Support score reading",
      content: { blocks: [], callsToAction: [] },
      mustInclude: ["moving score bands", "reduced-motion still frame"],
    });
    const artifact = compileArtifact(intent);

    expect(artifact.kind).toBe("background");
    if (artifact.kind !== "background") return;
    expect(artifact.motion.continuity).toMatch(/move only in the default runtime/i);
    expect(artifact.motion.continuity).toMatch(/reduced-motion and static delivery use its non-animated resting frame/i);
    expect(artifact.reducedMotionFallback).toMatch(/all animation loops disabled/i);
  });

  it("assigns materially different execution dialects to distinct section briefs", () => {
    const compileNamedSection = (id: string, name: string) => compileArtifact(planDesign({
      id,
      artifact: "section",
      name,
      objective: "Explain a verified option and support a careful choice",
      audience: ["evaluators"],
      primaryAction: "Review the option",
      content: { blocks: [], callsToAction: ["Review the option"] },
      mustInclude: ["comparison proof", "source note", "confirmed choice"],
    }));
    const firstCrate = compileNamedSection("brief-first-crate", "First Crate");
    const compatibleBed = compileNamedSection("brief-compatible-bed", "Compatible Bed");

    expect(firstCrate.kind).toBe("section");
    expect(compatibleBed.kind).toBe("section");
    if (firstCrate.kind !== "section" || compatibleBed.kind !== "section") return;
    const executionLine = (prompt: string) => prompt.split("\n").find((line) => line.includes("Composition guidance"));
    const signatureLines = (prompt: string) => prompt.split("\n").filter((line) => line.includes("Context decision") || line.includes("Narrow-screen decision"));
    expect(executionLine(firstCrate.prompt)).not.toBe(executionLine(compatibleBed.prompt));
    expect(signatureLines(firstCrate.prompt)).not.toEqual(signatureLines(compatibleBed.prompt));
  });

  it("does not force the retired exhibition motifs into generated prompts", () => {
    const prompt = compileArtifact(intentFor("landing-page"));
    expect(prompt.kind).toBe("landing-page");
    if (prompt.kind !== "landing-page") return;
    expect(prompt.prompt).not.toMatch(/calibration rail|gauge-like|index cut|evidence chip|completion docket|inspection seal|datum tabs/i);
  });
});

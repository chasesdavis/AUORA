import { describe, expect, it } from "vitest";
import { planDesign } from "../src/index.js";

const brief = {
  id: "brief-1",
  artifact: "landing-page" as const,
  name: "A focused launch",
  objective: "Help independent teams understand and start a trial",
  audience: ["independent product teams"],
  content: {
    headline: "Move from idea to useful release",
    blocks: [],
    callsToAction: ["Start a trial"],
  },
};

describe("planDesign", () => {
  it("returns identical plans for identical briefs and policy", () => {
    expect(planDesign(brief)).toEqual(planDesign(brief));
  });

  it("uses a variation key without losing required delivery rules", () => {
    const intent = planDesign(brief, { variationKey: "challenger-1", motion: "expressive" });

    expect(intent.motion.strategy).toBe("expressive");
    expect(intent.motion.reducedMotion).toBe("static");
    expect(intent.composition.breakpoints).toEqual(["sm", "md", "lg"]);
    expect(intent.originalityHooks).toHaveLength(3);
  });

  it("classifies connected screen counts and background delivery contracts semantically", () => {
    const mobile = planDesign({
      ...brief,
      id: "brief-mobile-count",
      artifact: "mobile-flow",
      mustInclude: ["four connected screens"],
    });
    const background = planDesign({
      ...brief,
      id: "brief-background-contracts",
      artifact: "background",
      mustInclude: ["no flashing", "projector-safe fallback", "fixed timer luminance", "dual-display seam check", "rights-notice bay"],
    });

    expect(mobile.requirementBindings[0]?.role).toBe("screen-count");
    expect(background.requirementBindings.map(({ role, target }) => [role, target])).toEqual([
      ["motion", "motion"],
      ["performance", "test"],
      ["visual", "layer"],
      ["other", "edge"],
      ["visual", "layer"],
    ]);

    const alternateInput = planDesign({
      ...brief,
      id: "brief-mobile-alternate-input",
      artifact: "mobile-flow",
      mustInclude: ["manual ID fallback", "seal confirmation"],
    });
    expect(alternateInput.requirementBindings.map(({ role }) => role)).toEqual(["capture", "validation"]);

    const webMechanics = planDesign({
      ...brief,
      id: "brief-web-concrete-mechanics",
      mustInclude: ["non-diagnostic disclaimer", "hour slider", "serial-range input"],
    });
    expect(webMechanics.requirementBindings.map(({ decision }) => decision)).toEqual([
      expect.stringMatching(/source or policy context.*visible before action/i),
      expect.stringMatching(/min\/max\/step.*keyboard behavior/i),
      expect.stringMatching(/accepted values or min\/max\/step.*format validation/i),
    ]);
  });
});

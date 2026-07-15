import { parseDesignIntent } from "@auora/taste-core";
import { createContext, useContext } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  designIntentToCssVariables,
  designIntentToDataAttributes,
  designIntentToScopeAttributes,
  tasteCssVariableNames,
  TasteScope,
} from "../src/index.js";

const intent = parseDesignIntent({
  id: "intent-react",
  briefId: "brief-react",
  artifact: "landing-page",
  seed: "react-adapter-seed",
  direction: "Measured editorial utility",
  primaryAction: "Start building",
  context: {
    name: "React adapter example",
    objective: "Expose design intent to a React subtree",
    audience: ["React developers"],
    headline: "A typed design scope",
    summary: "Framework bindings without styling-library coupling",
    callsToAction: ["Start building"],
    mustInclude: ["Semantic attributes"],
    avoid: ["Provider requirements"],
  },
  designPrinciples: ["Clear hierarchy", "Useful contrast", "Restrained motion"],
  hierarchy: ["Primary action", "Supporting proof"],
  typography: {
    display: "Söhne, sans-serif",
    body: "Inter, sans-serif",
    scale: "1.25",
    rules: ["Short display lines", "Comfortable body measure"],
  },
  color: {
    palette: ["#101828", "#f8fafc", "#f97316", "#0ea5e9"],
    material: "Matte paper",
    contrastRule: "Text maintains WCAG AA contrast",
  },
  composition: {
    strategy: "asymmetric-grid",
    density: "balanced",
    container: "min(100% - 3rem, 72rem)",
    grid: "repeat(12, minmax(0, 1fr))",
    readingOrder: ["hero", "proof"],
    regions: [
      {
        id: "hero",
        role: "introduction",
        priority: 1,
        layout: "eight-column lead",
        content: ["headline", "primary-action"],
        responsiveBehavior: "stack on compact screens",
      },
    ],
    breakpoints: ["sm", "md", "lg"],
  },
  motion: {
    strategy: "subtle",
    reducedMotion: "static",
    steps: [
      {
        id: "hero-enter",
        trigger: "load",
        target: "hero",
        behavior: "fade in",
        durationMs: 240,
        essential: false,
      },
      {
        id: "proof-enter",
        trigger: "scroll",
        target: "proof",
        behavior: "reveal",
        durationMs: 360,
        essential: false,
      },
    ],
    maxConcurrentAnimations: 2,
    performanceNotes: ["Use compositor-safe properties"],
  },
  assets: {
    policy: "system-only",
    items: [],
    unresolvedIds: [],
    licensingNotes: ["System assets only"],
  },
  originalityHooks: [
    {
      id: "hook-one",
      description: "Offset proof rail with a measured cadence",
      rationale: "Creates a recognizable reading rhythm",
    },
    {
      id: "hook-two",
      description: "Action label aligned to the baseline grid",
      rationale: "Reinforces the editorial system visibly",
    },
  ],
  requirements: {
    responsive: true,
    accessibility: true,
    reducedMotion: true,
    breakpoints: ["sm", "md", "lg"],
    states: ["default", "hover", "focus-visible"],
    framework: "React 19",
  },
  acceptanceCriteria: [
    "Primary action remains visible",
    "Reading order remains logical",
    "Reduced motion has a static path",
  ],
});

describe("design intent properties", () => {
  it("returns stable, typed variables in a documented order", () => {
    const first = designIntentToCssVariables(intent);
    const second = designIntentToCssVariables(intent);

    expect(first).toEqual(second);
    expect(Object.isFrozen(first)).toBe(true);
    expect(Object.isFrozen(tasteCssVariableNames)).toBe(true);
    expect(Object.keys(first)).toEqual([
      "--taste-color-primary",
      "--taste-color-secondary",
      "--taste-color-accent",
      "--taste-font-display",
      "--taste-font-body",
      "--taste-type-scale",
      "--taste-layout-container",
      "--taste-layout-grid",
      "--taste-motion-duration",
      "--taste-color-1",
      "--taste-color-2",
      "--taste-color-3",
      "--taste-color-4",
    ]);
    expect(first["--taste-color-primary"]).toBe("#101828");
    expect(first["--taste-color-4"]).toBe("#0ea5e9");
    expect(first["--taste-motion-duration"]).toBe("360ms");
  });

  it("exposes stable semantic attributes", () => {
    expect(designIntentToDataAttributes(intent)).toEqual({
      "data-taste-scope": "intent-react",
      "data-taste-artifact": "landing-page",
      "data-taste-composition": "asymmetric-grid",
      "data-taste-density": "balanced",
      "data-taste-motion": "subtle",
      "data-taste-reduced-motion": "static",
    });

    expect(designIntentToScopeAttributes(intent).style).toEqual(
      designIntentToCssVariables(intent),
    );
  });
});

describe("TasteScope", () => {
  it("renders safely within a provider and preserves DOM props and children", () => {
    const RuntimeContext = createContext("missing");

    function ProviderConsumer() {
      return <span>{useContext(RuntimeContext)}</span>;
    }

    const markup = renderToStaticMarkup(
      <RuntimeContext.Provider value="available">
        <TasteScope
          as="section"
          intent={intent}
          id="example-scope"
          className="consumer-class"
          style={{ color: "rgb(16, 24, 40)" }}
        >
          <ProviderConsumer />
        </TasteScope>
      </RuntimeContext.Provider>,
    );

    expect(markup).toContain('<section id="example-scope" class="consumer-class"');
    expect(markup).toContain('data-taste-scope="intent-react"');
    expect(markup).toContain("--taste-color-primary:#101828");
    expect(markup).toContain("color:rgb(16, 24, 40)");
    expect(markup).toContain("<span>available</span>");
  });
});

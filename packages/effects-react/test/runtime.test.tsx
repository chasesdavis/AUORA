import { EffectContractSchema } from "@auora/catalog-contracts";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  EffectRendererErrorBoundary,
  EffectSurface,
  createDeterministicRandom,
  createDisposalRegistry,
  deriveEffectSeed,
  detectEffectCapabilities,
  evaluateEffectBudget,
  normalizeEffectSeed,
  resolveEffectActivity,
  selectEffectRenderer,
  type EffectCapabilities,
  type EffectRendererKind,
  type EffectRendererProps,
} from "../src/index.js";

const contract = EffectContractSchema.parse({
  schemaVersion: "2.0",
  id: "signal-field",
  tier: 3,
  renderer: "webgl",
  fallbacks: ["canvas-2d", "svg", "css-static"],
  deterministic: true,
  semanticContent: false,
  remoteAssets: false,
  arbitraryShaders: false,
  contentSafeZone: "left",
  reducedMotion: { renderer: "css-static", description: "Preserve a deterministic static frame.", preservesInformation: true },
  lifecycle: { pauseOffscreen: true, pauseWhenHidden: true, disposesResources: true },
  budgets: { compressedKb: 60, targetFps: 60, minimumFps: 30, maxDpr: 2, maxGpuMemoryMb: 64, lazyLoaded: true, contextLossRecovery: true },
});

const allCapabilities: EffectCapabilities = { css: true, svg: true, canvas2d: true, webgl: true };
const allRenderers = new Set<EffectRendererKind>(["webgl", "canvas-2d", "svg", "css-static"]);

describe("renderer selection and capability detection", () => {
  it("falls back in the declared WebGL to Canvas to SVG to static order", () => {
    expect(selectEffectRenderer({ contract, capabilities: allCapabilities, availableRenderers: allRenderers, reducedMotion: false }).renderer).toBe("webgl");
    expect(selectEffectRenderer({ contract, capabilities: allCapabilities, availableRenderers: allRenderers, failedRenderers: new Set(["webgl"]), reducedMotion: false }).renderer).toBe("canvas-2d");
    expect(selectEffectRenderer({ contract, capabilities: allCapabilities, availableRenderers: allRenderers, failedRenderers: new Set(["webgl", "canvas-2d"]), reducedMotion: false }).renderer).toBe("svg");
    expect(selectEffectRenderer({ contract, capabilities: allCapabilities, availableRenderers: allRenderers, failedRenderers: new Set(["webgl", "canvas-2d", "svg"]), reducedMotion: false }).renderer).toBe("css-static");
  });

  it("selects the contract's static renderer under reduced motion", () => {
    expect(selectEffectRenderer({ contract, capabilities: allCapabilities, availableRenderers: allRenderers, reducedMotion: true }).renderer).toBe("css-static");
  });

  it("probes Canvas and WebGL without treating unavailable contexts as supported", () => {
    const createCanvas = vi.fn(() => ({ getContext: (type: string) => type === "2d" ? {} : null }));
    const capabilities = detectEffectCapabilities({ createCanvas });
    expect(capabilities).toEqual({ css: true, svg: true, canvas2d: true, webgl: false });
    expect(createCanvas).toHaveBeenCalledTimes(2);
    expect(Object.isFrozen(capabilities)).toBe(true);
  });
});

describe("activity and lifecycle policy", () => {
  it("pauses hidden and offscreen animated renderers with explicit reasons", () => {
    expect(resolveEffectActivity({ documentVisible: false, inViewport: false, reducedMotion: false, renderer: "canvas-2d" })).toEqual({
      active: false,
      paused: true,
      reasons: ["document-hidden", "offscreen"],
    });
    expect(resolveEffectActivity({ documentVisible: true, inViewport: true, reducedMotion: true, renderer: "webgl" }).reasons).toEqual(["reduced-motion"]);
    expect(resolveEffectActivity({ documentVisible: true, inViewport: true, reducedMotion: true, renderer: "css-static" }).active).toBe(true);
  });

  it("disposes registered resources once in reverse registration order", () => {
    const calls: string[] = [];
    const registry = createDisposalRegistry();
    registry.registerDisposer(() => calls.push("first"));
    registry.registerDisposer(() => calls.push("second"));
    expect(registry.dispose()).toEqual({ disposed: 2, errors: [] });
    expect(calls).toEqual(["second", "first"]);
    expect(registry.dispose()).toEqual({ disposed: 0, errors: [] });
  });
});

describe("deterministic seeds and budgets", () => {
  it("produces repeatable seeds and random sequences", () => {
    expect(normalizeEffectSeed("field")).toBe(normalizeEffectSeed("field"));
    expect(deriveEffectSeed("field", "layer-a")).not.toBe(deriveEffectSeed("field", "layer-b"));
    const left = createDeterministicRandom("field");
    const right = createDeterministicRandom("field");
    expect([left(), left(), left()]).toEqual([right(), right(), right()]);
  });

  it("returns typed warnings when measured work exceeds its contract", () => {
    expect(evaluateEffectBudget({ compressedKb: 35, minimumFps: 30, maxDpr: 2 }, { compressedKb: 40, fps: 24, dpr: 3 }).map(({ code }) => code))
      .toEqual(["bundle-size", "minimum-fps", "device-pixel-ratio"]);
  });
});

describe("EffectSurface", () => {
  it("preserves semantic children when no accelerated renderer survives", () => {
    const markup = renderToStaticMarkup(
      <EffectSurface contract={contract} capabilities={{ css: true, svg: false, canvas2d: false, webgl: false }} reducedMotion={false}>
        <article><h2>Semantic evidence</h2><button type="button">Inspect</button></article>
      </EffectSurface>,
    );
    expect(markup).toContain('data-effect-renderer="css-static"');
    expect(markup).toContain("data-effect-static-fallback");
    expect(markup).toContain("<h2>Semantic evidence</h2>");
    expect(markup).toContain('<button type="button">Inspect</button>');
  });

  it("rejects unsafe remote-effect contracts while preserving semantic children", () => {
    const markup = renderToStaticMarkup(
      <EffectSurface contract={{ ...contract, remoteAssets: true } as never} capabilities={allCapabilities}>
        <p>Safe content remains</p>
      </EffectSurface>,
    );
    expect(markup).toContain('data-effect-contract-error="invalid"');
    expect(markup).toContain("<p>Safe content remains</p>");
  });

  it("passes hidden state to the renderer instead of removing semantic content", () => {
    function ProbeRenderer({ active }: EffectRendererProps) {
      return <span data-probe-active={active ? "true" : "false"} />;
    }
    const markup = renderToStaticMarkup(
      <EffectSurface contract={contract} renderers={{ webgl: ProbeRenderer }} capabilities={allCapabilities} pageVisible={false} inViewport>
        <p>Persistent meaning</p>
      </EffectSurface>,
    );
    expect(markup).toContain('data-effect-renderer="webgl"');
    expect(markup).toContain('data-effect-paused="true"');
    expect(markup).toContain('data-probe-active="false"');
    expect(markup).toContain("<p>Persistent meaning</p>");
  });

  it("reports renderer errors through the isolated error boundary interface", () => {
    const onError = vi.fn();
    const boundary = new EffectRendererErrorBoundary({ children: <span />, onError });
    const error = new Error("renderer failed");
    boundary.componentDidCatch(error, { componentStack: "", errorBoundary: boundary } as never);
    expect(onError).toHaveBeenCalledWith(error);
    expect(EffectRendererErrorBoundary.getDerivedStateFromError()).toEqual({ failed: true });
  });
});

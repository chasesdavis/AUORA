import type { EffectCapabilities, EffectRendererKind } from "./types.js";

export const SERVER_EFFECT_CAPABILITIES: EffectCapabilities = Object.freeze({
  css: true,
  svg: true,
  canvas2d: false,
  webgl: false,
});

export interface EffectCapabilityEnvironment {
  createCanvas(): { getContext(type: string): unknown } | null;
}

function browserEnvironment(): EffectCapabilityEnvironment | undefined {
  if (typeof document === "undefined") return undefined;
  return { createCanvas: () => document.createElement("canvas") };
}

function supportsContext(canvas: ReturnType<EffectCapabilityEnvironment["createCanvas"]>, names: readonly string[]): boolean {
  if (!canvas) return false;
  for (const name of names) {
    try {
      if (canvas.getContext(name)) return true;
    } catch {
      // A blocked or unavailable context is an unsupported capability.
    }
  }
  return false;
}

export function detectEffectCapabilities(environment: EffectCapabilityEnvironment | undefined = browserEnvironment()): EffectCapabilities {
  if (!environment) return SERVER_EFFECT_CAPABILITIES;
  return Object.freeze({
    css: true,
    svg: true,
    canvas2d: supportsContext(environment.createCanvas(), ["2d"]),
    webgl: supportsContext(environment.createCanvas(), ["webgl2", "webgl"]),
  });
}

export function capabilitySupportsRenderer(capabilities: EffectCapabilities, renderer: EffectRendererKind): boolean {
  switch (renderer) {
    case "css-static":
    case "css-motion":
      return capabilities.css;
    case "svg":
      return capabilities.svg;
    case "canvas-2d":
      return capabilities.canvas2d;
    case "webgl":
      return capabilities.webgl;
  }
}

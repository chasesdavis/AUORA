import type { EffectRendererKind } from "./types.js";

export type EffectPauseReason = "document-hidden" | "offscreen" | "reduced-motion";

export interface EffectActivityInput {
  readonly documentVisible: boolean;
  readonly inViewport: boolean;
  readonly reducedMotion: boolean;
  readonly renderer: EffectRendererKind | null;
}

export interface EffectActivity {
  readonly active: boolean;
  readonly paused: boolean;
  readonly reasons: readonly EffectPauseReason[];
}

export function resolveEffectActivity(input: EffectActivityInput): EffectActivity {
  const reasons: EffectPauseReason[] = [];
  if (!input.documentVisible) reasons.push("document-hidden");
  if (!input.inViewport) reasons.push("offscreen");
  if (input.reducedMotion && input.renderer !== null && input.renderer !== "css-static" && input.renderer !== "svg") reasons.push("reduced-motion");
  return Object.freeze({ active: reasons.length === 0, paused: reasons.length > 0, reasons: Object.freeze(reasons) });
}

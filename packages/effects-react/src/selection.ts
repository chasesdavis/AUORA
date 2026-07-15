import type { EffectContract } from "@auora/catalog-contracts";
import { capabilitySupportsRenderer } from "./capabilities.js";
import type { EffectCapabilities, EffectRendererKind, EffectRuntimeSelection } from "./types.js";

export interface SelectEffectRendererInput {
  readonly contract: EffectContract;
  readonly capabilities: EffectCapabilities;
  readonly availableRenderers: ReadonlySet<EffectRendererKind>;
  readonly failedRenderers?: ReadonlySet<EffectRendererKind>;
  readonly reducedMotion: boolean;
}

function uniqueRenderers(renderers: readonly EffectRendererKind[]): EffectRendererKind[] {
  return [...new Set(renderers)];
}

export function orderedEffectRenderers(contract: EffectContract, reducedMotion: boolean): readonly EffectRendererKind[] {
  if (reducedMotion) return Object.freeze(uniqueRenderers([contract.reducedMotion.renderer, "css-static"]));
  return Object.freeze(uniqueRenderers([contract.renderer, ...contract.fallbacks, "css-static"]));
}

export function selectEffectRenderer(input: SelectEffectRendererInput): EffectRuntimeSelection {
  const candidates = orderedEffectRenderers(input.contract, input.reducedMotion);
  const failed = input.failedRenderers ?? new Set<EffectRendererKind>();
  const renderer = candidates.find((candidate) =>
    !failed.has(candidate)
    && input.availableRenderers.has(candidate)
    && capabilitySupportsRenderer(input.capabilities, candidate)) ?? null;
  return Object.freeze({ renderer, candidates });
}

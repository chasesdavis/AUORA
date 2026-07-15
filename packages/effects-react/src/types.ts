import type { EffectContract } from "@auora/catalog-contracts";
import type { ComponentType } from "react";

export type EffectRendererKind = EffectContract["renderer"];
export type EffectFallbackRendererKind = "canvas-2d" | "svg" | "css-static";

export interface EffectCapabilities {
  readonly css: boolean;
  readonly svg: boolean;
  readonly canvas2d: boolean;
  readonly webgl: boolean;
}

export type EffectParameterValue =
  | boolean
  | number
  | string
  | Readonly<{ value: number; unit: "px" | "rem" | "em" | "percent" | "vw" | "vh" }>
  | Readonly<{ x: number; y: number }>;

export type EffectDisposer = () => void;

export interface EffectRendererLifecycle {
  registerDisposer(disposer: EffectDisposer): () => void;
}

export interface EffectRendererProps {
  readonly active: boolean;
  readonly reducedMotion: boolean;
  readonly seed: number;
  readonly parameters: Readonly<Record<string, EffectParameterValue>>;
  readonly lifecycle: EffectRendererLifecycle;
  reportFailure(error: unknown): void;
}

export type EffectRenderer = ComponentType<EffectRendererProps>;
export type EffectRendererMap = Partial<Record<EffectRendererKind, EffectRenderer>>;

export interface EffectRuntimeSelection {
  readonly renderer: EffectRendererKind | null;
  readonly candidates: readonly EffectRendererKind[];
}

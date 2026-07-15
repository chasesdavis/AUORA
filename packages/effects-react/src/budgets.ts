export interface EffectBudgetLimits {
  readonly compressedKb?: number;
  readonly minimumFps?: number;
  readonly targetFps?: number;
  readonly maxDpr?: number;
  readonly maxGpuMemoryMb?: number;
  readonly maxConcurrentAnimations?: number;
  readonly frameLoop?: boolean;
}

export interface EffectBudgetMeasurement {
  readonly compressedKb?: number;
  readonly fps?: number;
  readonly dpr?: number;
  readonly gpuMemoryMb?: number;
  readonly concurrentAnimations?: number;
  readonly frameLoopActive?: boolean;
}

export type EffectBudgetWarningCode =
  | "bundle-size"
  | "minimum-fps"
  | "target-fps"
  | "device-pixel-ratio"
  | "gpu-memory"
  | "concurrent-animations"
  | "forbidden-frame-loop";

export interface EffectBudgetWarning {
  readonly code: EffectBudgetWarningCode;
  readonly measured: number | boolean;
  readonly limit: number | boolean;
  readonly message: string;
}

export function evaluateEffectBudget(limits: EffectBudgetLimits, measurement: EffectBudgetMeasurement): readonly EffectBudgetWarning[] {
  const warnings: EffectBudgetWarning[] = [];
  const warn = (code: EffectBudgetWarningCode, measured: number | boolean, limit: number | boolean, message: string) => warnings.push(Object.freeze({ code, measured, limit, message }));
  if (limits.compressedKb !== undefined && measurement.compressedKb !== undefined && measurement.compressedKb > limits.compressedKb) warn("bundle-size", measurement.compressedKb, limits.compressedKb, "Compressed effect size exceeds its budget.");
  if (limits.minimumFps !== undefined && measurement.fps !== undefined && measurement.fps < limits.minimumFps) warn("minimum-fps", measurement.fps, limits.minimumFps, "Measured FPS is below the required floor.");
  else if (limits.targetFps !== undefined && measurement.fps !== undefined && measurement.fps < limits.targetFps) warn("target-fps", measurement.fps, limits.targetFps, "Measured FPS is below the target.");
  if (limits.maxDpr !== undefined && measurement.dpr !== undefined && measurement.dpr > limits.maxDpr) warn("device-pixel-ratio", measurement.dpr, limits.maxDpr, "Device pixel ratio exceeds the effect budget.");
  if (limits.maxGpuMemoryMb !== undefined && measurement.gpuMemoryMb !== undefined && measurement.gpuMemoryMb > limits.maxGpuMemoryMb) warn("gpu-memory", measurement.gpuMemoryMb, limits.maxGpuMemoryMb, "Estimated GPU memory exceeds the effect budget.");
  if (limits.maxConcurrentAnimations !== undefined && measurement.concurrentAnimations !== undefined && measurement.concurrentAnimations > limits.maxConcurrentAnimations) warn("concurrent-animations", measurement.concurrentAnimations, limits.maxConcurrentAnimations, "Concurrent animation count exceeds the effect budget.");
  if (limits.frameLoop === false && measurement.frameLoopActive === true) warn("forbidden-frame-loop", true, false, "This tier does not permit a frame loop.");
  return Object.freeze(warnings);
}

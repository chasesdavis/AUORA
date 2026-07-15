import type { EffectDisposer, EffectRendererLifecycle } from "./types.js";

export interface DisposalResult {
  readonly disposed: number;
  readonly errors: readonly unknown[];
}

export interface DisposalRegistry extends EffectRendererLifecycle {
  readonly size: number;
  dispose(): DisposalResult;
}

export function createDisposalRegistry(): DisposalRegistry {
  const disposers = new Set<EffectDisposer>();
  return {
    get size() { return disposers.size; },
    registerDisposer(disposer) {
      disposers.add(disposer);
      return () => { disposers.delete(disposer); };
    },
    dispose() {
      const pending = [...disposers].reverse();
      disposers.clear();
      const errors: unknown[] = [];
      for (const disposer of pending) {
        try { disposer(); } catch (error) { errors.push(error); }
      }
      return Object.freeze({ disposed: pending.length, errors: Object.freeze(errors) });
    },
  };
}

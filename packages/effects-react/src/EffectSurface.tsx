"use client";

import { EffectContractSchema, type EffectContract } from "@auora/catalog-contracts";
import {
  Component,
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ErrorInfo,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { resolveEffectActivity } from "./activity.js";
import { evaluateEffectBudget, type EffectBudgetMeasurement, type EffectBudgetWarning } from "./budgets.js";
import { useDetectedEffectCapabilities, useElementVisibility, usePageVisibility, useReducedMotion } from "./hooks.js";
import { createDisposalRegistry, type DisposalRegistry } from "./lifecycle.js";
import { normalizeEffectSeed, type EffectSeed } from "./seed.js";
import { selectEffectRenderer } from "./selection.js";
import type { EffectCapabilities, EffectParameterValue, EffectRenderer, EffectRendererKind, EffectRendererMap } from "./types.js";

const EMPTY_RENDERERS: EffectRendererMap = Object.freeze({});
const EMPTY_PARAMETERS: Readonly<Record<string, EffectParameterValue>> = Object.freeze({});
const effectLayerStyle: CSSProperties = { position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0, overflow: "hidden" };
const semanticLayerStyle: CSSProperties = { position: "relative", zIndex: 1 };

interface RendererBoundaryProps {
  children: ReactNode;
  onError(error: unknown): void;
}
interface RendererBoundaryState { failed: boolean; }

export class EffectRendererErrorBoundary extends Component<RendererBoundaryProps, RendererBoundaryState> {
  state: RendererBoundaryState = { failed: false };
  static getDerivedStateFromError(): RendererBoundaryState { return { failed: true }; }
  componentDidCatch(error: Error, _info: ErrorInfo): void { this.props.onError(error); }
  render(): ReactNode { return this.state.failed ? null : this.props.children; }
}

interface RendererHostProps {
  Renderer: EffectRenderer;
  active: boolean;
  reducedMotion: boolean;
  seed: number;
  parameters: Readonly<Record<string, EffectParameterValue>>;
  reportFailure(error: unknown): void;
  reportDisposalError(error: unknown): void;
}

function RendererHost({ Renderer, active, reducedMotion, seed, parameters, reportFailure, reportDisposalError }: RendererHostProps) {
  const registryRef = useRef<DisposalRegistry | null>(null);
  if (!registryRef.current) registryRef.current = createDisposalRegistry();
  const reportDisposalErrorRef = useRef(reportDisposalError);
  reportDisposalErrorRef.current = reportDisposalError;
  useEffect(() => () => {
    for (const error of registryRef.current?.dispose().errors ?? []) reportDisposalErrorRef.current(error);
  }, []);
  return <Renderer active={active} reducedMotion={reducedMotion} seed={seed} parameters={parameters} lifecycle={registryRef.current} reportFailure={reportFailure} />;
}

export interface EffectSurfaceProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  contract: EffectContract;
  children: ReactNode;
  renderers?: EffectRendererMap;
  parameters?: Readonly<Record<string, EffectParameterValue>>;
  seed?: EffectSeed;
  capabilities?: EffectCapabilities;
  reducedMotion?: boolean;
  pageVisible?: boolean;
  inViewport?: boolean;
  staticFallbackClassName?: string;
  budgetMeasurement?: EffectBudgetMeasurement;
  onRendererChange?: (renderer: EffectRendererKind | null) => void;
  onRendererError?: (renderer: EffectRendererKind | null, error: unknown) => void;
  onBudgetWarnings?: (warnings: readonly EffectBudgetWarning[]) => void;
}

interface FailureState {
  contractId: string;
  renderers: ReadonlySet<EffectRendererKind>;
}

export const EffectSurface = forwardRef<HTMLDivElement, EffectSurfaceProps>(function EffectSurface(
  {
    contract,
    children,
    renderers = EMPTY_RENDERERS,
    parameters = EMPTY_PARAMETERS,
    seed,
    capabilities: capabilitiesOverride,
    reducedMotion: reducedMotionOverride,
    pageVisible: pageVisibleOverride,
    inViewport: inViewportOverride,
    staticFallbackClassName,
    budgetMeasurement,
    onRendererChange,
    onRendererError,
    onBudgetWarnings,
    className,
    style,
    ...props
  },
  forwardedRef,
) {
  const localRef = useRef<HTMLDivElement | null>(null);
  const setRef = useCallback((node: HTMLDivElement | null) => {
    localRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  }, [forwardedRef]);
  const contractResult = useMemo(() => EffectContractSchema.safeParse(contract), [contract]);
  const parsedContract = contractResult.success ? contractResult.data : null;
  const contractId = parsedContract?.id ?? "invalid-contract";
  const [failureState, setFailureState] = useState<FailureState>(() => ({ contractId, renderers: new Set() }));
  const failedRenderers = failureState.contractId === contractId ? failureState.renderers : new Set<EffectRendererKind>();
  const capabilities = useDetectedEffectCapabilities(capabilitiesOverride);
  const reducedMotion = useReducedMotion(reducedMotionOverride);
  const pageVisible = usePageVisibility(pageVisibleOverride);
  const inViewport = useElementVisibility(localRef, inViewportOverride);
  const availableRenderers = useMemo(() => {
    const available = new Set<EffectRendererKind>(["css-static"]);
    for (const renderer of ["css-motion", "svg", "canvas-2d", "webgl"] as const) if (renderers[renderer]) available.add(renderer);
    return available;
  }, [renderers]);
  const selection = useMemo(() => parsedContract
    ? selectEffectRenderer({ contract: parsedContract, capabilities, availableRenderers, failedRenderers, reducedMotion })
    : { renderer: "css-static" as const, candidates: ["css-static" as const] },
  [availableRenderers, capabilities, failedRenderers, parsedContract, reducedMotion]);
  const rendererKind = selection.renderer;
  const activity = resolveEffectActivity({ documentVisible: pageVisible, inViewport, reducedMotion, renderer: rendererKind });
  const normalizedSeed = normalizeEffectSeed(seed ?? parsedContract?.id ?? "invalid-contract");
  const Renderer = rendererKind ? renderers[rendererKind] : undefined;
  const markFailed = useCallback((renderer: EffectRendererKind | null, error: unknown) => {
    if (renderer) {
      setFailureState((current) => {
        const next = current.contractId === contractId ? new Set(current.renderers) : new Set<EffectRendererKind>();
        next.add(renderer);
        return { contractId, renderers: next };
      });
    }
    onRendererError?.(renderer, error);
  }, [contractId, onRendererError]);
  const budgetWarnings = useMemo(() => parsedContract && budgetMeasurement
    ? evaluateEffectBudget(parsedContract.budgets, budgetMeasurement)
    : [], [budgetMeasurement, parsedContract]);

  useEffect(() => { onRendererChange?.(rendererKind); }, [onRendererChange, rendererKind]);
  useEffect(() => { if (budgetWarnings.length) onBudgetWarnings?.(budgetWarnings); }, [budgetWarnings, onBudgetWarnings]);
  useEffect(() => { if (!contractResult.success) onRendererError?.(null, contractResult.error); }, [contractResult, onRendererError]);

  const containerStyle: CSSProperties = {
    ...style,
    position: style?.position ?? "relative",
    isolation: style?.isolation ?? "isolate",
  };

  return (
    <div
      {...props}
      ref={setRef}
      className={className}
      style={containerStyle}
      data-effect-id={parsedContract?.id}
      data-effect-tier={parsedContract?.tier}
      data-effect-renderer={rendererKind ?? "none"}
      data-effect-paused={activity.paused || undefined}
      data-effect-pause-reasons={activity.reasons.length ? activity.reasons.join(" ") : undefined}
      data-effect-contract-error={contractResult.success ? undefined : "invalid"}
    >
      <div aria-hidden="true" data-effect-layer style={effectLayerStyle}>
        {Renderer && rendererKind ? (
          <EffectRendererErrorBoundary key={rendererKind} onError={(error) => markFailed(rendererKind, error)}>
            <RendererHost
              Renderer={Renderer}
              active={activity.active}
              reducedMotion={reducedMotion}
              seed={normalizedSeed}
              parameters={parameters}
              reportFailure={(error) => markFailed(rendererKind, error)}
              reportDisposalError={(error) => onRendererError?.(rendererKind, error)}
            />
          </EffectRendererErrorBoundary>
        ) : rendererKind === "css-static" ? <span className={staticFallbackClassName} data-effect-static-fallback /> : null}
      </div>
      <div data-effect-content style={semanticLayerStyle}>{children}</div>
    </div>
  );
});

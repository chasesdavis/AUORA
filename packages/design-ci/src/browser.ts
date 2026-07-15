import { createHash } from "node:crypto";
import { stat } from "node:fs/promises";
import {
  IntentContractV1Schema,
  IssueTargetV1Schema,
  RelativePathSchema,
  stableSerialize,
  type IntentContractV1,
  type IssueTargetV1,
  type RuleV1,
  type ScenarioV1,
} from "@auora/catalog-contracts";
import type {
  Browser as PlaywrightBrowser,
  BrowserContext as PlaywrightBrowserContext,
  Page as PlaywrightPage,
} from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import type {
  InteractionAssertionObservationV1,
  NodeObservationV1,
  RequestedBehaviorAssertionObservationV1,
  ScenarioObservationV1,
} from "./evaluate.js";
import { canonicalRelativePath } from "./paths.js";

export const DOCUMENT_OBSERVATION_NODE_ID = "__document__" as const;
export const DEFAULT_BROWSER_PROBE_TIMEOUT_MS = 15_000;
export const FIXED_BROWSER_LOCALE = "en-US" as const;
export const FIXED_BROWSER_TIMEZONE = "UTC" as const;

const BASE_COMPUTED_STYLE_PROPERTIES = Object.freeze([
  "background-color",
  "color",
  "display",
  "font-family",
  "font-size",
  "font-weight",
  "line-height",
  "opacity",
  "overflow-x",
  "overflow-y",
  "position",
  "transform",
  "visibility",
]);

export interface BrowserLaunchOptions {
  readonly executablePath: string;
  readonly headless: true;
  readonly timeoutMs: number;
}

export interface BrowserContextOptions {
  readonly viewport: { readonly width: number; readonly height: number };
  readonly locale: typeof FIXED_BROWSER_LOCALE;
  readonly timezoneId: typeof FIXED_BROWSER_TIMEZONE;
  readonly colorScheme: "light" | "dark";
  readonly reducedMotion: "reduce" | "no-preference";
  readonly deviceScaleFactor: 1;
  readonly hasTouch: boolean;
  readonly isMobile: false;
  readonly javaScriptEnabled: true;
  readonly serviceWorkers: "block";
}

export interface DomObservationRequest {
  readonly computedStyleProperties: readonly string[];
}

export interface BrowserProbeSnapshot {
  readonly nodes: ScenarioObservationV1["nodes"];
  readonly documentOverflowPx: { readonly x: number; readonly y: number };
  readonly documentRect: { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
  readonly sourceOrder: readonly string[];
  readonly focusSequence: readonly string[];
  readonly accessibilityViolationCounts: ScenarioObservationV1["accessibilityViolationCounts"];
  /** Present for the real Playwright adapter; custom drivers may omit capture capability. */
  readonly screenshotDigest?: string;
  /** Digest of the observed DOM measurements and real in-memory screenshot. */
  readonly frameDigest?: string;
  readonly observedAt?: string;
  readonly sourceRanges?: Readonly<Record<string, readonly (ObservedSourceRange | null)[]>>;
  readonly scroll?: { readonly x: number; readonly y: number };
  readonly devicePixelRatio?: number;
}

export interface ObservedSourceRange {
  readonly path: string;
  readonly start: { readonly line: number; readonly column: number };
  readonly end: { readonly line: number; readonly column: number };
}

export interface BrowserPageHandle {
  readonly rawPage: unknown;
  installScenario(scenario: ScenarioV1): Promise<void>;
  goto(url: string, options: { timeoutMs: number }): Promise<void>;
  observe(request: DomObservationRequest): Promise<BrowserProbeSnapshot>;
}

export interface BrowserContextHandle {
  restrictNetworkToOrigin(origin: string): Promise<void>;
  newPage(): Promise<BrowserPageHandle>;
  setOffline(value: boolean): Promise<void>;
  close(): Promise<void>;
}

export interface BrowserHandle {
  newContext(options: BrowserContextOptions): Promise<BrowserContextHandle>;
  close(): Promise<void>;
}

export interface BrowserDriver {
  managedExecutablePath(): string | Promise<string>;
  preflightExecutable(executablePath: string): Promise<void>;
  launch(options: BrowserLaunchOptions): Promise<BrowserHandle>;
}

export interface RequestedBehaviorRunnerResult {
  readonly interactionAssertions?: Readonly<Record<string, InteractionAssertionObservationV1>>;
  readonly requestedBehaviorAssertions?: Readonly<Record<string, RequestedBehaviorAssertionObservationV1>>;
  readonly evidenceAttestationIdsByRuleId?: Readonly<Record<string, readonly string[]>>;
  readonly evidenceAttestationIdsByRequestedBehaviorAssertionId?: Readonly<Record<string, readonly string[]>>;
  readonly targetsByRuleId?: Readonly<Record<string, IssueTargetV1>>;
  readonly targetsByRequestedBehaviorAssertionId?: Readonly<Record<string, IssueTargetV1>>;
}

export type RequestedBehaviorRunner = (input: {
  readonly contract: IntentContractV1;
  readonly scenario: ScenarioV1;
  readonly page: BrowserPageHandle;
  readonly rawPage: unknown;
}) => Promise<RequestedBehaviorRunnerResult>;

export interface ChromiumProbeInput {
  readonly contract: unknown;
  readonly sourceDigest: string;
  readonly url: string;
  readonly browserExecutablePath?: string;
  readonly timeoutMs?: number;
  /** Signed install root used to resolve artifact-relative DOM source provenance. */
  readonly artifactRoot?: string;
  readonly driver?: BrowserDriver;
  readonly runRequestedBehavior?: RequestedBehaviorRunner;
}

function isIpv4Loopback(hostname: string): boolean {
  const pieces = hostname.split(".");
  return pieces.length === 4
    && pieces[0] === "127"
    && pieces.every((piece) => /^\d{1,3}$/u.test(piece) && Number(piece) >= 0 && Number(piece) <= 255);
}

export function validateLoopbackUrl(value: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    throw new TypeError("Browser probes require a valid caller-managed loopback URL.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new TypeError("Browser probes accept HTTP or HTTPS loopback URLs only.");
  }
  if (parsed.username || parsed.password) throw new TypeError("Browser probe URLs may not contain credentials.");
  const hostname = parsed.hostname.toLocaleLowerCase("en-US");
  if (hostname !== "localhost" && hostname !== "[::1]" && !isIpv4Loopback(hostname)) {
    throw new TypeError("Browser probes may navigate to the loopback interface only.");
  }
  return parsed;
}

function websocketOrigin(request: URL): string {
  const protocol = request.protocol === "ws:" ? "http:" : "https:";
  return `${protocol}//${request.host}`;
}

export function isAllowedBrowserRequestUrl(requestUrl: string, allowedOrigin: string): boolean {
  let request: URL;
  try {
    request = new URL(requestUrl);
  } catch {
    return false;
  }
  if (request.protocol === "about:" || request.protocol === "data:") return true;
  if (request.protocol === "blob:") {
    try {
      return new URL(request.pathname).origin === allowedOrigin;
    } catch {
      return false;
    }
  }
  if (request.protocol === "ws:" || request.protocol === "wss:") return websocketOrigin(request) === allowedOrigin;
  return (request.protocol === "http:" || request.protocol === "https:") && request.origin === allowedOrigin;
}

export function createBrowserContextOptions(scenario: ScenarioV1): BrowserContextOptions {
  return {
    viewport: { ...scenario.viewport },
    locale: FIXED_BROWSER_LOCALE,
    timezoneId: FIXED_BROWSER_TIMEZONE,
    colorScheme: scenario.colorScheme === "dark" ? "dark" : "light",
    reducedMotion: scenario.motion === "reduced" ? "reduce" : "no-preference",
    deviceScaleFactor: 1,
    hasTouch: scenario.input === "touch",
    isMobile: false,
    javaScriptEnabled: true,
    serviceWorkers: "block",
  };
}

function timeoutValue(value: number | undefined): number {
  const timeout = value ?? DEFAULT_BROWSER_PROBE_TIMEOUT_MS;
  if (!Number.isInteger(timeout) || timeout < 10 || timeout > 60_000) {
    throw new RangeError("Browser probe timeout must be an integer from 10 to 60000 milliseconds.");
  }
  return timeout;
}

async function withTimeout<T>(operation: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} exceeded ${timeoutMs}ms.`)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

function scenarioConfiguration(scenario: ScenarioV1): ScenarioObservationV1["scenario"] {
  return {
    fixtureId: scenario.fixtureId,
    viewport: { ...scenario.viewport },
    stateId: scenario.stateId,
    motion: scenario.motion,
    colorScheme: scenario.colorScheme,
    input: scenario.input,
    network: scenario.network,
    zoomPercent: scenario.zoomPercent,
    textScalePercent: scenario.textScalePercent,
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error && error.message.trim() ? error.message : "The Chromium probe environment failed.";
}

function environmentObservation(scenario: ScenarioV1, sourceDigest: string, error: unknown): ScenarioObservationV1 {
  return {
    scenarioId: scenario.id,
    sourceDigest,
    status: "environment-error",
    statusMessage: errorMessage(error),
    scenario: scenarioConfiguration(scenario),
    nodes: {},
    sourceOrder: [],
    accessibilityViolationCounts: { critical: 0, serious: 0, moderate: 0, minor: 0 },
    focusSequence: [],
    interactionAssertions: {},
    requestedBehaviorAssertions: {},
    evidenceAttestationIdsByRuleId: {},
    evidenceAttestationIdsByRequestedBehaviorAssertionId: {},
    targetsByRuleId: {},
    targetsByRequestedBehaviorAssertionId: {},
  };
}

function sortedRecord<T>(input: Readonly<Record<string, T>> | undefined): Record<string, T> {
  return Object.fromEntries(Object.entries(input ?? {}).sort(([left], [right]) => left.localeCompare(right)));
}

function sortedEvidenceRecord(input: Readonly<Record<string, readonly string[]>> | undefined): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(input ?? {})
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, values]) => [key, [...new Set(values)].sort()]),
  );
}

function sha256(value: string | Uint8Array): string {
  return `sha256:${createHash("sha256").update(value).digest("hex")}`;
}

export function resolveArtifactRelativeSourcePath(artifactRoot: string, sourcePath: string): string {
  const root = RelativePathSchema.parse(canonicalRelativePath(artifactRoot));
  const relative = RelativePathSchema.parse(canonicalRelativePath(sourcePath));
  if (relative === root
    || relative.startsWith(`${root}/`)
    || relative.startsWith("app/")
    || relative.startsWith("src/app/")) {
    throw new TypeError("DOM source provenance must be artifact-relative and may not contain an app root prefix.");
  }
  return RelativePathSchema.parse(canonicalRelativePath(`${root}/${relative}`));
}

function resolvedSourceRange(
  snapshot: BrowserProbeSnapshot,
  nodeId: string,
  artifactRoot: string | undefined,
): ObservedSourceRange | undefined {
  if (!artifactRoot || snapshot.nodes[nodeId]?.length !== 1) return undefined;
  const ranges = snapshot.sourceRanges?.[nodeId];
  if (!ranges || ranges.length !== 1 || !ranges[0]) return undefined;
  try {
    return { ...ranges[0], path: resolveArtifactRelativeSourcePath(artifactRoot, ranges[0].path) };
  } catch {
    return undefined;
  }
}

type DesignRule = Exclude<RuleV1, { kind: "requested-behavior" }>;

function primaryTargetNodeId(rule: DesignRule): string {
  switch (rule.kind) {
    case "source-order": return rule.expected.beforeNodeId;
    case "relative-prominence": return rule.expected.subjectNodeId;
    case "alignment": return rule.expected.nodeIds[0]!;
    case "text-measure":
    case "computed-token":
    case "interaction-state":
    case "reduced-motion": return rule.expected.nodeId;
    default: return rule.targetNodeIds[0]!;
  }
}

function sourceMappingComplete(snapshot: BrowserProbeSnapshot, rule: DesignRule, artifactRoot: string | undefined): boolean {
  return rule.targetNodeIds.every((nodeId) => resolvedSourceRange(snapshot, nodeId, artifactRoot) !== undefined);
}

function actualRuleEvidence(
  snapshot: BrowserProbeSnapshot,
  rule: DesignRule,
  interactionAssertions: RequestedBehaviorRunnerResult["interactionAssertions"],
): unknown {
  const nodes = Object.fromEntries(rule.targetNodeIds.map((nodeId) => [nodeId, snapshot.nodes[nodeId] ?? []]));
  const interactionKey = rule.kind === "interaction-state" ? `${rule.expected.nodeId}:${rule.expected.stateId}` : undefined;
  return {
    nodes,
    documentOverflowPx: snapshot.documentOverflowPx,
    documentRect: snapshot.documentRect,
    sourceOrder: snapshot.sourceOrder,
    focusSequence: snapshot.focusSequence,
    accessibilityViolationCounts: snapshot.accessibilityViolationCounts,
    interactionAssertion: interactionKey ? interactionAssertions?.[interactionKey] ?? null : null,
  };
}

function designEvidenceIds(input: {
  readonly contract: IntentContractV1;
  readonly scenario: ScenarioV1;
  readonly sourceDigest: string;
  readonly snapshot: BrowserProbeSnapshot;
  readonly artifactRoot?: string;
  readonly runner: RequestedBehaviorRunnerResult;
}): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const rule of input.contract.rules) {
    if (rule.kind === "requested-behavior" || rule.scenarioId !== input.scenario.id) continue;
    if (rule.kind === "interaction-state") {
      const key = `${rule.expected.nodeId}:${rule.expected.stateId}`;
      if (!input.runner.interactionAssertions?.[key]) continue;
    }
    if (rule.evidenceObligations.includes("screenshot") && (!input.snapshot.screenshotDigest || !input.snapshot.frameDigest)) continue;
    if (rule.evidenceObligations.includes("source-map") && !sourceMappingComplete(input.snapshot, rule, input.artifactRoot)) continue;
    const evidenceDigest = sha256(stableSerialize({
      schemaVersion: "1.0.0",
      rule,
      scenario: input.scenario,
      sourceDigest: input.sourceDigest,
      actual: actualRuleEvidence(input.snapshot, rule, input.runner.interactionAssertions),
      screenshotDigest: input.snapshot.screenshotDigest ?? null,
      frameDigest: input.snapshot.frameDigest ?? null,
      sourceRanges: Object.fromEntries(rule.targetNodeIds.map((nodeId) => [
        nodeId,
        resolvedSourceRange(input.snapshot, nodeId, input.artifactRoot) ?? null,
      ])),
    }));
    result[rule.id] = [`rule-${evidenceDigest.slice("sha256:".length, "sha256:".length + 48)}`];
  }
  return result;
}

function designTargets(input: {
  readonly contract: IntentContractV1;
  readonly scenario: ScenarioV1;
  readonly sourceDigest: string;
  readonly snapshot: BrowserProbeSnapshot;
  readonly artifactRoot?: string;
}): Record<string, IssueTargetV1> {
  const result: Record<string, IssueTargetV1> = {};
  if (!input.snapshot.screenshotDigest || !input.snapshot.frameDigest || !input.snapshot.observedAt) return result;
  for (const rule of input.contract.rules) {
    if (rule.kind === "requested-behavior" || rule.scenarioId !== input.scenario.id) continue;
    const nodeId = primaryTargetNodeId(rule);
    const nodes = input.snapshot.nodes[nodeId] ?? [];
    const source = resolvedSourceRange(input.snapshot, nodeId, input.artifactRoot);
    if (nodes.length !== 1 || !source) continue;
    const target = IssueTargetV1Schema.safeParse({
      schemaId: "auora.design-ci.issue-target",
      schemaVersion: "1.0.0",
      frameId: `frame-${input.snapshot.frameDigest.slice("sha256:".length, "sha256:".length + 24)}`,
      nodeId,
      locator: {
        strategy: "data-auora-node",
        attribute: "data-auora-node",
        value: nodeId,
        producer: { name: "@auora/design-ci", version: "0.1.0" },
        observedAt: input.snapshot.observedAt,
        frameDigest: input.snapshot.frameDigest,
        sourceDigest: input.sourceDigest,
        screenshotDigest: input.snapshot.screenshotDigest,
      },
      coordinateSpace: "viewport",
      viewport: input.scenario.viewport,
      scroll: input.snapshot.scroll ?? { x: 0, y: 0 },
      devicePixelRatio: input.snapshot.devicePixelRatio ?? 1,
      zoomPercent: input.scenario.zoomPercent,
      frameDigest: input.snapshot.frameDigest,
      sourceDigest: input.sourceDigest,
      screenshotDigest: input.snapshot.screenshotDigest,
      resolution: "resolved",
      source,
      bounds: nodes[0]!.rect,
    });
    if (target.success) result[rule.id] = target.data;
  }
  return result;
}

function mergeEvidenceRecords(
  first: Readonly<Record<string, readonly string[]>> | undefined,
  second: Readonly<Record<string, readonly string[]>> | undefined,
): Record<string, string[]> {
  const keys = [...new Set([...Object.keys(first ?? {}), ...Object.keys(second ?? {})])].sort();
  return Object.fromEntries(keys.map((key) => [key, [...new Set([...(first?.[key] ?? []), ...(second?.[key] ?? [])])].sort()]));
}

function styleProperties(contract: IntentContractV1, scenarioId: string): string[] {
  const properties = new Set(BASE_COMPUTED_STYLE_PROPERTIES);
  for (const rule of contract.rules) {
    if (rule.scenarioId === scenarioId && rule.kind === "computed-token") properties.add(rule.expected.property);
  }
  return [...properties].sort();
}

function observedScenario(
  contract: IntentContractV1,
  scenario: ScenarioV1,
  sourceDigest: string,
  snapshot: BrowserProbeSnapshot,
  runner: RequestedBehaviorRunnerResult,
  artifactRoot?: string,
): ScenarioObservationV1 {
  const documentNode: NodeObservationV1 = {
    rect: snapshot.documentRect,
    overflowPx: snapshot.documentOverflowPx,
    computedStyles: {},
    computedTokens: {},
  };
  const nodes = sortedRecord({ ...snapshot.nodes, [DOCUMENT_OBSERVATION_NODE_ID]: [documentNode] });
  const generatedEvidence = designEvidenceIds({ contract, scenario, sourceDigest, snapshot, ...(artifactRoot ? { artifactRoot } : {}), runner });
  const generatedTargets = designTargets({ contract, scenario, sourceDigest, snapshot, ...(artifactRoot ? { artifactRoot } : {}) });
  return {
    scenarioId: scenario.id,
    sourceDigest,
    status: "observed",
    scenario: scenarioConfiguration(scenario),
    nodes,
    sourceOrder: [...snapshot.sourceOrder],
    accessibilityViolationCounts: { ...snapshot.accessibilityViolationCounts },
    focusSequence: [...snapshot.focusSequence],
    interactionAssertions: sortedRecord(runner.interactionAssertions),
    requestedBehaviorAssertions: sortedRecord(runner.requestedBehaviorAssertions),
    evidenceAttestationIdsByRuleId: mergeEvidenceRecords(generatedEvidence, runner.evidenceAttestationIdsByRuleId),
    evidenceAttestationIdsByRequestedBehaviorAssertionId: sortedEvidenceRecord(runner.evidenceAttestationIdsByRequestedBehaviorAssertionId),
    targetsByRuleId: sortedRecord({ ...generatedTargets, ...(runner.targetsByRuleId ?? {}) }),
    targetsByRequestedBehaviorAssertionId: sortedRecord(runner.targetsByRequestedBehaviorAssertionId),
  };
}

async function chromiumExecutable(input: ChromiumProbeInput, driver: BrowserDriver, timeoutMs: number): Promise<string> {
  const executablePath = input.browserExecutablePath ?? await withTimeout(Promise.resolve(driver.managedExecutablePath()), timeoutMs, "Chromium managed-path lookup");
  if (typeof executablePath !== "string" || executablePath.trim().length === 0) throw new Error("Chromium executable path is unavailable.");
  await withTimeout(driver.preflightExecutable(executablePath), timeoutMs, "Chromium executable preflight");
  return executablePath;
}

export async function probeIntentContractV1WithChromium(input: ChromiumProbeInput): Promise<ScenarioObservationV1[]> {
  const contract = IntentContractV1Schema.parse(input.contract);
  const url = validateLoopbackUrl(input.url);
  const timeoutMs = timeoutValue(input.timeoutMs);
  const artifactRoot = input.artifactRoot === undefined ? undefined : RelativePathSchema.parse(canonicalRelativePath(input.artifactRoot));
  const scenarios = [...contract.scenarios].sort((left, right) => left.id.localeCompare(right.id));
  const driver = input.driver ?? createPlaywrightBrowserDriver();
  let browser: BrowserHandle | undefined;

  try {
    const executablePath = await chromiumExecutable(input, driver, timeoutMs);
    browser = await withTimeout(driver.launch({ executablePath, headless: true, timeoutMs }), timeoutMs, "Chromium launch");
  } catch (error) {
    return scenarios.map((scenario) => environmentObservation(scenario, input.sourceDigest, error));
  }

  const observations: ScenarioObservationV1[] = [];
  try {
    for (const scenario of scenarios) {
      let context: BrowserContextHandle | undefined;
      try {
        context = await withTimeout(browser.newContext(createBrowserContextOptions(scenario)), timeoutMs, `Scenario ${scenario.id} context creation`);
        const activeContext = context;
        const observation = await withTimeout((async () => {
          await activeContext.restrictNetworkToOrigin(url.origin);
          const page = await activeContext.newPage();
          await page.installScenario(scenario);
          await page.goto(url.href, { timeoutMs });
          if (scenario.network === "offline") await activeContext.setOffline(true);
          const runner = input.runRequestedBehavior
            ? await input.runRequestedBehavior({ contract, scenario, page, rawPage: page.rawPage })
            : {};
          const snapshot = await page.observe({ computedStyleProperties: styleProperties(contract, scenario.id) });
          return observedScenario(contract, scenario, input.sourceDigest, snapshot, runner, artifactRoot);
        })(), timeoutMs, `Scenario ${scenario.id} probe`);
        observations.push(observation);
      } catch (error) {
        observations.push(environmentObservation(scenario, input.sourceDigest, error));
      } finally {
        if (context) await withTimeout(context.close(), timeoutMs, `Scenario ${scenario.id} context close`).catch(() => undefined);
      }
    }
  } finally {
    await withTimeout(browser.close(), timeoutMs, "Chromium close").catch(() => undefined);
  }
  return observations;
}

class PlaywrightPageHandle implements BrowserPageHandle {
  constructor(readonly rawPage: PlaywrightPage) {}

  async installScenario(scenario: ScenarioV1): Promise<void> {
    await this.rawPage.addInitScript((configuration) => {
      Object.defineProperty(globalThis, "__AUORA_SCENARIO__", { value: configuration, configurable: false, writable: false });
      const apply = () => {
        const root = document.documentElement;
        root.dataset.auoraFixture = configuration.fixtureId;
        root.dataset.auoraState = configuration.stateId;
        root.style.zoom = String(configuration.zoomPercent / 100);
        root.style.fontSize = `${configuration.textScalePercent}%`;
      };
      if (document.documentElement) apply();
      else addEventListener("DOMContentLoaded", apply, { once: true });
    }, scenario);
  }

  async goto(url: string, options: { timeoutMs: number }): Promise<void> {
    await this.rawPage.goto(url, { waitUntil: "load", timeout: options.timeoutMs });
  }

  async observe(request: DomObservationRequest): Promise<BrowserProbeSnapshot> {
    const axe = await new AxeBuilder({ page: this.rawPage }).analyze();
    const accessibilityViolationCounts = { critical: 0, serious: 0, moderate: 0, minor: 0 };
    for (const violation of axe.violations) {
      if (violation.impact && violation.impact in accessibilityViolationCounts) {
        accessibilityViolationCounts[violation.impact as keyof typeof accessibilityViolationCounts] += 1;
      }
    }
    const snapshot = await this.rawPage.evaluate((styleProperties): BrowserProbeSnapshot => {
      const round = (value: number) => Number(value.toFixed(4));
      const rectOf = (element: Element) => {
        const rect = element.getBoundingClientRect();
        return { x: round(rect.x), y: round(rect.y), width: round(rect.width), height: round(rect.height) };
      };
      const rgba = (value: string): [number, number, number, number] | undefined => {
        const match = /^rgba?\(\s*([\d.]+)[, ]+\s*([\d.]+)[, ]+\s*([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/u.exec(value);
        if (!match) return undefined;
        return [Number(match[1]), Number(match[2]), Number(match[3]), match[4] === undefined ? 1 : Number(match[4])];
      };
      const luminance = ([red, green, blue]: [number, number, number, number]) => {
        const channel = (value: number) => {
          const normalized = value / 255;
          return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
      };
      const contrast = (element: Element, style: CSSStyleDeclaration): number | undefined => {
        const foreground = rgba(style.color);
        if (!foreground) return undefined;
        let current: Element | null = element;
        let background: [number, number, number, number] | undefined;
        while (current && (!background || background[3] === 0)) {
          background = rgba(getComputedStyle(current).backgroundColor);
          current = current.parentElement;
        }
        if (!background || background[3] === 0) background = [255, 255, 255, 1];
        const values = [luminance(foreground), luminance(background)];
        return round((Math.max(...values) + 0.05) / (Math.min(...values) + 0.05));
      };
      const tokenMap = (element: Element): Record<string, string> => {
        const tokens: Record<string, string> = {};
        const encoded = element.getAttribute("data-auora-tokens");
        if (encoded) {
          try {
            const parsed = JSON.parse(encoded) as unknown;
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
              for (const [property, token] of Object.entries(parsed as Record<string, unknown>)) if (typeof token === "string") tokens[property] = token;
            }
          } catch {
            // Invalid optional token provenance remains unobserved.
          }
        }
        for (const attribute of element.attributes) {
          if (!attribute.name.startsWith("data-auora-token-")) continue;
          const suffix = attribute.name.slice("data-auora-token-".length);
          tokens[suffix.startsWith("custom-") ? `--${suffix.slice(7)}` : suffix] = attribute.value;
        }
        return tokens;
      };
      const motionDuration = (element: Element): number => {
        let maximum = 0;
        for (const animation of element.getAnimations({ subtree: true })) {
          const endTime = animation.effect?.getComputedTiming().endTime;
          if (typeof endTime === "number") maximum = Math.max(maximum, Number.isFinite(endTime) ? endTime : 10_001);
        }
        return round(maximum);
      };
      const textMeasure = (element: Element, style: CSSStyleDeclaration): number | undefined => {
        const rect = element.getBoundingClientRect();
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) return undefined;
        context.font = style.font;
        const width = context.measureText("0").width;
        return width > 0 ? round(rect.width / width) : undefined;
      };
      const nodes: Record<string, NodeObservationV1[]> = {};
      const sourceRanges: Record<string, (ObservedSourceRange | null)[]> = {};
      const sourceOrder: string[] = [];
      for (const element of document.querySelectorAll<HTMLElement>("[data-auora-node]")) {
        const id = element.dataset.auoraNode;
        if (!id) continue;
        sourceOrder.push(id);
        const style = getComputedStyle(element);
        const computedStyles = Object.fromEntries(styleProperties.map((property) => [property, style.getPropertyValue(property).trim()]));
        const fontSize = Number.parseFloat(style.fontSize);
        const contrastRatio = contrast(element, style);
        const baselineY = Number.isFinite(fontSize) ? round(element.getBoundingClientRect().y + fontSize * 0.8) : undefined;
        const textMeasureCh = textMeasure(element, style);
        const observation: NodeObservationV1 = {
          rect: rectOf(element),
          overflowPx: {
            x: round(Math.max(0, element.scrollWidth - element.clientWidth)),
            y: round(Math.max(0, element.scrollHeight - element.clientHeight)),
          },
          computedStyles,
          computedTokens: tokenMap(element),
          ...(contrastRatio === undefined ? {} : { contrastRatio }),
          ...(baselineY === undefined ? {} : { baselineY }),
          ...(textMeasureCh === undefined ? {} : { textMeasureCh }),
          motionDurationMs: motionDuration(element),
        };
        (nodes[id] ??= []).push(observation);
        const positiveInteger = (attribute: string): number | undefined => {
          const value = element.getAttribute(attribute);
          if (!value || !/^\d+$/u.test(value)) return undefined;
          const parsed = Number(value);
          return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : undefined;
        };
        const sourcePath = element.getAttribute("data-auora-source-path");
        const startLine = positiveInteger("data-auora-source-start-line");
        const startColumn = positiveInteger("data-auora-source-start-column");
        const endLine = positiveInteger("data-auora-source-end-line");
        const endColumn = positiveInteger("data-auora-source-end-column");
        const ordered = startLine !== undefined && startColumn !== undefined && endLine !== undefined && endColumn !== undefined
          && (endLine > startLine || (endLine === startLine && endColumn >= startColumn));
        (sourceRanges[id] ??= []).push(sourcePath && ordered ? {
          path: sourcePath,
          start: { line: startLine!, column: startColumn! },
          end: { line: endLine!, column: endColumn! },
        } : null);
      }
      const focusable = [...document.querySelectorAll<HTMLElement>('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')]
        .filter((element) => !element.hasAttribute("disabled") && getComputedStyle(element).visibility !== "hidden")
        .sort((left, right) => {
          const leftIndex = left.tabIndex > 0 ? left.tabIndex : Number.MAX_SAFE_INTEGER;
          const rightIndex = right.tabIndex > 0 ? right.tabIndex : Number.MAX_SAFE_INTEGER;
          return leftIndex - rightIndex;
        });
      const focusSequence: string[] = [];
      const previous = document.activeElement as HTMLElement | null;
      for (const element of focusable) {
        element.focus({ preventScroll: true });
        const active = document.activeElement?.closest<HTMLElement>("[data-auora-node]");
        if (active?.dataset.auoraNode && focusSequence.at(-1) !== active.dataset.auoraNode) focusSequence.push(active.dataset.auoraNode);
      }
      previous?.focus({ preventScroll: true });
      const root = document.documentElement;
      return {
        nodes: Object.fromEntries(Object.entries(nodes).sort(([left], [right]) => left.localeCompare(right))),
        documentOverflowPx: {
          x: round(Math.max(0, root.scrollWidth - root.clientWidth)),
          y: round(Math.max(0, root.scrollHeight - root.clientHeight)),
        },
        documentRect: { x: 0, y: 0, width: root.scrollWidth, height: root.scrollHeight },
        sourceOrder,
        focusSequence,
        sourceRanges: Object.fromEntries(Object.entries(sourceRanges).sort(([left], [right]) => left.localeCompare(right))),
        scroll: { x: Math.max(0, window.scrollX), y: Math.max(0, window.scrollY) },
        devicePixelRatio: window.devicePixelRatio,
        accessibilityViolationCounts: { critical: 0, serious: 0, moderate: 0, minor: 0 },
      };
    }, [...request.computedStyleProperties]);
    const observedAt = new Date().toISOString();
    const screenshot = await this.rawPage.screenshot({ type: "png", fullPage: false });
    const screenshotDigest = sha256(screenshot);
    const frameDigest = sha256(stableSerialize({ ...snapshot, accessibilityViolationCounts, screenshotDigest }));
    return { ...snapshot, accessibilityViolationCounts, observedAt, screenshotDigest, frameDigest };
  }
}

class PlaywrightContextHandle implements BrowserContextHandle {
  constructor(private readonly context: PlaywrightBrowserContext) {}

  async restrictNetworkToOrigin(origin: string): Promise<void> {
    await this.context.route("**/*", async (route) => {
      if (isAllowedBrowserRequestUrl(route.request().url(), origin)) await route.continue();
      else await route.abort("blockedbyclient");
    });
    await this.context.routeWebSocket(/.*/u, async (socket) => {
      if (isAllowedBrowserRequestUrl(socket.url(), origin)) socket.connectToServer();
      else await socket.close({ code: 1008, reason: "External network blocked by AUORA." });
    });
  }

  async newPage(): Promise<BrowserPageHandle> {
    return new PlaywrightPageHandle(await this.context.newPage());
  }

  async setOffline(value: boolean): Promise<void> {
    await this.context.setOffline(value);
  }

  async close(): Promise<void> {
    await this.context.close();
  }
}

class PlaywrightBrowserHandle implements BrowserHandle {
  constructor(private readonly browser: PlaywrightBrowser) {}

  async newContext(options: BrowserContextOptions): Promise<BrowserContextHandle> {
    return new PlaywrightContextHandle(await this.browser.newContext({
      viewport: options.viewport,
      locale: options.locale,
      timezoneId: options.timezoneId,
      colorScheme: options.colorScheme,
      reducedMotion: options.reducedMotion,
      deviceScaleFactor: options.deviceScaleFactor,
      hasTouch: options.hasTouch,
      isMobile: options.isMobile,
      javaScriptEnabled: options.javaScriptEnabled,
      serviceWorkers: options.serviceWorkers,
    }));
  }

  async close(): Promise<void> {
    await this.browser.close();
  }
}

export function createPlaywrightBrowserDriver(): BrowserDriver {
  let playwright: Promise<typeof import("@playwright/test")> | undefined;
  const load = () => playwright ??= import("@playwright/test");
  return {
    async managedExecutablePath() {
      return (await load()).chromium.executablePath();
    },
    async preflightExecutable(executablePath) {
      const information = await stat(executablePath);
      if (!information.isFile()) throw new Error("Chromium executable path is not a file.");
    },
    async launch(options) {
      const browser = await (await load()).chromium.launch({
        executablePath: options.executablePath,
        headless: options.headless,
        timeout: options.timeoutMs,
      });
      return new PlaywrightBrowserHandle(browser);
    },
  };
}

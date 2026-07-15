import { createHash } from "node:crypto";
import {
  AssertionPlanV1Schema,
  IntentContractV1Schema,
  IssueTargetV1Schema,
  RelativePathSchema,
  Sha256DigestSchema,
  artifactRefsEqual,
  stableSerialize,
  type AssertionPlanStepV1,
  type AssertionPlanV1,
  type IntentContractV1,
  type IssueTargetV1,
  type RuleV1,
  type ScenarioV1,
} from "@auora/catalog-contracts";
import type {
  InteractionAssertionObservationV1,
  RequestedBehaviorAssertionObservationV1,
} from "./evaluate.js";
import { canonicalRelativePath } from "./paths.js";
import {
  resolveArtifactRelativeSourcePath,
  type RequestedBehaviorRunner,
  type RequestedBehaviorRunnerResult,
} from "./browser.js";

export const ASSERTION_ACTION_TIMEOUT_MS = 1_500;
export const ASSERTION_CASE_TIMEOUT_MS = 5_000;

const ASSERTION_PRODUCER = { name: "@auora/design-ci", version: "0.1.0" } as const;
const SOURCE_ATTRIBUTES = {
  path: "data-auora-source-path",
  startLine: "data-auora-source-start-line",
  startColumn: "data-auora-source-start-column",
  endLine: "data-auora-source-end-line",
  endColumn: "data-auora-source-end-column",
} as const;

type AssertionCase = AssertionPlanV1["cases"][number];
type AssertionTarget = Extract<AssertionPlanStepV1, { target: unknown }>["target"];
type Rect = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
type ActiveNode = { readonly nodeId: string; readonly occurrence: number } | null;

interface RuntimeLocator {
  count(): Promise<number>;
  nth(index: number): RuntimeLocator;
  waitFor(options: { readonly state: "attached" | "visible"; readonly timeout: number }): Promise<void>;
  focus(options?: { readonly timeout?: number }): Promise<void>;
  click(options?: { readonly timeout?: number }): Promise<void>;
  press(key: string, options?: { readonly timeout?: number }): Promise<void>;
  innerText(options?: { readonly timeout?: number }): Promise<string>;
  getAttribute(name: string, options?: { readonly timeout?: number }): Promise<string | null>;
  boundingBox(options?: { readonly timeout?: number }): Promise<Rect | null>;
  evaluate<T>(callback: (element: Element) => T): Promise<T>;
}

interface RuntimePage {
  locator(selector: string): RuntimeLocator;
  url(): string;
  reload(options: { readonly waitUntil: "load"; readonly timeout: number }): Promise<unknown>;
  screenshot(options: { readonly type: "png" }): Promise<Uint8Array>;
  viewportSize(): { readonly width: number; readonly height: number } | null;
  isClosed(): boolean;
  evaluate<T>(callback: () => T | Promise<T>): Promise<T>;
}

interface StepTrace {
  readonly index: number;
  readonly op: AssertionPlanStepV1["op"];
  readonly outcome: "passed" | "failed";
  readonly actual: string | number | boolean | readonly string[] | null;
  readonly failureCode?: StepFailureCode;
}

type StepFailureCode =
  | "action-failed"
  | "ambiguous-node"
  | "attribute-mismatch"
  | "attribute-values-mismatch"
  | "count-mismatch"
  | "focus-mismatch"
  | "gap-mismatch"
  | "hidden-node"
  | "node-missing"
  | "text-mismatch"
  | "url-hash-mismatch";

class AssertionStepFailure extends Error {
  constructor(
    message: string,
    readonly code: StepFailureCode,
    readonly target?: AssertionTarget,
    readonly actual: StepTrace["actual"] = null,
  ) {
    super(message);
    this.name = "AssertionStepFailure";
  }
}

class AssertionEnvironmentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AssertionEnvironmentError";
  }
}

interface CaseOutcome {
  readonly passed: boolean;
  readonly summary: string;
  readonly traces: readonly StepTrace[];
  readonly target?: AssertionTarget;
}

interface TargetObservation {
  readonly count: number;
  readonly occurrence?: number;
  readonly rect?: Rect;
  readonly source?: IssueTargetV1 extends infer _Target ? {
    readonly path: string;
    readonly start: { readonly line: number; readonly column: number };
    readonly end: { readonly line: number; readonly column: number };
  } : never;
}

export interface CreateAssertionPlanV1RunnerInput {
  readonly plan: unknown;
  /** Digest of the exact source bytes currently rendered by the caller-managed fixture. */
  readonly sourceDigest: string;
  /** Digest of the exact canonical IntentContractV1 supplied to the probe. */
  readonly intentContractDigest: string;
  /** Signed install root used to resolve artifact-relative DOM source provenance. */
  readonly artifactRoot?: string;
}

function sha256(value: string | Uint8Array): string {
  return `sha256:${createHash("sha256").update(value).digest("hex")}`;
}

function exactNodeSelector(nodeId: string): string {
  // AssertionPlanV1 has already restricted nodeId to lowercase alphanumerics, dots, and hyphens.
  return `[data-auora-node="${nodeId}"]`;
}

function runtimePage(rawPage: unknown): RuntimePage {
  if (!rawPage || typeof rawPage !== "object") throw new AssertionEnvironmentError("The assertion runner requires a Playwright Page.");
  const candidate = rawPage as Partial<RuntimePage>;
  for (const method of ["locator", "url", "reload", "screenshot", "viewportSize", "isClosed", "evaluate"] as const) {
    if (typeof candidate[method] !== "function") throw new AssertionEnvironmentError(`The assertion runner received a Page without ${method}().`);
  }
  return candidate as RuntimePage;
}

function errorText(error: unknown): string {
  return error instanceof Error && error.message.trim() ? error.message : "The browser operation failed.";
}

function looksLikeEnvironmentFault(error: unknown, page: RuntimePage): boolean {
  if (page.isClosed()) return true;
  const message = errorText(error).toLocaleLowerCase("en-US");
  return message.includes("target page, context or browser has been closed")
    || message.includes("page crashed")
    || message.includes("browser has disconnected")
    || message.includes("execution context was destroyed");
}

async function bounded<T>(operation: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new AssertionEnvironmentError(`${label} exceeded the fixed ${timeoutMs}ms limit.`)), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

async function settleAfterNavigation(page: RuntimePage, label: string): Promise<void> {
  if (page.isClosed()) throw new AssertionEnvironmentError(`${label} cannot settle because the Page is closed.`);
  await bounded(page.evaluate(() => {
    if (typeof requestIdleCallback !== "function") throw new Error("Chromium requestIdleCallback is unavailable.");
    return new Promise<void>((resolve) => {
      requestIdleCallback(
        () => requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        { timeout: 750 },
      );
    });
  }), ASSERTION_ACTION_TIMEOUT_MS, label);
  if (page.isClosed()) throw new AssertionEnvironmentError(`${label} closed before the settled frame could be observed.`);
}

async function resetAfterAssertionCase(page: RuntimePage, reloadLabel: string, settleLabel: string): Promise<void> {
  await bounded(
    page.reload({ waitUntil: "load", timeout: ASSERTION_ACTION_TIMEOUT_MS }),
    ASSERTION_ACTION_TIMEOUT_MS,
    reloadLabel,
  );
  await settleAfterNavigation(page, settleLabel);
}

async function targetLocator(page: RuntimePage, target: AssertionTarget): Promise<RuntimeLocator> {
  const matches = page.locator(exactNodeSelector(target.nodeId));
  const occurrence = target.occurrence ?? 0;
  try {
    await matches.nth(occurrence).waitFor({ state: "attached", timeout: ASSERTION_ACTION_TIMEOUT_MS });
  } catch (error) {
    if (looksLikeEnvironmentFault(error, page)) throw error;
    const lateCount = await matches.count();
    if (target.occurrence === undefined && lateCount > 1) {
      throw new AssertionStepFailure(`Node ${target.nodeId} was observed ${lateCount} times without a bounded occurrence.`, "ambiguous-node", target, lateCount);
    }
    throw new AssertionStepFailure(`Node ${target.nodeId} did not attach within the fixed interaction boundary.`, "node-missing", target, lateCount);
  }
  const count = await matches.count();
  if (count === 0) throw new AssertionStepFailure(`Node ${target.nodeId} was not observed.`, "node-missing", target, 0);
  if (target.occurrence === undefined) {
    if (count !== 1) throw new AssertionStepFailure(`Node ${target.nodeId} was observed ${count} times without a bounded occurrence.`, "ambiguous-node", target, count);
    return matches.nth(0);
  }
  if (target.occurrence >= count) {
    throw new AssertionStepFailure(`Node ${target.nodeId} occurrence ${target.occurrence} was not observed.`, "node-missing", target, count);
  }
  return matches.nth(target.occurrence);
}

async function visibleLocator(page: RuntimePage, target: AssertionTarget): Promise<RuntimeLocator> {
  const locator = await targetLocator(page, target);
  try {
    await locator.waitFor({ state: "visible", timeout: ASSERTION_ACTION_TIMEOUT_MS });
  } catch (error) {
    if (looksLikeEnvironmentFault(error, page)) throw error;
    const count = await page.locator(exactNodeSelector(target.nodeId)).count();
    if (target.occurrence === undefined && count > 1) {
      throw new AssertionStepFailure(`Node ${target.nodeId} was observed ${count} times without a bounded occurrence.`, "ambiguous-node", target, count);
    }
    if (count === 0 || (target.occurrence !== undefined && target.occurrence >= count)) {
      throw new AssertionStepFailure(`Node ${target.nodeId} detached before it became visible.`, "node-missing", target, count);
    }
    throw new AssertionStepFailure(`Node ${target.nodeId} did not become visible within the fixed interaction boundary.`, "hidden-node", target, false);
  }
  const settledCount = await page.locator(exactNodeSelector(target.nodeId)).count();
  if (target.occurrence === undefined && settledCount !== 1) {
    throw new AssertionStepFailure(`Node ${target.nodeId} was observed ${settledCount} times without a bounded occurrence.`, "ambiguous-node", target, settledCount);
  }
  if (target.occurrence !== undefined && target.occurrence >= settledCount) {
    throw new AssertionStepFailure(`Node ${target.nodeId} detached after becoming visible.`, "node-missing", target, settledCount);
  }
  return locator;
}

async function action(
  page: RuntimePage,
  target: AssertionTarget,
  run: (locator: RuntimeLocator) => Promise<void>,
): Promise<void> {
  const locator = await visibleLocator(page, target);
  try {
    await run(locator);
  } catch (error) {
    if (looksLikeEnvironmentFault(error, page)) throw error;
    throw new AssertionStepFailure(`Action on node ${target.nodeId} did not complete within the fixed interaction boundary.`, "action-failed", target);
  }
}

async function isFocused(locator: RuntimeLocator): Promise<boolean> {
  return locator.evaluate((element) => element === document.activeElement);
}

async function rectOf(page: RuntimePage, target: AssertionTarget): Promise<Rect> {
  const locator = await visibleLocator(page, target);
  const rect = await locator.boundingBox({ timeout: ASSERTION_ACTION_TIMEOUT_MS });
  if (!rect) throw new AssertionStepFailure(`Node ${target.nodeId} has no observable viewport bounds.`, "hidden-node", target);
  return rect;
}

function gapBetween(first: Rect, second: Rect, axis: "horizontal" | "vertical"): number {
  if (axis === "horizontal") {
    return Math.max(0, Math.max(first.x, second.x) - Math.min(first.x + first.width, second.x + second.width));
  }
  return Math.max(0, Math.max(first.y, second.y) - Math.min(first.y + first.height, second.y + second.height));
}

async function executeStep(page: RuntimePage, step: AssertionPlanStepV1): Promise<StepTrace["actual"]> {
  switch (step.op) {
    case "focus": {
      await action(page, step.target, (locator) => locator.focus({ timeout: ASSERTION_ACTION_TIMEOUT_MS }));
      return true;
    }
    case "click": {
      await action(page, step.target, (locator) => locator.click({ timeout: ASSERTION_ACTION_TIMEOUT_MS }));
      return true;
    }
    case "press": {
      await action(page, step.target, (locator) => locator.press(step.key, { timeout: ASSERTION_ACTION_TIMEOUT_MS }));
      return step.key;
    }
    case "expect-count": {
      const actual = await page.locator(exactNodeSelector(step.nodeId)).count();
      if (actual !== step.equals) {
        throw new AssertionStepFailure(`Node ${step.nodeId} count was ${actual}; expected ${step.equals}.`, "count-mismatch", { nodeId: step.nodeId }, actual);
      }
      return actual;
    }
    case "expect-visible": {
      await visibleLocator(page, step.target);
      return true;
    }
    case "expect-focused": {
      const locator = await visibleLocator(page, step.target);
      const actual = await isFocused(locator);
      if (!actual) throw new AssertionStepFailure(`Node ${step.target.nodeId} does not own focus.`, "focus-mismatch", step.target, false);
      return true;
    }
    case "expect-text": {
      const locator = await visibleLocator(page, step.target);
      const actual = await locator.innerText({ timeout: ASSERTION_ACTION_TIMEOUT_MS });
      const matched = step.match === "equals" ? actual === step.value : actual.includes(step.value);
      if (!matched) throw new AssertionStepFailure(`Node ${step.target.nodeId} text did not ${step.match} the declared value.`, "text-mismatch", step.target, actual);
      return actual;
    }
    case "expect-attribute": {
      const locator = await visibleLocator(page, step.target);
      const actual = await locator.getAttribute(step.name, { timeout: ASSERTION_ACTION_TIMEOUT_MS });
      if (actual !== step.value) throw new AssertionStepFailure(`Node ${step.target.nodeId} ${step.name} did not equal the declared value.`, "attribute-mismatch", step.target, actual);
      return actual;
    }
    case "expect-attribute-values": {
      const actual: string[] = [];
      for (let index = 0; index < step.values.length; index += 1) {
        const locator = await visibleLocator(page, { nodeId: step.nodeId, occurrence: index });
        const value = await locator.getAttribute(step.name, { timeout: ASSERTION_ACTION_TIMEOUT_MS });
        actual.push(value ?? "");
      }
      const count = await page.locator(exactNodeSelector(step.nodeId)).count();
      const matched = actual.length === step.values.length && actual.every((value, index) => value === step.values[index]);
      if (count !== step.values.length || !matched) throw new AssertionStepFailure(`Node ${step.nodeId} ${step.name} values did not exactly match the declared ordered values.`, "attribute-values-mismatch", { nodeId: step.nodeId }, actual);
      return actual;
    }
    case "expect-url-hash": {
      const actual = new URL(page.url()).hash;
      if (actual !== step.value) throw new AssertionStepFailure(`URL hash was ${actual || "empty"}; expected ${step.value}.`, "url-hash-mismatch", undefined, actual);
      return actual;
    }
    case "expect-gap": {
      const first = await rectOf(page, step.first);
      const second = await rectOf(page, step.second);
      const actual = Number(gapBetween(first, second, step.axis).toFixed(4));
      if (actual > step.maximumPx) {
        throw new AssertionStepFailure(`${step.axis} gap was ${actual}px; maximum is ${step.maximumPx}px.`, "gap-mismatch", step.second, actual);
      }
      return actual;
    }
  }
}

async function activeNode(page: RuntimePage): Promise<ActiveNode> {
  return page.evaluate(() => {
    const active = document.activeElement;
    if (!(active instanceof Element)) return null;
    const owner = active.closest<HTMLElement>("[data-auora-node]");
    const nodeId = owner?.dataset.auoraNode;
    if (!owner || !nodeId) return null;
    const matches = [...document.querySelectorAll<HTMLElement>("[data-auora-node]")].filter((element) => element.dataset.auoraNode === nodeId);
    const occurrence = matches.indexOf(owner);
    return occurrence < 0 ? null : { nodeId, occurrence };
  });
}

async function restoreFocus(page: RuntimePage, previous: ActiveNode): Promise<void> {
  if (page.isClosed()) throw new AssertionEnvironmentError("The Page closed before focus could be restored.");
  if (previous) {
    const matches = page.locator(exactNodeSelector(previous.nodeId));
    if (await matches.count() > previous.occurrence) {
      await matches.nth(previous.occurrence).focus({ timeout: ASSERTION_ACTION_TIMEOUT_MS });
      return;
    }
  }
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  });
}

async function executeCase(page: RuntimePage, assertionCase: AssertionCase): Promise<CaseOutcome> {
  const previousFocus = await activeNode(page);
  const traces: StepTrace[] = [];
  let outcome: CaseOutcome;
  try {
    for (let index = 0; index < assertionCase.steps.length; index += 1) {
      const step = assertionCase.steps[index]!;
      try {
        const actual = await executeStep(page, step);
        traces.push({ index, op: step.op, outcome: "passed", actual });
      } catch (error) {
        if (!(error instanceof AssertionStepFailure)) throw error;
        traces.push({ index, op: step.op, outcome: "failed", actual: error.actual, failureCode: error.code });
        outcome = {
          passed: false,
          summary: `Step ${index + 1} (${step.op}) failed: ${error.message}`,
          traces,
          ...(error.target ? { target: error.target } : {}),
        };
        return outcome;
      }
    }
    outcome = {
      passed: true,
      summary: `Completed ${assertionCase.steps.length}/${assertionCase.steps.length} closed-plan steps.`,
      traces,
    };
    return outcome;
  } finally {
    await restoreFocus(page, previousFocus);
  }
}

function numericAttribute(value: string | null): number | undefined {
  if (value === null || !/^\d+$/u.test(value)) return undefined;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : undefined;
}

async function observeTarget(page: RuntimePage, target: AssertionTarget): Promise<TargetObservation> {
  const matches = page.locator(exactNodeSelector(target.nodeId));
  const count = await matches.count();
  if (count === 0) return { count };
  if (target.occurrence === undefined && count !== 1) return { count };
  const occurrence = target.occurrence ?? 0;
  if (occurrence >= count) return { count, occurrence };
  const locator = matches.nth(occurrence);
  const [rect, path, startLine, startColumn, endLine, endColumn] = await Promise.all([
    locator.boundingBox({ timeout: ASSERTION_ACTION_TIMEOUT_MS }),
    locator.getAttribute(SOURCE_ATTRIBUTES.path),
    locator.getAttribute(SOURCE_ATTRIBUTES.startLine),
    locator.getAttribute(SOURCE_ATTRIBUTES.startColumn),
    locator.getAttribute(SOURCE_ATTRIBUTES.endLine),
    locator.getAttribute(SOURCE_ATTRIBUTES.endColumn),
  ]);
  const sourceCandidate = {
    path: path ?? "",
    start: { line: numericAttribute(startLine) ?? 0, column: numericAttribute(startColumn) ?? 0 },
    end: { line: numericAttribute(endLine) ?? 0, column: numericAttribute(endColumn) ?? 0 },
  };
  const source = RelativePathSchema.safeParse(sourceCandidate.path).success
    && sourceCandidate.start.line >= 1
    && sourceCandidate.start.column >= 1
    && sourceCandidate.end.line >= sourceCandidate.start.line
    && (sourceCandidate.end.line !== sourceCandidate.start.line || sourceCandidate.end.column >= sourceCandidate.start.column)
    ? sourceCandidate
    : undefined;
  return {
    count,
    occurrence,
    ...(rect ? { rect } : {}),
    ...(source ? { source } : {}),
  };
}

async function issueTarget(input: {
  readonly page: RuntimePage;
  readonly target: AssertionTarget;
  readonly scenario: ScenarioV1;
  readonly sourceDigest: string;
  readonly artifactRoot?: string;
}): Promise<IssueTargetV1> {
  const observed = await observeTarget(input.page, input.target);
  let resolvedSource = observed.source;
  if (resolvedSource) {
    if (!input.artifactRoot) resolvedSource = undefined;
    else {
      try {
        resolvedSource = { ...resolvedSource, path: resolveArtifactRelativeSourcePath(input.artifactRoot, resolvedSource.path) };
      } catch {
        resolvedSource = undefined;
      }
    }
  }
  const screenshot = await input.page.screenshot({ type: "png" });
  const screenshotDigest = sha256(screenshot);
  const viewport = input.page.viewportSize() ?? input.scenario.viewport;
  const scroll = await input.page.evaluate(() => ({ x: Math.max(0, window.scrollX), y: Math.max(0, window.scrollY) }));
  const frameDigest = sha256(stableSerialize({
    nodeId: input.target.nodeId,
    count: observed.count,
    occurrence: observed.occurrence ?? null,
    rect: observed.rect ?? null,
    source: resolvedSource ?? null,
    scenarioId: input.scenario.id,
    sourceDigest: input.sourceDigest,
    screenshotDigest,
    viewport,
    scroll,
    url: input.page.url(),
  }));
  const common = {
    schemaId: "auora.design-ci.issue-target" as const,
    schemaVersion: "1.0.0" as const,
    frameId: `frame-${frameDigest.slice("sha256:".length, "sha256:".length + 24)}`,
    nodeId: input.target.nodeId,
    locator: {
      strategy: "data-auora-node" as const,
      attribute: "data-auora-node" as const,
      value: input.target.nodeId,
      producer: ASSERTION_PRODUCER,
      observedAt: new Date().toISOString(),
      frameDigest,
      sourceDigest: input.sourceDigest,
      screenshotDigest,
    },
    coordinateSpace: "viewport" as const,
    viewport,
    scroll,
    devicePixelRatio: 1,
    zoomPercent: input.scenario.zoomPercent,
    frameDigest,
    sourceDigest: input.sourceDigest,
    screenshotDigest,
  };
  if (observed.count === 0 || (input.target.occurrence !== undefined && input.target.occurrence >= observed.count)) {
    return IssueTargetV1Schema.parse({ ...common, resolution: "unresolved", reason: "node-missing" });
  }
  if (input.target.occurrence === undefined && observed.count !== 1) {
    return IssueTargetV1Schema.parse({ ...common, resolution: "unresolved", reason: "ambiguous" });
  }
  if (!observed.rect) return IssueTargetV1Schema.parse({ ...common, resolution: "unresolved", reason: "frame-unavailable" });
  if (!resolvedSource) return IssueTargetV1Schema.parse({ ...common, resolution: "unresolved", reason: "source-map-missing" });
  return IssueTargetV1Schema.parse({ ...common, resolution: "resolved", source: resolvedSource, bounds: observed.rect });
}

function intentDigest(contract: IntentContractV1): string {
  return sha256(stableSerialize(contract));
}

function caseIdentity(assertionCase: AssertionCase): string {
  return assertionCase.kind === "requested-behavior" ? `assertion:${assertionCase.assertionId}` : `rule:${assertionCase.ruleId}`;
}

function attestationId(input: {
  readonly plan: AssertionPlanV1;
  readonly sourceDigest: string;
  readonly intentContractDigest: string;
  readonly scenarioId: string;
  readonly assertionCase: AssertionCase;
  readonly outcome: CaseOutcome;
}): string {
  const digest = sha256(stableSerialize({
    schemaVersion: "1.0.0",
    planId: input.plan.id,
    artifactRef: input.plan.artifactRef,
    sourceDigest: input.sourceDigest,
    intentContractId: input.plan.intentContractId,
    intentContractDigest: input.intentContractDigest,
    scenarioId: input.scenarioId,
    caseIdentity: caseIdentity(input.assertionCase),
    steps: input.assertionCase.steps,
    passed: input.outcome.passed,
    traces: input.outcome.traces,
  }));
  return `assertion-${digest.slice("sha256:".length, "sha256:".length + 48)}`;
}

function matchingRequestedRule(contract: IntentContractV1, assertionId: string): Extract<RuleV1, { kind: "requested-behavior" }> | undefined {
  return contract.rules.find((rule): rule is Extract<RuleV1, { kind: "requested-behavior" }> => rule.kind === "requested-behavior" && rule.assertionId === assertionId);
}

function validateBindings(plan: AssertionPlanV1, contract: IntentContractV1, digest: string): void {
  if (!artifactRefsEqual(plan.artifactRef, contract.artifactRef)) throw new TypeError("Assertion plan artifactRef does not match the intent contract.");
  if (plan.intentContractId !== contract.id) throw new TypeError("Assertion plan intentContractId does not match the intent contract.");
  if (plan.sourceDigest !== contract.sourceDigest) throw new TypeError("Assertion plan origin source digest does not match the intent contract.");
  if (digest !== plan.intentContractDigest || digest !== intentDigest(contract)) throw new TypeError("Assertion plan intent contract digest is stale or does not match the supplied contract.");
  const scenarios = new Set(contract.scenarios.map(({ id }) => id));
  for (const assertionCase of plan.cases) {
    if (!scenarios.has(assertionCase.scenarioId)) throw new TypeError(`Assertion case ${caseIdentity(assertionCase)} references an unknown scenario.`);
    if (assertionCase.kind === "requested-behavior") {
      const assertion = contract.requestedChange.assertions.find(({ id }) => id === assertionCase.assertionId);
      const rule = matchingRequestedRule(contract, assertionCase.assertionId);
      if (!assertion || !rule || assertion.scenarioId !== assertionCase.scenarioId || rule.scenarioId !== assertionCase.scenarioId) {
        throw new TypeError(`Assertion case ${caseIdentity(assertionCase)} does not match one requested behavior in the declared scenario.`);
      }
      continue;
    }
    const rule = contract.rules.find(({ id }) => id === assertionCase.ruleId);
    if (!rule || rule.kind !== "interaction-state" || rule.scenarioId !== assertionCase.scenarioId) {
      throw new TypeError(`Assertion case ${caseIdentity(assertionCase)} does not match one interaction-state rule in the declared scenario.`);
    }
  }
}

function fallbackTarget(assertionCase: AssertionCase, contract: IntentContractV1): AssertionTarget | undefined {
  if (assertionCase.kind === "requested-behavior") {
    const nodeId = matchingRequestedRule(contract, assertionCase.assertionId)?.targetNodeIds[0];
    return nodeId ? { nodeId } : undefined;
  }
  const rule = contract.rules.find(({ id }) => id === assertionCase.ruleId);
  const nodeId = rule?.targetNodeIds[0];
  return nodeId ? { nodeId } : undefined;
}

/**
 * Creates the only supported AssertionPlanV1 interpreter. The returned runner accepts no
 * selectors, callbacks, regular expressions, imports, storage commands, or caller timeouts.
 */
export function createAssertionPlanV1Runner(input: CreateAssertionPlanV1RunnerInput): RequestedBehaviorRunner {
  const plan = AssertionPlanV1Schema.parse(input.plan);
  const currentSourceDigest = Sha256DigestSchema.parse(input.sourceDigest);
  const artifactRoot = input.artifactRoot === undefined ? undefined : RelativePathSchema.parse(canonicalRelativePath(input.artifactRoot));
  if (plan.intentContractDigest !== input.intentContractDigest) throw new TypeError("Assertion plan intent digest does not match the requested intent contract.");

  return async ({ contract: rawContract, scenario, rawPage }): Promise<RequestedBehaviorRunnerResult> => {
    const contract = IntentContractV1Schema.parse(rawContract);
    validateBindings(plan, contract, input.intentContractDigest);
    const declaredScenario = contract.scenarios.find(({ id }) => id === scenario.id);
    if (!declaredScenario || stableSerialize(declaredScenario) !== stableSerialize(scenario)) {
      throw new TypeError("Assertion runner scenario does not exactly match the intent contract.");
    }
    const page = runtimePage(rawPage);
    const interactionAssertions: Record<string, InteractionAssertionObservationV1> = {};
    const requestedBehaviorAssertions: Record<string, RequestedBehaviorAssertionObservationV1> = {};
    const evidenceAttestationIdsByRuleId: Record<string, readonly string[]> = {};
    const evidenceAttestationIdsByRequestedBehaviorAssertionId: Record<string, readonly string[]> = {};
    const targetsByRuleId: Record<string, IssueTargetV1> = {};
    const targetsByRequestedBehaviorAssertionId: Record<string, IssueTargetV1> = {};

    const matchingCases = plan.cases.filter((item) => item.scenarioId === scenario.id);
    if (matchingCases.length > 0 && scenario.network === "offline") {
      throw new AssertionEnvironmentError(`Scenario ${scenario.id} cannot guarantee a pristine post-assertion reset after entering offline mode.`);
    }
    if (matchingCases.length > 0) await settleAfterNavigation(page, `Scenario ${scenario.id} initial render settle`);
    for (let caseIndex = 0; caseIndex < matchingCases.length; caseIndex += 1) {
      const assertionCase = matchingCases[caseIndex]!;
      if (caseIndex > 0) {
        await resetAfterAssertionCase(
          page,
          `Assertion case ${caseIdentity(assertionCase)} fixture reset`,
          `Assertion case ${caseIdentity(assertionCase)} render settle`,
        );
      }
      const outcome = await bounded(executeCase(page, assertionCase), ASSERTION_CASE_TIMEOUT_MS, `Assertion case ${caseIdentity(assertionCase)}`);
      const evidenceId = attestationId({
        plan,
        sourceDigest: currentSourceDigest,
        intentContractDigest: input.intentContractDigest,
        scenarioId: scenario.id,
        assertionCase,
        outcome,
      });
      const selectedTarget = outcome.target ?? fallbackTarget(assertionCase, contract);
      const target = !outcome.passed && selectedTarget
        ? await issueTarget({
          page,
          target: selectedTarget,
          scenario,
          sourceDigest: currentSourceDigest,
          ...(artifactRoot ? { artifactRoot } : {}),
        })
        : undefined;
      if (assertionCase.kind === "requested-behavior") {
        requestedBehaviorAssertions[assertionCase.assertionId] = {
          result: outcome.passed ? "passed" : "failed",
          summary: outcome.summary,
        };
        evidenceAttestationIdsByRequestedBehaviorAssertionId[assertionCase.assertionId] = [evidenceId];
        if (target) targetsByRequestedBehaviorAssertionId[assertionCase.assertionId] = target;
        continue;
      }
      const rule = contract.rules.find((candidate) => candidate.id === assertionCase.ruleId && candidate.kind === "interaction-state");
      if (!rule || rule.kind !== "interaction-state") throw new TypeError(`Interaction rule ${assertionCase.ruleId} is unavailable.`);
      const observationKey = `${rule.expected.nodeId}:${rule.expected.stateId}`;
      interactionAssertions[observationKey] = { passed: outcome.passed, summary: outcome.summary };
      evidenceAttestationIdsByRuleId[assertionCase.ruleId] = [evidenceId];
      if (target) targetsByRuleId[assertionCase.ruleId] = target;
    }

    if (matchingCases.length > 0) {
      await resetAfterAssertionCase(
        page,
        `Scenario ${scenario.id} final fixture reset`,
        `Scenario ${scenario.id} final render settle`,
      );
    }

    return {
      interactionAssertions,
      requestedBehaviorAssertions,
      evidenceAttestationIdsByRuleId,
      evidenceAttestationIdsByRequestedBehaviorAssertionId,
      targetsByRuleId,
      targetsByRequestedBehaviorAssertionId,
    };
  };
}

import { createHash } from "node:crypto";
import {
  AssertionPlanV1Schema,
  IntentContractV1Schema,
  stableSerialize,
  type AssertionPlanV1,
  type IntentContractV1,
  type ScenarioV1,
} from "@auora/catalog-contracts";
import { chromium, type Browser, type Page } from "@playwright/test";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  ASSERTION_ACTION_TIMEOUT_MS,
  createAssertionPlanV1Runner,
  evaluateIntentContractV1,
  type BrowserPageHandle,
} from "../src/index.js";
import {
  assertionPlanV1,
  designCiEnvironment,
  designCiDigest,
  intentContractV1,
} from "../../catalog-contracts/test/design-ci-fixtures.js";

const digest = (value: string): string => `sha256:${createHash("sha256").update(value).digest("hex")}`;
const sourceAttributes = [
  'data-auora-source-path="page.tsx"',
  'data-auora-source-start-line="10"',
  'data-auora-source-start-column="3"',
  'data-auora-source-end-line="12"',
  'data-auora-source-end-column="9"',
].join(" ");

const interactionRule = {
  schemaId: "auora.design-ci.rule",
  schemaVersion: "1.0.0",
  id: "queue-interaction",
  kind: "interaction-state",
  enforcement: "hard",
  severity: "high",
  targetNodeIds: ["approval.interaction"],
  scenarioId: intentContractV1.scenarios[0].id,
  evidenceObligations: ["interaction-trace"],
  rationale: "The queue interaction must expose its deterministic active state.",
  expected: {
    nodeId: "approval.interaction",
    stateId: "active",
    assertion: "The interaction changes from default to active after a keyboard-safe click.",
  },
} as const;

const contract = IntentContractV1Schema.parse({
  ...intentContractV1,
  rules: [...intentContractV1.rules, interactionRule],
});
const scenario = contract.scenarios[0]!;

function contractDigest(value: IntentContractV1 = contract): string {
  return digest(stableSerialize(value));
}

function planFor(cases: AssertionPlanV1["cases"], overrides: Partial<AssertionPlanV1> = {}): AssertionPlanV1 {
  return AssertionPlanV1Schema.parse({
    ...assertionPlanV1,
    intentContractId: contract.id,
    intentContractDigest: contractDigest(),
    sourceDigest: contract.sourceDigest,
    cases,
    ...overrides,
  });
}

const completePlan = (): AssertionPlanV1 => planFor([
  {
    kind: "requested-behavior",
    assertionId: "approval-queue",
    scenarioId: scenario.id,
    steps: [
      { op: "expect-count", nodeId: "approval.queue", equals: 1 },
      { op: "focus", target: { nodeId: "approval.nav" } },
      { op: "expect-focused", target: { nodeId: "approval.nav" } },
      { op: "press", target: { nodeId: "approval.nav" }, key: "Enter" },
      { op: "expect-url-hash", value: "#approvals" },
      { op: "expect-visible", target: { nodeId: "approval.queue" } },
      { op: "expect-text", target: { nodeId: "approval.queue" }, match: "equals", value: "Approval queue" },
      { op: "expect-text", target: { nodeId: "approval.queue" }, match: "contains", value: "queue" },
      { op: "expect-attribute", target: { nodeId: "approval.queue" }, name: "aria-label", value: "Approval queue" },
      { op: "expect-attribute-values", nodeId: "approval.item", name: "data-auora-value", values: ["run-1", "run-2"] },
      { op: "expect-gap", first: { nodeId: "approval.first" }, second: { nodeId: "approval.second" }, axis: "vertical", maximumPx: 8 },
      { op: "click", target: { nodeId: "approval.action" } },
      { op: "expect-attribute", target: { nodeId: "approval.action" }, name: "data-auora-state", value: "clicked" },
    ],
  },
  {
    kind: "interaction-state",
    ruleId: interactionRule.id,
    scenarioId: scenario.id,
    steps: [
      // This proves a fresh navigation occurred after the first case mutated the same fixture.
      { op: "expect-attribute", target: { nodeId: "approval.action" }, name: "data-auora-state", value: "default" },
      { op: "click", target: { nodeId: "approval.interaction" } },
      { op: "expect-attribute", target: { nodeId: "approval.interaction" }, name: "data-auora-state", value: "active" },
    ],
  },
]);

function html(extra = ""): string {
  return `<!doctype html>
    <html><body>
      <button data-auora-node="origin" ${sourceAttributes}>Origin</button>
      <button data-auora-node="approval.nav" ${sourceAttributes}>Approvals</button>
      <section id="approvals" aria-label="Approval queue" data-auora-node="approval.queue" ${sourceAttributes}>Approval queue</section>
      <div data-auora-node="approval.item" data-auora-value="run-1" ${sourceAttributes}>Run 1</div>
      <div data-auora-node="approval.item" data-auora-value="run-2" ${sourceAttributes}>Run 2</div>
      <div data-auora-node="approval.first" ${sourceAttributes} style="height: 20px">First</div>
      <div data-auora-node="approval.second" ${sourceAttributes} style="height: 20px; margin-top: 8px">Second</div>
      <button data-auora-node="approval.action" data-auora-state="default" ${sourceAttributes}
        onclick="this.setAttribute('data-auora-state','clicked')">Action</button>
      <button data-auora-node="approval.interaction" data-auora-state="default" ${sourceAttributes}
        onclick="this.setAttribute('data-auora-state','active')">Interaction</button>
      <h1 data-auora-node="hero.heading" ${sourceAttributes}>Heading</h1>
      ${extra}
    </body></html>`;
}

let browser: Browser;

beforeAll(async () => {
  browser = await chromium.launch({ headless: true });
});

afterAll(async () => {
  await browser.close();
});

async function pageWith(markup = html()): Promise<Page> {
  const page = await browser.newPage({ viewport: scenario.viewport });
  await page.goto(`data:text/html;charset=utf-8,${encodeURIComponent(markup)}#approvals`, { waitUntil: "load" });
  return page;
}

function pageHandle(page: Page): BrowserPageHandle {
  return {
    rawPage: page,
    async installScenario() {},
    async goto(url, options) { await page.goto(url, { waitUntil: "load", timeout: options.timeoutMs }); },
    async observe() { throw new Error("Observation is outside this assertion-runner test."); },
  };
}

async function runPlan(input: {
  page: Page;
  plan: AssertionPlanV1;
  currentSourceDigest?: string;
  currentContract?: IntentContractV1;
  scenario?: ScenarioV1;
}) {
  const currentContract = input.currentContract ?? contract;
  const runner = createAssertionPlanV1Runner({
    plan: input.plan,
    sourceDigest: input.currentSourceDigest ?? currentContract.sourceDigest,
    intentContractDigest: input.plan.intentContractDigest,
    artifactRoot: "app/nacre",
  });
  const scenario = input.scenario ?? currentContract.scenarios[0]!;
  return runner({ contract: currentContract, scenario, page: pageHandle(input.page), rawPage: input.page });
}

describe("AssertionPlanV1 closed browser interpreter", () => {
  it("executes every allow-listed op, isolates cases by navigation, and emits evaluator-compatible observations", async () => {
    const page = await pageWith();
    const result = await runPlan({ page, plan: completePlan() });

    expect(result.requestedBehaviorAssertions?.["approval-queue"]).toEqual({ result: "passed", summary: "Completed 13/13 closed-plan steps." });
    expect(result.interactionAssertions?.["approval.interaction:active"]).toMatchObject({ passed: true });
    expect(result.evidenceAttestationIdsByRequestedBehaviorAssertionId?.["approval-queue"]?.[0]).toMatch(/^assertion-[a-f0-9]{48}$/u);
    expect(result.evidenceAttestationIdsByRuleId?.[interactionRule.id]?.[0]).toMatch(/^assertion-[a-f0-9]{48}$/u);
    expect(await page.locator('[data-auora-node="approval.action"]').getAttribute("data-auora-state")).toBe("default");
    expect(await page.locator('[data-auora-node="approval.interaction"]').getAttribute("data-auora-state")).toBe("default");
    await page.close();
  });

  it("settles delayed passive-hydration state before the first case and after an isolated reload", async () => {
    const effectMarkup = `<!doctype html><html><body>
      <button data-auora-node="approval.queue" ${sourceAttributes}>Queue</button>
      <button hidden data-auora-node="approval.interaction" data-auora-state="pending" ${sourceAttributes}>Settled interaction</button>
      <h1 data-auora-node="hero.heading" ${sourceAttributes}>Heading</h1>
      <script>
        const interaction = document.querySelector('[data-auora-node="approval.interaction"]');
        const passiveEffectChannel = new MessageChannel();
        passiveEffectChannel.port1.onmessage = () => {
          interaction.hidden = false;
          interaction.setAttribute('data-auora-state', 'active');
          interaction.setAttribute('data-auora-value', 'passive-effect-committed');
        };
        addEventListener('load', () => {
          requestIdleCallback(() => passiveEffectChannel.port2.postMessage(null));
        }, { once: true });
      </script>
    </body></html>`;
    const page = await pageWith(effectMarkup);
    let isolatedReloads = 0;
    page.on("load", () => { isolatedReloads += 1; });
    const plan = planFor([
      {
        kind: "requested-behavior",
        assertionId: "approval-queue",
        scenarioId: scenario.id,
        steps: [
          { op: "expect-visible", target: { nodeId: "approval.interaction" } },
          { op: "expect-attribute", target: { nodeId: "approval.interaction" }, name: "data-auora-state", value: "active" },
          { op: "expect-attribute", target: { nodeId: "approval.interaction" }, name: "data-auora-value", value: "passive-effect-committed" },
        ],
      },
      {
        kind: "interaction-state",
        ruleId: interactionRule.id,
        scenarioId: scenario.id,
        steps: [
          { op: "expect-visible", target: { nodeId: "approval.interaction" } },
          { op: "expect-attribute", target: { nodeId: "approval.interaction" }, name: "data-auora-state", value: "active" },
          { op: "expect-attribute", target: { nodeId: "approval.interaction" }, name: "data-auora-value", value: "passive-effect-committed" },
        ],
      },
    ]);
    const result = await runPlan({ page, plan });
    expect(result.requestedBehaviorAssertions?.["approval-queue"]?.result).toBe("passed");
    expect(result.interactionAssertions?.["approval.interaction:active"]?.passed).toBe(true);
    expect(isolatedReloads).toBe(2);
    await page.close();
  });

  it("resets after the final mutating case before a subsequent browser snapshot", async () => {
    const mutatingMarkup = `<!doctype html><html><body>
      <button data-auora-node="approval.queue" ${sourceAttributes}>Queue</button>
      <button data-auora-node="approval.mutator" data-auora-state="collapsed" ${sourceAttributes}
        onclick="
          this.setAttribute('data-auora-state','expanded');
          const expanded = document.createElement('section');
          expanded.setAttribute('data-auora-node','approval.expanded');
          expanded.textContent = 'Expanded queue';
          document.body.append(expanded);
        ">Expand queue</button>
      <button data-auora-node="approval.interaction" data-auora-state="default" ${sourceAttributes}>Interaction</button>
      <h1 data-auora-node="hero.heading" ${sourceAttributes}>Heading</h1>
    </body></html>`;
    const page = await pageWith(mutatingMarkup);
    let reloads = 0;
    page.on("load", () => { reloads += 1; });
    const mutationSteps = [
      { op: "expect-attribute" as const, target: { nodeId: "approval.mutator" }, name: "data-auora-state" as const, value: "collapsed" },
      { op: "click" as const, target: { nodeId: "approval.mutator" } },
      { op: "expect-visible" as const, target: { nodeId: "approval.expanded" } },
    ];
    const plan = planFor([
      { kind: "requested-behavior", assertionId: "approval-queue", scenarioId: scenario.id, steps: mutationSteps },
      { kind: "interaction-state", ruleId: interactionRule.id, scenarioId: scenario.id, steps: mutationSteps },
    ]);
    const result = await runPlan({ page, plan });
    const postRunSnapshot = await page.evaluate(() => ({
      mutatorState: document.querySelector('[data-auora-node="approval.mutator"]')?.getAttribute("data-auora-state"),
      expandedCount: document.querySelectorAll('[data-auora-node="approval.expanded"]').length,
    }));
    expect(result.requestedBehaviorAssertions?.["approval-queue"]?.result).toBe("passed");
    expect(result.interactionAssertions?.["approval.interaction:active"]?.passed).toBe(true);
    expect(result.evidenceAttestationIdsByRequestedBehaviorAssertionId?.["approval-queue"]).toHaveLength(1);
    expect(postRunSnapshot).toEqual({ mutatorState: "collapsed", expandedCount: 0 });
    expect(reloads).toBe(2);
    await page.close();
  });

  it("propagates a final fixture reload failure as an environment error", async () => {
    const page = await pageWith();
    const plan = planFor([{
      kind: "requested-behavior",
      assertionId: "approval-queue",
      scenarioId: scenario.id,
      steps: [{ op: "expect-visible", target: { nodeId: "approval.queue" } }],
    }]);
    const failingPage = new Proxy(page, {
      get(target, property, receiver) {
        if (property === "reload") return async () => { throw new Error("final reload failed"); };
        const value = Reflect.get(target, property, receiver) as unknown;
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
    const runner = createAssertionPlanV1Runner({
      plan,
      sourceDigest: contract.sourceDigest,
      intentContractDigest: plan.intentContractDigest,
      artifactRoot: "app/nacre",
    });
    await expect(runner({ contract, scenario, page: pageHandle(page), rawPage: failingPage })).rejects.toThrow("final reload failed");
    await page.close();
  });

  it("propagates a final render-settle failure as an environment error", async () => {
    const page = await pageWith();
    const plan = planFor([{
      kind: "requested-behavior",
      assertionId: "approval-queue",
      scenarioId: scenario.id,
      steps: [{ op: "expect-visible", target: { nodeId: "approval.queue" } }],
    }]);
    const frozenAfterReload = new Proxy(page, {
      get(target, property, receiver) {
        if (property === "reload") return async (options: Parameters<Page["reload"]>[0]) => {
          const response = await target.reload(options);
          await target.evaluate(() => { window.requestAnimationFrame = () => 0; });
          return response;
        };
        const value = Reflect.get(target, property, receiver) as unknown;
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
    const runner = createAssertionPlanV1Runner({
      plan,
      sourceDigest: contract.sourceDigest,
      intentContractDigest: plan.intentContractDigest,
      artifactRoot: "app/nacre",
    });
    await expect(runner({ contract, scenario, page: pageHandle(page), rawPage: frozenAfterReload })).rejects.toThrow("final render settle exceeded the fixed");
    await page.close();
  });

  it("fails closed before a matching offline case can contaminate the design observation", async () => {
    const page = await pageWith();
    const offlineScenario = { ...scenario, network: "offline" as const };
    const offlineContract = IntentContractV1Schema.parse({ ...contract, scenarios: [offlineScenario] });
    const offlineIntentDigest = contractDigest(offlineContract);
    const offlinePlan = AssertionPlanV1Schema.parse({
      ...assertionPlanV1,
      intentContractId: offlineContract.id,
      intentContractDigest: offlineIntentDigest,
      sourceDigest: offlineContract.sourceDigest,
      cases: [{
        kind: "requested-behavior",
        assertionId: "approval-queue",
        scenarioId: offlineScenario.id,
        steps: [{ op: "expect-visible", target: { nodeId: "approval.queue" } }],
      }],
    });
    const runner = createAssertionPlanV1Runner({
      plan: offlinePlan,
      sourceDigest: offlineContract.sourceDigest,
      intentContractDigest: offlineIntentDigest,
      artifactRoot: "app/nacre",
    });
    await expect(runner({ contract: offlineContract, scenario: offlineScenario, page: pageHandle(page), rawPage: page })).rejects.toThrow("cannot guarantee a pristine post-assertion reset");
    await page.close();
  });

  it("waits within the fixed bound for cold delayed attachment and delayed visibility", async () => {
    const delayedMarkup = `<!doctype html><html><body>
      <button data-auora-node="approval.queue" ${sourceAttributes}>Queue</button>
      <button hidden data-auora-node="approval.late-visible" data-auora-state="pending">Late visible</button>
      <h1 data-auora-node="hero.heading" ${sourceAttributes}>Heading</h1>
      <script>
        setTimeout(() => {
          const mounted = document.createElement('button');
          mounted.setAttribute('data-auora-node', 'approval.late-mounted');
          mounted.setAttribute('data-auora-state', 'ready');
          mounted.textContent = 'Late mounted';
          document.body.append(mounted);
        }, 250);
        setTimeout(() => {
          const visible = document.querySelector('[data-auora-node="approval.late-visible"]');
          visible.hidden = false;
          visible.setAttribute('data-auora-state', 'ready');
        }, 350);
      </script>
    </body></html>`;
    const page = await pageWith(delayedMarkup);
    const plan = planFor([{
      kind: "requested-behavior",
      assertionId: "approval-queue",
      scenarioId: scenario.id,
      steps: [
        { op: "expect-visible", target: { nodeId: "approval.late-mounted" } },
        { op: "expect-text", target: { nodeId: "approval.late-mounted" }, match: "equals", value: "Late mounted" },
        { op: "expect-attribute", target: { nodeId: "approval.late-mounted" }, name: "data-auora-state", value: "ready" },
        { op: "expect-visible", target: { nodeId: "approval.late-visible" } },
        { op: "expect-attribute", target: { nodeId: "approval.late-visible" }, name: "data-auora-state", value: "ready" },
      ],
    }]);
    const result = await runPlan({ page, plan });
    expect(result.requestedBehaviorAssertions?.["approval-queue"]).toMatchObject({ result: "passed" });
    await page.close();
  });

  it("accepts current S1 evidence while keeping the plan and intent origin-bound to S0", async () => {
    const page = await pageWith();
    const currentSourceDigest = designCiDigest("f");
    const result = await runPlan({ page, plan: completePlan(), currentSourceDigest });
    expect(result.requestedBehaviorAssertions?.["approval-queue"]?.result).toBe("passed");
    const report = evaluateIntentContractV1({
      contract,
      intentContractDigest: contractDigest(),
      runId: "assertion-integration",
      sourceDigest: currentSourceDigest,
      startedAt: "2026-07-14T12:00:00.000Z",
      completedAt: "2026-07-14T12:00:01.000Z",
      environment: designCiEnvironment,
      probe: {
        producer: { name: "@auora/design-ci", version: "0.1.0" },
        adapter: { name: "@auora/browser", version: "0.1.0" },
        durationMs: 1_000,
      },
      observations: [{
        scenarioId: scenario.id,
        sourceDigest: currentSourceDigest,
        status: "observed",
        scenario: {
          fixtureId: scenario.fixtureId,
          viewport: scenario.viewport,
          stateId: scenario.stateId,
          motion: scenario.motion,
          colorScheme: scenario.colorScheme,
          input: scenario.input,
          network: scenario.network,
          zoomPercent: scenario.zoomPercent,
          textScalePercent: scenario.textScalePercent,
        },
        nodes: {
          "hero.heading": [{
            rect: { x: 0, y: 0, width: 400, height: 80 },
            overflowPx: { x: 0, y: 0 },
            computedStyles: {},
            computedTokens: {},
          }],
        },
        sourceOrder: ["hero.heading"],
        accessibilityViolationCounts: { critical: 0, serious: 0, moderate: 0, minor: 0 },
        focusSequence: [],
        interactionAssertions: result.interactionAssertions ?? {},
        requestedBehaviorAssertions: result.requestedBehaviorAssertions ?? {},
        evidenceAttestationIdsByRuleId: {
          "preserve-heading": ["coverage-evidence"],
          ...(result.evidenceAttestationIdsByRuleId ?? {}),
        },
        evidenceAttestationIdsByRequestedBehaviorAssertionId: result.evidenceAttestationIdsByRequestedBehaviorAssertionId ?? {},
        targetsByRuleId: result.targetsByRuleId ?? {},
        targetsByRequestedBehaviorAssertionId: result.targetsByRequestedBehaviorAssertionId ?? {},
      }],
      coverageEvidenceAttestationId: "coverage-evidence",
    });
    expect(report.result).toBe("passed");
    expect(report.requestedBehaviorResults[0]?.result).toBe("passed");
    expect(report.designResults.find(({ ruleId }) => ruleId === interactionRule.id)?.result).toBe("passed");
    await page.close();
  });

  it.each([
    {
      name: "missing",
      markup: html(),
      step: { op: "expect-visible", target: { nodeId: "approval.missing" } } as const,
      reason: "node-missing",
      summary: /did not attach within the fixed interaction boundary/u,
    },
    {
      name: "duplicate",
      markup: html(`<button data-auora-node="approval.duplicate">A</button><button data-auora-node="approval.duplicate">B</button>`),
      step: { op: "expect-visible", target: { nodeId: "approval.duplicate" } } as const,
      reason: "ambiguous",
      summary: /observed 2 times without a bounded occurrence/u,
    },
    {
      name: "hidden",
      markup: html(`<button hidden data-auora-node="approval.hidden" ${sourceAttributes}>Hidden</button>`),
      step: { op: "expect-visible", target: { nodeId: "approval.hidden" } } as const,
      reason: "frame-unavailable",
      summary: /did not become visible within the fixed interaction boundary/u,
    },
  ])("fails $name nodes honestly and emits a safe unresolved target", async ({ markup, step, reason, summary }) => {
    const page = await pageWith(markup);
    const plan = planFor([{
      kind: "requested-behavior",
      assertionId: "approval-queue",
      scenarioId: scenario.id,
      steps: [step],
    }]);
    const result = await runPlan({ page, plan });
    expect(result.requestedBehaviorAssertions?.["approval-queue"]?.result).toBe("failed");
    expect(result.requestedBehaviorAssertions?.["approval-queue"]?.summary).toMatch(summary);
    expect(result.targetsByRequestedBehaviorAssertionId?.["approval-queue"]).toMatchObject({ resolution: "unresolved", reason });
    await page.close();
  });

  it("uses only a declared bounded occurrence when a node id repeats", async () => {
    const page = await pageWith(html(`<button hidden data-auora-node="approval.choice">First</button><button data-auora-node="approval.choice">Second</button>`));
    const plan = planFor([{
      kind: "requested-behavior",
      assertionId: "approval-queue",
      scenarioId: scenario.id,
      steps: [{ op: "expect-text", target: { nodeId: "approval.choice", occurrence: 1 }, match: "equals", value: "Second" }],
    }]);
    const result = await runPlan({ page, plan });
    expect(result.requestedBehaviorAssertions?.["approval-queue"]?.result).toBe("passed");
    await page.close();
  });

  it("binds a failed assertion target to the observed source range and current source digest", async () => {
    const page = await pageWith();
    const plan = planFor([{
      kind: "requested-behavior",
      assertionId: "approval-queue",
      scenarioId: scenario.id,
      steps: [{ op: "expect-attribute", target: { nodeId: "approval.queue" }, name: "aria-expanded", value: "true" }],
    }]);
    const currentSourceDigest = designCiDigest("f");
    const result = await runPlan({ page, plan, currentSourceDigest });
    const target = result.targetsByRequestedBehaviorAssertionId?.["approval-queue"];
    expect(target).toMatchObject({
      resolution: "resolved",
      nodeId: "approval.queue",
      sourceDigest: currentSourceDigest,
      source: { path: "app/nacre/page.tsx", start: { line: 10, column: 3 }, end: { line: 12, column: 9 } },
    });
    expect(target?.locator.sourceDigest).toBe(currentSourceDigest);
    expect(target?.frameDigest).toMatch(/^sha256:[a-f0-9]{64}$/u);
    expect(target?.screenshotDigest).toMatch(/^sha256:[a-f0-9]{64}$/u);
    await page.close();
  });

  it("restores case focus before the final reset and returns pristine focus state", async () => {
    const page = await pageWith();
    await page.locator('[data-auora-node="origin"]').focus();
    const plan = planFor([{
      kind: "requested-behavior",
      assertionId: "approval-queue",
      scenarioId: scenario.id,
      steps: [{ op: "focus", target: { nodeId: "approval.nav" } }, { op: "expect-focused", target: { nodeId: "approval.nav" } }],
    }]);
    let restoredBeforeFinalReset = false;
    const inspectingPage = new Proxy(page, {
      get(target, property, receiver) {
        if (property === "reload") return async (options: Parameters<Page["reload"]>[0]) => {
          restoredBeforeFinalReset = await target.locator('[data-auora-node="origin"]').evaluate((element) => element === document.activeElement);
          return target.reload(options);
        };
        const value = Reflect.get(target, property, receiver) as unknown;
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
    const runner = createAssertionPlanV1Runner({
      plan,
      sourceDigest: contract.sourceDigest,
      intentContractDigest: plan.intentContractDigest,
      artifactRoot: "app/nacre",
    });
    await runner({ contract, scenario, page: pageHandle(page), rawPage: inspectingPage });
    expect(restoredBeforeFinalReset).toBe(true);
    expect(await page.locator('[data-auora-node="origin"]').evaluate((element) => element === document.activeElement)).toBe(false);
    await page.close();
  });

  it("uses fixed action timeouts and reports an unavailable action as a failure", async () => {
    const page = await pageWith(html(`<button disabled data-auora-node="approval.disabled" ${sourceAttributes}>Disabled</button>`));
    const plan = planFor([{
      kind: "requested-behavior",
      assertionId: "approval-queue",
      scenarioId: scenario.id,
      steps: [{ op: "click", target: { nodeId: "approval.disabled" } }],
    }]);
    const started = Date.now();
    const result = await runPlan({ page, plan });
    expect(Date.now() - started).toBeGreaterThanOrEqual(ASSERTION_ACTION_TIMEOUT_MS - 100);
    expect(result.requestedBehaviorAssertions?.["approval-queue"]).toMatchObject({ result: "failed" });
    await page.close();
  });

  it("never turns a closed-page environment fault into a passing assertion", async () => {
    const page = await pageWith();
    await page.close();
    await expect(runPlan({ page, plan: completePlan() })).rejects.toThrow();
  });

  it.each([
    ["idle callback", "window.requestIdleCallback = () => 0;"],
    ["animation frames", "window.requestAnimationFrame = () => 0;"],
  ])("treats frozen %s during render settle as an environment error", async (_label, freezeScript) => {
    const page = await pageWith(html(`<script>${freezeScript}</script>`));
    const plan = planFor([{
      kind: "requested-behavior",
      assertionId: "approval-queue",
      scenarioId: scenario.id,
      steps: [{ op: "expect-count", nodeId: "approval.queue", equals: 1 }],
    }]);
    await expect(runPlan({ page, plan })).rejects.toThrow("initial render settle exceeded the fixed");
    await page.close();
  });

  it("rejects selector injection and unknown strict-plan fields before touching a Page", () => {
    const unsafe = {
      ...assertionPlanV1,
      intentContractId: contract.id,
      intentContractDigest: contractDigest(),
      sourceDigest: contract.sourceDigest,
      cases: [{
        kind: "requested-behavior",
        assertionId: "approval-queue",
        scenarioId: scenario.id,
        steps: [{ op: "click", target: { nodeId: 'approval.queue"] body', selector: "body" } }],
      }],
    };
    expect(() => createAssertionPlanV1Runner({ plan: unsafe, sourceDigest: contract.sourceDigest, intentContractDigest: contractDigest() })).toThrow();
  });

  it("rejects stale intent, origin-source, scenario, and case bindings", async () => {
    const page = await pageWith();
    const validPlan = completePlan();
    expect(() => createAssertionPlanV1Runner({ plan: validPlan, sourceDigest: contract.sourceDigest, intentContractDigest: designCiDigest("9") })).toThrow("intent digest");
    expect(() => createAssertionPlanV1Runner({ plan: validPlan, sourceDigest: "not-a-digest", intentContractDigest: validPlan.intentContractDigest })).toThrow();

    const wrongSourcePlan = planFor(validPlan.cases, { sourceDigest: designCiDigest("9") });
    await expect(runPlan({ page, plan: wrongSourcePlan })).rejects.toThrow("origin source digest");

    const unknownScenarioPlan = planFor([{
      kind: "requested-behavior",
      assertionId: "approval-queue",
      scenarioId: "unknown-scenario",
      steps: [{ op: "expect-count", nodeId: "approval.queue", equals: 1 }],
    }]);
    await expect(runPlan({ page, plan: unknownScenarioPlan })).rejects.toThrow("unknown scenario");

    const modifiedContract = IntentContractV1Schema.parse({ ...contract, createdAt: "2026-07-14T13:00:00.000Z" });
    await expect(runPlan({ page, plan: validPlan, currentContract: modifiedContract })).rejects.toThrow("digest is stale");
    await page.close();
  });

  it("emits deterministic digest-bound evidence ids across fresh renders", async () => {
    const firstPage = await pageWith();
    const secondPage = await pageWith();
    const plan = completePlan();
    const first = await runPlan({ page: firstPage, plan, currentSourceDigest: designCiDigest("f") });
    const second = await runPlan({ page: secondPage, plan, currentSourceDigest: designCiDigest("f") });
    expect(first.evidenceAttestationIdsByRequestedBehaviorAssertionId).toEqual(second.evidenceAttestationIdsByRequestedBehaviorAssertionId);
    expect(first.evidenceAttestationIdsByRuleId).toEqual(second.evidenceAttestationIdsByRuleId);

    const thirdPage = await pageWith();
    const third = await runPlan({ page: thirdPage, plan, currentSourceDigest: designCiDigest("8") });
    expect(third.evidenceAttestationIdsByRequestedBehaviorAssertionId).not.toEqual(first.evidenceAttestationIdsByRequestedBehaviorAssertionId);
    await Promise.all([firstPage.close(), secondPage.close(), thirdPage.close()]);
  });
});

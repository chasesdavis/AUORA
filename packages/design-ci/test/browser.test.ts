import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { AssertionPlanV1Schema, IntentContractV1Schema, stableSerialize, type ScenarioV1 } from "@auora/catalog-contracts";
import { describe, expect, it, vi } from "vitest";
import { designCiEnvironment, intentContractV1 } from "../../catalog-contracts/test/design-ci-fixtures.js";
import {
  DOCUMENT_OBSERVATION_NODE_ID,
  createBrowserContextOptions,
  createPlaywrightBrowserDriver,
  isAllowedBrowserRequestUrl,
  probeIntentContractV1WithChromium,
  resolveArtifactRelativeSourcePath,
  validateLoopbackUrl,
  type BrowserContextHandle,
  type BrowserContextOptions,
  type BrowserDriver,
  type BrowserHandle,
  type BrowserLaunchOptions,
  type BrowserPageHandle,
  type BrowserProbeSnapshot,
  type DomObservationRequest,
} from "../src/browser.js";
import { evaluateIntentContractV1 } from "../src/evaluate.js";
import { createAssertionPlanV1Runner } from "../src/assertions.js";

const mobileScenario = {
  ...intentContractV1.scenarios[0],
  id: "a-mobile-offline",
  viewport: { width: 390, height: 844 },
  motion: "reduced",
  colorScheme: "system",
  input: "touch",
  network: "offline",
  zoomPercent: 200,
  textScalePercent: 150,
} as const;

const contract = IntentContractV1Schema.parse({
  ...structuredClone(intentContractV1),
  scenarios: [intentContractV1.scenarios[0], mobileScenario],
});

const node = {
  rect: { x: 10, y: 20, width: 320, height: 80 },
  overflowPx: { x: 0, y: 0 },
  computedStyles: { "font-size": "32px", color: "rgb(255, 255, 255)" },
  computedTokens: { color: "foreground" },
  contrastRatio: 12,
  baselineY: 48,
  textMeasureCh: 20,
  motionDurationMs: 0,
} as const;

class FakePage implements BrowserPageHandle {
  readonly rawPage = { driver: "fake" };
  readonly events: string[] = [];
  scenario?: ScenarioV1;

  constructor(
    private readonly failScenarioIds: ReadonlySet<string>,
    private readonly hangScenarioIds: ReadonlySet<string>,
  ) {}

  async installScenario(next: ScenarioV1): Promise<void> {
    this.scenario = next;
    this.events.push(`scenario:${next.id}`);
  }

  async goto(url: string, options: { timeoutMs: number }): Promise<void> {
    this.events.push(`goto:${url}:${options.timeoutMs}`);
    if (this.scenario && this.failScenarioIds.has(this.scenario.id)) throw new Error(`navigation failed for ${this.scenario.id}`);
    if (this.scenario && this.hangScenarioIds.has(this.scenario.id)) await new Promise<never>(() => undefined);
  }

  async observe(request: DomObservationRequest): Promise<BrowserProbeSnapshot> {
    this.events.push(`observe:${request.computedStyleProperties.join(",")}`);
    return {
      nodes: { "hero.heading": [node] },
      documentOverflowPx: { x: 7, y: 0 },
      documentRect: { x: 0, y: 0, width: 1447, height: 900 },
      sourceOrder: ["hero.heading"],
      focusSequence: ["hero.heading"],
      accessibilityViolationCounts: { critical: 0, serious: 0, moderate: 0, minor: 0 },
    };
  }
}

class FakeContext implements BrowserContextHandle {
  readonly page: FakePage;
  readonly allowedOrigins: string[] = [];
  readonly offlineValues: boolean[] = [];
  closed = false;

  constructor(readonly options: BrowserContextOptions, failScenarioIds: ReadonlySet<string>, hangScenarioIds: ReadonlySet<string>) {
    this.page = new FakePage(failScenarioIds, hangScenarioIds);
  }

  async restrictNetworkToOrigin(origin: string): Promise<void> {
    this.allowedOrigins.push(origin);
  }

  async newPage(): Promise<BrowserPageHandle> {
    return this.page;
  }

  async setOffline(value: boolean): Promise<void> {
    this.offlineValues.push(value);
  }

  async close(): Promise<void> {
    this.closed = true;
  }
}

class FakeBrowser implements BrowserHandle {
  readonly contexts: FakeContext[] = [];
  closed = false;

  constructor(
    private readonly failScenarioIds: ReadonlySet<string>,
    private readonly hangScenarioIds: ReadonlySet<string>,
  ) {}

  async newContext(options: BrowserContextOptions): Promise<BrowserContextHandle> {
    const context = new FakeContext(options, this.failScenarioIds, this.hangScenarioIds);
    this.contexts.push(context);
    return context;
  }

  async close(): Promise<void> {
    this.closed = true;
  }
}

class FakeDriver implements BrowserDriver {
  readonly managedExecutablePath = vi.fn(async () => "/managed/chromium");
  readonly preflightExecutable = vi.fn(async (_path: string) => undefined);
  readonly launchCalls: BrowserLaunchOptions[] = [];
  readonly browser: FakeBrowser;

  constructor(failScenarioIds: ReadonlySet<string> = new Set(), hangScenarioIds: ReadonlySet<string> = new Set()) {
    this.browser = new FakeBrowser(failScenarioIds, hangScenarioIds);
  }

  async launch(options: BrowserLaunchOptions): Promise<BrowserHandle> {
    this.launchCalls.push(options);
    return this.browser;
  }
}

describe("Chromium probe adapter", () => {
  it.each([
    "http://localhost:3000/probe",
    "http://127.0.0.1:4000/probe?fixture=one",
    "http://127.25.4.9:4000/probe",
    "https://[::1]:8443/probe",
  ])("accepts caller-managed loopback URL %s", (value) => {
    expect(validateLoopbackUrl(value).href).toBe(new URL(value).href);
  });

  it.each([
    "https://example.com/probe",
    "file:///tmp/probe.html",
    "http://localhost.example.com/probe",
    "http://user:password@localhost:3000/probe",
    "not a URL",
  ])("rejects non-loopback or unsafe URL %s", (value) => {
    expect(() => validateLoopbackUrl(value)).toThrow(/loopback|URL|credentials/u);
  });

  it("allows only the exact loopback origin and local non-network resources", () => {
    const origin = "http://127.0.0.1:3000";
    expect(isAllowedBrowserRequestUrl("http://127.0.0.1:3000/app.js", origin)).toBe(true);
    expect(isAllowedBrowserRequestUrl("ws://127.0.0.1:3000/socket", origin)).toBe(true);
    expect(isAllowedBrowserRequestUrl("http://127.0.0.1:3001/app.js", origin)).toBe(false);
    expect(isAllowedBrowserRequestUrl("https://example.com/tracker", origin)).toBe(false);
    expect(isAllowedBrowserRequestUrl("wss://example.com/socket", origin)).toBe(false);
    expect(isAllowedBrowserRequestUrl("data:text/plain,local", origin)).toBe(true);
    expect(isAllowedBrowserRequestUrl("blob:http://127.0.0.1:3000/abc", origin)).toBe(true);
  });

  it("derives fixed deterministic context options from each scenario", () => {
    expect(createBrowserContextOptions(mobileScenario)).toEqual({
      viewport: { width: 390, height: 844 },
      locale: "en-US",
      timezoneId: "UTC",
      colorScheme: "light",
      reducedMotion: "reduce",
      deviceScaleFactor: 1,
      hasTouch: true,
      isMobile: false,
      javaScriptEnabled: true,
      serviceWorkers: "block",
    });
  });

  it("preflights managed Chromium and uses one isolated context per sorted scenario", async () => {
    const driver = new FakeDriver();
    const runRequestedBehavior = vi.fn(async ({ scenario }: { scenario: ScenarioV1 }) => ({
      requestedBehaviorAssertions: scenario.id === "desktop-default"
        ? { "approval-queue": { result: "passed" as const, summary: "Approved with the keyboard." } }
        : {},
      interactionAssertions: { [`hero.heading:${scenario.stateId}`]: { passed: true, summary: "State observed." } },
    }));

    const observations = await probeIntentContractV1WithChromium({
      contract,
      sourceDigest: contract.sourceDigest,
      url: "http://127.0.0.1:3000/probe",
      driver,
      timeoutMs: 500,
      runRequestedBehavior,
    });

    expect(driver.managedExecutablePath).toHaveBeenCalledOnce();
    expect(driver.preflightExecutable).toHaveBeenCalledWith("/managed/chromium");
    expect(driver.launchCalls).toEqual([{ executablePath: "/managed/chromium", headless: true, timeoutMs: 500 }]);
    expect(observations.map(({ scenarioId }) => scenarioId)).toEqual(["a-mobile-offline", "desktop-default"]);
    expect(observations.every(({ status }) => status === "observed")).toBe(true);
    expect(observations[0]?.nodes[DOCUMENT_OBSERVATION_NODE_ID]?.[0]?.overflowPx).toEqual({ x: 7, y: 0 });
    expect(observations[1]?.requestedBehaviorAssertions["approval-queue"]).toEqual({ result: "passed", summary: "Approved with the keyboard." });
    expect(driver.browser.contexts).toHaveLength(2);
    expect(driver.browser.contexts.map(({ allowedOrigins }) => allowedOrigins)).toEqual([
      ["http://127.0.0.1:3000"],
      ["http://127.0.0.1:3000"],
    ]);
    expect(driver.browser.contexts[0]?.offlineValues).toEqual([true]);
    expect(driver.browser.contexts[1]?.offlineValues).toEqual([]);
    expect(driver.browser.contexts.every(({ closed }) => closed)).toBe(true);
    expect(driver.browser.closed).toBe(true);
    expect(runRequestedBehavior).toHaveBeenCalledTimes(2);
  });

  it("uses an explicit executable path without consulting Playwright's managed path", async () => {
    const driver = new FakeDriver();
    await probeIntentContractV1WithChromium({
      contract,
      sourceDigest: contract.sourceDigest,
      url: "http://localhost:3000/probe",
      browserExecutablePath: "/opt/chromium",
      driver,
      timeoutMs: 500,
    });
    expect(driver.managedExecutablePath).not.toHaveBeenCalled();
    expect(driver.preflightExecutable).toHaveBeenCalledWith("/opt/chromium");
    expect(driver.launchCalls[0]).toMatchObject({ executablePath: "/opt/chromium" });
  });

  it("returns environment errors for preflight failure without launching or downloading", async () => {
    const driver = new FakeDriver();
    driver.preflightExecutable.mockRejectedValueOnce(new Error("Chromium executable is missing"));
    const observations = await probeIntentContractV1WithChromium({
      contract,
      sourceDigest: contract.sourceDigest,
      url: "http://localhost:3000/probe",
      driver,
      timeoutMs: 500,
    });
    expect(observations.map(({ status }) => status)).toEqual(["environment-error", "environment-error"]);
    expect(observations[0]?.statusMessage).toMatch(/missing/u);
    expect(driver.launchCalls).toEqual([]);
  });

  it("isolates a scenario navigation failure from design drift and continues", async () => {
    const driver = new FakeDriver(new Set(["a-mobile-offline"]));
    const observations = await probeIntentContractV1WithChromium({
      contract,
      sourceDigest: contract.sourceDigest,
      url: "http://localhost:3000/probe",
      driver,
      timeoutMs: 500,
    });
    expect(observations.map(({ status }) => status)).toEqual(["environment-error", "observed"]);
    expect(observations[0]?.statusMessage).toContain("navigation failed");
    expect(driver.browser.contexts.every(({ closed }) => closed)).toBe(true);
    expect(driver.browser.closed).toBe(true);
  });

  it("bounds a hanging scenario and still closes its context and browser", async () => {
    const driver = new FakeDriver(new Set(), new Set(["a-mobile-offline"]));
    const observations = await probeIntentContractV1WithChromium({
      contract,
      sourceDigest: contract.sourceDigest,
      url: "http://localhost:3000/probe",
      driver,
      timeoutMs: 10,
    });
    expect(observations.map(({ status }) => status)).toEqual(["environment-error", "observed"]);
    expect(observations[0]?.statusMessage).toMatch(/exceeded 10ms/u);
    expect(driver.browser.contexts.every(({ closed }) => closed)).toBe(true);
    expect(driver.browser.closed).toBe(true);
  });

  it("observes focus order as stable region transitions without consecutive duplicates", async () => {
    const driver = createPlaywrightBrowserDriver();
    const executablePath = await driver.managedExecutablePath();
    await driver.preflightExecutable(executablePath);
    const browser = await driver.launch({ executablePath, headless: true, timeoutMs: 5_000 });
    const scenario = intentContractV1.scenarios[0]!;
    const context = await browser.newContext(createBrowserContextOptions(scenario));
    const page = await context.newPage();
    const markup = `<!doctype html><html><body>
      <nav data-auora-node="nacre.nav"><a href="#one">One</a><a href="#two">Two</a></nav>
      <button data-auora-node="nacre.queue.toggle">Toggle</button>
      <section data-auora-node="nacre.approval"><button>Open</button><button>Approve</button></section>
    </body></html>`;
    await page.goto(`data:text/html;charset=utf-8,${encodeURIComponent(markup)}`, { timeoutMs: 5_000 });
    const snapshot = await page.observe({ computedStyleProperties: [] });
    expect(snapshot.focusSequence).toEqual(["nacre.nav", "nacre.queue.toggle", "nacre.approval"]);
    await context.close();
    await browser.close();
  }, 15_000);

  it("emits content-bound rule evidence and lets genuine mapped drift resolve to a source target", async () => {
    const scenario = intentContractV1.scenarios[0]!;
    const common = {
      schemaId: "auora.design-ci.rule" as const,
      schemaVersion: "1.0.0" as const,
      scenarioId: scenario.id,
      rationale: "The integration fixture proves real browser evidence and target provenance.",
    };
    const rules = [
      {
        ...common,
        id: "mapped-node",
        kind: "node-exists" as const,
        enforcement: "hard" as const,
        severity: "blocking" as const,
        targetNodeIds: ["hero.subject"],
        evidenceObligations: ["dom" as const, "source-map" as const],
        expected: { minimumCount: 1, maximumCount: 1 },
      },
      {
        ...common,
        id: "mapped-overflow",
        kind: "no-overflow" as const,
        enforcement: "hard" as const,
        severity: "blocking" as const,
        targetNodeIds: ["layout.root"],
        evidenceObligations: ["dom" as const, "screenshot" as const, "source-map" as const],
        expected: { axis: "x" as const, maximumOverflowPx: 0 },
      },
      {
        ...common,
        id: "mapped-prominence",
        kind: "relative-prominence" as const,
        enforcement: "soft" as const,
        severity: "medium" as const,
        targetNodeIds: ["hero.subject", "hero.reference"],
        evidenceObligations: ["computed-style" as const, "screenshot" as const, "source-map" as const],
        expected: {
          subjectNodeId: "hero.subject",
          referenceNodeId: "hero.reference",
          metric: "font-size" as const,
          comparator: "greater-than-or-equal" as const,
          ratio: 2,
        },
      },
      intentContractV1.rules.find((rule) => rule.kind === "requested-behavior")!,
    ];
    const evidenceContract = IntentContractV1Schema.parse({
      ...intentContractV1,
      protectedBehaviors: [{
        id: "mapped-design",
        description: "Mapped rules remain backed by actual browser observations.",
        ruleIds: ["mapped-node", "mapped-overflow", "mapped-prominence"],
      }],
      rules,
    });
    const provenance = (mapped: boolean) => mapped
      ? ' data-auora-source-path="source.tsx" data-auora-source-start-line="10" data-auora-source-start-column="3" data-auora-source-end-line="12" data-auora-source-end-column="9"'
      : "";
    const markup = (mapped: boolean) => `<!doctype html><html><head><style>html,body{margin:0}*{box-sizing:border-box}</style></head><body>
      <main data-auora-node="layout.root"${provenance(mapped)} style="width:100%;overflow:hidden">
        <h1 data-auora-node="hero.subject"${provenance(mapped)} style="font-size:10px">Subject</h1>
        <p data-auora-node="hero.reference"${provenance(mapped)} style="font-size:40px">Reference</p>
        <button data-auora-node="approval.queue"${provenance(mapped)}>Approve</button>
      </main></body></html>`;
    const server = createServer((request, response) => {
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      response.end(markup(request.url !== "/unmapped"));
    });
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Integration server did not expose a TCP port.");
    const runRequestedBehavior = async () => ({
      requestedBehaviorAssertions: { "approval-queue": { result: "passed" as const, summary: "The mapped integration request passed." } },
      evidenceAttestationIdsByRequestedBehaviorAssertionId: { "approval-queue": ["request-observation"] },
    });
    try {
      const observations = await probeIntentContractV1WithChromium({
        contract: evidenceContract,
        sourceDigest: evidenceContract.sourceDigest,
        url: `http://127.0.0.1:${address.port}/mapped`,
        artifactRoot: "app/auora/nacre-control-plane",
        timeoutMs: 15_000,
        runRequestedBehavior,
      });
      const observation = observations[0]!;
      expect(observation.status).toBe("observed");
      expect(observation.evidenceAttestationIdsByRuleId["mapped-overflow"]?.[0]).toMatch(/^rule-[a-f0-9]{48}$/u);
      expect(observation.evidenceAttestationIdsByRuleId["mapped-prominence"]?.[0]).toMatch(/^rule-[a-f0-9]{48}$/u);
      expect(observation.targetsByRuleId["mapped-prominence"]).toMatchObject({
        resolution: "resolved",
        nodeId: "hero.subject",
        source: { path: "app/auora/nacre-control-plane/source.tsx" },
      });
      const intentContractDigest = `sha256:${createHash("sha256").update(stableSerialize(evidenceContract)).digest("hex")}`;
      const report = evaluateIntentContractV1({
        contract: evidenceContract,
        intentContractDigest,
        runId: "mapped-browser",
        sourceDigest: evidenceContract.sourceDigest,
        startedAt: "2026-07-14T12:00:00.000Z",
        completedAt: "2026-07-14T12:00:01.000Z",
        environment: designCiEnvironment,
        probe: {
          producer: { name: "@auora/design-ci", version: "0.1.0" },
          adapter: { name: "@auora/browser", version: "0.1.0" },
          durationMs: 1_000,
        },
        observations,
        coverageEvidenceAttestationId: "coverage-evidence",
      });
      expect(report.designResults.find(({ ruleId }) => ruleId === "mapped-node")?.result).toBe("passed");
      expect(report.designResults.find(({ ruleId }) => ruleId === "mapped-overflow")?.result).toBe("passed");
      expect(report.designResults.find(({ ruleId }) => ruleId === "mapped-prominence")).toMatchObject({
        result: "drift",
        target: { resolution: "resolved", source: { path: "app/auora/nacre-control-plane/source.tsx" } },
      });

      const unmappedObservations = await probeIntentContractV1WithChromium({
        contract: evidenceContract,
        sourceDigest: evidenceContract.sourceDigest,
        url: `http://127.0.0.1:${address.port}/unmapped`,
        artifactRoot: "src/app/auora/nacre-control-plane",
        timeoutMs: 15_000,
        runRequestedBehavior,
      });
      const unmappedReport = evaluateIntentContractV1({
        contract: evidenceContract,
        intentContractDigest,
        runId: "unmapped-browser",
        sourceDigest: evidenceContract.sourceDigest,
        startedAt: "2026-07-14T12:00:00.000Z",
        completedAt: "2026-07-14T12:00:01.000Z",
        environment: designCiEnvironment,
        probe: {
          producer: { name: "@auora/design-ci", version: "0.1.0" },
          adapter: { name: "@auora/browser", version: "0.1.0" },
          durationMs: 1_000,
        },
        observations: unmappedObservations,
        coverageEvidenceAttestationId: "coverage-evidence",
      });
      expect(unmappedReport.designResults.find(({ ruleId }) => ruleId === "mapped-prominence")?.result).toBe("inconclusive");
      expect(unmappedReport.designResults.find(({ ruleId }) => ruleId === "mapped-prominence")?.target).toBeUndefined();
    } finally {
      await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  }, 45_000);

  it("observes pristine fixture DOM after the runner's final mutating assertion case", async () => {
    const evidenceContract = IntentContractV1Schema.parse(intentContractV1);
    const intentContractDigest = `sha256:${createHash("sha256").update(stableSerialize(evidenceContract)).digest("hex")}`;
    const plan = AssertionPlanV1Schema.parse({
      schemaId: "auora.design-ci.assertion-plan",
      schemaVersion: "1.0.0",
      id: "final-reset-observation",
      artifactRef: evidenceContract.artifactRef,
      sourceDigest: evidenceContract.sourceDigest,
      intentContractId: evidenceContract.id,
      intentContractDigest,
      cases: [{
        kind: "requested-behavior",
        assertionId: "approval-queue",
        scenarioId: evidenceContract.scenarios[0]!.id,
        steps: [
          { op: "expect-attribute", target: { nodeId: "approval.mutator" }, name: "data-auora-state", value: "collapsed" },
          { op: "click", target: { nodeId: "approval.mutator" } },
          { op: "expect-visible", target: { nodeId: "approval.expanded" } },
        ],
      }],
    });
    const provenance = 'data-auora-source-path="source.tsx" data-auora-source-start-line="10" data-auora-source-start-column="3" data-auora-source-end-line="12" data-auora-source-end-column="9"';
    const markup = `<!doctype html><html><body>
      <h1 data-auora-node="hero.heading" ${provenance}>Heading</h1>
      <button data-auora-node="approval.queue" ${provenance}>Queue</button>
      <button data-auora-node="approval.mutator" data-auora-state="collapsed" ${provenance}
        onclick="
          this.setAttribute('data-auora-state','expanded');
          const expanded = document.createElement('section');
          expanded.setAttribute('data-auora-node','approval.expanded');
          expanded.textContent = 'Expanded queue';
          document.body.append(expanded);
        ">Expand queue</button>
    </body></html>`;
    const server = createServer((_request, response) => {
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      response.end(markup);
    });
    await new Promise<void>((resolve, reject) => {
      server.once("error", reject);
      server.listen(0, "127.0.0.1", resolve);
    });
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Final-reset server did not expose a TCP port.");
    try {
      const observations = await probeIntentContractV1WithChromium({
        contract: evidenceContract,
        sourceDigest: evidenceContract.sourceDigest,
        url: `http://127.0.0.1:${address.port}/`,
        artifactRoot: "app/auora/nacre-control-plane",
        timeoutMs: 15_000,
        runRequestedBehavior: createAssertionPlanV1Runner({
          plan,
          sourceDigest: evidenceContract.sourceDigest,
          intentContractDigest,
          artifactRoot: "app/auora/nacre-control-plane",
        }),
      });
      const observation = observations[0]!;
      expect(observation.status).toBe("observed");
      expect(observation.requestedBehaviorAssertions["approval-queue"]?.result).toBe("passed");
      expect(observation.nodes["approval.expanded"]).toBeUndefined();
      expect(observation.sourceOrder).not.toContain("approval.expanded");
      expect(observation.nodes["approval.mutator"]).toHaveLength(1);
    } finally {
      await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
  }, 30_000);

  it("joins only canonical artifact-relative source paths beneath app and src-app roots", () => {
    expect(resolveArtifactRelativeSourcePath("app/auora/nacre-control-plane", "source.tsx")).toBe("app/auora/nacre-control-plane/source.tsx");
    expect(resolveArtifactRelativeSourcePath("src/app/auora/nacre-control-plane", "parts/queue.tsx")).toBe("src/app/auora/nacre-control-plane/parts/queue.tsx");
    for (const unsafe of ["/source.tsx", "../source.tsx", "app/auora/nacre-control-plane/source.tsx", "src/app/auora/nacre-control-plane/source.tsx", " CON/source.tsx", "parts\\queue.tsx"]) {
      expect(() => resolveArtifactRelativeSourcePath("app/auora/nacre-control-plane", unsafe)).toThrow();
    }
  });
});

import { describe, expect, it } from "vitest";
import {
  ArtifactContractSchema,
  ArtifactRefSchema,
  CandidateGateReportSchema,
  CatalogGenerationSchema,
  CompatibilityContractSchema,
  DesignBriefV2Schema,
  DesignGraphSchema,
  EffectContractSchema,
  ParameterControlSchema,
  ParameterSchema,
  ReleaseManifestV2Schema,
  formatArtifactRef,
  parseArtifactRefString,
  serializeArtifactRef,
  stableSerialize,
} from "../src/index.js";
import { artifact, candidateRelease, designBrief, designGraph, timestamp } from "./fixtures.js";

const digest = `sha256:${"a".repeat(64)}`;
const ref = { namespace: "auora", slug: "signal-field", version: "1.2.3" } as const;

describe("ArtifactRef", () => {
  it("requires an immutable exact semantic version", () => {
    expect(ArtifactRefSchema.parse(ref)).toEqual(ref);
    expect(formatArtifactRef(ref)).toBe("auora/signal-field@1.2.3");
    expect(parseArtifactRefString("auora/signal-field@1.2.3")).toEqual(ref);
    expect(ArtifactRefSchema.safeParse({ ...ref, version: "latest" }).success).toBe(false);
    expect(ArtifactRefSchema.safeParse({ ...ref, version: "^1.2.3" }).success).toBe(false);
  });

  it("serializes deterministically", () => {
    expect(serializeArtifactRef({ version: "1.2.3", slug: "signal-field", namespace: "auora" }))
      .toBe('{"namespace":"auora","slug":"signal-field","version":"1.2.3"}');
    expect(stableSerialize({ z: [2, { b: true, a: false }], a: 1 }))
      .toBe('{"a":1,"z":[2,{"a":false,"b":true}]}');
  });
});

describe("parameter contracts", () => {
  it("accepts only the nine closed control types", () => {
    const common = { id: "energy", path: "effect.energy", label: "Energy", affects: ["effect"] };
    const controls = [
      { ...common, id: "enabled", path: "effect.enabled", control: "boolean", defaultValue: true },
      { ...common, control: "number", defaultValue: 0.5, min: 0, max: 1, step: 0.1, unit: "unitless" },
      { ...common, id: "mode", path: "effect.mode", control: "enum", defaultValue: "quiet", options: [{ value: "quiet", label: "Quiet" }, { value: "active", label: "Active" }] },
      { ...common, id: "color", path: "effect.color", control: "color", defaultValue: "#ffffff", allowAlpha: false },
      { ...common, id: "size", path: "effect.size", control: "length", defaultValue: { value: 2, unit: "rem" }, min: 0, max: 10, step: 0.25, units: ["rem", "px"] },
      { ...common, id: "label", path: "content.label", control: "text", defaultValue: "Signal", minLength: 1, maxLength: 40, usage: "label" },
      { ...common, id: "seed", path: "effect.seed", control: "seed", defaultValue: "signal-1" },
      { ...common, id: "origin", path: "effect.origin", control: "point", defaultValue: { x: 0.5, y: 0.5 }, bounds: { minX: 0, maxX: 1, minY: 0, maxY: 1 }, step: 0.1 },
      { ...common, id: "fixture", path: "content.fixture", control: "fixture", defaultValue: "default", fixtures: [{ id: "default", label: "Default" }] },
    ];
    for (const control of controls) expect(ParameterControlSchema.safeParse(control).success, control.control).toBe(true);
    expect(ParameterControlSchema.safeParse({ ...common, control: "css", defaultValue: "body{}" }).success).toBe(false);
    expect(ParameterControlSchema.safeParse({ ...controls[0], script: "alert(1)" }).success).toBe(false);
  });

  it("validates preset values against their declared controls", () => {
    const contract = {
      schemaVersion: "2.0",
      controls: [{ id: "energy", path: "effect.energy", label: "Energy", affects: ["effect"], control: "number", defaultValue: 0.5, min: 0, max: 1, step: 0.1, unit: "unitless" }],
      presets: [{ id: "high", label: "High", description: "High energy preset", values: { energy: 0.9 } }],
    };
    expect(ParameterSchema.safeParse(contract).success).toBe(true);
    expect(ParameterSchema.safeParse({ ...contract, presets: [{ ...contract.presets[0], values: { energy: 2 } }] }).success).toBe(false);
  });
});

describe("provider-neutral design contracts", () => {
  it("supports collections without accepting provider-specific fields", () => {
    expect(DesignBriefV2Schema.safeParse(designBrief).success).toBe(true);
    expect(DesignBriefV2Schema.safeParse({ ...designBrief, provider: "specific-model" }).success).toBe(false);
  });

  it("validates composition and behavior graph references", () => {
    expect(DesignGraphSchema.safeParse(designGraph).success).toBe(true);
    expect(DesignGraphSchema.safeParse({ ...designGraph, composition: { ...designGraph.composition, edges: [{ from: "root", to: "missing", relation: "precedes" }] } }).success).toBe(false);
  });

  it("requires complete intent planes, unique surface tokens, acyclic composition, and reachable states", () => {
    expect(DesignGraphSchema.safeParse({ ...designGraph, intentPlanes: designGraph.intentPlanes.slice(0, 8) }).success).toBe(false);
    expect(DesignGraphSchema.safeParse({
      ...designGraph,
      surface: { ...designGraph.surface, spacing: [{ token: "foreground", valueRem: 1 }] },
    }).success).toBe(false);
    expect(DesignGraphSchema.safeParse({
      ...designGraph,
      composition: {
        nodes: [
          { ...designGraph.composition.nodes[0], parentId: "child" },
          { ...designGraph.composition.nodes[0], id: "child", parentId: "root", order: 1 },
        ],
        edges: [],
        readingOrder: ["root", "child"],
      },
    }).success).toBe(false);
    expect(DesignGraphSchema.safeParse({
      ...designGraph,
      behavior: {
        ...designGraph.behavior,
        states: [
          ...designGraph.behavior.states,
          { id: "error", kind: "error", description: "A disconnected error state.", retainedContext: [], availableActions: ["Retry"] },
        ],
      },
    }).success).toBe(false);
  });

  it("binds artifact fixtures and preview to exact source files", () => {
    expect(ArtifactContractSchema.safeParse(artifact).success).toBe(true);
    expect(ArtifactContractSchema.safeParse({ ...artifact, preview: { ...artifact.preview, entryPath: "other.tsx" } }).success).toBe(false);
  });

  it("uses closed compatibility contracts for React, CSS, and JSON", () => {
    expect(CompatibilityContractSchema.safeParse({ runtime: "css", browsers: [{ name: "chromium", minimumVersion: "120" }], styling: "css", requiredCapabilities: ["css"] }).success).toBe(true);
    expect(CompatibilityContractSchema.safeParse({ runtime: "json", schemaVersion: "1", consumers: ["agent"], requiredPackages: [] }).success).toBe(true);
    expect(CompatibilityContractSchema.safeParse({ runtime: "shader", version: "1" }).success).toBe(false);
  });
});

describe("effect contracts", () => {
  const common = {
    schemaVersion: "2.0",
    id: "signal-field",
    deterministic: true,
    semanticContent: false,
    remoteAssets: false,
    arbitraryShaders: false,
    contentSafeZone: "left",
    reducedMotion: { renderer: "css-static", description: "Preserve a deterministic static frame.", preservesInformation: true },
    lifecycle: { pauseOffscreen: true, pauseWhenHidden: true, disposesResources: true },
  };

  it("accepts only budgeted contracts for every runtime tier", () => {
    const effects = [
      { ...common, tier: 0, renderer: "css-static", fallbacks: [], budgets: { compressedKb: 4, frameLoop: false } },
      { ...common, tier: 1, renderer: "svg", fallbacks: ["css-static"], budgets: { compressedKb: 12, frameLoop: false, maxConcurrentAnimations: 2 } },
      { ...common, tier: 2, renderer: "canvas-2d", fallbacks: ["svg", "css-static"], budgets: { compressedKb: 30, targetFps: 60, minimumFps: 30, maxDpr: 2 } },
    ];
    for (const effect of effects) expect(EffectContractSchema.safeParse(effect).success, `tier ${effect.tier}`).toBe(true);
  });

  it("enforces WebGL budgets and a static terminal fallback", () => {
    const effect = { ...common, tier: 3, renderer: "webgl", fallbacks: ["canvas-2d", "svg", "css-static"], budgets: { compressedKb: 60, targetFps: 60, minimumFps: 30, maxDpr: 2, maxGpuMemoryMb: 64, lazyLoaded: true, contextLossRecovery: true } };
    expect(EffectContractSchema.safeParse(effect).success).toBe(true);
    expect(EffectContractSchema.safeParse({ ...effect, budgets: { ...effect.budgets, compressedKb: 66 } }).success).toBe(false);
    expect(EffectContractSchema.safeParse({ ...effect, fallbacks: ["canvas-2d", "svg"] }).success).toBe(false);
  });
});

describe("candidate gates and catalog generations", () => {
  it("never treats an incomplete blocking gate set as review eligible", () => {
    const report = { schemaVersion: "2.0", id: "candidate-gates", candidateRef: ref, sourceDigest: digest, gateVersion: "1.0.0", evaluatedAt: "2026-07-14T12:00:00.000Z", gates: [{ id: "a11y", status: "not-run", blocking: true, message: "Accessibility evidence has not run.", evidenceIds: [] }], overall: "incomplete", blockingGateIds: ["a11y"], recommendation: "hold", humanApprovalRequired: true };
    expect(CandidateGateReportSchema.safeParse(report).success).toBe(true);
    expect(CandidateGateReportSchema.safeParse({ ...report, recommendation: "eligible-for-human-review" }).success).toBe(false);
  });

  it("excludes candidates and unsorted references from catalog generations", () => {
    const generation = { schemaVersion: "2.0", id: "catalog-1", sequence: 1, createdAt: "2026-07-14T12:00:00.000Z", entryCount: 1, entries: [{ ref, status: "verified", manifestPath: "/r/v2/auora/signal-field/1.2.3.json", manifestDigest: digest }], aliases: [{ namespace: "auora", slug: "signal-field", channel: "stable", ref }], generationDigest: digest, signature: { algorithm: "ed25519", keyId: "release-key", value: "a".repeat(86) } };
    expect(CatalogGenerationSchema.safeParse(generation).success).toBe(true);
    expect(CatalogGenerationSchema.safeParse({ ...generation, entries: [{ ...generation.entries[0], status: "candidate" }] }).success).toBe(false);
  });
});

describe("release states", () => {
  it("accepts an evidence-incomplete candidate without promoting it", () => {
    expect(ReleaseManifestV2Schema.safeParse(candidateRelease(false)).success).toBe(true);
  });

  it("requires complete passed evidence before verified status can parse", () => {
    const partial = candidateRelease(false);
    const { status: _partialStatus, ...partialBase } = partial;
    expect(ReleaseManifestV2Schema.safeParse({ ...partialBase, status: "verified", releasedAt: timestamp, signature: { algorithm: "ed25519", keyId: "release-key", value: "a".repeat(86) } }).success).toBe(false);

    const complete = candidateRelease(true);
    const { status: _completeStatus, ...completeBase } = complete;
    expect(ReleaseManifestV2Schema.safeParse({ ...completeBase, status: "verified", releasedAt: timestamp, signature: { algorithm: "ed25519", keyId: "release-key", value: "a".repeat(86) } }).success).toBe(true);
  });

  it("binds signed Design CI profiles to exact source-copy delivery roots", () => {
    const candidate = candidateRelease(false);
    const deliveryId = "next-app-source";
    const profiledCandidate = {
      ...candidate,
      delivery: {
        ...candidate.delivery,
        variants: [...candidate.delivery.variants, { id: deliveryId, kind: "source-copy" as const, targetRoot: "app/signal-field" }],
      },
    };
    const intentSidecar = {
      bundlePath: "design-ci/next-app/intent.json",
      digest,
      bytes: 100,
      mediaType: "application/json",
      installPath: ".auora/contracts/signal-field.intent.json",
      schemaId: "auora.design-ci.intent-contract",
      id: "signal-field-intent",
      artifactRef: candidate.ref,
      sourceDigest: candidate.sourceDigest,
    } as const;
    const designCi = {
      schemaVersion: "1.0.0",
      profiles: [{
        id: "next-app",
        adapter: "next-app-router",
        appRoot: "app",
        deliveryId,
        artifactRoot: "app/signal-field",
        route: "/signal-field",
        intentContract: intentSidecar,
        assertionPlan: {
          ...intentSidecar,
          schemaId: "auora.design-ci.assertion-plan",
          id: "signal-field-assertions",
          bundlePath: "design-ci/next-app/assertions.json",
          installPath: ".auora/contracts/signal-field.assertions.json",
          intentContractId: intentSidecar.id,
          intentContractDigest: intentSidecar.digest,
        },
      }],
    } as const;
    expect(ReleaseManifestV2Schema.safeParse({ ...profiledCandidate, designCi }).success).toBe(true);
    expect(ReleaseManifestV2Schema.safeParse({ ...profiledCandidate, designCi: { ...designCi, profiles: [{ ...designCi.profiles[0], artifactRoot: "app/other" }] } }).success).toBe(false);
    expect(ReleaseManifestV2Schema.safeParse({ ...profiledCandidate, designCi: { ...designCi, profiles: [{ ...designCi.profiles[0], intentContract: { ...intentSidecar, sourceDigest: `sha256:${"b".repeat(64)}` } }] } }).success).toBe(false);
    expect(ReleaseManifestV2Schema.safeParse({ ...profiledCandidate, designCi: { ...designCi, profiles: [{ ...designCi.profiles[0], assertionPlan: { ...designCi.profiles[0].assertionPlan, intentContractDigest: `sha256:${"b".repeat(64)}` } }] } }).success).toBe(false);
    expect(ReleaseManifestV2Schema.safeParse({ ...profiledCandidate, designCi: { ...designCi, profiles: [{ ...designCi.profiles[0], assertionPlan: { ...designCi.profiles[0].assertionPlan, installPath: "app/assertions.json" } }] } }).success).toBe(false);
  });

  it("requires both signed Next app-root profiles for Design CI proof artifacts", () => {
    const candidate = candidateRelease(false);
    const proof = { ...candidate, artifact: { ...candidate.artifact, kind: "design-ci-proof" } };
    expect(ReleaseManifestV2Schema.safeParse(proof).success).toBe(false);
  });
});

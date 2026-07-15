import {
  AssertionPlanV1Schema,
  CandidateReleaseManifestV2Schema,
  IntentContractV1Schema,
  stableSerialize,
  type AssertionPlanV1,
  type CandidateReleaseManifestV2,
  type IntentContractV1,
  type ReleaseDesignCiBundleV1,
} from "../../packages/catalog-contracts/src/index.js";
import { deriveDeliveredSourceDigest, sha256Digest } from "../../packages/release-engine/src/index.js";
import { TECHNICAL_PREVIEW_CLOCK } from "./constants.js";

export type AppProfileId = "next-app" | "next-src-app";
export type DeliveryByteMap = ReadonlyMap<string, string | Uint8Array>;

export interface CandidateVariant {
  readonly candidate: CandidateReleaseManifestV2;
  readonly sourceDigest: string;
  readonly deliveryBytes: DeliveryByteMap;
  readonly sidecarBytes: Readonly<Record<AppProfileId, {
    readonly intent: string;
    readonly assertionPlan: string;
  }>>;
}

function byteView(value: string | Uint8Array): Uint8Array {
  return typeof value === "string" ? new TextEncoder().encode(value) : new Uint8Array(value);
}

function exactDeliveryBytes(candidate: CandidateReleaseManifestV2, bytes: DeliveryByteMap): void {
  const expected = candidate.delivery.files.map(({ path }) => path).sort();
  const actual = [...bytes.keys()].sort();
  if (expected.length !== actual.length || expected.some((filePath, index) => filePath !== actual[index])) {
    throw new Error("A technical-preview release variant requires exactly the complete signed delivery byte set.");
  }
}

export function variantSourceDigest(candidateInput: unknown, deliveryBytes: DeliveryByteMap): string {
  const candidate = CandidateReleaseManifestV2Schema.parse(candidateInput);
  exactDeliveryBytes(candidate, deliveryBytes);
  return deriveDeliveredSourceDigest(candidate.delivery.files.map((file) => ({
    path: file.path,
    digest: sha256Digest(byteView(deliveryBytes.get(file.path)!)),
    mediaType: file.mediaType,
    role: file.role,
  })));
}

export function rebindApprovalContract(input: {
  contract: unknown;
  sourceDigest: string;
  deliveryBytes: DeliveryByteMap;
  artifactRef?: CandidateReleaseManifestV2["ref"];
}): IntentContractV1 {
  const contract = IntentContractV1Schema.parse(input.contract);
  return IntentContractV1Schema.parse({
    ...contract,
    artifactRef: input.artifactRef ?? contract.artifactRef,
    sourceDigest: input.sourceDigest,
    fixtures: contract.fixtures.map((fixture) => {
      const sourcePath = fixture.path.split("/auora/nacre-control-plane/").at(-1);
      const bytes = sourcePath ? input.deliveryBytes.get(sourcePath) : undefined;
      if (!bytes) throw new Error(`Approval contract fixture is absent from the delivery: ${fixture.path}.`);
      return { ...fixture, digest: sha256Digest(byteView(bytes)) };
    }),
  });
}

export function rebindAssertionPlan(input: {
  plan: unknown;
  contract: IntentContractV1;
}): AssertionPlanV1 {
  const plan = AssertionPlanV1Schema.parse(input.plan);
  return AssertionPlanV1Schema.parse({
    ...plan,
    artifactRef: input.contract.artifactRef,
    sourceDigest: input.contract.sourceDigest,
    intentContractId: input.contract.id,
    intentContractDigest: sha256Digest(stableSerialize(input.contract)),
  });
}

export function createOriginalBaselineSidecars(input: {
  sourceDigest: string;
  artifactRoot: "app/auora/nacre-control-plane" | "src/app/auora/nacre-control-plane";
  artifactRef: CandidateReleaseManifestV2["ref"];
  originalFixtureDigest: string;
  profileId: AppProfileId;
}): { contract: IntentContractV1; plan: AssertionPlanV1 } {
  const scenarioId = "original-desktop";
  const protectedRuleId = "nacre-original-trace-present";
  const requestedAssertionId = "original-current-run-present";
  const contract = IntentContractV1Schema.parse({
    schemaId: "auora.design-ci.intent-contract",
    schemaVersion: "1.0.0",
    id: "nacre-original-baseline-intent",
    artifactRef: input.artifactRef,
    sourceDigest: input.sourceDigest,
    createdAt: TECHNICAL_PREVIEW_CLOCK,
    requestedChange: {
      id: "preserve-original-current-run",
      description: "Record the canonical Original run before the approval-queue request is authorized.",
      assertions: [{
        id: requestedAssertionId,
        description: "The canonical Nacre current run remains rendered before the approval-queue request.",
        scenarioId,
        evidenceObligations: ["requested-behavior-assertion", "interaction-trace"],
      }],
    },
    allowedPaths: ["fixture.ts", "source.tsx", "styles.css"].map((filePath) => `${input.artifactRoot}/${filePath}`),
    protectedBehaviors: [{
      id: "original-trace",
      description: "The canonical current-run trace remains present in the Original frame.",
      ruleIds: [protectedRuleId],
    }],
    rules: [
      {
        schemaId: "auora.design-ci.rule",
        schemaVersion: "1.0.0",
        id: protectedRuleId,
        kind: "interaction-state",
        enforcement: "hard",
        severity: "blocking",
        targetNodeIds: ["nacre.run", "nacre.trace.promotion"],
        scenarioId,
        evidenceObligations: ["interaction-trace", "dom", "source-map"],
        rationale: "The historical Original must prove the current-run trace before its contract changes.",
        expected: {
          nodeId: "nacre.trace.promotion",
          stateId: "original-present",
          assertion: "The Original run and final promotion trace stage are visible.",
        },
      },
      {
        schemaId: "auora.design-ci.rule",
        schemaVersion: "1.0.0",
        id: requestedAssertionId,
        kind: "requested-behavior",
        enforcement: "hard",
        severity: "blocking",
        targetNodeIds: ["nacre.run"],
        scenarioId,
        evidenceObligations: ["requested-behavior-assertion", "interaction-trace"],
        rationale: "The baseline request records the exact Original current-run behavior independently.",
        assertionId: requestedAssertionId,
        expected: { outcome: "passed" },
      },
    ],
    fixtures: [{
      id: "nacre-original",
      path: `${input.artifactRoot}/intent/original-fixture.json`,
      digest: input.originalFixtureDigest,
    }],
    scenarios: [{
      schemaId: "auora.design-ci.scenario",
      schemaVersion: "1.0.0",
      id: scenarioId,
      fixtureId: "nacre-original",
      viewport: { width: 1440, height: 900 },
      stateId: "awaiting-approval",
      motion: "full",
      colorScheme: "dark",
      input: "keyboard",
      network: "online",
      zoomPercent: 100,
      textScalePercent: 100,
    }],
    diffBudget: {
      maximumFiles: 3,
      maximumChangedLines: 600,
      maximumAddedLines: 500,
      maximumDeletedLines: 100,
      maximumBytes: 80_000,
    },
  });
  const plan = AssertionPlanV1Schema.parse({
    schemaId: "auora.design-ci.assertion-plan",
    schemaVersion: "1.0.0",
    id: `nacre-original-${input.profileId}-assertions`,
    artifactRef: input.artifactRef,
    sourceDigest: input.sourceDigest,
    intentContractId: contract.id,
    intentContractDigest: sha256Digest(stableSerialize(contract)),
    cases: [
      {
        kind: "interaction-state",
        ruleId: protectedRuleId,
        scenarioId,
        steps: [
          { op: "expect-visible", target: { nodeId: "nacre.run" } },
          { op: "expect-visible", target: { nodeId: "nacre.trace.promotion" } },
        ],
      },
      {
        kind: "requested-behavior",
        assertionId: requestedAssertionId,
        scenarioId,
        steps: [{ op: "expect-visible", target: { nodeId: "nacre.run" } }],
      },
    ],
  });
  return { contract, plan };
}

export function createCandidateVariant(input: {
  candidate: unknown;
  ref?: CandidateReleaseManifestV2["ref"];
  deliveryBytes: DeliveryByteMap;
  sidecars(sourceDigest: string, artifactRef: CandidateReleaseManifestV2["ref"]): Readonly<Record<AppProfileId, {
    readonly contract: IntentContractV1;
    readonly plan: AssertionPlanV1;
  }>>;
}): CandidateVariant {
  const base = CandidateReleaseManifestV2Schema.parse(input.candidate);
  const artifactRef = input.ref ?? base.ref;
  exactDeliveryBytes(base, input.deliveryBytes);
  const deliveryFiles = base.delivery.files.map((file) => {
    const bytes = byteView(input.deliveryBytes.get(file.path)!);
    return { ...file, digest: sha256Digest(bytes), bytes: bytes.byteLength };
  });
  const sourceDigest = deriveDeliveredSourceDigest(deliveryFiles);
  const sidecars = input.sidecars(sourceDigest, artifactRef);
  const sidecarBytes = Object.fromEntries(Object.entries(sidecars).map(([profileId, value]) => [profileId, {
    intent: stableSerialize(IntentContractV1Schema.parse(value.contract)),
    assertionPlan: stableSerialize(AssertionPlanV1Schema.parse(value.plan)),
  }])) as CandidateVariant["sidecarBytes"];
  const designCi: ReleaseDesignCiBundleV1 = {
    schemaVersion: "1.0.0",
    profiles: base.designCi!.profiles.map((profile) => {
      const profileId = profile.id as AppProfileId;
      const contract = sidecars[profileId].contract;
      const plan = sidecars[profileId].plan;
      const serialized = sidecarBytes[profileId];
      if (contract.sourceDigest !== sourceDigest || plan.sourceDigest !== sourceDigest) {
        throw new Error(`Sidecars for ${profileId} do not bind the exact variant source digest.`);
      }
      return {
        ...profile,
        intentContract: {
          ...profile.intentContract,
          id: contract.id,
          artifactRef,
          sourceDigest,
          digest: sha256Digest(serialized.intent),
          bytes: new TextEncoder().encode(serialized.intent).byteLength,
        },
        assertionPlan: {
          ...profile.assertionPlan,
          id: plan.id,
          artifactRef,
          sourceDigest,
          intentContractId: contract.id,
          intentContractDigest: sha256Digest(serialized.intent),
          digest: sha256Digest(serialized.assertionPlan),
          bytes: new TextEncoder().encode(serialized.assertionPlan).byteLength,
        },
      };
    }),
  };
  const digestByPath = new Map(deliveryFiles.map(({ path: filePath, digest }) => [filePath, digest]));
  const sourceFiles = base.artifact.sourceFiles.map((file) => ({
    ...file,
    digest: digestByPath.get(file.path) ?? file.digest,
  }));
  const candidate = CandidateReleaseManifestV2Schema.parse({
    ...base,
    ref: artifactRef,
    sourceDigest,
    artifact: {
      ...base.artifact,
      ref: artifactRef,
      sourceDigest,
      sourceFiles,
      fixtures: base.artifact.fixtures.map((fixture) => ({
        ...fixture,
        digest: digestByPath.get(fixture.path) ?? fixture.digest,
      })),
    },
    delivery: { ...base.delivery, sourceDigest, files: deliveryFiles },
    evidence: {
      ...base.evidence,
      artifactRef,
      sourceDigest,
      items: base.evidence.items.map((item) => ({ ...item, artifactRef, sourceDigest })),
    },
    gateReport: { ...base.gateReport, candidateRef: artifactRef, sourceDigest },
    designCi,
  });
  return { candidate, sourceDigest, deliveryBytes: input.deliveryBytes, sidecarBytes };
}

export function releaseByteResolver(variant: CandidateVariant, profileId: AppProfileId) {
  return async () => {
    const profile = variant.candidate.designCi!.profiles.find(({ id }) => id === profileId);
    if (!profile) throw new Error(`Unknown Design CI profile: ${profileId}.`);
    return [
      ...variant.candidate.delivery.files.map(({ path: filePath }) => ({ path: filePath, bytes: variant.deliveryBytes.get(filePath)! })),
      { path: profile.intentContract.bundlePath, bytes: variant.sidecarBytes[profileId].intent },
      { path: profile.assertionPlan.bundlePath, bytes: variant.sidecarBytes[profileId].assertionPlan },
    ];
  };
}

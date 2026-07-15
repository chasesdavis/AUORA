import { generateKeyPairSync, sign, type KeyObject } from "node:crypto";
import {
  REQUIRED_VERIFIED_EVIDENCE_KINDS,
  VerifiedReleaseManifestV2Schema,
  stableSerialize,
  type ArtifactRef,
  type VerifiedReleaseManifestV2,
} from "@auora/catalog-contracts";
import { VerifiedReleaseEnvelope, sha256Digest } from "@auora/release-engine";
import type { PublicationRoute } from "../src/index.js";

export const timestamp = "2026-07-14T12:00:00.000Z";
const intentPlaneKinds = ["product", "content", "visual", "interaction", "accessibility", "responsive", "motion", "performance", "originality"] as const;

const digest = (value: string) => sha256Digest(value);

export interface SignedReleaseFixture {
  release: VerifiedReleaseManifestV2;
  envelope: VerifiedReleaseEnvelope;
  publicKey: KeyObject;
}

export async function verifiedRelease({
  slug = "signal-field",
  entryContent = "shared-entry",
}: {
  slug?: string;
  entryContent?: string;
} = {}): Promise<SignedReleaseFixture> {
  const ref: ArtifactRef = { namespace: "auora", slug, version: "1.0.0" };
  const sourceDigest = digest(`source:${slug}:${entryContent}`);
  const entryDigest = digest(entryContent);
  const fixtureDigest = digest("shared-fixture");
  const promptDigest = digest(`prompt:${slug}`);
  const evidence = REQUIRED_VERIFIED_EVIDENCE_KINDS.map((kind) => ({
    id: kind,
    kind,
    artifactRef: ref,
    sourceDigest,
    evidenceDigest: digest(`evidence:${kind}:${slug}`),
    outcome: "passed" as const,
    summary: `${kind} evidence passed the verified release contract.`,
    producedAt: timestamp,
    producer: { name: "AUORA test harness", version: "1.0.0" },
    environment: {},
  }));

  const unsignedRelease = {
    schemaVersion: "2.0",
    ref,
    sourceDigest,
    createdAt: timestamp,
    status: "verified",
    releasedAt: timestamp,
    artifact: {
      schemaVersion: "2.0",
      ref,
      family: "components",
      kind: "action-control",
      platform: "react",
      title: `Signal Field ${slug}`,
      description: "A verified exact-source specimen for the public registry bridge.",
      tags: ["exact-source", "responsive"],
      designGraphId: "signal-design",
      sourceDigest,
      sourceFiles: [
        { path: "source.tsx", digest: entryDigest, mediaType: "text/typescript-jsx", role: "entry" },
        { path: "fixture.ts", digest: fixtureDigest, mediaType: "text/typescript", role: "fixture" },
        { path: "prompt.md", digest: promptDigest, mediaType: "text/markdown", role: "docs" },
      ],
      entryPath: "source.tsx",
      exportName: "SignalField",
      properties: [{ name: "energy", kind: "number", required: false, description: "Controls the bounded response energy." }],
      parameters: {
        schemaVersion: "2.0",
        controls: [{ id: "energy", path: "effect.energy", label: "Energy", affects: ["effect"], control: "number", defaultValue: 0.5, min: 0, max: 1, step: 0.1, unit: "unitless" }],
        presets: [{ id: "quiet", label: "Quiet", description: "A restrained response preset.", values: { energy: 0.25 } }],
      },
      fixtures: [{ id: "default", title: "Default", description: "Default source-bound fixture.", path: "fixture.ts", digest: fixtureDigest }],
      supportedStates: ["default", "focus"],
      anatomy: { root: "SignalField", parts: ["Content layer"] },
      preview: { exactSource: true, entryPath: "source.tsx", defaultFixtureId: "default" },
    },
    design: {
      schemaVersion: "2.0",
      id: "signal-design",
      briefId: "signal-brief",
      deterministicSeed: "signal-seed",
      intentPlanes: intentPlaneKinds.map((kind, index) => ({
        id: kind,
        kind,
        priority: 100 - index,
        intent: `${kind} decisions remain explicit in the public release graph.`,
        rationale: `The ${kind} plane must remain inspectable through publication.`,
        acceptance: [`The ${kind} intent has a digest-bound acceptance result.`],
      })),
      composition: {
        nodes: [{ id: "root", role: "specimen", order: 0, layout: { mode: "flow", container: "bounded specimen surface" }, responsiveBehavior: "Preserve reading order at every supported width." }],
        edges: [],
        readingOrder: ["root"],
      },
      behavior: {
        initialStateId: "default",
        states: [{ id: "default", kind: "default", description: "The inspectable specimen is available.", retainedContext: [], availableActions: ["Inspect source"] }],
        transitions: [],
      },
      surface: {
        colors: [{ token: "foreground", value: "#ffffff", role: "Primary readable foreground" }],
        typography: [{ token: "body", familyRole: "body", scale: "Fluid readable text scale" }],
        spacing: [{ token: "space-1", valueRem: 1 }],
        radii: [],
        material: "Opaque neutral surface",
        contrastRules: ["Maintain WCAG AA text contrast."],
      },
      accessibilityRequirements: ["Keep every action keyboard operable."],
      responsiveRequirements: ["Preserve content without horizontal overflow."],
      performanceRequirements: ["Avoid unnecessary work outside the viewport."],
      originalityHooks: ["Bind every visible preview to its source digest.", "Expose evidence without copying a reference catalog."],
      acceptanceCriteria: ["The source compiles in a clean consumer.", "The preview uses the entry source.", "Release evidence remains digest bound."],
    },
    prompt: { path: "prompt.md", digest: promptDigest, compilerVersion: "1.0.0" },
    delivery: {
      schemaVersion: "2.0",
      sourceDigest,
      files: [
        { path: "source.tsx", digest: entryDigest, bytes: 256, mediaType: "text/typescript-jsx", role: "entry" },
        { path: "fixture.ts", digest: fixtureDigest, bytes: 128, mediaType: "text/typescript", role: "fixture" },
      ],
      variants: [{ id: "source-copy", kind: "source-copy", targetRoot: "components/auora" }],
    },
    compatibility: {
      runtime: "react",
      react: { supported: "^18.3.0 || ^19.0.0", tested: ["18.3.1", "19.2.0"] },
      typescript: { supported: ">=5.7.0 <6.0.0", tested: ["5.9.3"] },
      next: { supported: ">=15.0.0 <17.0.0", tested: ["16.2.10"] },
      node: ">=22.0.0",
      browsers: [{ name: "chromium", minimumVersion: "120" }],
      rendering: { ssr: "supported", hydration: "supported", clientBoundary: true },
      styling: "css-modules",
      requiredPackages: [],
      requiredCapabilities: ["css"],
    },
    evidence: {
      schemaVersion: "2.0",
      id: `evidence-${slug}`,
      artifactRef: ref,
      sourceDigest,
      createdAt: timestamp,
      complete: true,
      items: evidence,
    },
    gateReport: {
      schemaVersion: "2.0",
      id: `gates-${slug}`,
      candidateRef: ref,
      sourceDigest,
      gateVersion: "1.0.0",
      evaluatedAt: timestamp,
      gates: [{ id: "contract", status: "passed", blocking: true, message: "The verified release contract passed validation.", evidenceIds: ["schema"] }],
      overall: "passed",
      blockingGateIds: [],
      recommendation: "eligible-for-human-review",
      humanApprovalRequired: true,
    },
    license: { spdx: "Apache-2.0", copyrightHolder: "AUORA contributors", sourceOwned: true, assetRightsComplete: true },
    changelog: ["Initial verified registry bridge fixture."],
  };
  const keys = generateKeyPairSync("ed25519");
  const release = VerifiedReleaseManifestV2Schema.parse({
    ...unsignedRelease,
    signature: {
      algorithm: "ed25519",
      keyId: `release-key-${slug}`,
      value: sign(null, Buffer.from(stableSerialize(unsignedRelease)), keys.privateKey).toString("base64url"),
    },
  });
  const envelope = await VerifiedReleaseEnvelope.verify(
    release,
    (keyId) => keyId === `release-key-${slug}` ? keys.publicKey : undefined,
  );
  return { release, envelope, publicKey: keys.publicKey };
}

function digestPath(checksum: string, fileName: string): string {
  return `/content/${checksum.slice("sha256:".length)}/${fileName}`;
}

export function publicationRoute(
  release: VerifiedReleaseManifestV2,
  { entryTarget = "components/auora/signal-field.tsx", channel = "stable" as "stable" | null } = {},
): PublicationRoute {
  const manifestChecksum = digest(stableSerialize(release));
  const parameterChecksum = digest(stableSerialize(release.artifact.parameters));
  return {
    manifestDownload: digestPath(manifestChecksum, "manifest.json"),
    exportName: release.artifact.exportName ?? null,
    channel,
    files: release.delivery.files.map((file) => ({
      source: file.path,
      target: file.role === "entry" ? entryTarget : "components/auora/signal-field.fixture.ts",
      download: digestPath(file.digest, file.path.replaceAll("/", "-")),
    })),
    parameters: {
      target: "components/auora/signal-field.parameters.json",
      download: digestPath(parameterChecksum, "parameters.json"),
    },
    evidence: release.evidence.items.map((item) => ({
      id: item.id,
      download: digestPath(item.evidenceDigest, `${item.id}.json`),
    })),
  };
}

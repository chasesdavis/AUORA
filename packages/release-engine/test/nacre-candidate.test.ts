import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdtemp } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import {
  AssertionPlanV1Schema,
  CandidateReleaseManifestV2Schema,
  IntentContractV1Schema,
  ReleaseManifestV2Schema,
  missingVerifiedEvidenceKinds,
  stableSerialize,
} from "@auora/catalog-contracts";
import { nacreControlPlaneParameters } from "../../artifacts-react/src/templates/nacre-control-plane/parameters.js";
import {
  NACRE_CANDIDATE_INPUTS,
  NACRE_CANDIDATE_OUTPUT_PATHS,
  buildNacreCandidate,
  validateNacreCandidate,
  writeNacreCandidate,
} from "../src/nacre-candidate.js";
import { sha256Digest } from "../src/digest.js";

const platformRoot = fileURLToPath(new URL("../../..", import.meta.url));

async function isolatedNacreRoot(): Promise<string> {
  const root = await mkdtemp(path.join(tmpdir(), "auora-nacre-candidate-"));
  for (const { repoPath } of NACRE_CANDIDATE_INPUTS) {
    const target = path.join(root, repoPath);
    await mkdir(path.dirname(target), { recursive: true });
    await copyFile(path.join(platformRoot, repoPath), target);
  }
  return root;
}

describe("deterministic Nacre candidate packaging", () => {
  it("keeps the generated candidate schema-valid, incomplete, unsigned, and unaliased", async () => {
    const build = await validateNacreCandidate(platformRoot, nacreControlPlaneParameters);
    expect(CandidateReleaseManifestV2Schema.safeParse(build.candidateManifest).success).toBe(true);
    expect(IntentContractV1Schema.safeParse(build.intentContract).success).toBe(true);
    expect(AssertionPlanV1Schema.safeParse(build.assertionPlans["next-app"]).success).toBe(true);
    expect(AssertionPlanV1Schema.safeParse(build.assertionPlans["next-src-app"]).success).toBe(true);
    expect(build.candidateManifest.status).toBe("candidate");
    expect(build.candidateManifest.evidence.complete).toBe(false);
    expect(build.candidateManifest.gateReport).toMatchObject({ overall: "incomplete", recommendation: "hold", humanApprovalRequired: true });
    expect(build.candidateManifest.gateReport.gates.filter(({ status }) => status === "not-run").length).toBeGreaterThan(0);
    expect(missingVerifiedEvidenceKinds(build.candidateManifest.evidence)).toContain("human-approval");
    expect("signature" in build.candidateManifest).toBe(false);
    expect("releasedAt" in build.candidateManifest).toBe(false);
    expect(JSON.stringify(build)).not.toContain('"stable"');
    expect(build.sourceBundle.publishable).toBe(false);
  });

  it("binds the manifest and Design CI contract to the exact immutable origin source", async () => {
    const build = await buildNacreCandidate(platformRoot, nacreControlPlaneParameters);
    expect(build.candidateManifest.sourceDigest).toBe(build.sourceBundle.originSourceDigest);
    expect(build.candidateManifest.artifact.sourceDigest).toBe(build.sourceBundle.originSourceDigest);
    expect(build.candidateManifest.delivery.sourceDigest).toBe(build.sourceBundle.originSourceDigest);
    expect(build.intentContract.sourceDigest).toBe(build.sourceBundle.originSourceDigest);
    expect(build.intentContracts["next-app"].allowedPaths).toEqual([
      "app/auora/nacre-control-plane/fixture.ts",
      "app/auora/nacre-control-plane/source.tsx",
      "app/auora/nacre-control-plane/styles.css",
    ]);
    expect(build.intentContracts["next-src-app"].allowedPaths).toEqual([
      "src/app/auora/nacre-control-plane/fixture.ts",
      "src/app/auora/nacre-control-plane/source.tsx",
      "src/app/auora/nacre-control-plane/styles.css",
    ]);
    expect(build.intentContract.requestedChange.assertions).toHaveLength(6);
    const requestedRuleIds = new Set(build.intentContract.rules.filter(({ kind }) => kind === "requested-behavior").map(({ id }) => id));
    expect(requestedRuleIds.size).toBe(6);
    expect(build.intentContract.protectedBehaviors.flatMap(({ ruleIds }) => ruleIds).some((id) => requestedRuleIds.has(id))).toBe(false);
    expect(build.sourceBundle.excludedGeneratedBindings).toContain(NACRE_CANDIDATE_OUTPUT_PATHS.intentContract);
    expect(build.sourceBundle.sourceFiles.some(({ path }) => path === "intent/intent-contract.json")).toBe(false);
  });

  it("signs exact app-root profiles and complete closed assertion coverage into the candidate", async () => {
    const build = await buildNacreCandidate(platformRoot, nacreControlPlaneParameters);
    expect(ReleaseManifestV2Schema.safeParse(build.candidateManifest).success).toBe(true);
    const profiles = build.candidateManifest.designCi?.profiles ?? [];
    expect(profiles.map(({ id, appRoot, deliveryId, artifactRoot, route }) => ({ id, appRoot, deliveryId, artifactRoot, route }))).toEqual([
      { id: "next-app", appRoot: "app", deliveryId: "next-app-source", artifactRoot: "app/auora/nacre-control-plane", route: "/auora/nacre-control-plane" },
      { id: "next-src-app", appRoot: "src/app", deliveryId: "next-src-app-source", artifactRoot: "src/app/auora/nacre-control-plane", route: "/auora/nacre-control-plane" },
    ]);
    expect(profiles.map(({ assertionPlan }) => assertionPlan.installPath)).toEqual([
      ".auora/contracts/nacre-control-plane.assertion-plan.json",
      ".auora/contracts/nacre-control-plane.assertion-plan.json",
    ]);
    expect(build.candidateManifest.delivery.variants).toEqual([
      { id: "next-app-source", kind: "source-copy", targetRoot: "app/auora/nacre-control-plane" },
      { id: "next-src-app-source", kind: "source-copy", targetRoot: "src/app/auora/nacre-control-plane" },
    ]);
    for (const profile of profiles) {
      const intent = build.intentContracts[profile.id as "next-app" | "next-src-app"];
      const plan = build.assertionPlans[profile.id as "next-app" | "next-src-app"];
      const intentBytes = build.serializedFiles[profile.id === "next-app" ? NACRE_CANDIDATE_OUTPUT_PATHS.intentContract : NACRE_CANDIDATE_OUTPUT_PATHS.srcAppIntentContract];
      const planBytes = build.serializedFiles[profile.id === "next-app" ? NACRE_CANDIDATE_OUTPUT_PATHS.assertionPlan : NACRE_CANDIDATE_OUTPUT_PATHS.srcAppAssertionPlan];
      if (!intentBytes || !planBytes) throw new Error(`Missing generated Design CI sidecars for ${profile.id}.`);
      expect(profile.intentContract).toMatchObject({ digest: sha256Digest(intentBytes), bytes: new TextEncoder().encode(intentBytes).byteLength, id: intent.id, artifactRef: build.candidateManifest.ref, sourceDigest: build.candidateManifest.sourceDigest });
      expect(profile.assertionPlan).toMatchObject({ digest: sha256Digest(planBytes), bytes: new TextEncoder().encode(planBytes).byteLength, id: plan.id, intentContractId: intent.id, intentContractDigest: sha256Digest(stableSerialize(intent)), artifactRef: build.candidateManifest.ref, sourceDigest: build.candidateManifest.sourceDigest });
      const requestedIds = intent.requestedChange.assertions.map(({ id }) => id).sort();
      const plannedRequestedIds = plan.cases.flatMap((item) => item.kind === "requested-behavior" ? [item.assertionId] : []).sort();
      const interactionIds = intent.rules.flatMap((rule) => rule.kind === "interaction-state" ? [rule.id] : []).sort();
      const plannedInteractionIds = plan.cases.flatMap((item) => item.kind === "interaction-state" ? [item.ruleId] : []).sort();
      expect(plannedRequestedIds).toEqual(requestedIds);
      expect(plannedInteractionIds).toEqual(interactionIds);
    }
    const { designCi: _designCi, ...unsignedSidecarRelease } = build.candidateManifest;
    expect(ReleaseManifestV2Schema.safeParse(unsignedSidecarRelease).success).toBe(false);
  });

  it("keeps full provenance while deriving the authoritative digest from delivery records only", async () => {
    const build = await buildNacreCandidate(platformRoot, nacreControlPlaneParameters);
    expect(build.candidateManifest.artifact.sourceFiles.some(({ path, role }) => path === "docs/proof-fixtures.md" && role === "docs")).toBe(true);
    expect(build.candidateManifest.artifact.sourceFiles.filter(({ role }) => role === "test").map(({ path }) => path).sort()).toEqual([
      "proof/drift/intentional-drift.test.tsx",
      "proof/original/reconstruct.test.ts",
      "proof/original/reconstruct.ts",
    ]);
    expect(build.candidateManifest.delivery.files.some(({ path }) => path === "docs/proof-fixtures.md")).toBe(false);
    expect(build.candidateManifest.delivery.files.some(({ path }) => path.startsWith("proof/"))).toBe(false);
    expect(build.candidateManifest.delivery.files.some(({ path }) => path === "intent/original-proof-snapshot.json")).toBe(false);
    expect(build.sourceBundle.provenanceDigest).toBe(sha256Digest(stableSerialize(build.candidateManifest.artifact.sourceFiles)));
    const currentDigestRecords = build.candidateManifest.delivery.files.map(({ path: filePath, digest, mediaType, role }) => ({ path: filePath, digest, mediaType, role }));
    expect(sha256Digest(stableSerialize(currentDigestRecords))).toBe(build.candidateManifest.sourceDigest);
  });

  it("is byte-deterministic and detects stale output after any canonical source change", async () => {
    const root = await isolatedNacreRoot();
    const first = await writeNacreCandidate(root, nacreControlPlaneParameters);
    const second = await buildNacreCandidate(root, nacreControlPlaneParameters);
    expect(second.serializedFiles).toEqual(first.serializedFiles);
    await expect(validateNacreCandidate(root, nacreControlPlaneParameters)).resolves.toMatchObject({
      sourceBundle: { originSourceDigest: first.sourceBundle.originSourceDigest },
    });

    const proofPath = path.join(root, "docs/nacre/proof-fixtures.md");
    const proof = await readFile(proofPath, "utf8");
    await writeFile(proofPath, `${proof}\nProvenance-only clarification.\n`, "utf8");
    const proofChanged = await buildNacreCandidate(root, nacreControlPlaneParameters);
    expect(proofChanged.sourceBundle.originSourceDigest).toBe(first.sourceBundle.originSourceDigest);
    expect(proofChanged.sourceBundle.provenanceDigest).not.toBe(first.sourceBundle.provenanceDigest);
    expect(proofChanged.sourceBundle.candidateManifestDigest).not.toBe(first.sourceBundle.candidateManifestDigest);

    const sourcePath = path.join(root, "packages/artifacts-react/src/templates/nacre-control-plane/source.tsx");
    const source = await readFile(sourcePath, "utf8");
    await writeFile(sourcePath, `${source}\n`, "utf8");
    const changed = await buildNacreCandidate(root, nacreControlPlaneParameters);
    expect(changed.sourceBundle.originSourceDigest).not.toBe(first.sourceBundle.originSourceDigest);
    await expect(validateNacreCandidate(root, nacreControlPlaneParameters)).rejects.toThrow("output is stale");
  });

  it("records only mechanically proven evidence as passed", async () => {
    const { candidateManifest } = await buildNacreCandidate(platformRoot, nacreControlPlaneParameters);
    expect(candidateManifest.evidence.items.map(({ kind }) => kind).sort()).toEqual(["exact-source", "schema"]);
    expect(candidateManifest.gateReport.gates.filter(({ status }) => status === "passed").map(({ id }) => id).sort()).toEqual(["exact-source", "schema"]);
    for (const gate of candidateManifest.gateReport.gates.filter(({ status }) => status === "not-run")) expect(gate.evidenceIds).toEqual([]);
  });
});

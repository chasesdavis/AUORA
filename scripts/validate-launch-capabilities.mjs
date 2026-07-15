#!/usr/bin/env node

import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const manifestPath = new URL("data/launch/v0.1-capabilities.json", root);
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const candidatePath = new URL("packages/artifacts-react/src/templates/nacre-control-plane/release/candidate-manifest.json", root);
const candidate = JSON.parse(await readFile(candidatePath, "utf8"));

function assert(condition, message) {
  if (!condition) throw new Error(`Launch capability manifest: ${message}`);
}

const allowedRoutes = new Set(["/", "/library", "/library/nacre-control-plane", "/framework", "/docs"]);
const requiredCommands = ["init", "browser install", "add", "check", "explain", "apply"];
const mutatingCommands = new Set(["add", "apply"]);
const verificationByCommand = new Map(requiredCommands.map((command) => [
  command,
  command === "browser install" ? "packed-command-discovery" : "packed-consumer-journey",
]));
const forbiddenSurfaces = new Set(["sdk", "http-api", "mcp", "studio", "pricing", "commerce"]);
const expectedDriftRuleIds = [
  "nacre-viewport-no-page-overflow",
  "nacre-keyboard-dom-visual-order",
  "nacre-trace-continuity",
  "nacre-composition-primary-focal-planes",
  "nacre-hero-initial-viewport",
];
const expectedPackages = new Map([
  ["@auora/cli", "supported-interface"],
  ["@auora/catalog-contracts", "unsupported-transitive-implementation"],
  ["@auora/design-ci", "unsupported-transitive-implementation"],
  ["@auora/release-engine", "unsupported-transitive-implementation"],
]);

assert(manifest.schemaVersion === "auora.launch-capabilities/1.1.0", "unsupported schema version");
assert(manifest.release?.status === "candidate", "v0.1 must remain a candidate until protected publication");
assert(manifest.release?.reviewState === "hold", "the unsigned Nacre candidate must remain on hold");
assert(manifest.release?.artifact === "auora/nacre-control-plane@1.0.0", "the v0.1 artifact must be the exact Nacre candidate");
assert(manifest.release?.releaseEvidenceComplete === false, "local preview proof is not complete release evidence");
assert(manifest.release?.humanApproved === false, "no named human approval has been recorded");
assert(manifest.release?.signed === false, "the candidate has no public release signature");
assert(manifest.release?.stableAliasAvailable === false, "the candidate must not expose a stable alias");
assert(
  JSON.stringify(manifest.release?.publicLifecycleDefinitions) === JSON.stringify(["Released", "Lab"]),
  "public lifecycle definitions must contain only Released and Lab",
);
assert(candidate.status === "candidate", "generated Nacre metadata must remain candidate-only");
assert(
  `${candidate.ref?.namespace}/${candidate.ref?.slug}@${candidate.ref?.version}` === manifest.release.artifact,
  "launch manifest and generated Nacre candidate ref diverged",
);
assert(candidate.evidence?.complete === false, "generated Nacre release evidence must remain incomplete");
assert(candidate.signature === undefined && candidate.approval === undefined, "generated Nacre candidate must not contain release authority");

const packages = new Map((manifest.packageTopology?.packages ?? []).map((entry) => [entry.name, entry]));
assert(manifest.packageTopology?.publishablePackageCount === 4, "exactly four packages may enter the packed distribution closure");
assert(manifest.packageTopology?.supportedInterface === "@auora/cli", "the CLI must remain the sole supported product interface");
assert(packages.size === expectedPackages.size, "packed package set is incomplete or expanded");
for (const [name, role] of expectedPackages) {
  const entry = packages.get(name);
  assert(entry, `missing ${name} from the packed package topology`);
  assert(entry.role === role, `${name} has an invalid support role`);
  assert(entry.packedTechnicalPreviewVerified === true, `${name} must be exercised from its packed archive in the technical preview`);
  assert(entry.publicRegistryAvailable === false, `${name} is not available from a public registry`);
}

assert(manifest.technicalPreview?.scope === "technical-preview-test-only", "preview scope must remain test-only");
assert(manifest.technicalPreview?.verified === true, "the committed technical preview must be verified");
assert(manifest.technicalPreview?.publicReleaseClaim === false, "technical preview evidence must not imply a public release");
assert(manifest.technicalPreview?.generatorCommand === "pnpm consumer:preview", "preview generator command drifted");
assert(manifest.technicalPreview?.validationCommand === "pnpm consumer:preview:validate", "preview validation command drifted");
assert(manifest.technicalPreview?.evidencePointer === "data/evidence/nacre/technical-preview.json", "canonical evidence pointer drifted");

const pointer = JSON.parse(await readFile(new URL(manifest.technicalPreview.evidencePointer, root), "utf8"));
assert(pointer.schemaVersion === "auora.technical-preview-pointer/1.0.0", "technical preview pointer schema drifted");
assert(pointer.scope === manifest.technicalPreview.scope, "technical preview pointer crossed its declared scope");
assert(pointer.publicReleaseClaim === false, "technical preview pointer makes a public release claim");
assert(pointer.source?.ref === "auora/nacre-control-plane@1.1.0", "technical preview pointer must bind the harness-only requested frame");
assert(/^sha256:[a-f0-9]{64}$/u.test(pointer.source?.digest ?? ""), "technical preview pointer has no valid source digest");
assert(pointer.source.digest === candidate.sourceDigest, "technical preview proof does not bind the current generated Nacre source digest");
assert(/^sha256:[a-f0-9]{64}$/u.test(pointer.proof?.bundleDigest ?? ""), "technical preview pointer has no valid proof digest");
const expectedProofDirectory = `runs/technical-preview/consumer/${pointer.proof.bundleDigest.slice("sha256:".length)}`;
assert(pointer.proof?.relativeDirectory === expectedProofDirectory, "technical preview pointer is not content-addressed below the proof root");
assert(pointer.proof?.integrityPath === `${expectedProofDirectory}/integrity.json`, "technical preview pointer has an invalid integrity path");
assert(JSON.stringify(pointer.gates?.exactDriftRuleIds) === JSON.stringify(expectedDriftRuleIds), "technical preview pointer does not declare the exact five drift rules");
assert(pointer.gates?.requestedBehaviorPassCount === 6, "technical preview pointer must record all six requested behaviors");
assert(pointer.gates?.repairedResult === "passed" && pointer.gates?.independentResult === "passed", "technical preview repair and independent recheck must pass");
assert(pointer.gates?.rollbackStatus === "rolled-back", "technical preview must include a successful rollback drill");
assert(pointer.gates?.acceptedRepairStatus === "accepted" && pointer.gates?.requestedBehaviorSurvival === "preserved", "technical preview must preserve requested behavior through the accepted repair");
const pointerLinks = [
  pointer.frames?.original?.report,
  pointer.frames?.original?.screenshot,
  pointer.frames?.transition?.attestation,
  pointer.frames?.drift?.report,
  pointer.frames?.drift?.screenshot,
  pointer.frames?.rollback?.record,
  pointer.frames?.repaired?.report,
  pointer.frames?.repaired?.screenshot,
  pointer.frames?.independent?.report,
  pointer.timings?.path,
];
assert(pointerLinks.every((link) => typeof link === "string" && link.startsWith(`${expectedProofDirectory}/`)), "technical preview pointer contains a non-proof link");
assert(Number.isInteger(pointer.timings?.totalMs) && pointer.timings.totalMs > 0, "technical preview pointer has no measured duration");

assert(Array.isArray(manifest.productRoutes) && manifest.productRoutes.length === allowedRoutes.size, "product route set is incomplete or expanded");
assert(manifest.productRoutes.every((route) => allowedRoutes.has(route)), "product route set exposes a deferred surface");

const commands = new Map((manifest.commands ?? []).map((entry) => [entry.command, entry]));
assert(commands.size === requiredCommands.length, "CLI command set is incomplete or expanded");
for (const command of requiredCommands) {
  const entry = commands.get(command);
  assert(entry, `missing ${command} command`);
  assert(entry.mutatesConsumerSource === mutatingCommands.has(command), `${command} has an invalid mutation boundary`);
  assert(entry.implemented === true, `${command} must be implemented`);
  assert(entry.technicalPreviewVerified === true, `${command} must be exercised in the local packed technical preview`);
  assert(entry.technicalPreviewVerification === verificationByCommand.get(command), `${command} has an invalid technical-preview verification scope`);
  assert(entry.publicAvailable === false, `${command} cannot be represented as publicly available before registry publication`);
}

for (const surface of forbiddenSurfaces) {
  assert(manifest.deferredPublicSurfaces?.includes(surface), `${surface} must remain explicitly deferred`);
}

assert(manifest.claimPolicy?.allowProductionReady === false, "production-ready claims remain blocked");
assert(manifest.claimPolicy?.allowSelfImproving === false, "self-improving claims remain blocked without measured research");
assert(manifest.claimPolicy?.allowReleasedArtifact === false, "Released claims remain blocked before protected publication");
assert(manifest.claimPolicy?.allowPublicRegistryInstall === false, "public registry install claims remain blocked");
assert(manifest.claimPolicy?.requiredLifecycleForInstallClaim === "Released", "public install claims require the Released lifecycle");

process.stdout.write(`${JSON.stringify({
  status: "passed",
  schemaVersion: manifest.schemaVersion,
  releaseStatus: manifest.release.status,
  technicalPreview: manifest.technicalPreview.verified,
  packages: packages.size,
  supportedInterfaces: 1,
  routes: manifest.productRoutes.length,
  commands: commands.size,
  publicCommands: [...commands.values()].filter(({ publicAvailable }) => publicAvailable).length,
  deferred: manifest.deferredPublicSurfaces.length,
  releaseGates: manifest.releaseGateIds.length,
})}\n`);

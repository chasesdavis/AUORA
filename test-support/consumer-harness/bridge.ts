import { writeFile } from "node:fs/promises";
import path from "node:path";
import type { EphemeralTechnicalPreviewTrust } from "./ephemeral-trust.js";
import type { CandidateVariant, AppProfileId } from "./release-variant.js";
import { prettyJson } from "./canonical.js";

export interface ConsumerTrustPayload {
  readonly scope: "technical-preview-test-only";
  readonly publicReleaseClaim: false;
  readonly release: EphemeralTechnicalPreviewTrust["release"];
  readonly catalog: EphemeralTechnicalPreviewTrust["catalog"];
  readonly publicKeys: EphemeralTechnicalPreviewTrust["publicKeys"];
  readonly lockContext: {
    readonly catalogGeneration: { readonly id: string; readonly digest: string };
    readonly versions: {
      readonly cli: "0.1.0";
      readonly contracts: "0.1.0";
      readonly evaluator: "0.1.0";
      readonly adapter: "0.1.0";
      readonly browser: "0.1.0";
      readonly browserRevision: "playwright-1.61.1-managed-chromium";
    };
  };
  readonly profileId: AppProfileId;
  readonly files: readonly { readonly path: string; readonly base64: string }[];
}

export function technicalPreviewPayload(input: {
  trust: EphemeralTechnicalPreviewTrust;
  variant: CandidateVariant;
  profileId: AppProfileId;
}): ConsumerTrustPayload {
  const profile = input.variant.candidate.designCi!.profiles.find(({ id }) => id === input.profileId)!;
  const files = [
    ...input.variant.candidate.delivery.files.map(({ path: filePath }) => ({
      path: filePath,
      bytes: input.variant.deliveryBytes.get(filePath)!,
    })),
    { path: profile.intentContract.bundlePath, bytes: input.variant.sidecarBytes[input.profileId].intent },
    { path: profile.assertionPlan.bundlePath, bytes: input.variant.sidecarBytes[input.profileId].assertionPlan },
  ].map(({ path: filePath, bytes }) => ({
    path: filePath,
    base64: Buffer.from(typeof bytes === "string" ? bytes : bytes).toString("base64"),
  }));
  return {
    scope: "technical-preview-test-only",
    publicReleaseClaim: false,
    release: input.trust.release,
    catalog: input.trust.catalog,
    publicKeys: input.trust.publicKeys,
    lockContext: {
      catalogGeneration: { id: input.trust.catalog.id, digest: input.trust.catalog.generationDigest },
      versions: {
        cli: "0.1.0",
        contracts: "0.1.0",
        evaluator: "0.1.0",
        adapter: "0.1.0",
        browser: "0.1.0",
        browserRevision: "playwright-1.61.1-managed-chromium",
      },
    },
    profileId: input.profileId,
    files,
  };
}

export async function writeConsumerTrustPayload(root: string, relativePath: string, payload: ConsumerTrustPayload): Promise<void> {
  await writeFile(path.join(root, relativePath), prettyJson(payload), { encoding: "utf8", mode: 0o600 });
}

export const CONSUMER_BRIDGE_SOURCE = String.raw`import { createPublicKey } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  defaultPublicExecutionServices,
  defaultPublicRuntimeServices,
  executePublicCommand,
  runPublicCli,
} from "@auora/cli";
import { VerifiedCatalogSnapshot, VerifiedReleaseEnvelope } from "@auora/release-engine";
import { commitFileTransaction, prepareFileTransaction } from "@auora/design-ci";

const [operation, payloadPath, ...argv] = process.argv.slice(2);
const root = process.cwd();
const stdout = (value) => process.stdout.write(value);
const stderr = (value) => process.stderr.write(value);

if (operation === "agent-edit") {
  const payload = JSON.parse(await readFile(path.resolve(root, payloadPath), "utf8"));
  if (payload.scope !== "technical-preview-test-only" || payload.publicReleaseClaim !== false) throw new Error("Agent edit payload crossed the preview boundary.");
  const plan = await prepareFileTransaction({
    id: payload.transactionId,
    root,
    mutations: payload.mutations.map((mutation) => ({
      path: mutation.path,
      bytes: Buffer.from(mutation.base64, "base64"),
      expectedPreimage: mutation.expectedPreimage,
    })),
  });
  const result = await commitFileTransaction(plan);
  stdout(JSON.stringify({ ok: true, operation, result }, null, 2) + "\n");
  process.exitCode = 0;
} else if (operation === "trusted-cli") {
  const payload = JSON.parse(await readFile(path.resolve(root, payloadPath), "utf8"));
  if (payload.scope !== "technical-preview-test-only" || payload.publicReleaseClaim !== false) throw new Error("Trust payload crossed the preview boundary.");
  const resolvePublicKey = (keyId) => payload.publicKeys[keyId] ? createPublicKey(payload.publicKeys[keyId]) : undefined;
  await VerifiedCatalogSnapshot.verify({ generation: payload.catalog, manifests: [payload.release], resolvePublicKey });
  const envelope = await VerifiedReleaseEnvelope.verify(payload.release, resolvePublicKey);
  const byPath = new Map(payload.files.map((file) => [file.path, Buffer.from(file.base64, "base64")]));
  const services = {
    ...defaultPublicExecutionServices,
    async resolveTrustedRelease(reference) {
      const exact = envelope.manifest.ref.namespace + "/" + envelope.manifest.ref.slug + "@" + envelope.manifest.ref.version;
      if (reference !== exact && !reference.endsWith("@stable")) throw new Error("Injected resolver received an unbound reference.");
      return {
        release: envelope,
        lockContext: payload.lockContext,
        async resolveBytes(release, delivery, profile) {
          if (profile.id !== payload.profileId) throw new Error("Consumer profile did not match the signed fixture.");
          const expected = [...release.delivery.files.map((file) => file.path), profile.intentContract.bundlePath, profile.assertionPlan.bundlePath];
          return expected.map((filePath) => {
            const bytes = byPath.get(filePath);
            if (!bytes) throw new Error("Signed fixture lacks " + filePath);
            return { path: filePath, bytes };
          });
        },
      };
    },
  };
  const runtime = {
    ...defaultPublicRuntimeServices,
    execute(command, context) { return executePublicCommand(command, context, services); },
  };
  process.exitCode = await runPublicCli(argv, { cwd: root, stdout, stderr }, runtime);
} else {
  throw new Error("Expected trusted-cli or agent-edit bridge operation.");
}
`;

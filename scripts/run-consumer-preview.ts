import { runConsumerTechnicalPreview } from "../test-support/consumer-harness/journey.js";
import {
  TECHNICAL_PREVIEW_POINTER_PATH,
  validateTechnicalPreviewPointer,
  writeTechnicalPreviewPointer,
} from "../test-support/consumer-harness/pointer.js";

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === "--validate") {
  const pointer = await validateTechnicalPreviewPointer(process.cwd());
  process.stdout.write(`${JSON.stringify({
    ok: true,
    mode: "read-only-validation",
    pointerPath: TECHNICAL_PREVIEW_POINTER_PATH,
    scope: pointer.scope,
    publicReleaseClaim: pointer.publicReleaseClaim,
    bundleDigest: pointer.proof.bundleDigest,
  }, null, 2)}\n`);
} else {
  if (args.length > 0) throw new TypeError(`Unknown consumer-preview argument: ${args.join(" ")}`);
  const result = await runConsumerTechnicalPreview(process.cwd());
  const persisted = await writeTechnicalPreviewPointer({ projectRoot: process.cwd(), proofDirectory: result.proofDirectory });
  process.stdout.write(`${JSON.stringify({
    ok: true,
    mode: "persist",
    scope: "technical-preview-test-only",
    publicReleaseClaim: false,
    pointerPath: TECHNICAL_PREVIEW_POINTER_PATH,
    ...result,
    sourceDigest: persisted.pointer.source.digest,
  }, null, 2)}\n`);
}

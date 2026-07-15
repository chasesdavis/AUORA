import { buildNacreCandidate, validateNacreCandidate, writeNacreCandidate } from "../packages/release-engine/src/nacre-candidate.js";
import { nacreControlPlaneParameters } from "../packages/artifacts-react/src/templates/nacre-control-plane/parameters.js";

const root = process.cwd();
const mode = process.argv[2] ?? "--check";

if (mode === "--write") {
  const build = await writeNacreCandidate(root, nacreControlPlaneParameters);
  process.stdout.write(`Generated Nacre candidate ${build.candidateManifest.ref.version} at ${build.sourceBundle.originSourceDigest}.\n`);
} else if (mode === "--check") {
  const build = await validateNacreCandidate(root, nacreControlPlaneParameters);
  process.stdout.write(`Validated incomplete Nacre candidate ${build.candidateManifest.ref.version} at ${build.sourceBundle.originSourceDigest}.\n`);
} else if (mode === "--print-digest") {
  const build = await buildNacreCandidate(root, nacreControlPlaneParameters);
  process.stdout.write(`${build.sourceBundle.originSourceDigest}\n`);
} else {
  throw new Error("Expected --write, --check, or --print-digest.");
}

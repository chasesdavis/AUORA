import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { evaluateArtifact } from "@auora/taste-evals";

function value(flag: string): string | undefined {
  const index = process.argv.indexOf(flag);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function collectReleaseDirectories(root: string): Promise<string[]> {
  const directories: string[] = [];
  const pending = [root];
  while (pending.length > 0) {
    const current = pending.pop()!;
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const target = path.join(current, entry.name);
      if (entry.isDirectory()) pending.push(target);
      else if (entry.isFile() && entry.name === "release.json") directories.push(current);
    }
  }
  return directories.sort();
}

async function main() {
const projectRoot = process.cwd();
const corpusRoot = path.resolve(projectRoot, value("--root") ?? process.env.AUORA_PRIVATE_CORPUS_ROOT ?? "..");
const checker = path.join(projectRoot, "skills/design-with-auora/scripts/check-originality.mjs");
const releaseDirectories = await collectReleaseDirectories(path.join(projectRoot, "content/originals/drafts"));
let passed = 0;

for (const directory of releaseDirectories) {
  const releaseFile = path.join(directory, "release.json");
  const release = JSON.parse(await readFile(releaseFile, "utf8"));
  const candidateFile = path.join(directory, release.artifact.kind === "background" ? "background-spec.md" : "prompt.md");
  const candidateSource = await readFile(candidateFile, "utf8");
  const candidateDigest = `sha256:${createHash("sha256").update(candidateSource, "utf8").digest("hex")}`;
  const result = spawnSync(process.execPath, [checker, "--root", corpusRoot, "--candidate", candidateFile, "--compact"], { encoding: "utf8" });
  if (result.status !== 0) throw new Error("An AUORA Original did not pass the private text-similarity gate.");
  const metrics = JSON.parse(result.stdout);
  if (metrics.candidate?.digest !== candidateDigest) throw new Error("Originality evidence is not bound to the candidate bytes.");
  const evidenceId = `text_${createHash("sha256").update(`${release.artifact.id}:${candidateDigest}:${metrics.toolVersion}:${result.stdout}`).digest("hex").slice(0, 16)}`;
  const evidence = {
    schemaVersion: "2.0",
    evidenceId,
    status: "measured",
    candidateDigest,
    checkerVersion: metrics.toolVersion,
    method: "metrics-only normalized six-token private-corpus comparison",
    verdict: metrics.verdict,
    maxSimilarity: Math.max(metrics.similarity.maxCandidateContainment, metrics.similarity.maxJaccard, metrics.similarity.aggregateCoverage),
    originalityScore: metrics.similarity.originalityScore,
    corpus: metrics.corpus,
    thresholds: metrics.thresholds,
  };
  release.certification = { ...(release.certification ?? {}), text: evidence };
  release.publicationBlockedBy = release.publicationBlockedBy.filter((item: string) => item !== "private-corpus originality scan");
  release.evaluation = evaluateArtifact({
    brief: release.brief,
    intent: release.intent,
    artifact: release.artifact,
    originality: {
      text: { status: "measured", maxSimilarity: evidence.maxSimilarity, method: evidence.method, evidenceId },
      visual: { status: "not-run" },
      provenance: { status: "not-run" },
    },
  });
  await writeFile(path.join(directory, "text-originality.json"), `${JSON.stringify(evidence, null, 2)}\n`);
  await writeFile(releaseFile, `${JSON.stringify(release, null, 2)}\n`);
  passed += 1;
}

process.stdout.write(`[auora:originals] certified text originality for ${passed} quarantined releases; visual evidence and human approval remain required\n`);
}

void main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : "Originals certification failed."}\n`);
  process.exitCode = 1;
});

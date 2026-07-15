import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  CheckReportV1Schema,
  IntentContractV1Schema,
  PatchProposalV1Schema,
  stableSerialize,
  type PatchProposalV1,
} from "../../packages/catalog-contracts/src/index.js";
import { applySingleFileUnifiedDiff } from "../../packages/design-ci/src/index.js";
import { sha256Digest } from "../../packages/release-engine/src/index.js";
import { TECHNICAL_PREVIEW_CLOCK } from "./constants.js";
import { runCommand } from "./process.js";

export const INTENTIONAL_DRIFT_RULE_IDS = Object.freeze([
  "nacre-viewport-no-page-overflow",
  "nacre-keyboard-dom-visual-order",
  "nacre-trace-continuity",
  "nacre-composition-primary-focal-planes",
  "nacre-hero-initial-viewport",
] as const);

async function unifiedDiff(filePath: string, preimage: string, postimage: string): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "auora-proposal-"));
  try {
    const before = path.join(root, "before");
    const after = path.join(root, "after");
    await Promise.all([writeFile(before, preimage, "utf8"), writeFile(after, postimage, "utf8")]);
    const result = await runCommand({
      command: "diff",
      args: ["-u", "--label", filePath, "--label", filePath, before, after],
      cwd: root,
      allowFailure: true,
    });
    if (result.exitCode !== 1 || !result.stdout.startsWith(`--- ${filePath}\n+++ ${filePath}\n`)) {
      throw new Error(`Could not produce a strict unified diff for ${filePath}.`);
    }
    return result.stdout;
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

function decode(bytes: string | Uint8Array | undefined, label: string): string {
  if (bytes === undefined) throw new Error(`Missing ${label} proposal bytes.`);
  return typeof bytes === "string" ? bytes : new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export async function createIntentionalDriftProposal(input: {
  beforeReport: unknown;
  intentContract: unknown;
  driftBytes: ReadonlyMap<string, string | Uint8Array>;
  repairedBytes: ReadonlyMap<string, string | Uint8Array>;
  proposalId?: string;
  editFiles?: readonly ("source.tsx" | "styles.css")[];
}): Promise<PatchProposalV1> {
  const report = CheckReportV1Schema.parse(input.beforeReport);
  const contract = IntentContractV1Schema.parse(input.intentContract);
  const editFiles = input.editFiles ?? (["source.tsx", "styles.css"] as const);
  const edits: PatchProposalV1["edits"] = [];
  for (const filePath of editFiles) {
    const pathInProject = contract.allowedPaths.find((candidate) => candidate.endsWith(`/${filePath}`));
    if (!pathInProject) throw new Error(`Intent contract does not allow the ${filePath} repair.`);
    const preimage = decode(input.driftBytes.get(filePath), `${filePath} drift`);
    const postimage = decode(input.repairedBytes.get(filePath), `${filePath} repaired`);
    const diff = await unifiedDiff(pathInProject, preimage, postimage);
    const applied = applySingleFileUnifiedDiff({ path: pathInProject, preimage, unifiedDiff: diff });
    if (new TextDecoder().decode(applied.bytes) !== postimage) throw new Error(`Unified diff does not reconstruct exact repaired ${filePath} bytes.`);
    edits.push({
      path: pathInProject,
      role: "source",
      preimageDigest: sha256Digest(preimage),
      postimageDigest: sha256Digest(postimage),
      unifiedDiff: diff,
      changedLines: applied.changedLines,
      addedLines: applied.addedLines,
      deletedLines: applied.deletedLines,
      changedBytes: applied.changedBytes,
    });
  }
  return PatchProposalV1Schema.parse({
    schemaId: "auora.design-ci.patch-proposal",
    schemaVersion: "1.0.0",
    id: input.proposalId ?? "repair-nacre-intentional-drift",
    baseRunId: report.runId,
    artifactRef: report.artifactRef,
    intentContractId: contract.id,
    intentContractDigest: sha256Digest(stableSerialize(contract)),
    baseSourceDigest: report.sourceDigest,
    createdAt: TECHNICAL_PREVIEW_CLOCK,
    allowedPaths: contract.allowedPaths,
    budget: contract.diffBudget,
    edits,
    rationale: "Restore the approved queue placement and Nacre composition while retaining every requested approval-queue behavior.",
    affectedRuleIds: [...INTENTIONAL_DRIFT_RULE_IDS],
    intentContractChange: { declared: false },
    requestedBehaviorChange: { declared: false },
  });
}

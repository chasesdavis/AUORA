import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  IntentContractV1Schema,
  PatchProposalV1Schema,
  stableSerialize,
  type IntentContractV1,
  type PatchProposalV1,
} from "@auora/catalog-contracts";
import { sha256Digest } from "@auora/release-engine";
import { afterEach, describe, expect, it } from "vitest";
import { intentContractV1, patchProposalV1 } from "../../catalog-contracts/test/design-ci-fixtures.js";
import {
  applyPatchProposal,
  applySingleFileUnifiedDiff,
  commitPatchProposal,
  preparePatchProposal,
} from "../src/patch.js";

type PatchEdit = PatchProposalV1["edits"][number];

const roots: string[] = [];

afterEach(async () => {
  await Promise.all(roots.splice(0).map((root) => rm(root, { force: true, recursive: true })));
});

async function temporaryRoot(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), "auora-patch-"));
  roots.push(root);
  return root;
}

async function writeTarget(root: string, relativePath: string, contents: string): Promise<void> {
  const absolutePath = path.join(root, ...relativePath.split("/"));
  await mkdir(path.dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, contents);
}

function contractFor(
  allowedPaths: string[],
  diffBudget: IntentContractV1["diffBudget"] = {
    maximumFiles: 10,
    maximumChangedLines: 100,
    maximumAddedLines: 50,
    maximumDeletedLines: 50,
    maximumBytes: 100_000,
  },
): IntentContractV1 {
  return IntentContractV1Schema.parse({
    ...structuredClone(intentContractV1),
    allowedPaths,
    diffBudget,
  });
}

function editFor(input: {
  path: string;
  before: string;
  diff: string;
  role?: PatchEdit["role"];
}): PatchEdit {
  const application = applySingleFileUnifiedDiff({
    path: input.path,
    preimage: input.before,
    unifiedDiff: input.diff,
  });
  return {
    path: input.path,
    role: input.role ?? "source",
    preimageDigest: sha256Digest(input.before),
    postimageDigest: application.digest,
    unifiedDiff: input.diff,
    changedLines: application.changedLines,
    addedLines: application.addedLines,
    deletedLines: application.deletedLines,
    changedBytes: application.changedBytes,
  };
}

function unverifiedEdit(input: {
  path: string;
  before: string;
  diff: string;
  postimage?: string;
  changedLines?: number;
  addedLines?: number;
  deletedLines?: number;
  changedBytes?: number;
}): PatchEdit {
  return {
    path: input.path,
    role: "source",
    preimageDigest: sha256Digest(input.before),
    postimageDigest: sha256Digest(input.postimage ?? "unverified postimage\n"),
    unifiedDiff: input.diff,
    changedLines: input.changedLines ?? 2,
    addedLines: input.addedLines ?? 1,
    deletedLines: input.deletedLines ?? 1,
    changedBytes: input.changedBytes ?? 8,
  };
}

function proposalFor(
  contract: IntentContractV1,
  edits: PatchEdit[],
  overrides: Partial<PatchProposalV1> = {},
): PatchProposalV1 {
  const intentContractChange = edits.some(({ role }) => role === "intent-contract")
    ? {
        declared: true as const,
        rationale: "The operator explicitly approved this intent-contract replacement.",
        humanApprovalRequired: true as const,
      }
    : { declared: false as const };
  const requestedBehaviorChange = edits.some(({ role }) => role === "requested-behavior")
    ? {
        declared: true as const,
        rationale: "The requested behavior assertion is intentionally updated by this proposal.",
        humanApprovalRequired: true as const,
      }
    : { declared: false as const };

  return {
    ...structuredClone(patchProposalV1),
    id: "patch-test-proposal",
    artifactRef: contract.artifactRef,
    intentContractId: contract.id,
    intentContractDigest: sha256Digest(stableSerialize(contract)),
    baseSourceDigest: contract.sourceDigest,
    allowedPaths: [...contract.allowedPaths],
    budget: contract.diffBudget,
    edits,
    affectedRuleIds: [contract.rules[0]!.id],
    intentContractChange,
    requestedBehaviorChange,
    ...overrides,
  } as PatchProposalV1;
}

describe("patch proposal planning and application", () => {
  it("applies add, delete, and replace hunks deterministically after a side-effect-free dry run", async () => {
    const root = await temporaryRoot();
    const paths = ["src/add.txt", "src/delete.txt", "src/replace.txt"];
    const before = {
      add: "alpha\nomega\n",
      delete: "alpha\nbeta\nomega\n",
      replace: "alpha\nold\nomega\n",
    };
    const after = {
      add: "alpha\nbeta\nomega\n",
      delete: "alpha\nomega\n",
      replace: "alpha\nnew\nomega\n",
    };
    await Promise.all([
      writeTarget(root, paths[0]!, before.add),
      writeTarget(root, paths[1]!, before.delete),
      writeTarget(root, paths[2]!, before.replace),
    ]);

    const add = editFor({
      path: paths[0]!,
      before: before.add,
      diff: "--- a/src/add.txt\n+++ b/src/add.txt\n@@ -1,0 +2 @@\n+beta\n",
    });
    const remove = editFor({
      path: paths[1]!,
      before: before.delete,
      diff: "--- a/src/delete.txt\n+++ b/src/delete.txt\n@@ -2 +1,0 @@\n-beta\n",
    });
    const replace = editFor({
      path: paths[2]!,
      before: before.replace,
      diff: "--- a/src/replace.txt\n+++ b/src/replace.txt\n@@ -1,3 +1,3 @@\n alpha\n-old\n+new\n omega\n",
    });
    const contract = contractFor(paths);
    const plan = await preparePatchProposal({
      root,
      intentContract: contract,
      proposal: proposalFor(contract, [replace, add, remove]),
    });

    expect(plan.postimages.map(({ path: editPath }) => editPath)).toEqual(paths);
    const dryRun = await commitPatchProposal(plan, { dryRun: true });
    expect(dryRun.transaction).toMatchObject({ status: "dry-run", changedPaths: paths, journalPath: null });
    expect(await readFile(path.join(root, paths[0]!), "utf8")).toBe(before.add);
    expect(await readFile(path.join(root, paths[1]!), "utf8")).toBe(before.delete);
    expect(await readFile(path.join(root, paths[2]!), "utf8")).toBe(before.replace);

    const applied = await commitPatchProposal(plan);
    expect(applied.transaction).toMatchObject({ status: "committed", changedPaths: paths });
    expect(await readFile(path.join(root, paths[0]!), "utf8")).toBe(after.add);
    expect(await readFile(path.join(root, paths[1]!), "utf8")).toBe(after.delete);
    expect(await readFile(path.join(root, paths[2]!), "utf8")).toBe(after.replace);
  });

  it("rejects a stale declared preimage before planning a transaction", async () => {
    const root = await temporaryRoot();
    const editPath = "src/stale.txt";
    const before = "before\n";
    await writeTarget(root, editPath, before);
    const edit = editFor({
      path: editPath,
      before,
      diff: "--- a/src/stale.txt\n+++ b/src/stale.txt\n@@ -1 +1 @@\n-before\n+after\n",
    });
    const contract = contractFor([editPath]);
    const proposal = proposalFor(contract, [{ ...edit, preimageDigest: sha256Digest("stale\n") }]);

    await expect(preparePatchProposal({ root, proposal, intentContract: contract }))
      .rejects.toMatchObject({ code: "PREIMAGE_MISMATCH" });
    expect(await readFile(path.join(root, editPath), "utf8")).toBe(before);
  });

  it("rejects malformed and overlapping hunks without fuzzy recovery", async () => {
    const root = await temporaryRoot();
    const editPath = "src/hunks.txt";
    const before = "a\nb\nc\nd\n";
    await writeTarget(root, editPath, before);
    const contract = contractFor([editPath]);
    const invalidDiffs = [
      "--- a/src/hunks.txt\n+++ b/src/hunks.txt\n@@ -1 +1 @@\n-a\n",
      "--- a/src/hunks.txt\n+++ b/src/hunks.txt\n@@ -1,2 +1,2 @@\n a\n-b\n+x\n@@ -2,2 +2,2 @@\n b\n-c\n+y\n",
    ];

    for (const diff of invalidDiffs) {
      const proposal = proposalFor(contract, [unverifiedEdit({ path: editPath, before, diff })]);
      expect(PatchProposalV1Schema.safeParse(proposal).success).toBe(true);
      await expect(preparePatchProposal({ root, proposal, intentContract: contract }))
        .rejects.toMatchObject({ code: "INVALID_CONFIG" });
    }
  });

  it("rejects a valid diff whose reconstructed postimage digest is wrong", async () => {
    const root = await temporaryRoot();
    const editPath = "src/postimage.txt";
    const before = "before\n";
    await writeTarget(root, editPath, before);
    const edit = editFor({
      path: editPath,
      before,
      diff: "--- a/src/postimage.txt\n+++ b/src/postimage.txt\n@@ -1 +1 @@\n-before\n+after\n",
    });
    const contract = contractFor([editPath]);
    const proposal = proposalFor(contract, [{ ...edit, postimageDigest: sha256Digest("wrong\n") }]);

    await expect(preparePatchProposal({ root, proposal, intentContract: contract }))
      .rejects.toMatchObject({ code: "POSTIMAGE_MISMATCH" });
  });

  it("fails closed on path traversal, generated paths, recovery paths, and non-exact scope", async () => {
    const root = await temporaryRoot();
    const safePath = "src/safe.txt";
    const before = "before\n";
    const diff = "--- a/src/safe.txt\n+++ b/src/safe.txt\n@@ -1 +1 @@\n-before\n+after\n";
    await writeTarget(root, safePath, before);
    const scopedContract = contractFor([safePath, "src/also-safe.txt"]);
    const safeEdit = editFor({ path: safePath, before, diff });

    const traversal = proposalFor(scopedContract, [{ ...safeEdit, path: "../escape.txt" }], {
      allowedPaths: ["../escape.txt"],
    });
    await expect(preparePatchProposal({ root, proposal: traversal, intentContract: scopedContract }))
      .rejects.toMatchObject({ code: "INVALID_CONFIG" });

    const narrowedScope = proposalFor(scopedContract, [safeEdit], { allowedPaths: [safePath] });
    expect(PatchProposalV1Schema.safeParse(narrowedScope).success).toBe(true);
    await expect(preparePatchProposal({ root, proposal: narrowedScope, intentContract: scopedContract }))
      .rejects.toMatchObject({ code: "INVALID_CONFIG" });

    for (const forbiddenPath of ["generated/output.txt", ".auora/recovery/output.txt"]) {
      const forbiddenContract = contractFor([forbiddenPath]);
      const forbiddenProposal = proposalFor(forbiddenContract, [{ ...safeEdit, path: forbiddenPath }]);
      await expect(preparePatchProposal({ root, proposal: forbiddenProposal, intentContract: forbiddenContract }))
        .rejects.toMatchObject({ code: "INVALID_PATH" });
    }
  });

  it("cross-validates the contract budget and reconstructed edit declarations", async () => {
    const root = await temporaryRoot();
    const editPath = "src/accounting.txt";
    const before = "before\n";
    await writeTarget(root, editPath, before);
    const edit = editFor({
      path: editPath,
      before,
      diff: "--- a/src/accounting.txt\n+++ b/src/accounting.txt\n@@ -1 +1 @@\n-before\n+after\n",
    });
    const contract = contractFor([editPath]);
    const otherBudget = { ...contract.diffBudget, maximumBytes: contract.diffBudget.maximumBytes - 1 };
    const budgetMismatch = proposalFor(contract, [edit], { budget: otherBudget });
    expect(PatchProposalV1Schema.safeParse(budgetMismatch).success).toBe(true);
    await expect(preparePatchProposal({ root, proposal: budgetMismatch, intentContract: contract }))
      .rejects.toMatchObject({ code: "INVALID_CONFIG" });

    const miscounted = {
      ...edit,
      addedLines: edit.addedLines + 1,
      changedLines: edit.changedLines + 1,
    };
    const accountingMismatch = proposalFor(contract, [miscounted]);
    expect(PatchProposalV1Schema.safeParse(accountingMismatch).success).toBe(true);
    await expect(preparePatchProposal({ root, proposal: accountingMismatch, intentContract: contract }))
      .rejects.toMatchObject({ code: "INVALID_CONFIG" });

    const declarationMismatch = proposalFor(contract, [edit], {
      intentContractChange: {
        declared: true,
        rationale: "This declaration contradicts the source-only edit role.",
        humanApprovalRequired: true,
      },
    });
    await expect(preparePatchProposal({ root, proposal: declarationMismatch, intentContract: contract }))
      .rejects.toMatchObject({ code: "INVALID_CONFIG" });
  });

  it("requires caller-confirmed human approval for a valid intent-contract change", async () => {
    const root = await temporaryRoot();
    const editPath = "intent/contract.json";
    const contract = contractFor([editPath]);
    const nextContract = IntentContractV1Schema.parse({
      ...contract,
      requestedChange: {
        ...contract.requestedChange,
        description: "Add the approval queue while explicitly preserving all protected behavior.",
      },
    });
    const before = `${stableSerialize(contract)}\n`;
    const after = `${stableSerialize(nextContract)}\n`;
    await writeTarget(root, editPath, before);
    const edit = editFor({
      path: editPath,
      before,
      role: "intent-contract",
      diff: `--- a/${editPath}\n+++ b/${editPath}\n@@ -1 +1 @@\n-${before.trimEnd()}\n+${after.trimEnd()}\n`,
    });
    const proposal = proposalFor(contract, [edit]);

    await expect(preparePatchProposal({ root, proposal, intentContract: contract }))
      .rejects.toMatchObject({ code: "INVALID_CONFIG" });
    const result = await applyPatchProposal({ root, proposal, intentContract: contract, humanApproval: true });
    expect(result.transaction.status).toBe("committed");
    expect(await readFile(path.join(root, editPath), "utf8")).toBe(after);
  });

  it("inherits transaction preflight safety and leaves every earlier path untouched", async () => {
    const root = await temporaryRoot();
    const firstPath = "src/first.txt";
    const secondPath = "src/second.txt";
    await writeTarget(root, firstPath, "first\n");
    await writeTarget(root, secondPath, "second\n");
    const firstEdit = editFor({
      path: firstPath,
      before: "first\n",
      diff: "--- a/src/first.txt\n+++ b/src/first.txt\n@@ -1 +1 @@\n-first\n+updated-first\n",
    });
    const secondEdit = editFor({
      path: secondPath,
      before: "second\n",
      diff: "--- a/src/second.txt\n+++ b/src/second.txt\n@@ -1 +1 @@\n-second\n+updated-second\n",
    });
    const contract = contractFor([firstPath, secondPath]);
    const plan = await preparePatchProposal({
      root,
      proposal: proposalFor(contract, [firstEdit, secondEdit]),
      intentContract: contract,
    });
    await writeTarget(root, secondPath, "concurrent\n");

    await expect(commitPatchProposal(plan)).rejects.toMatchObject({ code: "PREIMAGE_MISMATCH" });
    expect(await readFile(path.join(root, firstPath), "utf8")).toBe("first\n");
    expect(await readFile(path.join(root, secondPath), "utf8")).toBe("concurrent\n");
  });
});

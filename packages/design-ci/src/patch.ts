import { readFile } from "node:fs/promises";
import { TextDecoder, TextEncoder } from "node:util";
import {
  IntentContractV1Schema,
  PatchProposalV1Schema,
  formatArtifactRef,
  stableSerialize,
  type IntentContractV1,
  type PatchProposalV1,
} from "@auora/catalog-contracts";
import { sha256Digest } from "@auora/release-engine";
import { DesignCiError } from "./errors.js";
import { assertNoCanonicalCollisions, canonicalRelativePath, safeDestination } from "./paths.js";
import {
  commitFileTransaction,
  prepareFileTransaction,
  type FileTransactionPlan,
  type FileTransactionResult,
} from "./transaction.js";

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });

interface TextLine {
  text: string;
  newline: boolean;
}

interface DiffOperation extends TextLine {
  kind: "context" | "add" | "delete";
}

interface ParsedHunk {
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
  operations: DiffOperation[];
}

interface ParsedSingleFileDiff {
  path: string;
  hunks: ParsedHunk[];
}

export interface UnifiedDiffApplication {
  bytes: Uint8Array;
  digest: string;
  addedLines: number;
  deletedLines: number;
  changedLines: number;
  changedBytes: number;
}

export interface PreparedPatchPostimage {
  path: string;
  role: PatchProposalV1["edits"][number]["role"];
  preimageDigest: string;
  postimageDigest: string;
  bytes: Uint8Array;
  addedLines: number;
  deletedLines: number;
  changedLines: number;
  changedBytes: number;
}

export interface PreparePatchProposalInput {
  root: string;
  proposal: unknown;
  intentContract: unknown;
  transactionId?: string;
  humanApproval?: boolean;
}

export interface PatchProposalPlan {
  proposal: PatchProposalV1;
  intentContract: IntentContractV1;
  intentContractDigest: string;
  postimages: readonly PreparedPatchPostimage[];
  transaction: FileTransactionPlan;
}

export interface PatchProposalResult {
  proposalId: string;
  artifactRef: string;
  intentContractId: string;
  intentContractDigest: string;
  baseSourceDigest: string;
  postimages: Array<Pick<PreparedPatchPostimage, "path" | "role" | "preimageDigest" | "postimageDigest">>;
  transaction: FileTransactionResult;
}

function proposalFailure(message: string, details: Record<string, string> = {}): DesignCiError {
  return new DesignCiError("INVALID_CONFIG", message, details);
}

function parseProposal(input: unknown): PatchProposalV1 {
  const result = PatchProposalV1Schema.safeParse(input);
  if (!result.success) {
    throw proposalFailure("Patch proposal does not satisfy PatchProposalV1.");
  }
  return result.data;
}

function parseIntentContract(input: unknown): IntentContractV1 {
  const result = IntentContractV1Schema.safeParse(input);
  if (!result.success) {
    throw proposalFailure("Intent contract does not satisfy IntentContractV1.");
  }
  return result.data;
}

function textLines(value: string): TextLine[] {
  if (value.length === 0) return [];
  const lines: TextLine[] = [];
  let cursor = 0;
  while (cursor < value.length) {
    const newline = value.indexOf("\n", cursor);
    if (newline === -1) {
      lines.push({ text: value.slice(cursor), newline: false });
      break;
    }
    lines.push({ text: value.slice(cursor, newline), newline: true });
    cursor = newline + 1;
  }
  return lines;
}

function serializeLines(lines: readonly TextLine[]): Uint8Array {
  return encoder.encode(lines.map((line) => `${line.text}${line.newline ? "\n" : ""}`).join(""));
}

function headerPath(line: string, prefix: "--- " | "+++ "): string {
  if (!line.startsWith(prefix)) throw proposalFailure("Unified diff is missing its file headers.");
  const value = line.slice(prefix.length).split("\t", 1)[0];
  if (!value || value === "/dev/null") {
    throw proposalFailure("Patch proposals may not create or remove whole files.");
  }
  return value;
}

function parseRange(startText: string, countText: string | undefined, label: string): { start: number; count: number } {
  const start = Number(startText);
  const count = countText === undefined ? 1 : Number(countText);
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(count) || start < 0 || count < 0) {
    throw proposalFailure(`Unified diff ${label} range is invalid.`);
  }
  if (count > 0 && start < 1) {
    throw proposalFailure(`Unified diff ${label} range has an invalid start.`);
  }
  return { start, count };
}

function parseSingleFileDiff(path: string, unifiedDiff: string): ParsedSingleFileDiff {
  if (unifiedDiff.includes("\r") || unifiedDiff.includes("\0")) {
    throw proposalFailure("Unified diffs must use UTF-8 LF text without NUL bytes.", { path });
  }
  const rawLines = unifiedDiff.split("\n");
  if (rawLines.at(-1) === "") rawLines.pop();
  if (rawLines.length < 3) throw proposalFailure("Unified diff requires file headers and at least one hunk.", { path });

  const oldPath = headerPath(rawLines[0]!, "--- ");
  const newPath = headerPath(rawLines[1]!, "+++ ");
  const oldPathMatches = oldPath === path || oldPath === `a/${path}`;
  const newPathMatches = newPath === path || newPath === `b/${path}`;
  if (!oldPathMatches || !newPathMatches) {
    throw proposalFailure("Unified diff headers must exactly match the declared edit path.", {
      path,
      oldPath,
      newPath,
    });
  }

  const hunks: ParsedHunk[] = [];
  let cursor = 2;
  while (cursor < rawLines.length) {
    const header = rawLines[cursor]!;
    const match = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(?: .*)?$/u.exec(header);
    if (!match) throw proposalFailure("Unified diff contains malformed or unexpected content outside a hunk.", { path });
    const oldRange = parseRange(match[1]!, match[2], "preimage");
    const newRange = parseRange(match[3]!, match[4], "postimage");
    cursor += 1;
    const operations: DiffOperation[] = [];

    while (cursor < rawLines.length && !rawLines[cursor]!.startsWith("@@ ")) {
      const line = rawLines[cursor]!;
      if (line === "\\ No newline at end of file") {
        const previous = operations.at(-1);
        if (!previous || !previous.newline) {
          throw proposalFailure("Unified diff has a misplaced no-newline marker.", { path });
        }
        previous.newline = false;
        cursor += 1;
        continue;
      }
      const marker = line[0];
      const kind = marker === " " ? "context" : marker === "+" ? "add" : marker === "-" ? "delete" : undefined;
      if (!kind) throw proposalFailure("Unified diff hunk lines require a context, addition, or deletion marker.", { path });
      operations.push({ kind, text: line.slice(1), newline: true });
      cursor += 1;
    }

    const actualOldCount = operations.filter(({ kind }) => kind !== "add").length;
    const actualNewCount = operations.filter(({ kind }) => kind !== "delete").length;
    if (actualOldCount !== oldRange.count || actualNewCount !== newRange.count) {
      throw proposalFailure("Unified diff hunk counts do not match their declared ranges.", { path });
    }
    if (!operations.some(({ kind }) => kind === "add" || kind === "delete")) {
      throw proposalFailure("Unified diff hunks must change at least one line.", { path });
    }
    hunks.push({
      oldStart: oldRange.start,
      oldCount: oldRange.count,
      newStart: newRange.start,
      newCount: newRange.count,
      operations,
    });
  }

  if (hunks.length === 0) throw proposalFailure("Unified diff requires at least one hunk.", { path });
  return { path, hunks };
}

function rangeIndex(start: number, count: number): number {
  return count === 0 ? start : start - 1;
}

function sameLine(actual: TextLine | undefined, expected: DiffOperation, path: string): TextLine {
  if (!actual || actual.text !== expected.text || actual.newline !== expected.newline) {
    throw new DesignCiError("PREIMAGE_MISMATCH", "Unified diff context does not match the current preimage.", { path });
  }
  return actual;
}

/** Applies one standard, path-bound unified diff without fuzzy matching or offset guessing. */
export function applySingleFileUnifiedDiff(input: {
  path: string;
  preimage: string | Uint8Array;
  unifiedDiff: string;
}): UnifiedDiffApplication {
  const path = canonicalRelativePath(input.path);
  let preimageText: string;
  try {
    preimageText = typeof input.preimage === "string" ? input.preimage : decoder.decode(input.preimage);
  } catch {
    throw proposalFailure("Patch proposals support UTF-8 text files only.", { path });
  }
  if (preimageText.includes("\r") || preimageText.includes("\0")) {
    throw proposalFailure("Patch proposals support canonical UTF-8 LF text without NUL bytes only.", { path });
  }

  const parsed = parseSingleFileDiff(path, input.unifiedDiff);
  const source = textLines(preimageText);
  const output: TextLine[] = [];
  let sourceIndex = 0;
  let addedLines = 0;
  let deletedLines = 0;
  let changedBytes = 0;

  for (const hunk of parsed.hunks) {
    const oldIndex = rangeIndex(hunk.oldStart, hunk.oldCount);
    const newIndex = rangeIndex(hunk.newStart, hunk.newCount);
    if (oldIndex < sourceIndex || newIndex < output.length) {
      throw proposalFailure("Unified diff hunks overlap or move backwards.", { path });
    }
    if (oldIndex > source.length) throw new DesignCiError("PREIMAGE_MISMATCH", "Unified diff starts beyond the current preimage.", { path });
    while (sourceIndex < oldIndex) output.push(source[sourceIndex++]!);
    if (newIndex !== output.length) {
      throw proposalFailure("Unified diff postimage ranges are inconsistent with prior hunks.", { path });
    }

    for (const operation of hunk.operations) {
      if (operation.kind === "context") {
        output.push(sameLine(source[sourceIndex], operation, path));
        sourceIndex += 1;
      } else if (operation.kind === "delete") {
        sameLine(source[sourceIndex], operation, path);
        sourceIndex += 1;
        deletedLines += 1;
        changedBytes += encoder.encode(`${operation.text}${operation.newline ? "\n" : ""}`).byteLength;
      } else {
        output.push({ text: operation.text, newline: operation.newline });
        addedLines += 1;
        changedBytes += encoder.encode(`${operation.text}${operation.newline ? "\n" : ""}`).byteLength;
      }
    }
  }
  while (sourceIndex < source.length) output.push(source[sourceIndex++]!);

  const bytes = serializeLines(output);
  return {
    bytes,
    digest: sha256Digest(bytes),
    addedLines,
    deletedLines,
    changedLines: addedLines + deletedLines,
    changedBytes,
  };
}

function exactSet(left: readonly string[], right: readonly string[]): boolean {
  if (left.length !== right.length) return false;
  const sortedLeft = [...left].sort();
  const sortedRight = [...right].sort();
  return sortedLeft.every((value, index) => value === sortedRight[index]);
}

function assertPatchablePath(path: string): string {
  const canonical = canonicalRelativePath(path);
  const segments = canonical.split("/");
  if (segments.includes("generated")) {
    throw new DesignCiError("INVALID_PATH", "Patch proposals may not modify generated paths.", { path: canonical });
  }
  if (canonical === ".auora/recovery" || canonical.startsWith(".auora/recovery/")) {
    throw new DesignCiError("INVALID_PATH", "Patch proposals may not modify transaction recovery paths.", { path: canonical });
  }
  return canonical;
}

function crossValidateProposal(proposal: PatchProposalV1, contract: IntentContractV1, humanApproval: boolean): string {
  const proposalRef = formatArtifactRef(proposal.artifactRef);
  const contractRef = formatArtifactRef(contract.artifactRef);
  if (proposalRef !== contractRef) {
    throw proposalFailure("Patch proposal artifact does not match the intent contract.", { proposalRef, contractRef });
  }
  if (proposal.intentContractId !== contract.id) {
    throw proposalFailure("Patch proposal intent-contract id does not match the loaded contract.", {
      expected: contract.id,
      actual: proposal.intentContractId,
    });
  }
  const contractDigest = sha256Digest(stableSerialize(contract));
  if (proposal.intentContractDigest !== contractDigest) {
    throw proposalFailure("Patch proposal intent-contract digest does not match the loaded contract.", {
      expected: contractDigest,
      actual: proposal.intentContractDigest,
    });
  }
  // The contract source digest is its immutable authoring origin, not the
  // current repair preimage. The repair orchestrator binds baseSourceDigest to
  // the current before report; each edit remains independently preimage-bound.

  const contractPaths = assertNoCanonicalCollisions(contract.allowedPaths.map(assertPatchablePath));
  const proposalPaths = assertNoCanonicalCollisions(proposal.allowedPaths.map(assertPatchablePath));
  if (!exactSet(contractPaths, proposalPaths)) {
    throw proposalFailure("Patch proposal allowed paths must exactly equal the intent contract scope.");
  }
  const editPaths = assertNoCanonicalCollisions(proposal.edits.map(({ path }) => assertPatchablePath(path)));
  if (editPaths.some((path) => !contractPaths.includes(path))) {
    throw proposalFailure("Patch proposal contains an edit outside the intent contract scope.");
  }
  if (stableSerialize(proposal.budget) !== stableSerialize(contract.diffBudget)) {
    throw proposalFailure("Patch proposal budget must exactly equal the intent contract budget.");
  }
  const knownRules = new Set(contract.rules.map(({ id }) => id));
  if (proposal.affectedRuleIds.some((id) => !knownRules.has(id))) {
    throw proposalFailure("Patch proposal references an affected rule outside the intent contract.");
  }

  const contractEdits = proposal.edits.filter(({ role }) => role === "intent-contract");
  if (contractEdits.length > 1) {
    throw proposalFailure("A patch proposal may replace at most one intent-contract file.");
  }
  if (contractEdits.length > 0 && !humanApproval) {
    throw proposalFailure("Intent-contract changes require explicit caller-confirmed human approval.");
  }
  return contractDigest;
}

async function readPreimage(root: string, path: string): Promise<Uint8Array> {
  const destination = await safeDestination(root, path);
  try {
    return new Uint8Array(await readFile(destination.absolutePath));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      throw new DesignCiError("PREIMAGE_MISMATCH", "Patch proposal target does not exist.", { path });
    }
    throw error;
  }
}

function validateDeclaredEdit(edit: PatchProposalV1["edits"][number], application: UnifiedDiffApplication): void {
  for (const [field, actual] of [
    ["addedLines", application.addedLines],
    ["deletedLines", application.deletedLines],
    ["changedLines", application.changedLines],
    ["changedBytes", application.changedBytes],
  ] as const) {
    if (edit[field] !== actual) {
      throw proposalFailure(`Patch edit ${field} does not match its unified diff.`, {
        path: edit.path,
        expected: String(edit[field]),
        actual: String(actual),
      });
    }
  }
  if (application.digest !== edit.postimageDigest) {
    throw new DesignCiError("POSTIMAGE_MISMATCH", "Patch result does not match its declared postimage digest.", {
      path: edit.path,
      expected: edit.postimageDigest,
      actual: application.digest,
    });
  }
}

function validateIntentContractPostimage(
  edit: PatchProposalV1["edits"][number],
  application: UnifiedDiffApplication,
  base: IntentContractV1,
): void {
  if (edit.role !== "intent-contract") return;
  let decoded: string;
  try {
    decoded = decoder.decode(application.bytes);
  } catch {
    throw proposalFailure("Intent-contract postimages must be UTF-8 JSON.", { path: edit.path });
  }
  let json: unknown;
  try {
    json = JSON.parse(decoded) as unknown;
  } catch {
    throw proposalFailure("Intent-contract postimages must contain valid JSON.", { path: edit.path });
  }
  const next = parseIntentContract(json);
  if (next.id !== base.id || formatArtifactRef(next.artifactRef) !== formatArtifactRef(base.artifactRef)) {
    throw proposalFailure("An approved intent-contract edit may not change contract or artifact identity.", { path: edit.path });
  }
}

export async function preparePatchProposal(input: PreparePatchProposalInput): Promise<PatchProposalPlan> {
  const proposal = parseProposal(input.proposal);
  const intentContract = parseIntentContract(input.intentContract);
  const intentContractDigest = crossValidateProposal(proposal, intentContract, input.humanApproval === true);
  const sortedEdits = [...proposal.edits].sort((left, right) => left.path.localeCompare(right.path));
  const postimages: PreparedPatchPostimage[] = [];

  for (const edit of sortedEdits) {
    const path = assertPatchablePath(edit.path);
    const preimage = await readPreimage(input.root, path);
    const actualPreimage = sha256Digest(preimage);
    if (actualPreimage !== edit.preimageDigest) {
      throw new DesignCiError("PREIMAGE_MISMATCH", "Patch target no longer matches its declared preimage.", {
        path,
        expected: edit.preimageDigest,
        actual: actualPreimage,
      });
    }
    const application = applySingleFileUnifiedDiff({ path, preimage, unifiedDiff: edit.unifiedDiff });
    validateDeclaredEdit(edit, application);
    validateIntentContractPostimage(edit, application, intentContract);
    postimages.push({
      path,
      role: edit.role,
      preimageDigest: actualPreimage,
      postimageDigest: application.digest,
      bytes: application.bytes,
      addedLines: application.addedLines,
      deletedLines: application.deletedLines,
      changedLines: application.changedLines,
      changedBytes: application.changedBytes,
    });
  }

  const totals = postimages.reduce((sum, edit) => ({
    changed: sum.changed + edit.changedLines,
    added: sum.added + edit.addedLines,
    deleted: sum.deleted + edit.deletedLines,
    bytes: sum.bytes + edit.changedBytes,
  }), { changed: 0, added: 0, deleted: 0, bytes: 0 });
  const budget = intentContract.diffBudget;
  if (
    postimages.length > budget.maximumFiles
    || totals.changed > budget.maximumChangedLines
    || totals.added > budget.maximumAddedLines
    || totals.deleted > budget.maximumDeletedLines
    || totals.bytes > budget.maximumBytes
  ) {
    throw proposalFailure("Patch proposal exceeds the intent contract budget after diff reconstruction.");
  }

  const transaction = await prepareFileTransaction({
    id: input.transactionId ?? proposal.id,
    root: input.root,
    mutations: postimages.map((postimage) => ({
      path: postimage.path,
      bytes: postimage.bytes,
      expectedPreimage: postimage.preimageDigest,
    })),
  });
  return { proposal, intentContract, intentContractDigest, postimages, transaction };
}

export async function commitPatchProposal(
  plan: PatchProposalPlan,
  options: { dryRun?: boolean } = {},
): Promise<PatchProposalResult> {
  const transaction = await commitFileTransaction(plan.transaction, options);
  return {
    proposalId: plan.proposal.id,
    artifactRef: formatArtifactRef(plan.proposal.artifactRef),
    intentContractId: plan.intentContract.id,
    intentContractDigest: plan.intentContractDigest,
    baseSourceDigest: plan.proposal.baseSourceDigest,
    postimages: plan.postimages.map(({ path, role, preimageDigest, postimageDigest }) => ({ path, role, preimageDigest, postimageDigest })),
    transaction,
  };
}

export async function applyPatchProposal(
  input: PreparePatchProposalInput & { dryRun?: boolean },
): Promise<PatchProposalResult> {
  const plan = await preparePatchProposal(input);
  return commitPatchProposal(plan, input.dryRun === undefined ? {} : { dryRun: input.dryRun });
}

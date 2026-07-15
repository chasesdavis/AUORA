import { chmod, lstat, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { sha256Digest } from "@auora/release-engine";
import { DesignCiError } from "./errors.js";
import { assertNoCanonicalCollisions, safeDestination } from "./paths.js";

export interface FileMutationInput {
  path: string;
  bytes: string | Uint8Array;
  expectedPreimage?: string | null;
  mode?: number;
}

export interface FileSnapshot {
  exists: boolean;
  digest: string | null;
  mode: number | null;
}

export interface PlannedFileMutation {
  path: string;
  absolutePath: string;
  bytes: Uint8Array;
  nextDigest: string;
  nextMode: number;
  previous: FileSnapshot;
  noOp: boolean;
}

export interface FileTransactionPlan {
  id: string;
  root: string;
  recoveryRoot: string;
  entries: readonly PlannedFileMutation[];
}

export interface FileTransactionResult {
  id: string;
  status: "dry-run" | "committed" | "rolled-back";
  changedPaths: string[];
  noOpPaths: string[];
  journalPath: string | null;
}

function bytesOf(value: string | Uint8Array): Uint8Array {
  return typeof value === "string" ? new TextEncoder().encode(value) : new Uint8Array(value);
}

async function optionalLstat(filePath: string) {
  try {
    return await lstat(filePath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

async function snapshot(filePath: string): Promise<FileSnapshot> {
  const stat = await optionalLstat(filePath);
  if (!stat) return { exists: false, digest: null, mode: null };
  if (stat.isSymbolicLink()) {
    throw new DesignCiError("SYMLINK_REJECTED", "A transaction target may not be a symbolic link.", { path: filePath });
  }
  if (!stat.isFile()) {
    throw new DesignCiError("FILE_COLLISION", "A transaction target already exists and is not a file.", { path: filePath });
  }
  return {
    exists: true,
    digest: sha256Digest(await readFile(filePath)),
    mode: stat.mode & 0o777,
  };
}

function validateTransactionId(id: string): string {
  if (!/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/u.test(id)) {
    throw new DesignCiError("INVALID_PATH", "A transaction id must be a lowercase, filesystem-safe identifier.", { id });
  }
  return id;
}

export async function prepareFileTransaction(input: {
  id: string;
  root: string;
  mutations: readonly FileMutationInput[];
}): Promise<FileTransactionPlan> {
  const id = validateTransactionId(input.id);
  if (input.mutations.length === 0) {
    throw new DesignCiError("TRANSACTION_FAILED", "A file transaction requires at least one mutation.");
  }
  const paths = assertNoCanonicalCollisions(input.mutations.map(({ path: filePath }) => filePath));
  const entries: PlannedFileMutation[] = [];

  for (const [index, mutation] of input.mutations.entries()) {
    const relativePath = paths[index];
    if (!relativePath) throw new DesignCiError("TRANSACTION_FAILED", "A transaction lost a canonical destination path.");
    const destination = await safeDestination(input.root, relativePath);
    const previous = await snapshot(destination.absolutePath);
    const bytes = bytesOf(mutation.bytes);
    const nextDigest = sha256Digest(bytes);

    if (mutation.expectedPreimage === null && previous.exists) {
      throw new DesignCiError("PREIMAGE_MISMATCH", "A transaction expected to create a file that already exists.", { path: relativePath });
    }
    if (typeof mutation.expectedPreimage === "string" && mutation.expectedPreimage !== previous.digest) {
      throw new DesignCiError("PREIMAGE_MISMATCH", "A transaction preimage no longer matches the planned file.", {
        path: relativePath,
        expected: mutation.expectedPreimage,
        actual: previous.digest ?? "missing",
      });
    }
    if (mutation.expectedPreimage === undefined && previous.exists && previous.digest !== nextDigest) {
      throw new DesignCiError("FILE_COLLISION", "A differing destination file requires an explicit expected preimage.", {
        path: relativePath,
        actual: previous.digest ?? "missing",
        next: nextDigest,
      });
    }

    entries.push({
      path: relativePath,
      absolutePath: destination.absolutePath,
      bytes,
      nextDigest,
      nextMode: mutation.mode ?? previous.mode ?? 0o644,
      previous,
      noOp: previous.digest === nextDigest,
    });
  }

  const root = entries[0]?.absolutePath ? (await safeDestination(input.root, entries[0].path)).root : path.resolve(input.root);
  return {
    id,
    root,
    recoveryRoot: path.join(root, ".auora", "recovery", id),
    entries: entries.sort((left, right) => left.path.localeCompare(right.path)),
  };
}

async function writeJournal(plan: FileTransactionPlan, status: string, applied: readonly string[], error?: string): Promise<string> {
  const journalPath = path.join(plan.recoveryRoot, "journal.json");
  const payload = {
    schemaVersion: "auora.file-transaction/1.0.0",
    id: plan.id,
    status,
    root: plan.root,
    entries: plan.entries.map((entry) => ({
      path: entry.path,
      previous: entry.previous,
      nextDigest: entry.nextDigest,
      nextMode: entry.nextMode,
      noOp: entry.noOp,
    })),
    applied: [...applied],
    ...(error ? { error } : {}),
  };
  await writeFile(journalPath, `${JSON.stringify(payload, null, 2)}\n`, { mode: 0o600 });
  return journalPath;
}

async function assertCurrentPreimage(entry: PlannedFileMutation): Promise<void> {
  const current = await snapshot(entry.absolutePath);
  if (current.exists !== entry.previous.exists || current.digest !== entry.previous.digest) {
    throw new DesignCiError("PREIMAGE_MISMATCH", "A file changed after the transaction was planned.", {
      path: entry.path,
      expected: entry.previous.digest ?? "missing",
      actual: current.digest ?? "missing",
    });
  }
}

export async function commitFileTransaction(
  plan: FileTransactionPlan,
  options: { dryRun?: boolean } = {},
): Promise<FileTransactionResult> {
  const changed = plan.entries.filter(({ noOp }) => !noOp);
  const noOpPaths = plan.entries.filter(({ noOp }) => noOp).map(({ path: filePath }) => filePath);
  if (options.dryRun) {
    return { id: plan.id, status: "dry-run", changedPaths: changed.map(({ path: filePath }) => filePath), noOpPaths, journalPath: null };
  }
  if (changed.length === 0) {
    return { id: plan.id, status: "committed", changedPaths: [], noOpPaths, journalPath: null };
  }

  const recoveryParent = path.dirname(plan.recoveryRoot);
  await mkdir(recoveryParent, { recursive: true, mode: 0o700 });
  try {
    await mkdir(plan.recoveryRoot, { mode: 0o700 });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") {
      throw new DesignCiError("TRANSACTION_EXISTS", "A transaction with this id already exists.", { id: plan.id });
    }
    throw error;
  }

  const stageRoot = path.join(plan.recoveryRoot, "stage");
  const backupRoot = path.join(plan.recoveryRoot, "backup");
  await mkdir(stageRoot, { recursive: true, mode: 0o700 });
  await mkdir(backupRoot, { recursive: true, mode: 0o700 });

  for (const entry of changed) {
    const staged = path.join(stageRoot, ...entry.path.split("/"));
    await mkdir(path.dirname(staged), { recursive: true, mode: 0o700 });
    await writeFile(staged, entry.bytes, { flag: "wx", mode: entry.nextMode });
    const stagedDigest = sha256Digest(await readFile(staged));
    if (stagedDigest !== entry.nextDigest) {
      throw new DesignCiError("POSTIMAGE_MISMATCH", "A staged file does not match its planned digest.", { path: entry.path });
    }
  }

  const applied: Array<{ entry: PlannedFileMutation; backupCreated: boolean }> = [];
  let journalPath = await writeJournal(plan, "prepared", []);
  try {
    for (const entry of changed) await assertCurrentPreimage(entry);

    for (const entry of changed) {
      await safeDestination(plan.root, entry.path);
      await mkdir(path.dirname(entry.absolutePath), { recursive: true });
      const staged = path.join(stageRoot, ...entry.path.split("/"));
      const backup = path.join(backupRoot, ...entry.path.split("/"));
      let backupCreated = false;
      if (entry.previous.exists) {
        await mkdir(path.dirname(backup), { recursive: true, mode: 0o700 });
        await rename(entry.absolutePath, backup);
        backupCreated = true;
      }
      applied.push({ entry, backupCreated });
      await rename(staged, entry.absolutePath);
      await chmod(entry.absolutePath, entry.nextMode);
      const current = await snapshot(entry.absolutePath);
      if (current.digest !== entry.nextDigest) {
        throw new DesignCiError("POSTIMAGE_MISMATCH", "A committed file does not match its planned digest.", { path: entry.path });
      }
      journalPath = await writeJournal(plan, "applying", applied.map(({ entry: item }) => item.path));
    }
    journalPath = await writeJournal(plan, "committed", applied.map(({ entry }) => entry.path));
    return { id: plan.id, status: "committed", changedPaths: changed.map(({ path: filePath }) => filePath), noOpPaths, journalPath };
  } catch (error) {
    try {
      for (const { entry, backupCreated } of [...applied].reverse()) {
        const current = await snapshot(entry.absolutePath);
        if (current.exists && current.digest !== entry.nextDigest) {
          throw new DesignCiError("RECOVERY_REQUIRED", "A concurrently changed postimage prevents automatic rollback.", {
            path: entry.path,
            expectedPostimage: entry.nextDigest,
            actual: current.digest ?? "missing",
          });
        }
        if (current.exists) await rm(entry.absolutePath, { force: true });
        if (backupCreated) {
          const backup = path.join(backupRoot, ...entry.path.split("/"));
          await mkdir(path.dirname(entry.absolutePath), { recursive: true });
          await rename(backup, entry.absolutePath);
          if (entry.previous.mode !== null) await chmod(entry.absolutePath, entry.previous.mode);
        }
      }
      await writeJournal(plan, "rolled-back", [], error instanceof Error ? error.message : "Transaction failed");
    } catch (recoveryError) {
      await writeJournal(plan, "recovery-required", applied.map(({ entry }) => entry.path), recoveryError instanceof Error ? recoveryError.message : "Recovery failed");
      if (recoveryError instanceof DesignCiError) throw recoveryError;
      throw new DesignCiError("RECOVERY_REQUIRED", "The transaction failed and automatic recovery could not complete.", { id: plan.id });
    }
    if (error instanceof DesignCiError) throw error;
    throw new DesignCiError("TRANSACTION_FAILED", "The transaction failed and its attempted writes were rolled back.", { id: plan.id });
  }
}

/**
 * Restores a previously committed transaction only while every current file is
 * still the exact postimage AUORA wrote. This is used when a post-apply recheck
 * rejects a patch; concurrent user edits always stop automatic restoration.
 */
export async function rollbackCommittedFileTransaction(plan: FileTransactionPlan, reason: string): Promise<FileTransactionResult> {
  const changed = plan.entries.filter(({ noOp }) => !noOp);
  const noOpPaths = plan.entries.filter(({ noOp }) => noOp).map(({ path: filePath }) => filePath);
  if (changed.length === 0) {
    return { id: plan.id, status: "rolled-back", changedPaths: [], noOpPaths, journalPath: null };
  }
  const backupRoot = path.join(plan.recoveryRoot, "backup");
  for (const entry of changed) {
    const current = await snapshot(entry.absolutePath);
    if (!current.exists || current.digest !== entry.nextDigest) {
      const journalPath = await writeJournal(plan, "recovery-required", changed.map(({ path: filePath }) => filePath), reason);
      throw new DesignCiError("RECOVERY_REQUIRED", "A current file no longer matches the committed postimage, so AUORA did not roll back any source.", {
        path: entry.path,
        expectedPostimage: entry.nextDigest,
        actual: current.digest ?? "missing",
        journalPath,
      });
    }
    if (entry.previous.exists) {
      const backup = path.join(backupRoot, ...entry.path.split("/"));
      const backupSnapshot = await snapshot(backup);
      if (backupSnapshot.digest !== entry.previous.digest) {
        const journalPath = await writeJournal(plan, "recovery-required", changed.map(({ path: filePath }) => filePath), reason);
        throw new DesignCiError("RECOVERY_REQUIRED", "A transaction backup is missing or does not match its recorded preimage.", {
          path: entry.path,
          journalPath,
        });
      }
    }
  }

  for (const entry of [...changed].reverse()) {
    await rm(entry.absolutePath, { force: true });
    if (entry.previous.exists) {
      const backup = path.join(backupRoot, ...entry.path.split("/"));
      await mkdir(path.dirname(entry.absolutePath), { recursive: true });
      await rename(backup, entry.absolutePath);
      if (entry.previous.mode !== null) await chmod(entry.absolutePath, entry.previous.mode);
    }
  }
  const journalPath = await writeJournal(plan, "rolled-back-after-recheck", [], reason);
  return {
    id: plan.id,
    status: "rolled-back",
    changedPaths: changed.map(({ path: filePath }) => filePath),
    noOpPaths,
    journalPath,
  };
}

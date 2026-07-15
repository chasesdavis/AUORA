import { mkdtemp, mkdir, readFile, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { sha256Digest } from "@auora/release-engine";
import { commitFileTransaction, prepareFileTransaction, rollbackCommittedFileTransaction } from "../src/index.js";

async function temporaryConsumer() {
  return mkdtemp(path.join(os.tmpdir(), "auora-design-ci-"));
}

describe("file transactions", () => {
  it("creates and replaces declared files while preserving unrelated work", async () => {
    const root = await temporaryConsumer();
    await mkdir(path.join(root, "src"));
    await writeFile(path.join(root, "src", "existing.ts"), "before\n");
    await writeFile(path.join(root, "unrelated.txt"), "mine\n");
    const previous = sha256Digest("before\n");

    const plan = await prepareFileTransaction({
      id: "install-one",
      root,
      mutations: [
        { path: "src/existing.ts", bytes: "after\n", expectedPreimage: previous },
        { path: "src/new.ts", bytes: "new\n", expectedPreimage: null },
      ],
    });
    const result = await commitFileTransaction(plan);

    expect(result.status).toBe("committed");
    expect(await readFile(path.join(root, "src", "existing.ts"), "utf8")).toBe("after\n");
    expect(await readFile(path.join(root, "src", "new.ts"), "utf8")).toBe("new\n");
    expect(await readFile(path.join(root, "unrelated.txt"), "utf8")).toBe("mine\n");
    expect(JSON.parse(await readFile(result.journalPath!, "utf8"))).toMatchObject({ status: "committed" });
  });

  it("treats identical bytes as a no-op without overwrite authority", async () => {
    const root = await temporaryConsumer();
    await writeFile(path.join(root, "same.txt"), "same\n");
    const plan = await prepareFileTransaction({ id: "no-op", root, mutations: [{ path: "same.txt", bytes: "same\n" }] });
    const result = await commitFileTransaction(plan, { dryRun: true });
    expect(result).toMatchObject({ status: "dry-run", changedPaths: [], noOpPaths: ["same.txt"], journalPath: null });
  });

  it("rejects differing collisions without an explicit preimage", async () => {
    const root = await temporaryConsumer();
    await writeFile(path.join(root, "collision.txt"), "user\n");
    await expect(prepareFileTransaction({ id: "collision", root, mutations: [{ path: "collision.txt", bytes: "auora\n" }] }))
      .rejects.toMatchObject({ code: "FILE_COLLISION" });
  });

  it("detects concurrent changes before committing any file", async () => {
    const root = await temporaryConsumer();
    await writeFile(path.join(root, "first.txt"), "one\n");
    const plan = await prepareFileTransaction({
      id: "concurrent",
      root,
      mutations: [
        { path: "first.txt", bytes: "updated\n", expectedPreimage: sha256Digest("one\n") },
        { path: "second.txt", bytes: "created\n", expectedPreimage: null },
      ],
    });
    await writeFile(path.join(root, "first.txt"), "concurrent user edit\n");

    await expect(commitFileTransaction(plan)).rejects.toMatchObject({ code: "PREIMAGE_MISMATCH" });
    expect(await readFile(path.join(root, "first.txt"), "utf8")).toBe("concurrent user edit\n");
    await expect(readFile(path.join(root, "second.txt"))).rejects.toMatchObject({ code: "ENOENT" });
  });

  it("rejects a destination beneath a symlink", async () => {
    const root = await temporaryConsumer();
    const outside = await temporaryConsumer();
    await symlink(outside, path.join(root, "linked"));
    await expect(prepareFileTransaction({ id: "symlink", root, mutations: [{ path: "linked/file.txt", bytes: "blocked\n" }] }))
      .rejects.toMatchObject({ code: "SYMLINK_REJECTED" });
  });

  it("restores exact committed postimages after a rejected recheck", async () => {
    const root = await temporaryConsumer();
    await writeFile(path.join(root, "existing.txt"), "before\n");
    const plan = await prepareFileTransaction({
      id: "recheck-rollback",
      root,
      mutations: [
        { path: "existing.txt", bytes: "after\n", expectedPreimage: sha256Digest("before\n") },
        { path: "created.txt", bytes: "created\n", expectedPreimage: null },
      ],
    });
    await commitFileTransaction(plan);
    const result = await rollbackCommittedFileTransaction(plan, "Requested behavior regressed.");
    expect(result.status).toBe("rolled-back");
    expect(await readFile(path.join(root, "existing.txt"), "utf8")).toBe("before\n");
    await expect(readFile(path.join(root, "created.txt"))).rejects.toMatchObject({ code: "ENOENT" });
    expect(JSON.parse(await readFile(result.journalPath!, "utf8"))).toMatchObject({ status: "rolled-back-after-recheck" });
  });

  it("does not partially restore when a committed postimage changed concurrently", async () => {
    const root = await temporaryConsumer();
    await writeFile(path.join(root, "first.txt"), "one\n");
    await writeFile(path.join(root, "second.txt"), "two\n");
    const plan = await prepareFileTransaction({
      id: "recheck-concurrent",
      root,
      mutations: [
        { path: "first.txt", bytes: "changed-one\n", expectedPreimage: sha256Digest("one\n") },
        { path: "second.txt", bytes: "changed-two\n", expectedPreimage: sha256Digest("two\n") },
      ],
    });
    await commitFileTransaction(plan);
    await writeFile(path.join(root, "second.txt"), "user edit\n");
    await expect(rollbackCommittedFileTransaction(plan, "Recheck rejected.")).rejects.toMatchObject({ code: "RECOVERY_REQUIRED" });
    expect(await readFile(path.join(root, "first.txt"), "utf8")).toBe("changed-one\n");
    expect(await readFile(path.join(root, "second.txt"), "utf8")).toBe("user edit\n");
  });
});

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { reconstructOriginalFixture, reconstructOriginalSource, reconstructOriginalStyles } from "./reconstruct.js";

interface OriginalSnapshot {
  files: readonly { path: string; digest: string }[];
}

function digest(value: string): string {
  return `sha256:${createHash("sha256").update(value).digest("hex")}`;
}

describe("Nacre Original byte reconstruction", () => {
  it("reconstructs every canonical no-queue file byte-for-byte", async () => {
    const [fixture, source, styles, snapshotText] = await Promise.all([
      readFile(new URL("../../fixture.ts", import.meta.url), "utf8"),
      readFile(new URL("../../source.tsx", import.meta.url), "utf8"),
      readFile(new URL("../../styles.css", import.meta.url), "utf8"),
      readFile(new URL("../../intent/original-proof-snapshot.json", import.meta.url), "utf8"),
    ]);
    const snapshot = JSON.parse(snapshotText) as OriginalSnapshot;
    const reconstructed = new Map([
      ["fixture.ts", reconstructOriginalFixture(fixture)],
      ["source.tsx", reconstructOriginalSource(source)],
      ["styles.css", reconstructOriginalStyles(styles)],
    ]);

    for (const file of snapshot.files) {
      expect(digest(reconstructed.get(file.path) ?? ""), file.path).toBe(file.digest);
    }
  });
});

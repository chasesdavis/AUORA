import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  reconstructOriginalFixture,
  reconstructOriginalSource,
  reconstructOriginalStyles,
} from "../../packages/artifacts-react/src/templates/nacre-control-plane/proof/original/reconstruct.js";
import { sha256 } from "./canonical.js";

const NACRE_ROOT = "packages/artifacts-react/src/templates/nacre-control-plane" as const;
const SNAPSHOT_PATH = `${NACRE_ROOT}/intent/original-proof-snapshot.json` as const;

interface OriginalSnapshot {
  readonly schemaVersion: "1.0.0";
  readonly id: string;
  readonly files: readonly {
    readonly path: "fixture.ts" | "source.tsx" | "styles.css";
    readonly digest: string;
  }[];
  readonly snapshotDigest: string;
}

export interface ReconstructedOriginal {
  readonly bytesByPath: ReadonlyMap<"fixture.ts" | "source.tsx" | "styles.css", string>;
  readonly fileDigests: Readonly<Record<"fixture.ts" | "source.tsx" | "styles.css", string>>;
  readonly snapshotId: string;
  readonly declaredSnapshotDigest: string;
  readonly attestationDigest: string;
}

function parseSnapshot(value: unknown): OriginalSnapshot {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Nacre Original snapshot must be a JSON object.");
  const candidate = value as Partial<OriginalSnapshot>;
  if (
    candidate.schemaVersion !== "1.0.0"
    || typeof candidate.id !== "string"
    || !Array.isArray(candidate.files)
    || candidate.files.length !== 3
    || typeof candidate.snapshotDigest !== "string"
  ) {
    throw new Error("Nacre Original snapshot has an invalid structure.");
  }
  const expected = ["fixture.ts", "source.tsx", "styles.css"];
  const paths = candidate.files.map(({ path: filePath }) => filePath).sort();
  if (paths.some((filePath, index) => filePath !== expected[index])) throw new Error("Nacre Original snapshot must bind exactly three canonical files.");
  if (candidate.files.some(({ digest }) => !/^sha256:[a-f0-9]{64}$/u.test(digest))) throw new Error("Nacre Original snapshot contains an invalid digest.");
  return candidate as OriginalSnapshot;
}

export async function reconstructAndVerifyOriginal(projectRoot: string): Promise<ReconstructedOriginal> {
  const templateRoot = path.join(projectRoot, NACRE_ROOT);
  const [fixture, source, styles, snapshotText] = await Promise.all([
    readFile(path.join(templateRoot, "fixture.ts"), "utf8"),
    readFile(path.join(templateRoot, "source.tsx"), "utf8"),
    readFile(path.join(templateRoot, "styles.css"), "utf8"),
    readFile(path.join(projectRoot, SNAPSHOT_PATH), "utf8"),
  ]);
  const snapshot = parseSnapshot(JSON.parse(snapshotText) as unknown);
  const bytesByPath = new Map<"fixture.ts" | "source.tsx" | "styles.css", string>([
    ["fixture.ts", reconstructOriginalFixture(fixture)],
    ["source.tsx", reconstructOriginalSource(source)],
    ["styles.css", reconstructOriginalStyles(styles)],
  ]);
  const fileDigests = Object.fromEntries([...bytesByPath].map(([filePath, bytes]) => [filePath, sha256(bytes)])) as Record<
    "fixture.ts" | "source.tsx" | "styles.css",
    string
  >;
  for (const file of snapshot.files) {
    if (fileDigests[file.path] !== file.digest) {
      throw new Error(`Nacre Original reconstruction digest mismatch for ${file.path}: expected ${file.digest}, received ${fileDigests[file.path]}.`);
    }
  }
  const attestationDigest = sha256(JSON.stringify({
    schemaVersion: snapshot.schemaVersion,
    snapshotId: snapshot.id,
    files: snapshot.files.map(({ path: filePath, digest }) => ({ path: filePath, digest })),
  }));
  return {
    bytesByPath,
    fileDigests,
    snapshotId: snapshot.id,
    declaredSnapshotDigest: snapshot.snapshotDigest,
    attestationDigest,
  };
}

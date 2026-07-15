import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { PACKED_PACKAGE_DIRECTORIES, PACKED_PACKAGE_NAMES, type PackedPackageName } from "./constants.js";
import { sha256 } from "./canonical.js";
import { runCommand } from "./process.js";
import type { PackedArchiveReference } from "./template.js";

export interface AuditedPackedArchive extends PackedArchiveReference {
  readonly files: readonly string[];
  readonly manifest: Readonly<Record<string, unknown>>;
}

const forbiddenPath = /(^|\/)(?:test|tests|__tests__|node_modules|runs|coverage|playwright-report)(\/|$)|\.tsbuildinfo$/iu;
const forbiddenContent = /(?:\/Users\/|[A-Za-z]:\\Users\\|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|"workspace:[^"]*")/u;

function parsedPackJson(stdout: string): { filename: string } {
  const start = stdout.indexOf("{");
  if (start < 0) throw new Error("pnpm pack did not return a JSON record.");
  const parsed = JSON.parse(stdout.slice(start)) as unknown;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) || typeof (parsed as { filename?: unknown }).filename !== "string") {
    throw new Error("pnpm pack returned an invalid JSON record.");
  }
  return parsed as { filename: string };
}

function manifestName(value: unknown): value is PackedPackageName {
  return typeof value === "string" && (PACKED_PACKAGE_NAMES as readonly string[]).includes(value);
}

async function inspectArchive(projectRoot: string, archivePath: string, expectedName: PackedPackageName): Promise<AuditedPackedArchive> {
  const listed = await runCommand({ command: "tar", args: ["-tzf", archivePath], cwd: projectRoot });
  const files = listed.stdout.trim().split("\n").filter(Boolean).map((entry) => entry.replace(/^package\//u, "")).sort();
  if (!files.includes("package.json") || !files.includes("LICENSE")) throw new Error(`${expectedName} archive lacks package.json or LICENSE.`);
  if (files.some((file) => forbiddenPath.test(file))) throw new Error(`${expectedName} archive contains a forbidden path.`);
  const manifestResult = await runCommand({ command: "tar", args: ["-xOzf", archivePath, "package/package.json"], cwd: projectRoot });
  const manifest = JSON.parse(manifestResult.stdout) as Record<string, unknown>;
  if (!manifestName(manifest.name) || manifest.name !== expectedName) throw new Error(`${expectedName} archive has the wrong package name.`);
  for (const file of files) {
    if (!/\.(?:js|mjs|cjs|json|css|md|d\.ts)$/iu.test(file) && !["LICENSE", "README"].some((name) => path.basename(file).startsWith(name))) continue;
    const extracted = await runCommand({ command: "tar", args: ["-xOzf", archivePath, `package/${file}`], cwd: projectRoot });
    if (forbiddenContent.test(extracted.stdout)) throw new Error(`${expectedName} archive contains forbidden private or workspace material.`);
  }
  return {
    name: expectedName,
    archivePath,
    digest: sha256(await readFile(archivePath)),
    files,
    manifest,
  };
}

export async function packAuditedAuoraArchives(input: {
  projectRoot: string;
  destination: string;
}): Promise<AuditedPackedArchive[]> {
  const results: AuditedPackedArchive[] = [];
  for (const name of PACKED_PACKAGE_NAMES) {
    const directory = path.join(input.projectRoot, PACKED_PACKAGE_DIRECTORIES[name]);
    const packed = await runCommand({
      command: "pnpm",
      args: ["pack", "--pack-destination", input.destination, "--json"],
      cwd: directory,
      timeoutMs: 120_000,
    });
    const archive = parsedPackJson(packed.stdout);
    results.push(await inspectArchive(input.projectRoot, path.resolve(directory, archive.filename), name));
  }
  const destinationFiles = (await readdir(input.destination)).filter((file) => file.endsWith(".tgz"));
  if (destinationFiles.length !== PACKED_PACKAGE_NAMES.length) throw new Error("Packed archive destination must contain exactly four tarballs.");
  return results;
}

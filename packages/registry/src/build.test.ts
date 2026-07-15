import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { afterEach, describe, expect, it } from "vitest";
import { buildRegistry, createLibraryIndex, createShadcnIndex, createShadcnItem } from "./build.js";
import { getPublicItem, registryItems } from "./index.js";

const temporaryDirectories: string[] = [];
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })));
});

describe("registry builder", () => {
  it("separates the AUORA library manifest from the shadcn install index", () => {
    const library = createLibraryIndex(registryItems);
    const shadcn = createShadcnIndex(registryItems);
    expect(library.items).toHaveLength(registryItems.length);
    expect(library.items.every((item) => item.installAvailable === false)).toBe(true);
    expect(shadcn.items).toHaveLength(0);
  });

  it("embeds real source in shadcn payloads", async () => {
    const item = getPublicItem("decision-ledger");
    if (!item) throw new Error("Missing decision-ledger fixture.");
    const payload = await createShadcnItem(item);
    expect(payload.name).toBe("decision-ledger");
    expect(payload.files[0]?.content).toContain("DecisionLedger");
  });

  it("writes no legacy install manifests while keeping the complete preview catalog inspectable", async () => {
    const outputRoot = await mkdtemp(path.join(tmpdir(), "auora-registry-"));
    temporaryDirectories.push(outputRoot);
    await buildRegistry({ outputRoot });
    const library = JSON.parse(await readFile(path.join(outputRoot, "library.json"), "utf8")) as { items: unknown[] };
    expect(library.items).toHaveLength(registryItems.length);
    await expect(readFile(path.join(outputRoot, "intent-command.json"), "utf8")).rejects.toThrow();
    await expect(readFile(path.join(outputRoot, "signal-table.json"), "utf8")).rejects.toThrow();
    await expect(readFile(path.join(outputRoot, "downloads", "artifact-review-agent.json"), "utf8")).rejects.toThrow();
  });

  it("extracts every exact-source flagship locally and compiles it strictly without authorizing publication", async () => {
    const consumerRoot = await mkdtemp(path.join(tmpdir(), "auora-consumer-"));
    temporaryDirectories.push(consumerRoot);
    const entryFiles: string[] = [];
    const installable = registryItems.filter((item) => item.tags.includes("Flagship"));
    expect(installable).toHaveLength(12);

    for (const item of installable) {
      const payload = await createShadcnItem(item);
      for (const file of payload.files) {
        const target = path.join(consumerRoot, file.path);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, file.content);
        if (file.path.endsWith(".tsx")) entryFiles.push(target);
      }
    }

    const cssTypes = path.join(consumerRoot, "css.d.ts");
    await writeFile(cssTypes, 'declare module "*.module.css" { const styles: Record<string, string>; export default styles; }\n');
    await mkdir(path.join(consumerRoot, "node_modules", "@types"), { recursive: true });
    await symlink(path.join(packageRoot, "node_modules", "react"), path.join(consumerRoot, "node_modules", "react"), "dir");
    await symlink(path.join(packageRoot, "node_modules", "@types", "react"), path.join(consumerRoot, "node_modules", "@types", "react"), "dir");
    const program = ts.createProgram([...entryFiles, cssTypes], {
      allowSyntheticDefaultImports: true,
      esModuleInterop: true,
      exactOptionalPropertyTypes: true,
      jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.NodeNext,
      moduleResolution: ts.ModuleResolutionKind.NodeNext,
      noEmit: true,
      noUncheckedIndexedAccess: true,
      skipLibCheck: true,
      strict: true,
      target: ts.ScriptTarget.ES2022,
    });
    const diagnostics = ts.getPreEmitDiagnostics(program);
    expect(
      diagnostics.map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n")),
    ).toEqual([]);
  }, 20_000);
});

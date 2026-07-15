import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { getPublicItem, libraryFamilies, listPublicItems, registryItems } from "./index.js";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("public registry catalog", () => {
  it("publishes an honestly graded collection across every AUORA family", () => {
    expect(libraryFamilies).toEqual([
      "Components",
      "Sections",
      "Templates",
      "Motion",
      "Mobile",
      "Backgrounds",
      "Agent kits",
    ]);
    expect(registryItems.length).toBeGreaterThanOrEqual(45);
    for (const family of libraryFamilies) {
      expect(registryItems.some((item) => item.family === family), family).toBe(true);
    }
    expect(registryItems.filter((item) => item.maturity === "ready")).toHaveLength(0);
    expect(registryItems.filter((item) => item.maturity === "preview")).toHaveLength(44);
    expect(registryItems.filter((item) => item.maturity === "lab")).toHaveLength(16);
    for (const family of libraryFamilies) {
      expect(registryItems.some((item) => item.family === family), family).toBe(true);
    }
  });

  it("gives every flagship an exact-source, non-colliding public entry", () => {
    const flagships = registryItems.filter((item) => item.tags.includes("Flagship"));
    expect(flagships).toHaveLength(12);
    expect(new Set(flagships.map((item) => item.delivery.files[0]?.target)).size).toBe(12);
    for (const item of flagships) {
      expect(item.exportName).toBeTruthy();
      expect(item.usage).toContain(item.exportName);
      expect(item.verification?.previewIdentity).toBe("exact-source");
      expect(item.delivery.kind).toBe("shadcn");
      expect(item.delivery.files.some((file) => file.shared && file.target.endsWith("flagship.module.css"))).toBe(true);
    }
  });

  it("uses unique install-safe slugs and complete public metadata", () => {
    expect(new Set(registryItems.map(({ slug }) => slug)).size).toBe(registryItems.length);
    expect(
      registryItems.every(
        (item) =>
          /^[a-z0-9-]+$/.test(item.slug) &&
          /^\d+\.\d+\.\d+$/.test(item.version) &&
          item.license === "MIT" &&
          item.tags.length >= 2 &&
          item.accessibilityNotes.length > 0 &&
          item.stateNotes.length > 0 &&
          item.delivery.files.length > 0,
      ),
    ).toBe(true);
  });

  it("backs every delivery manifest with a real parseable source", () => {
    for (const item of registryItems) {
      for (const file of item.delivery.files) {
        const sourcePath = path.join(packageRoot, file.source);
        expect(existsSync(sourcePath), `${item.slug}: ${file.source}`).toBe(true);
        const source = readFileSync(sourcePath, "utf8");
        expect(source.trim().length, `${item.slug}: empty source`).toBeGreaterThan(40);
        if (file.mediaType === "text/typescript-jsx") {
          const result = ts.transpileModule(source, {
            compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
            reportDiagnostics: true,
          });
          expect(result.diagnostics ?? [], `${item.slug}: TSX syntax`).toEqual([]);
        } else if (file.mediaType === "text/css") {
          expect(source).toMatch(/prefers-reduced-motion/);
        } else {
          const json = JSON.parse(source) as { name?: string; version?: string; license?: string };
          expect(json).toMatchObject({ version: item.version, license: item.license });
          expect(json.name).toBeTruthy();
        }
      }
    }
  });

  it("publishes no commerce fields or unsupported evidence claims", () => {
    const serialized = JSON.stringify(listPublicItems());
    expect(serialized).not.toMatch(/price|checkout|membership|offerCode/i);
    expect(serialized).not.toMatch(/publishable|provenanceVerified|visualOriginality/i);
  });

  it("returns defensive copies from the public interface", () => {
    const item = getPublicItem("brief-prism");
    expect(item?.title).toBe("Brief Prism");
    if (!item) throw new Error("Missing fixture.");
    item.tags.push("mutation");
    item.delivery.files[0]!.target = "changed";
    expect(getPublicItem("brief-prism")?.tags).not.toContain("mutation");
    expect(getPublicItem("brief-prism")?.delivery.files[0]?.target).not.toBe("changed");
    expect(getPublicItem("missing")).toBeUndefined();
  });
});

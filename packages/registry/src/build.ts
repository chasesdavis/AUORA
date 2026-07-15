import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { registryItems, type PublicLibraryItem } from "./index.js";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const defaultOutputRoot = path.join(packageRoot, "generated");
// The V1 registry is presentation-only. Install delivery is owned by the
// signed V2 catalog and must never be inferred from legacy preview metadata.
const isInstallable = (_item: PublicLibraryItem) => false;

export function createLibraryIndex(items: PublicLibraryItem[]) {
  return {
    schemaVersion: 1,
    name: "auora",
    license: "MIT",
    items: items.map((item) => ({
      slug: item.slug,
      title: item.title,
      description: item.description,
      family: item.family,
      version: item.version,
      license: item.license,
      maturity: item.maturity,
      tags: item.tags,
      docsPath: item.docsPath,
      sourcePath: item.sourcePath,
      accessibilityNotes: item.accessibilityNotes,
      stateNotes: item.stateNotes,
      delivery: item.delivery,
      exportName: item.exportName,
      usage: item.usage,
      anatomy: item.anatomy,
      verification: item.verification,
      installAvailable: isInstallable(item),
      manifestPath: isInstallable(item) && item.delivery.kind === "shadcn" ? `/r/${item.slug}.json` : undefined,
      downloadPath: isInstallable(item) && item.delivery.kind === "direct" ? `/r/downloads/${item.slug}${path.extname(item.delivery.files[0]?.target ?? "")}` : undefined,
    })),
  };
}

export function createShadcnIndex(items: PublicLibraryItem[]) {
  const installable = items.filter((item) => isInstallable(item) && item.delivery.kind === "shadcn");
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "auora",
    homepage: "https://auora.design",
    items: installable.map((item) => {
      if (item.delivery.kind !== "shadcn") throw new Error("Unreachable delivery mismatch.");
      return {
        name: item.slug,
        type: item.delivery.registryType,
        title: item.title,
        description: item.description,
        files: item.delivery.files.map((file) => ({ path: file.target, type: file.fileType })),
      };
    }),
  };
}

export async function createShadcnItem(item: PublicLibraryItem, root = packageRoot) {
  if (item.delivery.kind !== "shadcn") {
    throw new Error(`${item.slug} is a direct-download artifact.`);
  }
  const files = await Promise.all(
    item.delivery.files.map(async (file) => ({
      path: file.target,
      type: file.fileType,
      content: await readFile(path.join(root, file.source), "utf8"),
    })),
  );
  const digest = createHash("sha256")
    .update(files.map((file) => `${file.path}\n${file.content}`).join("\n---\n"))
    .digest("hex");
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.slug,
    type: item.delivery.registryType,
    title: item.title,
    description: item.description,
    dependencies: item.delivery.dependencies,
    files,
    meta: {
      exportName: item.exportName,
      maturity: item.maturity,
      sourceDigest: `sha256:${digest}`,
      verification: item.verification,
    },
  };
}

export async function buildRegistry({
  items = registryItems,
  outputRoot = defaultOutputRoot,
}: {
  items?: PublicLibraryItem[];
  outputRoot?: string;
} = {}): Promise<void> {
  await rm(outputRoot, { recursive: true, force: true });
  await mkdir(path.join(outputRoot, "downloads"), { recursive: true });

  await writeFile(
    path.join(outputRoot, "library.json"),
    `${JSON.stringify(createLibraryIndex(items), null, 2)}\n`,
  );
  await writeFile(
    path.join(outputRoot, "registry.json"),
    `${JSON.stringify(createShadcnIndex(items), null, 2)}\n`,
  );

  await Promise.all(
    items.filter(isInstallable).map(async (item) => {
      if (item.delivery.kind === "shadcn") {
        const payload = await createShadcnItem(item);
        await writeFile(
          path.join(outputRoot, `${item.slug}.json`),
          `${JSON.stringify(payload, null, 2)}\n`,
        );
        return;
      }
      await Promise.all(
        item.delivery.files.map(async (file) => {
          const extension = path.extname(file.target);
          await copyFile(
            path.join(packageRoot, file.source),
            path.join(outputRoot, "downloads", `${item.slug}${extension}`),
          );
        }),
      );
    }),
  );

  process.stdout.write(`[auora:registry] built ${items.length} items in ${outputRoot}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  await buildRegistry();
}

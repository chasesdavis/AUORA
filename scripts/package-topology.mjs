import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

export const SUPPORTED_PRODUCT_PACKAGE = "@auora/cli";

export const EXPECTED_PUBLISHABLE_PACKAGES = Object.freeze([
  "@auora/catalog-contracts",
  "@auora/cli",
  "@auora/design-ci",
  "@auora/release-engine",
]);

export function runtimeAuoraDependencies(manifest) {
  return [...new Set([
    ...Object.keys(manifest.dependencies ?? {}),
    ...Object.keys(manifest.optionalDependencies ?? {}),
  ].filter((name) => name.startsWith("@auora/")))].sort();
}

export async function readPackageManifests(projectRoot) {
  const packagesRoot = path.join(projectRoot, "packages");
  const entries = await readdir(packagesRoot, { withFileTypes: true });
  const manifests = [];

  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    if (!entry.isDirectory()) continue;
    const directory = path.join(packagesRoot, entry.name);
    try {
      const manifest = JSON.parse(await readFile(path.join(directory, "package.json"), "utf8"));
      if (typeof manifest.name === "string") manifests.push({ directory, manifest });
    } catch {
      // Package-like directories without a valid manifest are outside this topology.
    }
  }

  return manifests;
}

export function resolveAuoraClosure(startPackage, manifestsByName) {
  const visited = new Set();
  const pending = [startPackage];

  while (pending.length > 0) {
    const packageName = pending.pop();
    if (visited.has(packageName)) continue;
    const manifest = manifestsByName.get(packageName);
    if (!manifest) throw new Error(`${packageName} does not resolve to a workspace or packed manifest`);
    visited.add(packageName);
    for (const dependency of runtimeAuoraDependencies(manifest)) pending.push(dependency);
  }

  return [...visited].sort();
}

export function sameMembers(left, right) {
  return left.length === right.length && left.every((item, index) => item === right[index]);
}

#!/usr/bin/env node

import {
  EXPECTED_PUBLISHABLE_PACKAGES,
  SUPPORTED_PRODUCT_PACKAGE,
  readPackageManifests,
  resolveAuoraClosure,
  runtimeAuoraDependencies,
  sameMembers,
} from "./package-topology.mjs";

const projectRoot = process.cwd();

function fail(message) {
  throw new Error(message);
}

async function main() {
  const packages = await readPackageManifests(projectRoot);
  const manifestsByName = new Map(packages.map(({ manifest }) => [manifest.name, manifest]));
  const publishable = packages
    .filter(({ manifest }) => manifest.private !== true)
    .map(({ manifest }) => manifest.name)
    .sort();

  if (!sameMembers(publishable, EXPECTED_PUBLISHABLE_PACKAGES)) {
    fail(`Publishable package set must be exactly ${EXPECTED_PUBLISHABLE_PACKAGES.join(", ")}; received ${publishable.join(", ")}`);
  }

  for (const { manifest } of packages) {
    if (!EXPECTED_PUBLISHABLE_PACKAGES.includes(manifest.name) && manifest.private !== true) {
      fail(`${manifest.name} must remain workspace-private in v0.1`);
    }
  }

  for (const packageName of EXPECTED_PUBLISHABLE_PACKAGES) {
    const manifest = manifestsByName.get(packageName);
    if (!manifest) fail(`${packageName} is missing from the workspace`);
    for (const dependency of runtimeAuoraDependencies(manifest)) {
      if (!EXPECTED_PUBLISHABLE_PACKAGES.includes(dependency)) {
        fail(`${packageName} has private or unknown AUORA runtime dependency ${dependency}`);
      }
    }
  }

  const closure = resolveAuoraClosure(SUPPORTED_PRODUCT_PACKAGE, manifestsByName);
  if (!sameMembers(closure, EXPECTED_PUBLISHABLE_PACKAGES)) {
    fail(`${SUPPORTED_PRODUCT_PACKAGE} runtime closure must be exactly ${EXPECTED_PUBLISHABLE_PACKAGES.join(", ")}; received ${closure.join(", ")}`);
  }

  const cli = manifestsByName.get(SUPPORTED_PRODUCT_PACKAGE);
  if (cli?.bin?.auora !== "./dist/cli.js") fail(`${SUPPORTED_PRODUCT_PACKAGE} must expose only the supported auora command entry point`);

  process.stdout.write(`${JSON.stringify({
    schemaVersion: 1,
    status: "passed",
    supportedProduct: SUPPORTED_PRODUCT_PACKAGE,
    publishablePackages: publishable,
    cliRuntimeClosure: closure,
  }, null, 2)}\n`);
}

await main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : "Package topology validation failed"}\n`);
  process.exitCode = 1;
});

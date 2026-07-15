#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  EXPECTED_PUBLISHABLE_PACKAGES,
  SUPPORTED_PRODUCT_PACKAGE,
  resolveAuoraClosure,
  runtimeAuoraDependencies,
  sameMembers,
} from "./package-topology.mjs";

const projectRoot = process.cwd();
const packagesRoot = path.join(projectRoot, "packages");
const forbiddenPaths = [
  /(^|\/)(?:test|tests|__tests__)(\/|$)/i,
  /(^|\/)node_modules(\/|$)/i,
  /(^|\/)(?:runs|drafts|cache|coverage|playwright-report)(\/|$)/i,
  /\.tsbuildinfo$/i,
  /(^|\/)\.env(?:\.|$)/i,
  /(^|\/)\.DS_Store$/,
];
const forbiddenContent = [
  { label: "local absolute path", pattern: /\/Users\/chase|[A-Za-z]:\\Users\\/ },
  { label: "private-corpus environment hook", pattern: /AUORA_PRIVATE_CORPUS_ROOT/ },
  { label: "private-corpus directory", pattern: /(?:prompts|sections|backgrounds)\/(?:free|premium|sceneai)\// },
  { label: "private key material", pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  { label: "unresolved workspace dependency", pattern: /"workspace:[^"]*"/ },
];
const textExtensions = new Set([".css", ".d.ts", ".html", ".js", ".json", ".map", ".md", ".mjs", ".svg", ".txt", ".yaml", ".yml"]);

function fail(message) {
  throw new Error(message);
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
  if (result.status !== 0) {
    const detail = [result.stdout, result.stderr].filter(Boolean).join("\n").trim();
    fail(`${command} failed while auditing a package${detail ? `:\n${detail}` : ""}`);
  }
  return result.stdout;
}

async function publicPackageDirectories() {
  const entries = await readdir(packagesRoot, { withFileTypes: true });
  const directories = [];
  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    if (!entry.isDirectory()) continue;
    const directory = path.join(packagesRoot, entry.name);
    try {
      const manifest = JSON.parse(await readFile(path.join(directory, "package.json"), "utf8"));
      if (manifest.private !== true) directories.push({ directory, name: manifest.name });
    } catch {
      // Directories without a valid package manifest are not publishable packages.
    }
  }
  const packageNames = directories.map(({ name }) => name).sort();
  if (!sameMembers(packageNames, EXPECTED_PUBLISHABLE_PACKAGES)) {
    fail(`Packed package set must be exactly ${EXPECTED_PUBLISHABLE_PACKAGES.join(", ")}; received ${packageNames.join(", ")}`);
  }
  return directories;
}

async function auditPackage(packageDirectory, packageName, destination) {
  const packOutput = run("pnpm", ["pack", "--pack-destination", destination, "--json"], packageDirectory);
  const jsonStart = packOutput.indexOf("{");
  if (jsonStart < 0) fail(`${packageName} pack output did not contain its JSON manifest`);
  const packed = JSON.parse(packOutput.slice(jsonStart));
  const files = packed.files.map(({ path: filePath }) => filePath);
  let packedManifest;
  if (!files.includes("LICENSE")) fail(`${packageName} does not ship LICENSE`);
  if (!files.includes("package.json")) fail(`${packageName} does not ship package.json`);
  for (const filePath of files) {
    if (forbiddenPaths.some((pattern) => pattern.test(filePath))) fail(`${packageName} includes forbidden path class`);
    const extension = filePath.endsWith(".d.ts") ? ".d.ts" : path.extname(filePath).toLowerCase();
    if (!textExtensions.has(extension) && !["LICENSE", "README"].some((name) => path.basename(filePath).startsWith(name))) continue;
    const contents = run("tar", ["-xOzf", packed.filename, `package/${filePath}`], projectRoot);
    if (filePath === "package.json") packedManifest = JSON.parse(contents);
    for (const rule of forbiddenContent) {
      if (rule.pattern.test(contents)) fail(`${packageName} contains ${rule.label}`);
    }
  }
  if (!packedManifest) fail(`${packageName} packed manifest could not be inspected`);
  return {
    name: packageName,
    files: files.length,
    archive: packed.filename,
    manifest: packedManifest,
    auoraRuntimeDependencies: runtimeAuoraDependencies(packedManifest),
  };
}

async function verifyPackedConsumer(results, destination) {
  const consumerDirectory = path.join(destination, "consumer");
  await mkdir(consumerDirectory, { recursive: true });
  const dependencies = Object.fromEntries(results.map(({ name, archive }) => [name, `file:${archive}`]));
  await writeFile(path.join(consumerDirectory, "package.json"), `${JSON.stringify({
    name: "auora-packed-consumer-audit",
    version: "0.0.0",
    private: true,
    type: "module",
    dependencies,
    pnpm: { overrides: dependencies },
  }, null, 2)}\n`);

  run("pnpm", ["install", "--ignore-scripts", "--frozen-lockfile=false"], consumerDirectory);
  const imports = EXPECTED_PUBLISHABLE_PACKAGES.map((packageName) => `import(${JSON.stringify(packageName)})`).join(",");
  run("node", ["--input-type=module", "--eval", `await Promise.all([${imports}])`], consumerDirectory);
  const help = run(path.join(consumerDirectory, "node_modules", ".bin", "auora"), ["--help"], consumerDirectory);
  if (!help.includes("Design CI for agent-built interfaces")) fail("Packed @auora/cli did not execute its supported command interface in the isolated consumer");
  const playwrightProbe = [
    'import { spawnSync } from "node:child_process";',
    'import { resolvePlaywrightCliPath } from "@auora/cli";',
    "const cliPath = await resolvePlaywrightCliPath();",
    'const result = spawnSync(process.execPath, [cliPath, "--help"], { encoding: "utf8" });',
    'if (result.status !== 0) throw new Error(`Resolved Playwright CLI failed: ${result.stderr || result.stdout}`);',
    'const help = `${result.stdout || ""}\n${result.stderr || ""}`;',
    'if (!help.toLowerCase().includes("playwright") || !help.includes("install")) throw new Error(`Resolved Playwright CLI returned unexpected help output: ${help}`);',
  ].join("\n");
  run("node", ["--input-type=module", "--eval", playwrightProbe], consumerDirectory);

  return { install: "passed", imports: "passed", cliHelp: "passed", browserCommandDiscovery: "passed" };
}

async function main() {
  const destination = await mkdtemp(path.join(os.tmpdir(), "auora-pack-audit-"));
  try {
    const packages = await publicPackageDirectories();
    const results = [];
    for (const item of packages) results.push(await auditPackage(item.directory, item.name, destination));
    const packedManifests = new Map(results.map((result) => [result.name, result.manifest]));
    const closure = resolveAuoraClosure(SUPPORTED_PRODUCT_PACKAGE, packedManifests);
    if (!sameMembers(closure, EXPECTED_PUBLISHABLE_PACKAGES)) {
      fail(`Packed ${SUPPORTED_PRODUCT_PACKAGE} runtime closure must be exactly ${EXPECTED_PUBLISHABLE_PACKAGES.join(", ")}; received ${closure.join(", ")}`);
    }
    for (const result of results) {
      for (const dependency of result.auoraRuntimeDependencies) {
        if (!EXPECTED_PUBLISHABLE_PACKAGES.includes(dependency)) fail(`${result.name} packed a private or unknown AUORA runtime dependency ${dependency}`);
      }
    }
    const packedConsumer = await verifyPackedConsumer(results, destination);
    process.stdout.write(`${JSON.stringify({
      schemaVersion: 1,
      status: "passed",
      supportedProduct: SUPPORTED_PRODUCT_PACKAGE,
      packedCliRuntimeClosure: closure,
      packedConsumer,
      packages: results.map(({ archive: _archive, manifest: _manifest, ...result }) => result),
    }, null, 2)}\n`);
  } finally {
    await rm(destination, { recursive: true, force: true });
  }
}

await main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : "Package audit failed"}\n`);
  process.exitCode = 1;
});

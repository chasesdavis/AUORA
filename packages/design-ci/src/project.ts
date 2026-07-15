import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { DesignCiError } from "./errors.js";
import { canonicalRelativePath } from "./paths.js";
import { commitFileTransaction, prepareFileTransaction, type FileTransactionResult } from "./transaction.js";

export const PROJECT_CONFIG_SCHEMA = "auora.project-config/1.0.0" as const;

export interface AuoraProjectConfigV1 {
  schemaVersion: typeof PROJECT_CONFIG_SCHEMA;
  adapter: "next-app-router";
  projectRoot: ".";
  appRoot: "app" | "src/app";
  artifactRoot: string;
  route: string;
  intentPath: string;
  assertionPlanPath: string;
  browser: {
    name: "chromium";
    installMode: "explicit";
  };
}

export interface SupportedProjectInspection {
  root: string;
  nodeVersion: string;
  pnpmVersion: string;
  nextVersion: string;
  reactVersion: string;
  typescriptVersion: string;
  appRoot: "app" | "src/app";
}

interface PackageManifest {
  packageManager?: unknown;
  dependencies?: unknown;
  devDependencies?: unknown;
}

function dependency(manifest: PackageManifest, name: string): string | undefined {
  for (const collection of [manifest.dependencies, manifest.devDependencies]) {
    if (collection && typeof collection === "object" && !Array.isArray(collection)) {
      const value = (collection as Record<string, unknown>)[name];
      if (typeof value === "string") return value;
    }
  }
  return undefined;
}

function declaredMajor(value: string): number | undefined {
  const match = value.match(/(?:^|[^0-9])(\d+)(?:\.\d+){0,2}/u);
  return match?.[1] ? Number(match[1]) : undefined;
}

function requireMajor(label: string, value: string | undefined, expected: number): string {
  if (!value || declaredMajor(value) !== expected) {
    throw new DesignCiError("UNSUPPORTED_PROJECT", `${label} ${expected} is required by the AUORA v0.1 adapter.`, {
      expected: String(expected),
      actual: value ?? "missing",
    });
  }
  return value;
}

async function exists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function inspectSupportedProject(input: {
  root: string;
  nodeVersion?: string;
}): Promise<SupportedProjectInspection> {
  const root = path.resolve(input.root);
  let raw: string;
  try {
    raw = await readFile(path.join(root, "package.json"), "utf8");
  } catch {
    throw new DesignCiError("UNSUPPORTED_PROJECT", "AUORA init requires a readable package.json at the project root.");
  }
  let manifest: PackageManifest;
  try {
    manifest = JSON.parse(raw) as PackageManifest;
  } catch {
    throw new DesignCiError("UNSUPPORTED_PROJECT", "The project package.json is not valid JSON.");
  }
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    throw new DesignCiError("UNSUPPORTED_PROJECT", "The project package.json must contain a JSON object.");
  }

  const nodeVersion = input.nodeVersion ?? process.versions.node;
  requireMajor("Node", nodeVersion, 22);
  const packageManager = typeof manifest.packageManager === "string" ? manifest.packageManager : undefined;
  const pnpmVersion = packageManager?.startsWith("pnpm@") ? packageManager.slice(5) : undefined;
  requireMajor("pnpm", pnpmVersion, 9);
  const nextVersion = requireMajor("Next.js", dependency(manifest, "next"), 16);
  const reactVersion = requireMajor("React", dependency(manifest, "react"), 19);
  const typescriptVersion = requireMajor("TypeScript", dependency(manifest, "typescript"), 5);

  const hasApp = await exists(path.join(root, "app"));
  const hasSrcApp = await exists(path.join(root, "src", "app"));
  if (hasApp && hasSrcApp) {
    throw new DesignCiError("UNSUPPORTED_PROJECT", "AUORA init requires one unambiguous App Router root; both app/ and src/app/ exist.");
  }
  const appRoot = hasApp ? "app" : hasSrcApp ? "src/app" : undefined;
  if (!appRoot) {
    throw new DesignCiError("UNSUPPORTED_PROJECT", "Next.js App Router requires an app/ or src/app/ directory.");
  }

  return { root, nodeVersion, pnpmVersion: pnpmVersion ?? "", nextVersion, reactVersion, typescriptVersion, appRoot };
}

export function createProjectConfig(inspection: SupportedProjectInspection): AuoraProjectConfigV1 {
  const artifactRoot = `${inspection.appRoot}/auora/nacre-control-plane`;
  return {
    schemaVersion: PROJECT_CONFIG_SCHEMA,
    adapter: "next-app-router",
    projectRoot: ".",
    appRoot: inspection.appRoot,
    artifactRoot,
    route: "/auora/nacre-control-plane",
    intentPath: ".auora/contracts/nacre-control-plane.intent.json",
    assertionPlanPath: ".auora/contracts/nacre-control-plane.assertion-plan.json",
    browser: { name: "chromium", installMode: "explicit" },
  };
}

export function parseProjectConfig(value: unknown): AuoraProjectConfigV1 {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new DesignCiError("INVALID_CONFIG", "AUORA project config must be an object.");
  }
  const candidate = value as Record<string, unknown>;
  const allowed = new Set(["schemaVersion", "adapter", "projectRoot", "appRoot", "artifactRoot", "route", "intentPath", "assertionPlanPath", "browser"]);
  if (Object.keys(candidate).some((key) => !allowed.has(key))) {
    throw new DesignCiError("INVALID_CONFIG", "AUORA project config contains unknown fields.");
  }
  const appRoot = candidate.appRoot;
  const browser = candidate.browser;
  if (
    candidate.schemaVersion !== PROJECT_CONFIG_SCHEMA ||
    candidate.adapter !== "next-app-router" ||
    candidate.projectRoot !== "." ||
    (appRoot !== "app" && appRoot !== "src/app") ||
    typeof candidate.route !== "string" || !/^\/[A-Za-z0-9._~!$&'(),;=:@+-]+(?:\/[A-Za-z0-9._~!$&'(),;=:@+-]+)*$/u.test(candidate.route) ||
    typeof candidate.artifactRoot !== "string" || candidate.artifactRoot !== `${appRoot}${candidate.route}` ||
    typeof candidate.intentPath !== "string" || !candidate.intentPath.startsWith(".auora/contracts/") || !candidate.intentPath.endsWith(".json") ||
    typeof candidate.assertionPlanPath !== "string" || !candidate.assertionPlanPath.startsWith(".auora/contracts/") || !candidate.assertionPlanPath.endsWith(".json") ||
    candidate.intentPath === candidate.assertionPlanPath ||
    !browser || typeof browser !== "object" || Array.isArray(browser) ||
    (browser as Record<string, unknown>).name !== "chromium" ||
    (browser as Record<string, unknown>).installMode !== "explicit" ||
    Object.keys(browser as object).some((key) => !["name", "installMode"].includes(key))
  ) {
    throw new DesignCiError("INVALID_CONFIG", "AUORA project config does not match auora.project-config/1.0.0.");
  }
  try {
    canonicalRelativePath(candidate.artifactRoot as string);
    canonicalRelativePath(candidate.intentPath as string);
    canonicalRelativePath(candidate.assertionPlanPath as string);
  } catch {
    throw new DesignCiError("INVALID_CONFIG", "AUORA project config paths must be canonical and project-relative.");
  }
  return candidate as unknown as AuoraProjectConfigV1;
}

export async function initializeProject(input: {
  root: string;
  nodeVersion?: string;
  skillText: string;
  dryRun?: boolean;
}): Promise<{ inspection: SupportedProjectInspection; config: AuoraProjectConfigV1; transaction: FileTransactionResult }> {
  if (!input.skillText.trim()) throw new DesignCiError("INVALID_CONFIG", "The proposal-only skill bundle may not be empty.");
  const inspection = await inspectSupportedProject({ root: input.root, ...(input.nodeVersion ? { nodeVersion: input.nodeVersion } : {}) });
  const config = createProjectConfig(inspection);
  const plan = await prepareFileTransaction({
    id: "init-v1",
    root: inspection.root,
    mutations: [
      { path: ".auora/config.json", bytes: `${JSON.stringify(config, null, 2)}\n`, mode: 0o644 },
      { path: ".auora/skills/design-with-auora/SKILL.md", bytes: input.skillText, mode: 0o644 },
    ],
  });
  const transaction = await commitFileTransaction(plan, input.dryRun === undefined ? {} : { dryRun: input.dryRun });
  return { inspection, config, transaction };
}

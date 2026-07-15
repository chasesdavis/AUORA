import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { DesignCiError, initializeProject } from "@auora/design-ci";
import { AUORA_CLI_VERSION, parsePublicCommand, publicHelp, type PublicCommand } from "./public-command.js";
import { executePublicCommand, PublicExecutionError } from "./public-execution.js";

export interface PublicRuntimeContext {
  cwd: string;
  stdout(value: string): void;
  stderr(value: string): void;
}

export interface PublicRuntimeServices {
  readProjectSkill(): Promise<string>;
  initialize(input: { root: string; nodeVersion: string; skillText: string }): ReturnType<typeof initializeProject>;
  installChromium(input: { withDeps: boolean }): Promise<void>;
  execute?(command: Exclude<PublicCommand, { kind: "help" | "version" | "init" | "browser-install" }>, context: PublicRuntimeContext): Promise<{ exitCode: number; output: unknown }>;
}

export type PublicRuntimeErrorCode = "BROWSER_INSTALL_UNAVAILABLE" | "BROWSER_INSTALL_FAILED";

export class PublicRuntimeError extends Error {
  readonly exitCode = 3;
  readonly details: Readonly<Record<string, string>>;

  constructor(
    readonly code: PublicRuntimeErrorCode,
    message: string,
    details: Record<string, string> = {},
  ) {
    super(message);
    this.name = "PublicRuntimeError";
    this.details = Object.freeze({ ...details });
  }
}

function writeJson(write: (value: string) => void, value: unknown): void {
  write(`${JSON.stringify(value, null, 2)}\n`);
}

async function defaultProjectSkill(): Promise<string> {
  return readFile(new URL("../assets/project-skill.md", import.meta.url), "utf8");
}

/** Resolve Playwright's declared bin without importing an unexported subpath. */
export async function resolvePlaywrightCliPath(): Promise<string> {
  const require = createRequire(import.meta.url);
  let packageJsonPath: string;
  try {
    packageJsonPath = require.resolve("playwright/package.json");
  } catch {
    throw new PublicRuntimeError(
      "BROWSER_INSTALL_UNAVAILABLE",
      "Playwright is unavailable in this CLI installation. Reinstall @auora/cli and retry the explicit browser command.",
      { action: "Reinstall @auora/cli, then run `auora browser install chromium` again." },
    );
  }

  let manifest: unknown;
  try {
    manifest = JSON.parse(await readFile(packageJsonPath, "utf8")) as unknown;
  } catch {
    throw new PublicRuntimeError(
      "BROWSER_INSTALL_UNAVAILABLE",
      "The installed Playwright package manifest could not be read.",
      { action: "Reinstall @auora/cli, then run `auora browser install chromium` again." },
    );
  }
  const bin = manifest && typeof manifest === "object" && !Array.isArray(manifest)
    ? (manifest as { bin?: unknown }).bin
    : undefined;
  const declared = typeof bin === "string"
    ? bin
    : bin && typeof bin === "object" && !Array.isArray(bin)
      ? (bin as Record<string, unknown>).playwright
      : undefined;
  if (typeof declared !== "string" || !declared.trim()) {
    throw new PublicRuntimeError(
      "BROWSER_INSTALL_UNAVAILABLE",
      "The installed Playwright package does not declare its supported CLI binary.",
      { action: "Install a compatible Playwright release and retry `auora browser install chromium`." },
    );
  }
  const packageRoot = path.dirname(packageJsonPath);
  const cli = path.resolve(packageRoot, declared);
  const relative = path.relative(packageRoot, cli);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new PublicRuntimeError(
      "BROWSER_INSTALL_UNAVAILABLE",
      "The installed Playwright package declares an unsafe CLI binary path.",
      { action: "Reinstall @auora/cli from a trusted package source." },
    );
  }
  try {
    if (!(await stat(cli)).isFile()) throw new Error("not a file");
  } catch {
    throw new PublicRuntimeError(
      "BROWSER_INSTALL_UNAVAILABLE",
      "The Playwright CLI binary is missing from this installation.",
      { action: "Reinstall @auora/cli, then run `auora browser install chromium` again." },
    );
  }
  return cli;
}

async function installChromium(input: { withDeps: boolean }): Promise<void> {
  const cli = await resolvePlaywrightCliPath();
  const args = [cli, "install", ...(input.withDeps ? ["--with-deps"] : []), "chromium"];
  await new Promise<void>((resolve, reject) => {
    const child = spawn(process.execPath, args, { stdio: "inherit" });
    child.once("error", () => reject(new PublicRuntimeError(
      "BROWSER_INSTALL_FAILED",
      "Playwright could not start the explicit Chromium installation.",
      { action: "Check filesystem permissions and retry `auora browser install chromium`." },
    )));
    child.once("exit", (code, signal) => {
      if (code === 0) resolve();
      else reject(new PublicRuntimeError(
        "BROWSER_INSTALL_FAILED",
        "Playwright did not complete the explicit Chromium installation.",
        {
          outcome: String(code ?? signal ?? "unknown"),
          action: "Resolve the Playwright system message above, then retry `auora browser install chromium`.",
        },
      ));
    });
  });
}

export const defaultPublicRuntimeServices: PublicRuntimeServices = {
  readProjectSkill: defaultProjectSkill,
  initialize(input) { return initializeProject(input); },
  installChromium,
  execute(command, context) { return executePublicCommand(command, context); },
};

function humanInit(result: Awaited<ReturnType<typeof initializeProject>>): string {
  const paths = result.transaction.changedPaths.length ? result.transaction.changedPaths.join(", ") : "none (already initialized)";
  return [
    "AUORA INIT_OK · Supported project initialized",
    `Adapter: Next ${result.inspection.nextVersion} / React ${result.inspection.reactVersion}`,
    `Writes: ${paths}`,
    "Browser: explicit · run `pnpm exec auora browser install chromium` if preflight reports it missing",
    "Next: pnpm exec auora add auora/nacre-control-plane@stable",
    "",
  ].join("\n");
}

function errorExit(error: unknown): number {
  if (error instanceof DesignCiError || error instanceof PublicExecutionError || error instanceof PublicRuntimeError) return error.exitCode;
  return 70;
}

function mutationState(error: unknown): false | "unknown" {
  if (!(error instanceof DesignCiError)) return error instanceof PublicExecutionError || error instanceof PublicRuntimeError ? false : "unknown";
  return ["POSTIMAGE_MISMATCH", "TRANSACTION_FAILED", "RECOVERY_REQUIRED"].includes(error.code) ? "unknown" : false;
}

function recoveryDetails(error: unknown): Record<string, unknown> {
  if (!(error instanceof DesignCiError) || error.code !== "RECOVERY_REQUIRED") return {};
  const transactionId = error.details.id;
  return {
    recovery: {
      required: true,
      ...(transactionId === undefined ? {} : {
        transactionId,
        journalPath: `.auora/recovery/${transactionId}/journal.json`,
      }),
    },
  };
}

export async function runPublicCli(
  argv: readonly string[],
  context: PublicRuntimeContext,
  services: PublicRuntimeServices = defaultPublicRuntimeServices,
): Promise<number> {
  let command: PublicCommand;
  try {
    command = parsePublicCommand(argv);
  } catch (error) {
    const safe = error instanceof Error ? error : new Error("Invalid command.");
    writeJson(context.stderr, { ok: false, error: { code: "INVALID_INVOCATION", message: safe.message, sourceChanged: false } });
    return 2;
  }

  try {
    if (command.kind === "help") {
      context.stdout(publicHelp(command.command));
      return 0;
    }
    if (command.kind === "version") {
      context.stdout(`${AUORA_CLI_VERSION}\n`);
      return 0;
    }
    if (command.kind === "init") {
      const result = await services.initialize({ root: context.cwd, nodeVersion: process.versions.node, skillText: await services.readProjectSkill() });
      if (command.json) writeJson(context.stdout, { ok: true, command: "init", sourceChanged: false, ...result });
      else context.stdout(humanInit(result));
      return 0;
    }
    if (command.kind === "browser-install") {
      await services.installChromium({ withDeps: command.withDeps });
      if (command.json) writeJson(context.stdout, { ok: true, command: "browser install chromium", sourceChanged: false });
      else context.stdout("AUORA BROWSER_OK · Managed Chromium installed explicitly\nNext: pnpm exec auora check\n");
      return 0;
    }
    if (!services.execute) {
      writeJson(context.stderr, {
        ok: false,
        error: { code: "COMMAND_UNAVAILABLE", message: `${command.kind} is not wired into this runtime build.`, sourceChanged: false },
      });
      return 70;
    }
    const result = await services.execute(command, context);
    if (command.json) writeJson(context.stdout, result.output);
    else if (typeof result.output === "string") context.stdout(result.output);
    else writeJson(context.stdout, result.output);
    return result.exitCode;
  } catch (error) {
    const exitCode = errorExit(error);
    const safe = error instanceof DesignCiError || error instanceof PublicExecutionError || error instanceof PublicRuntimeError
      ? { code: error.code, message: error.message, details: error.details }
      : { code: "INTERNAL_ERROR", message: "AUORA could not complete the command." };
    writeJson(context.stderr, {
      ok: false,
      error: { ...safe, sourceChanged: mutationState(error), ...recoveryDetails(error) },
    });
    return exitCode;
  }
}

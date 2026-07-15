export const AUORA_CLI_VERSION = "0.1.0" as const;

export type Reporter = "human" | "github" | `json:${string}`;

export type PublicCommand =
  | { kind: "help"; command?: string }
  | { kind: "version" }
  | { kind: "init"; json: boolean }
  | { kind: "browser-install"; browser: "chromium"; withDeps: boolean; json: boolean }
  | { kind: "add"; reference: string; dryRun: boolean; json: boolean }
  | { kind: "check"; ci: boolean; url?: string; reporters: readonly Reporter[]; json: boolean }
  | { kind: "explain"; runId: string; json: boolean }
  | { kind: "apply"; proposalPath: string; url?: string; dryRun: boolean; yes: boolean; json: boolean };

export class PublicCommandError extends Error {
  constructor(
    readonly code: "INVALID_COMMAND" | "INVALID_ARGUMENT" | "UNKNOWN_FLAG" | "DUPLICATE_FLAG",
    message: string,
  ) {
    super(message);
    this.name = "PublicCommandError";
  }
}

const ROOT_USAGE = `AUORA ${AUORA_CLI_VERSION} — Design CI for agent-built interfaces

Usage:
  auora init [--json]
  auora browser install chromium [--with-deps] [--json]
  auora add <namespace/slug@version|@stable> [--dry-run] [--json]
  auora check [--ci] [--url <http://loopback>] [--reporter <human|github|json:.auora/reports/file.json>] [--json]
  auora explain <run-id> [--json]
  auora apply <proposal.json> [--url <http://loopback>] [--dry-run] [--yes] [--json]

Commands:
  init       Validate the supported project and write AUORA config and agent instructions.
  browser    Install the explicitly requested managed Chromium runtime.
  add        Verify and transactionally install an exact-source Released artifact.
  check      Evaluate requested behavior and protected design intent without changing source.
  explain    Write a sanitized, provider-neutral repair brief for an existing run.
  apply      Validate a PatchProposalV1, apply it transactionally, and recheck.

Exit classes: 0 pass, 1 drift, 2 invocation/config, 3 environment,
4 integrity/security, 5 proposal rejected/rolled back, 6 recovery, 70 internal.
No telemetry is required or sent.`;

export function publicHelp(command?: string): string {
  if (!command) return `${ROOT_USAGE}\n`;
  const lines: Record<string, string> = {
    init: "Usage: auora init [--json]\nValidate Node 22, pnpm 9, Next 16 App Router, React 19, and TypeScript before writing config.\n",
    browser: "Usage: auora browser install chromium [--with-deps] [--json]\nBrowser downloads are explicit and never occur during init or check.\n",
    add: "Usage: auora add <namespace/slug@version|@stable> [--dry-run] [--json]\nAliases resolve once; exact source and signed Design CI sidecars must match the initialized profile and are committed atomically with .auora/lock.json.\n",
    check: "Usage: auora check [--ci] [--url <http://loopback>] [--reporter <human|github|json:.auora/reports/file.json>] [--json]\nLock, intent, assertion plan, and profile bindings are verified before the closed Chromium probe; consumer source is read-only.\n",
    explain: "Usage: auora explain <run-id> [--json]\nWrites a sanitized repair brief; it never edits consumer source.\n",
    apply: "Usage: auora apply <proposal.json> [--url <http://loopback>] [--dry-run] [--yes] [--json]\nApply is the only post-install command authorized to mutate consumer source; recheck uses the same explicit loopback URL when supplied.\n",
  };
  const help = lines[command];
  if (!help) throw new PublicCommandError("INVALID_COMMAND", `Unknown command for help: ${command}.`);
  return help;
}

interface ParsedFlags {
  positionals: string[];
  values: Map<string, string[]>;
}

function parseFlags(tokens: readonly string[], valueFlags: ReadonlySet<string>, booleanFlags: ReadonlySet<string>): ParsedFlags {
  const positionals: string[] = [];
  const values = new Map<string, string[]>();
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (!token) continue;
    if (token === "--") {
      positionals.push(...tokens.slice(index + 1));
      break;
    }
    if (!token.startsWith("--")) {
      positionals.push(token);
      continue;
    }
    const equals = token.indexOf("=");
    const name = equals === -1 ? token : token.slice(0, equals);
    const inline = equals === -1 ? undefined : token.slice(equals + 1);
    if (!valueFlags.has(name) && !booleanFlags.has(name)) {
      throw new PublicCommandError("UNKNOWN_FLAG", `Unknown flag: ${name}.`);
    }
    if (booleanFlags.has(name)) {
      if (inline !== undefined) throw new PublicCommandError("INVALID_ARGUMENT", `${name} does not accept a value.`);
      if (values.has(name)) throw new PublicCommandError("DUPLICATE_FLAG", `${name} may be supplied only once.`);
      values.set(name, ["true"]);
      continue;
    }
    const value = inline ?? tokens[index + 1];
    if (!value || value.startsWith("--")) {
      throw new PublicCommandError("INVALID_ARGUMENT", `${name} requires a value.`);
    }
    if (inline === undefined) index += 1;
    const previous = values.get(name) ?? [];
    values.set(name, [...previous, value]);
  }
  return { positionals, values };
}

function present(flags: ParsedFlags, name: string): boolean {
  return flags.values.has(name);
}

function one(flags: ParsedFlags, name: string): string | undefined {
  const values = flags.values.get(name);
  if (!values) return undefined;
  if (values.length !== 1) throw new PublicCommandError("DUPLICATE_FLAG", `${name} may be supplied only once.`);
  return values[0];
}

export function validatePublicLoopbackUrl(value: string): string {
  let parsed: URL;
  try { parsed = new URL(value); } catch { throw new PublicCommandError("INVALID_ARGUMENT", "--url must be a valid loopback HTTP URL."); }
  if (
    !["http:", "https:"].includes(parsed.protocol)
    || !["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname)
    || parsed.username.length > 0
    || parsed.password.length > 0
  ) {
    throw new PublicCommandError("INVALID_ARGUMENT", "--url is limited to loopback HTTP origins in v0.1.");
  }
  return value;
}

function isSafeJsonReporter(value: string): boolean {
  if (!value.startsWith("json:.auora/reports/") || !value.endsWith(".json") || value.includes("\\") || value.includes("\0")) return false;
  const path = value.slice("json:".length);
  const segments = path.split("/");
  return segments.every((segment) => (
    segment.length > 0
    && segment !== "."
    && segment !== ".."
    && segment.trim() === segment
    && !segment.endsWith(".")
    && /^[\w@+.,() -]+$/u.test(segment)
  ));
}

function parseHelp(argv: readonly string[]): PublicCommand | undefined {
  if (argv.length === 0 || (argv.length === 1 && ["help", "--help", "-h"].includes(argv[0] ?? ""))) {
    return { kind: "help" };
  }
  if (argv[0] === "help") {
    if (argv.length !== 2 || !argv[1]) throw new PublicCommandError("INVALID_ARGUMENT", "Usage: auora help <command>.");
    return { kind: "help", command: argv[1] };
  }
  if (argv.length === 2 && ["--help", "-h"].includes(argv[1] ?? "")) {
    const command = argv[0];
    if (!command) throw new PublicCommandError("INVALID_ARGUMENT", "A command is required before --help.");
    return { kind: "help", command };
  }
  return undefined;
}

export function parsePublicCommand(argv: readonly string[]): PublicCommand {
  const help = parseHelp(argv);
  if (help) return help;
  if (argv.length === 1 && ["--version", "-v"].includes(argv[0] ?? "")) return { kind: "version" };

  const command = argv[0];
  const rest = argv.slice(1);
  if (command === "init") {
    const flags = parseFlags(rest, new Set(), new Set(["--json"]));
    if (flags.positionals.length) throw new PublicCommandError("INVALID_ARGUMENT", "init does not accept positional arguments.");
    return { kind: "init", json: present(flags, "--json") };
  }
  if (command === "browser") {
    const flags = parseFlags(rest, new Set(), new Set(["--with-deps", "--json"]));
    if (flags.positionals.join(" ") !== "install chromium") {
      throw new PublicCommandError("INVALID_ARGUMENT", "Usage: auora browser install chromium [--with-deps] [--json].");
    }
    return { kind: "browser-install", browser: "chromium", withDeps: present(flags, "--with-deps"), json: present(flags, "--json") };
  }
  if (command === "add") {
    const flags = parseFlags(rest, new Set(), new Set(["--dry-run", "--json"]));
    const reference = flags.positionals[0];
    if (flags.positionals.length !== 1 || !reference || !/^[a-z0-9-]+\/[a-z0-9-]+@(?:stable|(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/u.test(reference)) {
      throw new PublicCommandError("INVALID_ARGUMENT", "add requires namespace/slug@stable or an exact semantic version.");
    }
    return { kind: "add", reference, dryRun: present(flags, "--dry-run"), json: present(flags, "--json") };
  }
  if (command === "check") {
    const flags = parseFlags(rest, new Set(["--url", "--reporter"]), new Set(["--ci", "--json"]));
    if (flags.positionals.length) throw new PublicCommandError("INVALID_ARGUMENT", "check does not accept positional arguments.");
    const url = one(flags, "--url");
    if (url) validatePublicLoopbackUrl(url);
    const explicitReporters = flags.values.get("--reporter");
    if (present(flags, "--json") && explicitReporters !== undefined) {
      throw new PublicCommandError("INVALID_ARGUMENT", "--json may not be combined with --reporter; choose machine stdout or explicit reporters.");
    }
    const reporters = (explicitReporters ?? (present(flags, "--json") ? [] : ["human"])) as Reporter[];
    for (const reporter of reporters) {
      if (reporter !== "human" && reporter !== "github" && !isSafeJsonReporter(reporter)) {
        throw new PublicCommandError("INVALID_ARGUMENT", `Unsupported reporter: ${reporter}.`);
      }
    }
    return { kind: "check", ci: present(flags, "--ci"), ...(url ? { url } : {}), reporters, json: present(flags, "--json") };
  }
  if (command === "explain") {
    const flags = parseFlags(rest, new Set(), new Set(["--json"]));
    const runId = flags.positionals[0];
    if (flags.positionals.length !== 1 || !runId || !/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/u.test(runId)) {
      throw new PublicCommandError("INVALID_ARGUMENT", "explain requires one lowercase filesystem-safe run id.");
    }
    return { kind: "explain", runId, json: present(flags, "--json") };
  }
  if (command === "apply") {
    const flags = parseFlags(rest, new Set(["--url"]), new Set(["--dry-run", "--yes", "--json"]));
    const proposalPath = flags.positionals[0];
    if (flags.positionals.length !== 1 || !proposalPath || proposalPath.includes("\0")) {
      throw new PublicCommandError("INVALID_ARGUMENT", "apply requires one PatchProposalV1 JSON path.");
    }
    const url = one(flags, "--url");
    if (url) validatePublicLoopbackUrl(url);
    return {
      kind: "apply",
      proposalPath,
      ...(url ? { url } : {}),
      dryRun: present(flags, "--dry-run"),
      yes: present(flags, "--yes"),
      json: present(flags, "--json"),
    };
  }
  throw new PublicCommandError("INVALID_COMMAND", `Unknown command: ${command ?? ""}. Run auora --help.`);
}

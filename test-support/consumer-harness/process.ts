import { spawn, type SpawnOptions } from "node:child_process";
import { createServer } from "node:net";

export interface CommandResult {
  readonly command: string;
  readonly args: readonly string[];
  readonly cwd: string;
  readonly exitCode: number;
  readonly signal: NodeJS.Signals | null;
  readonly stdout: string;
  readonly stderr: string;
  readonly durationMs: number;
}

export class CommandFailure extends Error {
  constructor(readonly result: CommandResult) {
    super(`${result.command} ${result.args.join(" ")} exited ${result.exitCode}${result.stderr ? `: ${result.stderr.trim()}` : ""}`);
    this.name = "CommandFailure";
  }
}

export async function runCommand(input: {
  command: string;
  args?: readonly string[];
  cwd: string;
  env?: NodeJS.ProcessEnv;
  timeoutMs?: number;
  allowFailure?: boolean;
  stdin?: string;
}): Promise<CommandResult> {
  const args = [...(input.args ?? [])];
  const started = performance.now();
  const result = await new Promise<CommandResult>((resolve, reject) => {
    const child = spawn(input.command, args, {
      cwd: input.cwd,
      env: input.env ?? process.env,
      stdio: [input.stdin === undefined ? "ignore" : "pipe", "pipe", "pipe"],
    });
    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    let settled = false;
    const timer = input.timeoutMs === undefined ? undefined : setTimeout(() => {
      child.kill("SIGKILL");
    }, input.timeoutMs);
    child.stdout?.on("data", (chunk: Buffer) => stdout.push(chunk));
    child.stderr?.on("data", (chunk: Buffer) => stderr.push(chunk));
    child.once("error", (error) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      reject(error);
    });
    child.once("close", (code, signal) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      resolve({
        command: input.command,
        args,
        cwd: input.cwd,
        exitCode: code ?? 70,
        signal,
        stdout: Buffer.concat(stdout).toString("utf8"),
        stderr: Buffer.concat(stderr).toString("utf8"),
        durationMs: Math.max(0, Math.round(performance.now() - started)),
      });
    });
    if (input.stdin !== undefined) child.stdin?.end(input.stdin);
  });
  if (result.exitCode !== 0 && !input.allowFailure) throw new CommandFailure(result);
  return result;
}

export async function allocateLoopbackPort(): Promise<number> {
  return new Promise<number>((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        server.close(() => reject(new Error("Could not allocate a loopback port.")));
        return;
      }
      const { port } = address;
      server.close((error) => error ? reject(error) : resolve(port));
    });
  });
}

const delay = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

export interface ManagedServer {
  readonly port: number;
  readonly origin: string;
  readonly pid: number;
  stop(): Promise<void>;
}

async function waitForHealth(url: string, childExited: Promise<never>, timeoutMs: number): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  let lastError = "No response.";
  while (Date.now() < deadline) {
    try {
      const response = await Promise.race([fetch(url, { redirect: "manual" }), childExited]);
      if (response.status >= 200 && response.status < 500) return;
      lastError = `HTTP ${response.status}`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await delay(125);
  }
  throw new Error(`Consumer server did not become healthy within ${timeoutMs}ms (${lastError}).`);
}

function signalProcessGroup(pid: number, signal: NodeJS.Signals): void {
  try {
    if (process.platform === "win32") process.kill(pid, signal);
    else process.kill(-pid, signal);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ESRCH") throw error;
  }
}

export async function startManagedServer(input: {
  command: string;
  args: readonly string[];
  cwd: string;
  env?: NodeJS.ProcessEnv;
  healthPath?: string;
  timeoutMs?: number;
  maximumPortAttempts?: number;
}): Promise<ManagedServer> {
  const maximumPortAttempts = input.maximumPortAttempts ?? 4;
  for (let attempt = 1; attempt <= maximumPortAttempts; attempt += 1) {
    const port = await allocateLoopbackPort();
    const origin = `http://127.0.0.1:${port}`;
    const options: SpawnOptions = {
      cwd: input.cwd,
      env: { ...process.env, ...input.env, HOSTNAME: "127.0.0.1", PORT: String(port) },
      detached: process.platform !== "win32",
      stdio: ["ignore", "pipe", "pipe"],
    };
    const child = spawn(input.command, [...input.args], options);
    if (child.pid === undefined) throw new Error("Consumer server did not expose a process id.");
    const output: Buffer[] = [];
    child.stdout?.on("data", (chunk: Buffer) => output.push(chunk));
    child.stderr?.on("data", (chunk: Buffer) => output.push(chunk));
    const childExited = new Promise<never>((_resolve, reject) => {
      child.once("error", reject);
      child.once("close", (code, signal) => reject(new Error(
        `Consumer server exited before health check (${code ?? signal ?? "unknown"}). ${Buffer.concat(output).toString("utf8").trim()}`,
      )));
    });
    try {
      await waitForHealth(`${origin}${input.healthPath ?? "/"}`, childExited, input.timeoutMs ?? 60_000);
      let stopped = false;
      return {
        port,
        origin,
        pid: child.pid,
        async stop() {
          if (stopped) return;
          stopped = true;
          signalProcessGroup(child.pid!, "SIGTERM");
          const closed = new Promise<boolean>((resolve) => child.once("close", () => resolve(true)));
          if (!await Promise.race([closed, delay(3_000).then(() => false)])) {
            signalProcessGroup(child.pid!, "SIGKILL");
            await Promise.race([closed, delay(1_000)]);
          }
        },
      };
    } catch (error) {
      signalProcessGroup(child.pid, "SIGKILL");
      const text = Buffer.concat(output).toString("utf8");
      const collision = /EADDRINUSE/u.test(text);
      if (collision && attempt < maximumPortAttempts) continue;
      throw error;
    }
  }
  throw new Error("Could not start the consumer server on an isolated loopback port.");
}

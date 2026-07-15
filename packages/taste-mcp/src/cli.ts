#!/usr/bin/env node
import { runAuoraMcpStdio } from "./index.js";

runAuoraMcpStdio().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown startup failure.";
  process.stderr.write(`AUORA MCP could not start: ${message}\n`);
  process.exitCode = 1;
});

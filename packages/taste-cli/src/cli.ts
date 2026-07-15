#!/usr/bin/env node
import process from "node:process";
import { runCli } from "./runner.js";

process.exitCode = await runCli(process.argv.slice(2), {
  cwd: process.cwd(),
  stdout(value) { process.stdout.write(value); },
  stderr(value) { process.stderr.write(value); },
});

import { runPublicCli, type PublicRuntimeContext } from "./public-runtime.js";

export type CliContext = PublicRuntimeContext;

/** The published CLI exposes only the approved AUORA v0.1 Design CI commands. */
export function runCli(argv: readonly string[], context: CliContext): Promise<number> {
  return runPublicCli(argv, context);
}

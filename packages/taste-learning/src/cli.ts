import path from "node:path";
import { runLearning } from "./index.js";

function value(flag: string): string | undefined { const index = process.argv.indexOf(flag); return index >= 0 ? process.argv[index + 1] : undefined; }
const passes = Number(value("--passes") ?? "60");
const root = process.cwd();
const casesFile = path.resolve(root, value("--cases") ?? "evals/cases/design-cases.json");
const outDir = path.resolve(root, value("--out") ?? `runs/learning-${passes}`);
const report = await runLearning({ passes, casesFile, outDir });
process.stdout.write(`[auora:learn] ${report.completedPasses} passes · ${report.promotions} promotions · champion ${report.championScore.overall}/100 · holdout ${report.championScore.holdout}/100\n`);

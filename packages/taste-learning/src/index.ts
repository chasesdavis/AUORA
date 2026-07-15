import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { compileArtifact } from "@auora/taste-compiler";
import { parseDesignBrief, type ArtifactKind, type CompiledArtifact, type DesignBrief } from "@auora/taste-core";
import { evaluateArtifact, evaluateBatchDiversity, type BatchDiversityReport } from "@auora/taste-evals";
import { planDesign, type PlannerPolicy } from "@auora/taste-planner";

export const LEARNING_VERSION = "0.1.0";
type Split = "dev" | "holdout";

export interface EvaluationCase { split: Split; brief: DesignBrief; }
export interface LearningPolicy { version: number; artifacts: Record<ArtifactKind, PlannerPolicy>; }
export interface Mutation { artifact: ArtifactKind; field: keyof PlannerPolicy; value: string; hypothesis: string; phase: string; }
export interface CaseScore { caseId: string; split: Split; quality: number; fit: number; combined: number; passed: boolean; artifactId: string; }
export interface PolicyScore { dev: number; holdout: number; overall: number; cases: CaseScore[]; diversity: BatchDiversityReport; allDeterministicChecksPass: boolean; }
export interface ExperimentPass { pass: number; phase: string; hypothesis: string; mutation: Omit<Mutation, "hypothesis" | "phase">; championBefore: PolicyScore; challenger: PolicyScore; promoted: boolean; decision: string; championVersion: number; }
export interface LearningReport { schemaVersion: "1.0"; learningVersion: string; authority: "policy-experiment-only"; releaseAuthority: "none"; requestedPasses: number; completedPasses: number; startedAt: string; finishedAt: string; initialPolicy: LearningPolicy; champion: LearningPolicy; championScore: PolicyScore; promotions: number; passes: ExperimentPass[]; }

const artifacts: ArtifactKind[] = ["landing-page", "section", "mobile-flow", "background"];
const values = {
  composition: ["editorial-stack", "asymmetric-grid", "modular-grid", "focused-panel", "spatial-canvas"],
  density: ["airy", "balanced", "dense"],
  motion: ["none", "subtle", "expressive"],
} as const;

export function initialPolicy(): LearningPolicy {
  return {
    version: 0,
    artifacts: {
      "landing-page": { variationKey: "baseline" },
      section: { variationKey: "baseline" },
      "mobile-flow": { variationKey: "baseline" },
      background: { variationKey: "baseline" },
    },
  };
}

/**
 * The policy promoted by the reproducible 60-pass V1 planner experiment.
 * It carries no originality, visual-review, evidence, signing, or publication
 * authority and remains only as a deterministic compatibility baseline.
 */
export const LEGACY_REPRODUCIBLE_CHAMPION_POLICY: LearningPolicy = Object.freeze({
  version: 3,
  artifacts: {
    "landing-page": { variationKey: "landing-pages-16" },
    section: { variationKey: "sections-40" },
    "mobile-flow": { variationKey: "baseline" },
    background: { variationKey: "baseline-calibration-4" },
  },
} as const);

/** @deprecated Use LEGACY_REPRODUCIBLE_CHAMPION_POLICY. This alias never implied V2 release certification. */
export const CERTIFIED_CHAMPION_POLICY = LEGACY_REPRODUCIBLE_CHAMPION_POLICY;

function phaseFor(pass: number): string {
  if (pass <= 5) return "baseline-calibration";
  if (pass <= 15) return "universal-structure";
  if (pass <= 27) return "landing-pages";
  if (pass <= 37) return "mobile-flows";
  if (pass <= 47) return "sections";
  if (pass <= 57) return "backgrounds";
  return "holdout-certification";
}

function targetFor(pass: number): ArtifactKind {
  const phase = phaseFor(pass);
  if (phase === "landing-pages") return "landing-page";
  if (phase === "mobile-flows") return "mobile-flow";
  if (phase === "sections") return "section";
  if (phase === "backgrounds") return "background";
  return artifacts[(pass - 1) % artifacts.length]!;
}

export function curriculum(passCount = 60): Mutation[] {
  return Array.from({ length: passCount }, (_, index) => {
    const pass = index + 1;
    const artifact = targetFor(pass);
    const phase = phaseFor(pass);
    const selector = (pass - 1) % 4;
    if (selector === 3) return { artifact, field: "variationKey", value: `${phase}-${pass}`, phase, hypothesis: `A fresh deterministic variation can improve ${artifact} specificity without changing evaluator policy.` };
    const field = (["composition", "density", "motion"] as const)[selector]!;
    const list = values[field];
    const value = list[Math.floor((pass - 1) / 4) % list.length]!;
    return { artifact, field, value, phase, hypothesis: `Changing only ${artifact}.${field} to ${value} may improve brief fit while retaining hard-gate performance.` };
  });
}

function ideal(artifact: ArtifactKind) {
  return artifact === "landing-page"
    ? { composition: ["asymmetric-grid", "editorial-stack"], density: "balanced", motion: "subtle" }
    : artifact === "section"
      ? { composition: ["asymmetric-grid", "focused-panel", "modular-grid"], density: "balanced", motion: "subtle" }
      : artifact === "mobile-flow"
        ? { composition: ["focused-panel", "modular-grid"], density: "balanced", motion: "subtle" }
        : { composition: ["spatial-canvas"], density: "airy", motion: "subtle" };
}

function policyFit(artifact: ArtifactKind, policy: PlannerPolicy): number {
  const wanted = ideal(artifact);
  let score = 68;
  if (!policy.composition) score += 14;
  else if (wanted.composition.includes(policy.composition)) score += 14;
  else if (policy.composition) score -= 5;
  if (!policy.density) score += 8;
  else if (policy.density === wanted.density) score += 8;
  else if (policy.density === "dense") score -= 4;
  if (!policy.motion) score += 8;
  else if (policy.motion === wanted.motion) score += 8;
  else if (policy.motion === "expressive") score -= 4;
  if (policy.variationKey && policy.variationKey !== "baseline") score += 1;
  return Math.max(0, Math.min(100, score));
}

export function scorePolicy(policy: LearningPolicy, cases: EvaluationCase[]): PolicyScore {
  const artifacts: CompiledArtifact[] = [];
  const scored = cases.map(({ split, brief }) => {
    const artifactPolicy = policy.artifacts[brief.artifact];
    const intent = planDesign(brief, artifactPolicy);
    const artifact = compileArtifact(intent);
    artifacts.push(artifact);
    const evaluation = evaluateArtifact({ brief, intent, artifact, originality: { text: { status: "not-run" }, visual: { status: "not-run" }, provenance: { status: "not-run" } } });
    const fit = policyFit(brief.artifact, artifactPolicy);
    const combined = Number((evaluation.quality.score * 0.8 + fit * 0.2).toFixed(3));
    return { caseId: brief.id, split, quality: evaluation.quality.score, fit, combined, passed: evaluation.draftReady, artifactId: artifact.id };
  });
  const diversity = evaluateBatchDiversity(artifacts);
  const average = (split: Split) => { const list = scored.filter((item) => item.split === split); return list.length ? Number((list.reduce((sum, item) => sum + item.combined, 0) / list.length).toFixed(3)) : 0; };
  return { dev: average("dev"), holdout: average("holdout"), overall: Number((scored.reduce((sum, item) => sum + item.combined, 0) / scored.length).toFixed(3)), cases: scored, diversity, allDeterministicChecksPass: scored.every((item) => item.passed) && diversity.passed };
}

function mutate(policy: LearningPolicy, mutation: Mutation): LearningPolicy {
  return { version: policy.version + 1, artifacts: { ...policy.artifacts, [mutation.artifact]: { ...policy.artifacts[mutation.artifact], [mutation.field]: mutation.value } } };
}

export async function loadCases(file: string): Promise<EvaluationCase[]> {
  const raw = JSON.parse(await readFile(file, "utf8")) as Array<{ split: Split; brief: unknown }>;
  return raw.map(({ split, brief }) => ({ split, brief: parseDesignBrief(brief) }));
}

export async function runLearning(options: { passes?: number; casesFile: string; outDir: string; now?: () => Date }): Promise<LearningReport> {
  const requestedPasses = options.passes ?? 60;
  if (!Number.isInteger(requestedPasses) || requestedPasses < 1 || requestedPasses > 500) throw new Error("passes must be an integer from 1 to 500");
  const now = options.now ?? (() => new Date());
  const startedAt = now().toISOString();
  const cases = await loadCases(options.casesFile);
  const initial = initialPolicy();
  let champion = initial;
  let championScore = scorePolicy(champion, cases);
  const records: ExperimentPass[] = [];
  let promotions = 0;

  for (const [index, mutation] of curriculum(requestedPasses).entries()) {
    const challengerPolicy = mutate(champion, mutation);
    const challenger = scorePolicy(challengerPolicy, cases);
    const improvesDev = challenger.dev >= championScore.dev + 0.05;
    const protectsHoldout = challenger.holdout >= championScore.holdout - 0.05;
    const repairsHardGate = !championScore.allDeterministicChecksPass
      && challenger.allDeterministicChecksPass
      && challenger.dev >= championScore.dev - 0.05;
    const promoted = challenger.allDeterministicChecksPass && protectsHoldout && (repairsHardGate || improvesDev);
    const previous = championScore;
    if (promoted) { champion = challengerPolicy; championScore = challenger; promotions += 1; }
    records.push({ pass: index + 1, phase: mutation.phase, hypothesis: mutation.hypothesis, mutation: { artifact: mutation.artifact, field: mutation.field, value: mutation.value }, championBefore: previous, challenger, promoted, decision: !challenger.allDeterministicChecksPass ? "reject: deterministic check failed" : !protectsHoldout ? "reject: holdout regression" : repairsHardGate ? "promote: repaired deterministic check with protected development and holdout" : !improvesDev ? "reject: no measurable development gain" : "promote: development gain with protected holdout", championVersion: champion.version });
  }

  const report: LearningReport = { schemaVersion: "1.0", learningVersion: LEARNING_VERSION, authority: "policy-experiment-only", releaseAuthority: "none", requestedPasses, completedPasses: records.length, startedAt, finishedAt: now().toISOString(), initialPolicy: initial, champion, championScore, promotions, passes: records };
  await mkdir(options.outDir, { recursive: true });
  await writeFile(path.join(options.outDir, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
  await writeFile(path.join(options.outDir, "champion-policy.json"), `${JSON.stringify(champion, null, 2)}\n`);
  return report;
}

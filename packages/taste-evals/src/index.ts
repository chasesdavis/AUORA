import {
  BackgroundSpecSchema,
  DesignBriefSchema,
  DesignIntentSchema,
  OriginalityReportSchema,
  PromptArtifactSchema,
  QualityReportSchema,
  type BackgroundSpec,
  type CompiledArtifact,
  type DesignBrief,
  type DesignBriefInput,
  type DesignIntent,
  type OriginalityIssue,
  type OriginalityReport,
  type PromptArtifact,
  type QualityGate,
  type QualityReport,
  type TasteDimensionResult,
} from "@auora/taste-core";

export interface CheckResult {
  passed: boolean;
  score: number;
  checks: Record<string, boolean>;
  issues: string[];
}

export interface MeasuredSimilarityEvidence {
  status: "measured";
  maxSimilarity: number;
  method: string;
  evidenceId: string;
}

export interface NotRunEvidence { status: "not-run"; }

export interface VerifiedProvenanceEvidence {
  status: "verified";
  complete: boolean;
  evidenceId: string;
}

export interface OriginalityEvidence {
  forbiddenNames?: string[];
  forbiddenUrls?: string[];
  text?: MeasuredSimilarityEvidence | NotRunEvidence;
  visual?: MeasuredSimilarityEvidence | NotRunEvidence;
  provenance?: VerifiedProvenanceEvidence | NotRunEvidence;
}

export interface EvaluationInput {
  brief: DesignBrief | DesignBriefInput;
  intent: DesignIntent;
  artifact: CompiledArtifact;
  originality?: OriginalityEvidence;
}

export interface ArtifactEvaluation {
  quality: QualityReport;
  originality: OriginalityReport;
  rubric: AuoraRubricReport;
  draftReady: boolean;
}

export type AuoraRubricDimension =
  | "purpose-hierarchy"
  | "system-coherence"
  | "usability-resilience"
  | "implementation-readiness"
  | "originality-specificity";

export interface AuoraRubricResult {
  dimension: AuoraRubricDimension;
  score: number;
  reason: string;
}

export interface AuoraRubricReport {
  score: number;
  passed: boolean;
  dimensions: AuoraRubricResult[];
}

const REQUIRED_STATES = ["default", "hover", "focus-visible", "loading", "empty", "error"] as const;

function artifactText(artifact: CompiledArtifact): string {
  return artifact.kind === "background"
    ? [artifact.implementationPrompt, artifact.reducedMotionFallback, ...artifact.acceptanceCriteria].join("\n")
    : [
        artifact.prompt,
        ...Object.values(artifact.sections).flat(),
        ...artifact.acceptanceCriteria,
        ...artifact.negativeConstraints,
      ].join("\n");
}

function creativeArtifactText(artifact: CompiledArtifact): string {
  return artifact.kind === "background"
    ? [artifact.role, ...Object.values(artifact.canvas), ...artifact.layers.map(({ id, kind, description }) => `${id} ${kind} ${description}`), ...Object.values(artifact.edges), ...Object.values(artifact.motion).map(String), ...artifact.responsive].join("\n")
    : [...artifact.sections.composition, ...artifact.sections.visualSystem, ...artifact.sections.behavior].join("\n");
}

function checkTerms(text: string, terms: Record<string, RegExp>): Record<string, boolean> {
  return Object.fromEntries(Object.entries(terms).map(([name, pattern]) => [name, pattern.test(text)]));
}

function scoreChecks(checks: Record<string, boolean>): number {
  const values = Object.values(checks);
  return values.length === 0 ? 100 : Math.round((values.filter(Boolean).length / values.length) * 100);
}

export function evaluateCompleteness(input: Pick<EvaluationInput, "brief" | "intent" | "artifact">): CheckResult {
  const briefResult = DesignBriefSchema.safeParse(input.brief);
  const intentResult = DesignIntentSchema.safeParse(input.intent);
  const artifactResult = input.artifact.kind === "background"
    ? BackgroundSpecSchema.safeParse(input.artifact)
    : PromptArtifactSchema.safeParse(input.artifact);
  const linksMatch =
    input.intent.briefId === input.brief.id
    && input.artifact.briefId === input.brief.id
    && input.artifact.intentId === input.intent.id
    && input.artifact.kind === input.intent.artifact;
  const requiredCriteriaPresent = input.intent.acceptanceCriteria.every((criterion) =>
    input.artifact.acceptanceCriteria.includes(criterion),
  );
  const checks = {
    briefSchema: briefResult.success,
    intentSchema: intentResult.success,
    artifactSchema: artifactResult.success,
    linksMatch,
    requiredCriteriaPresent,
    compositionPresent: input.intent.composition.regions.length > 0,
    originalityHooksPresent: input.intent.originalityHooks.length >= 2,
  };
  const issues = Object.entries(checks)
    .filter(([, passed]) => !passed)
    .map(([name]) => `Completeness check failed: ${name}.`);

  return { passed: issues.length === 0, score: scoreChecks(checks), checks, issues };
}

export function evaluateTaskBinding(input: Pick<EvaluationInput, "brief" | "intent" | "artifact">): CheckResult {
  const brief = DesignBriefSchema.parse(input.brief);
  const creative = creativeArtifactText(input.artifact).toLocaleLowerCase();
  const action = input.intent.primaryAction.toLocaleLowerCase();
  const mustIncludeResolved = brief.mustInclude.every((item) => creative.includes(item.toLocaleLowerCase()));
  const avoidsAbsentFromPositiveDesign = brief.avoid.every((item) => !creative.includes(item.toLocaleLowerCase()));
  const declaredNegatives = input.artifact.kind === "background" ? input.artifact.negativeConstraints : input.artifact.negativeConstraints;
  const avoidsDeclared = brief.avoid.every((item) => declaredNegatives.some((constraint) => constraint.toLocaleLowerCase().includes(item.toLocaleLowerCase())));
  const bindingsResolved = input.intent.requirementBindings
    .filter(({ role }) => role !== "screen-count")
    .every(({ source, targetId }) => creative.includes(source.toLocaleLowerCase()) && creative.includes(targetId.toLocaleLowerCase()));
  const actionHasObservableBehavior = creative.includes(action) && (input.artifact.kind === "background"
    ? /layer|crop|contrast|static|loop|luminance|reading/i.test(creative)
    : /ready|working|result|state|transition|screen|confirmed|success/i.test(creative));
  let surfaceContract = false;
  switch (input.artifact.kind) {
    case "landing-page":
      surfaceContract = /mechanism sequence/i.test(creative) && /narrative route/i.test(creative);
      break;
    case "section":
      surfaceContract = /entry edge/i.test(creative) && /exit edge/i.test(creative);
      break;
    case "mobile-flow":
      {
        const requested = input.intent.requirementBindings.find(({ role }) => role === "screen-count")?.source.toLocaleLowerCase().match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|\d+)(?:[- ]+(?:connected|distinct|total|required|step|stage))?[- ]screens?\b/)?.[1];
        const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
        const expected = requested ? words[requested] ?? Number.parseInt(requested, 10) : null;
        const screenNumbers = new Set([...creative.matchAll(/screen\s+(\d+)/gi)].map((match) => Number.parseInt(match[1]!, 10)));
        surfaceContract = screenNumbers.has(1)
          && screenNumbers.has(expected ?? Math.max(...screenNumbers))
          && (expected === null || screenNumbers.size === expected)
          && /recovery/i.test(creative);
      }
      break;
    case "background":
      surfaceContract = input.artifact.layers.length >= 3
        && new Set(input.artifact.layers.map(({ kind }) => kind)).size >= 3
        && input.artifact.layers.some(({ description }) => description.toLocaleLowerCase().includes(brief.name.toLocaleLowerCase()) || description.toLocaleLowerCase().includes((brief.mustInclude[0] ?? brief.objective).toLocaleLowerCase()))
        && input.artifact.implementationPrompt.includes(`under ${input.artifact.performanceBudget.maxInitialKb}KB`);
      break;
  }
  const checks = { mustIncludeResolved, avoidsAbsentFromPositiveDesign, avoidsDeclared, bindingsResolved, actionHasObservableBehavior, surfaceContract };
  const issues = Object.entries(checks)
    .filter(([, passed]) => !passed)
    .map(([name]) => `Task-binding check failed: ${name}. Requirements must resolve into creative regions, states, transitions, or layers rather than acceptance-text echoes.`);
  return { passed: issues.length === 0, score: scoreChecks(checks), checks, issues };
}

export function evaluateAccessibility(input: Pick<EvaluationInput, "intent" | "artifact">): CheckResult {
  const text = artifactText(input.artifact);
  const checks = input.artifact.kind === "background"
    ? checkTerms(text, {
        decorativeSemantics: /decorative.*aria-hidden|aria-hidden.*decorative/i,
        nonInteractive: /non-interactive/i,
        contrast: /WCAG AA|contrast/i,
        reducedMotion: /prefers-reduced-motion|reduced motion/i,
      })
    : checkTerms(text, {
        semanticStructure: /semantic|landmark|heading hierarchy/i,
        keyboard: /keyboard/i,
        focusVisible: /focus(?:-visible| indicator)/i,
        contrast: /WCAG AA|contrast/i,
        alternativeText: /alternative text|alt text|decorative.*aria-hidden|aria-hidden.*decorative/i,
        reducedMotion: /prefers-reduced-motion|reduced motion/i,
      });
  const issues = Object.entries(checks)
    .filter(([, passed]) => !passed)
    .map(([name]) => `Accessibility requirement is not explicit: ${name}.`);

  return { passed: issues.length === 0, score: scoreChecks(checks), checks, issues };
}

export function evaluateReducedMotion(input: Pick<EvaluationInput, "intent" | "artifact">): CheckResult {
  const text = artifactText(input.artifact);
  const animatedStepsHaveFallback = input.intent.motion.steps.length === 0
    || input.intent.motion.reducedMotion === "remove"
    || input.intent.motion.reducedMotion === "simplify"
    || input.intent.motion.reducedMotion === "static";
  const checks = {
    planDefinesFallback: animatedStepsHaveFallback,
    artifactHonorsPreference: /prefers-reduced-motion|reduced motion/i.test(text),
    informationPreserved: /no information loss|preserve all information|preserves.*information/i.test(text),
  };
  const issues = Object.entries(checks)
    .filter(([, passed]) => !passed)
    .map(([name]) => `Reduced-motion check failed: ${name}.`);

  return { passed: issues.length === 0, score: scoreChecks(checks), checks, issues };
}

export function evaluateResponsiveRequirements(input: Pick<EvaluationInput, "intent" | "artifact">): CheckResult {
  const text = artifactText(input.artifact);
  const breakpointNamesPresent = input.artifact.kind === "background"
    ? /narrow/i.test(text) && /wide/i.test(text)
    : input.intent.requirements.breakpoints.every((breakpoint) =>
        text.toLocaleLowerCase().includes(breakpoint.toLocaleLowerCase()),
      );
  const checks = {
    multipleBreakpoints: input.intent.requirements.breakpoints.length >= 2,
    breakpointNamesPresent,
    narrowBehavior: /narrow|mobile|single (?:reading )?column|stack/i.test(text),
    wideBehavior: /wide|desktop|12-column|full-bleed/i.test(text),
    overflowProtected: /horizontal overflow|without stretching|fluid/i.test(text),
    readingOrderProtected:
      input.artifact.kind === "background"
      || /reading order|source order|preserv(?:e|ing) hierarchy/i.test(text),
  };
  const issues = Object.entries(checks)
    .filter(([, passed]) => !passed)
    .map(([name]) => `Responsive requirement is not explicit: ${name}.`);

  return { passed: issues.length === 0, score: scoreChecks(checks), checks, issues };
}

function containsForbidden(text: string, values: readonly string[]): boolean {
  const normalized = text.toLocaleLowerCase();
  return values.some((value) => value.length > 0 && normalized.includes(value.toLocaleLowerCase()));
}

export function evaluateOriginality(
  input: Pick<EvaluationInput, "intent" | "artifact">,
  evidence: OriginalityEvidence = {},
): OriginalityReport {
  const text = artifactText(input.artifact);
  const namesClear = !containsForbidden(text, evidence.forbiddenNames ?? []);
  const urlsClear = !containsForbidden(text, evidence.forbiddenUrls ?? []);
  const textEvidencePresent = evidence.text?.status === "measured"
    && evidence.text.method.trim().length > 0
    && evidence.text.evidenceId.trim().length > 0;
  const visualEvidencePresent = evidence.visual?.status === "measured"
    && evidence.visual.method.trim().length > 0
    && evidence.visual.evidenceId.trim().length > 0;
  const provenanceVerified = evidence.provenance?.status === "verified"
    && evidence.provenance.evidenceId.trim().length > 0;
  const textSimilarityClear = textEvidencePresent && evidence.text?.status === "measured" && evidence.text.maxSimilarity <= 0.2;
  const visualSimilarityClear = visualEvidencePresent && evidence.visual?.status === "measured" && evidence.visual.maxSimilarity <= 0.25;
  const provenanceComplete = provenanceVerified && evidence.provenance?.status === "verified" && evidence.provenance.complete;
  const hooksPresent = input.intent.originalityHooks.filter(({ description }) =>
    text.toLocaleLowerCase().includes(description.toLocaleLowerCase()),
  );
  const issues: OriginalityIssue[] = [];

  if (input.intent.originalityHooks.length < 2 || hooksPresent.length < 2) {
    issues.push({ code: "missing-hook", severity: "blocking", message: "At least two brief-specific originality hooks must be defined and compiled into the artifact." });
  }
  if (!textEvidencePresent) {
    issues.push({ code: "missing-text-evidence", severity: "blocking", message: "Measured text-similarity evidence is required before publication." });
  } else if (!textSimilarityClear) {
    issues.push({ code: "text-similarity", severity: "blocking", message: "Maximum textual similarity exceeds the 0.20 threshold." });
  }
  if (!visualEvidencePresent) {
    issues.push({ code: "missing-visual-evidence", severity: "blocking", message: "Measured visual-similarity evidence is required before publication." });
  } else if (!visualSimilarityClear) {
    issues.push({ code: "visual-similarity", severity: "blocking", message: "Maximum visual similarity exceeds the 0.25 threshold." });
  }
  if (!namesClear) {
    issues.push({ code: "copied-name", severity: "blocking", message: "Candidate output contains a disallowed reference name." });
  }
  if (!urlsClear) {
    issues.push({ code: "copied-url", severity: "blocking", message: "Candidate output contains a disallowed source URL." });
  }
  if (!provenanceComplete) {
    issues.push({ code: "missing-provenance", severity: "blocking", message: "Verified, complete provenance evidence is required before publication." });
  }

  const checks = { namesClear, urlsClear, textSimilarityClear, visualSimilarityClear, provenanceComplete, textEvidencePresent, visualEvidencePresent, provenanceVerified };
  const hookCredit = Math.min(hooksPresent.length, 3) / 3;
  const checkCredit = Object.values(checks).filter(Boolean).length / Object.values(checks).length;
  const score = Math.round((hookCredit * 0.35 + checkCredit * 0.65) * 100);

  return OriginalityReportSchema.parse({
    schemaVersion: "1.0",
    artifactId: input.artifact.id,
    passed: issues.every(({ severity }) => severity !== "blocking"),
    score,
    hookCount: input.intent.originalityHooks.length,
    hooks: input.intent.originalityHooks,
    issues,
    checks,
  });
}

function dimension(
  dimensionName: TasteDimensionResult["dimension"],
  score: number,
  rationale: string,
): TasteDimensionResult {
  return { dimension: dimensionName, score: Math.max(0, Math.min(5, score)), rationale };
}

export function scoreTaste(input: Pick<EvaluationInput, "brief" | "intent" | "artifact">, originality: OriginalityReport) {
  const completeness = evaluateCompleteness(input);
  const taskBinding = evaluateTaskBinding(input);
  const responsive = evaluateResponsiveRequirements(input);
  const motion = evaluateReducedMotion(input);
  const regions = input.intent.composition.regions.length;
  const dimensions: TasteDimensionResult[] = [
    dimension("hierarchy", taskBinding.passed ? (input.intent.hierarchy.length >= 4 ? 5 : input.intent.hierarchy.length >= 2 ? 4 : 2) : 3, "Measures whether priorities and reading order are explicit and bound to the brief."),
    dimension("typography", input.intent.typography.rules.length >= 2 && /line|measure/i.test(input.intent.typography.rules.join(" ")) ? 5 : 3, "Measures legibility, scale, and type-role definition."),
    dimension("spacing", /fluid|grid|container/i.test(`${input.intent.composition.grid} ${input.intent.composition.container}`) ? 4.5 : 3, "Measures whether spacing adapts through a coherent grid and container system."),
    dimension("composition", regions >= 3 ? 5 : regions >= 1 ? 4 : 1, "Measures structural completeness and deliberate layout strategy."),
    dimension("color-material", input.intent.color.palette.length >= 3 && /contrast|WCAG/i.test(input.intent.color.contrastRule) ? 5 : 3, "Measures palette, material coherence, and contrast safeguards."),
    dimension("motion-restraint", motion.score / 20, "Measures purposeful motion, concurrency limits, and a complete static fallback."),
    dimension("product-completeness", Math.min(completeness.score, taskBinding.score) / 20, "Measures schemas, linkage, concrete requirement bindings, content regions, and delivery criteria."),
    dimension("responsiveness", responsive.score / 20, "Measures narrow-to-wide behavior, reading order, and overflow protection."),
    dimension("originality", Math.min(originality.score, taskBinding.score) / 20, "Measures brief-specific resolved decisions, similarity clearance, and provenance."),
  ];
  const score = Math.round((dimensions.reduce((sum, result) => sum + result.score, 0) / (dimensions.length * 5)) * 100);

  return { score, dimensions };
}

export function scoreAuoraRubric(
  input: Pick<EvaluationInput, "brief" | "intent" | "artifact">,
  originality: OriginalityReport,
): AuoraRubricReport {
  const completeness = evaluateCompleteness(input);
  const taskBinding = evaluateTaskBinding(input);
  const accessibility = evaluateAccessibility(input);
  const responsive = evaluateResponsiveRequirements(input);
  const reducedMotion = evaluateReducedMotion(input);
  const purposeScore = input.intent.hierarchy.length >= 4 && input.intent.originalityHooks.length >= 3 && taskBinding.passed ? 20 : taskBinding.score >= 75 ? 15 : 10;
  const systemScore =
    input.intent.designPrinciples.length >= 3
    && input.intent.color.palette.length >= 3
    && input.intent.composition.regions.length >= 3
      ? 19
      : 14;
  const resilienceScore = Math.round((accessibility.score + responsive.score + reducedMotion.score + taskBinding.score) / 20);
  const implementationScore = Math.round(Math.min(completeness.score, taskBinding.score) / 5);
  const originalityScore = Math.round(Math.min(originality.score, taskBinding.score) / 5);
  const dimensions: AuoraRubricResult[] = [
    {
      dimension: "purpose-hierarchy",
      score: purposeScore,
      reason: purposeScore >= 18
        ? "The artifact ties a legible hierarchy and three task-specific decisions to one objective."
        : "The hierarchy or task-specific decisions need greater definition.",
    },
    {
      dimension: "system-coherence",
      score: systemScore,
      reason: systemScore >= 18
        ? "Composition, typography, palette, and material follow a compact set of repeatable rules."
        : "At least one visual-system family is under-specified or disconnected.",
    },
    {
      dimension: "usability-resilience",
      score: resilienceScore,
      reason: resilienceScore >= 18
        ? "Responsive, accessibility, state, and reduced-motion behavior remain explicit across inputs and viewports."
        : "One or more responsive, accessibility, state, or reduced-motion checks are incomplete.",
    },
    {
      dimension: "implementation-readiness",
      score: implementationScore,
      reason: implementationScore >= 18
        ? "Schemas, traceable criteria, and observable implementation constraints are complete."
        : "A builder would still need to invent a major contract or implementation decision.",
    },
    {
      dimension: "originality-specificity",
      score: originalityScore,
      reason: originalityScore >= 18
        ? "Compiled originality hooks are task-bound and similarity/provenance evidence is clear."
        : "Originality hooks, similarity clearance, or provenance evidence require revision.",
    },
  ];
  const score = dimensions.reduce((total, result) => total + result.score, 0);
  const passed =
    score >= 80
    && originalityScore >= 16
    && dimensions.every((result) => result.score >= 14)
    && originality.passed;

  return { score, passed, dimensions };
}

function qualityGate(id: QualityGate["id"], passed: boolean, passMessage: string, failMessage: string): QualityGate {
  return { id, passed, message: passed ? passMessage : failMessage };
}

function statesCovered(artifact: CompiledArtifact): boolean {
  if (artifact.kind === "background") {
    return true;
  }
  const states = new Set(artifact.requirements.states);
  return REQUIRED_STATES.every((state) => states.has(state));
}

export function evaluateArtifact(input: EvaluationInput): ArtifactEvaluation {
  const brief = DesignBriefSchema.parse(input.brief);
  const intent = DesignIntentSchema.parse(input.intent);
  const artifact = (input.artifact.kind === "background" ? BackgroundSpecSchema : PromptArtifactSchema).parse(input.artifact) as CompiledArtifact;
  const normalized = { brief, intent, artifact };
  const completeness = evaluateCompleteness(normalized);
  const taskBinding = evaluateTaskBinding(normalized);
  const accessibility = evaluateAccessibility(normalized);
  const reducedMotion = evaluateReducedMotion(normalized);
  const responsive = evaluateResponsiveRequirements(normalized);
  const originality = evaluateOriginality(normalized, input.originality);
  const assetsResolved = intent.assets.unresolvedIds.length === 0 && intent.assets.items.every(({ resolved }) => resolved);
  const provenanceComplete = originality.checks.provenanceComplete && originality.checks.provenanceVerified;
  const requestedFpsText = brief.mustInclude.join(" ").match(/\b(\d{2,3})\s*fps\b/i)?.[1];
  const requestedFps = requestedFpsText ? Number.parseInt(requestedFpsText, 10) : null;
  const feasibility = artifact.kind === "background"
    ? artifact.performanceBudget.maxInitialKb <= 50
      && artifact.performanceBudget.targetFps >= 24
      && artifact.performanceBudget.targetFps <= 120
      && (requestedFps === null ? artifact.performanceBudget.targetFps >= 60 : artifact.performanceBudget.targetFps === requestedFps)
    : artifact.prompt.length >= 300 && artifact.sections.delivery.length > 0;
  const gates: QualityGate[] = [
    qualityGate("schema", completeness.checks.briefSchema! && completeness.checks.intentSchema! && completeness.checks.artifactSchema!, "All public schemas are valid.", "At least one public schema is invalid."),
    qualityGate("task-binding", taskBinding.passed, "Brief requirements resolve into observable design decisions.", taskBinding.issues.join(" ")),
    qualityGate("assets", assetsResolved, "All assets are resolved.", `Unresolved assets: ${intent.assets.unresolvedIds.join(", ") || "one or more asset entries"}.`),
    qualityGate("originality", originality.passed, "Originality checks passed.", "Originality has one or more blocking issues."),
    qualityGate("provenance", provenanceComplete, "Provenance is complete.", "Provenance is incomplete."),
    qualityGate("states", statesCovered(artifact), "Required interaction states are covered.", "Required interaction states are missing."),
    qualityGate("responsive", responsive.passed, "Responsive behavior is explicit.", responsive.issues.join(" ")),
    qualityGate("accessibility", accessibility.passed, "Accessibility behavior is explicit.", accessibility.issues.join(" ")),
    qualityGate("reduced-motion", reducedMotion.passed, "Reduced-motion behavior is complete.", reducedMotion.issues.join(" ")),
    qualityGate("feasibility", feasibility, "The artifact fits deterministic implementation budgets.", "The artifact lacks enough implementation detail or exceeds its budget."),
    qualityGate("publication-safety", originality.passed && provenanceComplete && assetsResolved, "Publication-safety inputs are complete.", "Publication is blocked until assets, originality, and provenance pass."),
  ];
  const taste = scoreTaste(normalized, originality);
  const rubric = scoreAuoraRubric(normalized, originality);
  const recommendations = [
    ...completeness.issues,
    ...taskBinding.issues,
    ...accessibility.issues,
    ...reducedMotion.issues,
    ...responsive.issues,
    ...originality.issues.map(({ message }) => message),
    ...taste.dimensions.filter(({ score }) => score < 3).map(({ dimension }) => `Raise ${dimension} to at least 3/5.`),
    ...rubric.dimensions
      .filter(({ score }) => score < 14)
      .map(({ dimension, reason }) => `Raise ${dimension} to at least 14/20: ${reason}`),
    "Publication requires independently verified render evidence and an explicit human release decision outside the contract evaluator.",
  ];
  const passed =
    gates.every((gate) => gate.passed)
    && taste.score >= 80
    && taste.dimensions.every(({ score }) => score >= 3)
    && rubric.passed;
  const publicationOnly = new Set<QualityGate["id"]>(["originality", "provenance", "publication-safety"]);
  const draftReady =
    gates.filter(({ id }) => !publicationOnly.has(id)).every(({ passed: gatePassed }) => gatePassed)
    && taste.score >= 80
    && taste.dimensions.filter(({ dimension }) => dimension !== "originality").every(({ score }) => score >= 3)
    && rubric.dimensions.filter(({ dimension }) => dimension !== "originality-specificity").every(({ score }) => score >= 14);
  const quality = QualityReportSchema.parse({
    schemaVersion: "1.0",
    artifactId: artifact.id,
    passed,
    score: taste.score,
    gates,
    dimensions: taste.dimensions,
    recommendations: [...new Set(recommendations)],
    // This package evaluates serializable contracts. It cannot verify the rendered
    // implementation, authenticate external evidence IDs, or record human approval.
    // A release system may use `passed` as one input, but this evaluator never grants
    // publication authority by itself.
    publishable: false,
  });

  return { quality, originality, rubric, draftReady };
}

export interface BatchDiversityReport {
  passed: boolean;
  maxPairContainment: number;
  maxDuplicateStructuralSignature: number;
  pairCount: number;
  issues: string[];
}

function diversityText(artifact: CompiledArtifact): string {
  return artifact.kind === "background"
    ? [
        artifact.role,
        artifact.canvas.cropAnchor,
        artifact.canvas.focalSafeRegion,
        ...artifact.layers.map(({ description }) => description),
        artifact.motion.continuity,
        ...artifact.responsive,
      ].join("\n")
    : [...artifact.sections.composition, ...artifact.sections.visualSystem, ...artifact.sections.behavior].join("\n");
}

function normalizedShingles(artifact: CompiledArtifact, size = 6): Set<string> {
  const tokens = diversityText(artifact).normalize("NFKC").toLocaleLowerCase("en-US").match(/[\p{L}\p{N}]+/gu) ?? [];
  const shingles = new Set<string>();
  for (let index = 0; index <= tokens.length - size; index += 1) shingles.add(tokens.slice(index, index + size).join(" "));
  return shingles;
}

function structuralSignature(artifact: CompiledArtifact): string {
  if (artifact.kind === "background") {
    const motionMode = artifact.motion.loopSeconds === null ? "static" : `loop-${artifact.motion.loopSeconds}`;
    return `${artifact.kind}:${artifact.technique}:${artifact.layers.map(({ kind }) => kind).join("+")}:${motionMode}:${artifact.canvas.cropAnchor}`;
  }
  const strategy = artifact.summary.match(/using ([^.]+)\./i)?.[1] ?? "unclassified";
  const motion = artifact.sections.behavior.find((line) => line.startsWith("Motion strategy:")) ?? "motion-unclassified";
  const typography = artifact.sections.visualSystem.find((line) => line.startsWith("Typography:")) ?? "type-unclassified";
  const palette = artifact.sections.visualSystem.find((line) => line.startsWith("Palette:")) ?? "palette-unclassified";
  const mobileScreens = artifact.kind === "mobile-flow"
    ? new Set([...artifact.prompt.matchAll(/Screen\s+(\d+)/gi)].map((match) => match[1])).size
    : 0;
  return `${artifact.kind}:${strategy}:${motion}:${typography}:${palette}:screens-${mobileScreens}`;
}

export function evaluateBatchDiversity(
  artifacts: readonly CompiledArtifact[],
  thresholds: { maxPairContainment?: number; maxDuplicateStructuralSignature?: number } = {},
): BatchDiversityReport {
  const maxAllowedContainment = thresholds.maxPairContainment ?? 0.58;
  const maxAllowedDuplicates = thresholds.maxDuplicateStructuralSignature ?? 2;
  const signatures = new Map<string, number>();
  const shingles = artifacts.map((artifact) => {
    const signature = structuralSignature(artifact);
    signatures.set(signature, (signatures.get(signature) ?? 0) + 1);
    return normalizedShingles(artifact);
  });
  let maxPairContainment = 0;
  let pairCount = 0;
  for (let left = 0; left < shingles.length; left += 1) {
    for (let right = left + 1; right < shingles.length; right += 1) {
      if (artifacts[left]?.kind !== artifacts[right]?.kind) continue;
      pairCount += 1;
      const leftSet = shingles[left]!;
      const rightSet = shingles[right]!;
      const smaller = leftSet.size <= rightSet.size ? leftSet : rightSet;
      const larger = smaller === leftSet ? rightSet : leftSet;
      let overlap = 0;
      for (const value of smaller) if (larger.has(value)) overlap += 1;
      maxPairContainment = Math.max(maxPairContainment, smaller.size === 0 ? 0 : overlap / smaller.size);
    }
  }
  const maxDuplicateStructuralSignature = Math.max(0, ...signatures.values());
  const issues = [
    ...(maxPairContainment > maxAllowedContainment ? [`Maximum six-token containment ${maxPairContainment.toFixed(3)} exceeds ${maxAllowedContainment.toFixed(3)}.`] : []),
    ...(maxDuplicateStructuralSignature > maxAllowedDuplicates ? [`A structural signature repeats ${maxDuplicateStructuralSignature} times; maximum is ${maxAllowedDuplicates}.`] : []),
  ];
  return { passed: issues.length === 0, maxPairContainment: Number(maxPairContainment.toFixed(4)), maxDuplicateStructuralSignature, pairCount, issues };
}

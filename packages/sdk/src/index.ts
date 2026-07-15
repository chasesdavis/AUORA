import { getPublicItem, listPublicItems, type PublicLibraryItem } from "@auora/registry";
import { compileArtifact, type CompileOptions } from "@auora/taste-compiler";
import {
  parseCompiledArtifact,
  parseDesignBrief,
  parseDesignIntent,
  type CompiledArtifact,
  type DesignBrief,
  type DesignBriefInput,
  type DesignIntent,
} from "@auora/taste-core";
import {
  evaluateArtifact,
  type ArtifactEvaluation,
  type OriginalityEvidence,
} from "@auora/taste-evals";
import { planDesign, type PlannerPolicy } from "@auora/taste-planner";

export interface CompileDesignOptions {
  policy?: PlannerPolicy;
  title?: string;
}

export interface EvaluateDesignOptions {
  originality?: OriginalityEvidence;
}

export interface RunDesignOptions extends CompileDesignOptions, EvaluateDesignOptions {}

export interface CompiledDesign {
  brief: DesignBrief;
  intent: DesignIntent;
  artifact: CompiledArtifact;
}

export interface AuoraRun extends CompiledDesign {
  evaluation: ArtifactEvaluation;
}

export interface AuoraSdkOptions {
  policy?: PlannerPolicy;
  title?: string;
}

export interface AuoraSdk {
  compile(input: DesignBrief | DesignBriefInput | unknown, options?: CompileDesignOptions): CompiledDesign;
  evaluate(input: CompiledDesign, options?: EvaluateDesignOptions): ArtifactEvaluation;
  run(input: DesignBrief | DesignBriefInput | unknown, options?: RunDesignOptions): AuoraRun;
  listArtifacts(): PublicLibraryItem[];
  getArtifact(slug: string): PublicLibraryItem | undefined;
}

function mergePolicy(base: PlannerPolicy | undefined, override: PlannerPolicy | undefined): PlannerPolicy {
  return { ...(base ?? {}), ...(override ?? {}) };
}

function compilerOptions(baseTitle: string | undefined, title: string | undefined): CompileOptions {
  const resolvedTitle = title ?? baseTitle;
  return resolvedTitle ? { title: resolvedTitle } : {};
}

export function createAuoraSdk(options: AuoraSdkOptions = {}): AuoraSdk {
  return Object.freeze({
    compile(input: DesignBrief | DesignBriefInput | unknown, compileOptions: CompileDesignOptions = {}): CompiledDesign {
      const brief = parseDesignBrief(input);
      const intent = planDesign(brief, mergePolicy(options.policy, compileOptions.policy));
      const artifact = compileArtifact(intent, compilerOptions(options.title, compileOptions.title));
      return { brief, intent, artifact };
    },

    evaluate(input: CompiledDesign, evaluateOptions: EvaluateDesignOptions = {}): ArtifactEvaluation {
      const brief = parseDesignBrief(input.brief);
      const intent = parseDesignIntent(input.intent);
      const artifact = parseCompiledArtifact(input.artifact);
      return evaluateArtifact({
        brief,
        intent,
        artifact,
        ...(evaluateOptions.originality ? { originality: evaluateOptions.originality } : {}),
      });
    },

    run(input: DesignBrief | DesignBriefInput | unknown, runOptions: RunDesignOptions = {}): AuoraRun {
      const compiled = this.compile(input, runOptions);
      const evaluation = this.evaluate(compiled, runOptions);
      return { ...compiled, evaluation };
    },

    listArtifacts(): PublicLibraryItem[] {
      return listPublicItems();
    },

    getArtifact(slug: string): PublicLibraryItem | undefined {
      return getPublicItem(slug);
    },
  });
}

export {
  compileArtifact,
  evaluateArtifact,
  parseCompiledArtifact,
  parseDesignBrief,
  parseDesignIntent,
  planDesign,
};


export type {
  ArtifactEvaluation,
  CompiledArtifact,
  DesignBrief,
  DesignBriefInput,
  DesignIntent,
  OriginalityEvidence,
  PlannerPolicy,
  PublicLibraryItem,
};

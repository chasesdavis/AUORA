import { getPublicItem, listPublicItems, type PublicLibraryItem } from "@auora/registry";
import { compileArtifact } from "@auora/taste-compiler";
import { evaluateArtifact, type ArtifactEvaluation } from "@auora/taste-evals";
import { planDesign } from "@auora/taste-planner";
import { ZodError } from "zod";
import { AuoraApiError, invalidRequest } from "./errors.js";
import {
  CompileDesignInputSchema,
  CompileDesignResultSchema,
  EvaluateDesignInputSchema,
  ListArtifactsInputSchema,
  ListArtifactsResultSchema,
  PublicLibraryItemSchema,
  type CompileDesignInput,
  type CompileDesignResult,
  type EvaluateDesignInput,
  type ListArtifactsInput,
  type ListArtifactsResult,
} from "./schemas.js";

export interface AuoraService {
  listArtifacts(input?: ListArtifactsInput): Promise<ListArtifactsResult>;
  getArtifact(slug: string): Promise<PublicLibraryItem>;
  compileDesign(input: CompileDesignInput): Promise<CompileDesignResult>;
  evaluateDesign(input: EvaluateDesignInput): Promise<ArtifactEvaluation>;
}

export interface RegistryAdapter {
  list(): PublicLibraryItem[] | Promise<PublicLibraryItem[]>;
  get(slug: string): PublicLibraryItem | undefined | Promise<PublicLibraryItem | undefined>;
}

export interface AuoraServiceOptions {
  registry?: RegistryAdapter;
}

async function asInvalidRequest<T>(operation: () => T | Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof ZodError) throw invalidRequest(error);
    throw error;
  }
}

const publicRegistry: RegistryAdapter = {
  list: listPublicItems,
  get: getPublicItem,
};

export function createAuoraService(options: AuoraServiceOptions = {}): AuoraService {
  const registry = options.registry ?? publicRegistry;
  return Object.freeze({
    async listArtifacts(input: ListArtifactsInput = {}): Promise<ListArtifactsResult> {
      return asInvalidRequest(async () => {
        const parsed = ListArtifactsInputSchema.parse(input);
        const needle = parsed.q?.toLocaleLowerCase();
        const matching = (await registry.list()).filter((item) => {
          if (parsed.family && item.family !== parsed.family) return false;
          if (parsed.maturity && item.maturity !== parsed.maturity) return false;
          if (
            parsed.tags.length > 0
            && !parsed.tags.every((tag) =>
              item.tags.some((candidate) => candidate.toLocaleLowerCase() === tag.toLocaleLowerCase()))
          ) return false;
          if (!needle) return true;
          return [item.slug, item.title, item.description, item.family, ...item.tags]
            .join(" ")
            .toLocaleLowerCase()
            .includes(needle);
        });
        return ListArtifactsResultSchema.parse({
          items: matching.slice(parsed.offset, parsed.offset + parsed.limit),
          total: matching.length,
          limit: parsed.limit,
          offset: parsed.offset,
        });
      });
    },

    async getArtifact(slug: string): Promise<PublicLibraryItem> {
      if (!/^[a-z0-9-]+$/.test(slug)) {
        throw new AuoraApiError("invalid_request", "Artifact slugs use lowercase letters, numbers, and hyphens.", 422);
      }
      const item = await registry.get(slug);
      if (!item) throw new AuoraApiError("not_found", `Artifact “${slug}” was not found.`, 404);
      return asInvalidRequest(() => PublicLibraryItemSchema.parse(item) as PublicLibraryItem);
    },

    async compileDesign(input: CompileDesignInput): Promise<CompileDesignResult> {
      return asInvalidRequest(() => {
        const parsed = CompileDesignInputSchema.parse(input);
        const policy = parsed.policy
          ? {
              ...(parsed.policy.seed ? { seed: parsed.policy.seed } : {}),
              ...(parsed.policy.variationKey ? { variationKey: parsed.policy.variationKey } : {}),
              ...(parsed.policy.composition ? { composition: parsed.policy.composition } : {}),
              ...(parsed.policy.density ? { density: parsed.policy.density } : {}),
              ...(parsed.policy.motion ? { motion: parsed.policy.motion } : {}),
            }
          : {};
        const options = parsed.options
          ? {
              ...(parsed.options.title ? { title: parsed.options.title } : {}),
            }
          : {};
        const intent = planDesign(parsed.brief, policy);
        const artifact = compileArtifact(intent, options);
        return CompileDesignResultSchema.parse({ brief: parsed.brief, intent, artifact });
      });
    },

    async evaluateDesign(input: EvaluateDesignInput): Promise<ArtifactEvaluation> {
      return asInvalidRequest(() => {
        const parsed = EvaluateDesignInputSchema.parse(input);
        const originality = parsed.originality
          ? {
              ...(parsed.originality.forbiddenNames ? { forbiddenNames: parsed.originality.forbiddenNames } : {}),
              ...(parsed.originality.forbiddenUrls ? { forbiddenUrls: parsed.originality.forbiddenUrls } : {}),
              ...(parsed.originality.text ? { text: parsed.originality.text } : {}),
              ...(parsed.originality.visual ? { visual: parsed.originality.visual } : {}),
              ...(parsed.originality.provenance ? { provenance: parsed.originality.provenance } : {}),
            }
          : undefined;
        return evaluateArtifact({
          brief: parsed.brief,
          intent: parsed.intent,
          artifact: parsed.artifact,
          ...(originality ? { originality } : {}),
        });
      });
    },
  });
}

import { z } from "zod";
import { ArtifactContractSchema } from "./artifact.js";
import { CatalogGenerationSchema } from "./catalog.js";
import { DesignBriefV2Schema, DesignGraphSchema } from "./design.js";
import { CandidateGateReportSchema } from "./gates.js";
import { ArtifactRefSchema } from "./primitives.js";
import { ReleaseManifestV2Schema } from "./release.js";

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalize(entry)]),
    );
  }
  return value;
}

export function stableSerialize(value: unknown): string {
  return JSON.stringify(canonicalize(value));
}

export function parseContract<Schema extends z.ZodType>(schema: Schema, input: unknown): z.output<Schema> {
  return schema.parse(input) as z.output<Schema>;
}

export function serializeContract<Schema extends z.ZodType>(schema: Schema, input: unknown): string {
  return stableSerialize(parseContract(schema, input));
}

export function deserializeContract<Schema extends z.ZodType>(schema: Schema, serialized: string): z.output<Schema> {
  return parseContract(schema, JSON.parse(serialized) as unknown);
}

export const parseArtifactRef = (input: unknown) => parseContract(ArtifactRefSchema, input);
export const serializeArtifactRef = (input: unknown) => serializeContract(ArtifactRefSchema, input);
export const parseDesignBriefV2 = (input: unknown) => parseContract(DesignBriefV2Schema, input);
export const serializeDesignBriefV2 = (input: unknown) => serializeContract(DesignBriefV2Schema, input);
export const parseDesignGraph = (input: unknown) => parseContract(DesignGraphSchema, input);
export const serializeDesignGraph = (input: unknown) => serializeContract(DesignGraphSchema, input);
export const parseArtifactContract = (input: unknown) => parseContract(ArtifactContractSchema, input);
export const serializeArtifactContract = (input: unknown) => serializeContract(ArtifactContractSchema, input);
export const parseCandidateGateReport = (input: unknown) => parseContract(CandidateGateReportSchema, input);
export const serializeCandidateGateReport = (input: unknown) => serializeContract(CandidateGateReportSchema, input);
export const parseReleaseManifestV2 = (input: unknown) => parseContract(ReleaseManifestV2Schema, input);
export const serializeReleaseManifestV2 = (input: unknown) => serializeContract(ReleaseManifestV2Schema, input);
export const parseCatalogGeneration = (input: unknown) => parseContract(CatalogGenerationSchema, input);
export const serializeCatalogGeneration = (input: unknown) => serializeContract(CatalogGenerationSchema, input);

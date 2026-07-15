import { z } from "zod";
import { ArtifactRefSchema, CATALOG_SCHEMA_VERSION, ExactSemverSchema, IsoDateTimeSchema, Sha256DigestSchema, SlugSchema } from "./primitives.js";

export const CandidateGateResultSchema = z.strictObject({
  id: SlugSchema,
  status: z.enum(["passed", "failed", "not-run"]),
  blocking: z.boolean(),
  message: z.string().trim().min(8),
  evidenceIds: z.array(SlugSchema).default([]),
});

export const CandidateGateReportSchema = z.strictObject({
  schemaVersion: z.literal(CATALOG_SCHEMA_VERSION),
  id: SlugSchema,
  candidateRef: ArtifactRefSchema,
  sourceDigest: Sha256DigestSchema,
  gateVersion: ExactSemverSchema,
  evaluatedAt: IsoDateTimeSchema,
  gates: z.array(CandidateGateResultSchema).min(1),
  overall: z.enum(["passed", "failed", "incomplete"]),
  blockingGateIds: z.array(SlugSchema),
  recommendation: z.enum(["hold", "eligible-for-human-review"]),
  humanApprovalRequired: z.literal(true),
}).superRefine((report, context) => {
  const ids = report.gates.map(({ id }) => id);
  if (new Set(ids).size !== ids.length) context.addIssue({ code: "custom", path: ["gates"], message: "Gate ids must be unique." });
  const blocking = report.gates.filter(({ blocking, status }) => blocking && status !== "passed").map(({ id }) => id).sort();
  const declared = [...report.blockingGateIds].sort();
  if (JSON.stringify(blocking) !== JSON.stringify(declared)) context.addIssue({ code: "custom", path: ["blockingGateIds"], message: "Blocking gate ids must exactly identify unresolved blocking gates." });
  const expectedOverall = report.gates.some(({ blocking, status }) => blocking && status === "failed")
    ? "failed"
    : report.gates.some(({ blocking, status }) => blocking && status === "not-run")
      ? "incomplete"
      : "passed";
  if (report.overall !== expectedOverall) context.addIssue({ code: "custom", path: ["overall"], message: `Overall status must be ${expectedOverall}.` });
  const expectedRecommendation = expectedOverall === "passed" ? "eligible-for-human-review" : "hold";
  if (report.recommendation !== expectedRecommendation) context.addIssue({ code: "custom", path: ["recommendation"], message: `Recommendation must be ${expectedRecommendation}.` });
});

export type CandidateGateResult = z.infer<typeof CandidateGateResultSchema>;
export type CandidateGateReport = z.infer<typeof CandidateGateReportSchema>;

import type { JsonObject } from "./kit.js";

export const briefSynthesisUsage = {
  entry: "synthesizeBrief",
  sequence: [
    "Submit one closed input object with a caller-authored request and any known context.",
    "Read normalizedBrief and intentPlanes as draft planning inputs, not implementation instructions.",
    "Resolve blocking unknowns before composition work begins.",
    "If a repair is needed, change only the weakest unresolved field and increment repairPass.",
    "Stop after repairPass reaches three and preserve every evidence value as not-run until an independent check executes.",
  ],
  minimumInput: {
    schemaVersion: "2.0",
    request: "Describe the user job and the intended surface in caller-authored language.",
  },
  outputHandling: {
    consume: ["normalizedBrief", "intentPlanes", "assumptions", "unknowns"],
    doNotTreatAsEvidence: ["assumptions", "intentPlanes", "requestDigest"],
    doNotExpect: ["implementation-code", "rendered-visuals", "publication-approval"],
  },
  privacy: {
    passPrivateCorpusMaterial: false,
    retainRawRequestInResult: false,
    permitReferenceNamesOrUrlsInResult: false,
  },
} as const satisfies JsonObject;

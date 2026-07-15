import type { LumenThreadfieldProps } from "./source.js";

export interface LumenThreadfieldFixture {
  id: "lateral-whisper" | "central-veil" | "warm-threshold";
  title: string;
  props: Pick<LumenThreadfieldProps, "children" | "intensity" | "motion" | "palette" | "safeZone">;
}

export const lumenThreadfieldFixtures = [
  {
    id: "lateral-whisper",
    title: "Lateral whisper",
    props: {
      children: "Leave room for the signal.",
      intensity: "balanced",
      motion: true,
      palette: "mineral",
      safeZone: "left",
    },
  },
  {
    id: "central-veil",
    title: "Central veil",
    props: {
      children: "A clear center, held by light.",
      intensity: "subtle",
      motion: false,
      palette: "glacial",
      safeZone: "center",
    },
  },
  {
    id: "warm-threshold",
    title: "Warm threshold",
    props: {
      children: "The edge carries the atmosphere.",
      intensity: "luminous",
      motion: true,
      palette: "ember",
      safeZone: "right",
    },
  },
] as const satisfies readonly LumenThreadfieldFixture[];

export const lumenThreadfieldDraft = {
  status: "candidate",
  version: "0.0.0-draft",
  delivery: "exact-source",
  publishable: false,
  evidence: {
    textOriginality: "not-run",
    visualOriginality: "not-run",
    accessibility: "not-run",
    responsive: "not-run",
    reducedMotion: "not-run",
    forcedColors: "not-run",
    performance: "not-run",
    provenance: "not-run",
    exactSource: "not-run",
    humanApproval: "not-run",
  },
} as const;

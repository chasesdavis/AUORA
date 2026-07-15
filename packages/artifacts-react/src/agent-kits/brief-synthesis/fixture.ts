import type { BriefSynthesisInput } from "./kit.js";

export interface BriefSynthesisFixture {
  readonly id: "landing" | "section" | "mobile";
  readonly title: string;
  readonly input: BriefSynthesisInput;
}

export const briefSynthesisFixtures: readonly BriefSynthesisFixture[] = [
  {
    id: "landing",
    title: "Ambiguous product landing request",
    input: {
      schemaVersion: "2.0",
      request: "Introduce a small release-safety product and help uncertain teams decide whether to begin.",
      surfaceHint: "landing-page",
      context: {
        audience: ["small product teams preparing a public release"],
        primaryAction: "Begin a release review",
        contentRequirements: ["The release risk", "The review method", "An evidence-backed next step"],
        targetPlatforms: ["web"],
        assetPolicy: "no-external-assets",
        motionPreference: "purposeful",
      },
      repairPass: 0,
    },
  },
  {
    id: "section",
    title: "Evidence explanation section",
    input: {
      schemaVersion: "2.0",
      request: "A section should explain why measured evidence changes a review decision.",
      surfaceHint: "section",
      context: {
        primaryAction: "Inspect the decision method",
        constraints: ["The section must remain useful beside unknown neighboring sections"],
        targetPlatforms: ["web"],
        assetPolicy: "system-only",
        motionPreference: "essential-only",
      },
      repairPass: 0,
    },
  },
  {
    id: "mobile",
    title: "Recoverable field-note upload",
    input: {
      schemaVersion: "2.0",
      request: "Help someone upload field notes with unreliable connectivity and continue after a failure.",
      surfaceHint: "mobile-flow",
      context: {
        audience: ["field researchers working with intermittent connectivity"],
        primaryAction: "Submit field notes",
        successMeasure: "A saved note reaches the review queue without duplicate submissions",
        contentRequirements: ["Upload progress", "Offline status", "Retry guidance", "Saved-draft confirmation"],
        constraints: ["Preserve entered notes across connection loss", "Support one-handed touch use"],
        targetPlatforms: ["ios", "android"],
        assetPolicy: "provided-only",
        motionPreference: "essential-only",
      },
      repairPass: 0,
    },
  },
] as const;

export type BriefSynthesisFixtureId = (typeof briefSynthesisFixtures)[number]["id"];

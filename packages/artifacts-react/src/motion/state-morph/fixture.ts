import type { StateMorphMessages, StateMorphProps } from "./source.js";

export interface StateMorphFixture {
  id: string;
  title: string;
  props: Pick<
    StateMorphProps,
    "state" | "tempo" | "heading" | "context" | "checkpoint" | "checkpointLabel" | "messages"
  >;
}

const publishMessages: StateMorphMessages = {
  loading: {
    label: "Validating",
    title: "Checking the release",
    detail: "Source, install output, and the preview are being compared.",
  },
  success: {
    label: "Verified",
    title: "Release handoff complete",
    detail: "The candidate is ready for the next review stage.",
  },
  error: {
    label: "Mismatch found",
    title: "Draft remains recoverable",
    detail: "Return to the saved draft, resolve the mismatch, and run the check again.",
  },
};

export const stateMorphFixtures: readonly StateMorphFixture[] = [
  {
    id: "active-handoff",
    title: "Active handoff",
    props: {
      state: "loading",
      tempo: "measured",
      heading: "Publish interface kit",
      context: "Validating 24 source files before the release can move to review.",
      checkpoint: "Draft saved · parameters normalized",
      messages: publishMessages,
    },
  },
  {
    id: "verified-handoff",
    title: "Verified handoff",
    props: {
      state: "success",
      tempo: "quick",
      heading: "Publish interface kit",
      context: "Validation finished without changing the release context.",
      checkpoint: "Release candidate 08 · digest recorded",
      messages: publishMessages,
    },
  },
  {
    id: "preserved-recovery",
    title: "Preserved recovery",
    props: {
      state: "error",
      tempo: "measured",
      heading: "Publish interface kit",
      context: "One install target differs from the rendered source.",
      checkpoint: "Draft preserved · retry resumes at install verification",
      messages: publishMessages,
    },
  },
] as const;

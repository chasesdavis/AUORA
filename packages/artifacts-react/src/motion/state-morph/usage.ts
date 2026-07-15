export const stateMorphUsage = `import { StateMorph } from "@auora/artifacts-react/state-morph";
import "@auora/artifacts-react/state-morph.css";

export function ReleaseStatus() {
  return (
    <StateMorph
      state="loading"
      heading="Publish interface kit"
      context="Validating 24 source files before the release can move to review."
      checkpoint="Draft saved · parameters normalized"
      messages={{
        loading: {
          label: "Validating",
          title: "Checking the release",
          detail: "Source, install output, and preview are being compared.",
        },
      }}
    />
  );
}`;

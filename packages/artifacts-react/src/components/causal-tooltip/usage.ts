export const causalTooltipUsage = `import { CausalTooltip } from "@auora/artifacts-react/causal-tooltip";
import "@auora/artifacts-react/causal-tooltip.css";

export function ReviewReason() {
  return (
    <CausalTooltip
      cause="The supporting text fell below the selected contrast floor."
      effect="Export paused and the draft returned to visual review."
      side="top"
    >
      Why did this move?
    </CausalTooltip>
  );
}`;

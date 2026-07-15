export const integrationFlowlineUsage = `import { IntegrationFlowline } from "@auora/artifacts-react/integration-flowline";
import "@auora/artifacts-react/integration-flowline.css";

const phases = [
  {
    id: "connect",
    marker: "01",
    title: "Connect the adapter",
    summary: "Declare the boundary before composing the interface.",
    file: "adapters/local.ts",
    language: "typescript",
    code: ["export const adapter = createLocalAdapter();"],
    evidence: [
      { label: "Type contract", detail: "pnpm exec tsc --noEmit", status: "not-run" as const },
    ],
  },
  {
    id: "render",
    marker: "02",
    title: "Render the route",
    summary: "Keep the integration source beside its acceptance check.",
    file: "app/route.tsx",
    language: "tsx",
    code: ["return <IntegrationRoute adapter={adapter} />;"],
    evidence: [
      { label: "Keyboard route", detail: "Arrow keys, Home, and End", status: "not-run" as const },
    ],
  },
];

export function IntegrationNotes() {
  return (
    <IntegrationFlowline
      eyebrow="SDK / Integration fieldnote"
      title="The route stays readable."
      description="Trace each source handoff and keep every pending check visible."
      phases={phases}
      onPhaseChange={(phase) => console.info(phase.id)}
    />
  );
}`;

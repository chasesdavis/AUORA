import type { IntegrationFlowlinePhase, IntegrationFlowlineProps } from "./source.js";

export type IntegrationFlowlinePreset = {
  id: "package-route" | "contract-route" | "verification-route";
  label: string;
  description: string;
  props: IntegrationFlowlineProps;
};

export const integrationFlowlineDraftRecord = {
  artifactId: "integration-flowline",
  lifecycle: "draft",
  sourceMode: "exact-source",
  evidence: {
    exactSource: "not-run",
    textOriginality: "not-run",
    visualOriginality: "not-run",
    accessibility: "not-run",
    responsive: "not-run",
    reducedMotion: "not-run",
    performance: "not-run",
    provenance: "not-run",
    humanApproval: "not-run",
  },
} as const;

export const integrationFlowlinePhases = [
  {
    id: "install",
    marker: "01",
    title: "Place the source",
    summary: "Add the artifact package while keeping source and styles independently inspectable.",
    file: "terminal / install",
    language: "shell",
    code: [
      "pnpm add @auora/artifacts-react",
      "",
      "# Keep the style import explicit at the application boundary.",
      "# No runtime animation package is required by this section.",
    ],
    evidence: [
      { label: "Package resolution", detail: "pnpm install --frozen-lockfile", status: "not-run" },
      { label: "Export availability", detail: "resolve integration-flowline entry", status: "not-run" },
      { label: "Dependency boundary", detail: "inspect production dependency graph", status: "not-run" },
    ],
  },
  {
    id: "model",
    marker: "02",
    title: "Model the handoffs",
    summary: "Describe each integration phase with source that can be read without reconstructing context.",
    file: "integration-route.ts",
    language: "typescript",
    code: [
      'import type { IntegrationFlowlinePhase } from "@auora/artifacts-react/integration-flowline";',
      "",
      "export const route: readonly IntegrationFlowlinePhase[] = [",
      "  {",
      '    id: "connect",',
      '    marker: "01",',
      '    title: "Connect the adapter",',
      '    summary: "Keep transport concerns outside the view.",',
      '    file: "adapters/local.ts",',
      '    language: "typescript",',
      '    code: ["export const adapter = createLocalAdapter();"],',
      '    evidence: [{ label: "Types", detail: "tsc --noEmit", status: "not-run" }],',
      "  },",
      "];",
    ],
    evidence: [
      { label: "Schema shape", detail: "compile the readonly phase contract", status: "not-run" },
      { label: "Content overflow", detail: "exercise long labels and code lines", status: "not-run" },
      { label: "Empty route", detail: "render the explicit no-phase state", status: "not-run" },
    ],
  },
  {
    id: "compose",
    marker: "03",
    title: "Compose the narrative",
    summary: "Render one route, preserve native section props, and observe phase changes at the edge.",
    file: "app/integration-notes.tsx",
    language: "tsx",
    code: [
      'import { IntegrationFlowline } from "@auora/artifacts-react/integration-flowline";',
      'import "@auora/artifacts-react/integration-flowline.css";',
      'import { route } from "./integration-route";',
      "",
      "export function IntegrationNotes() {",
      "  return (",
      "    <IntegrationFlowline",
      '      title="Four handoffs. One readable route."',
      '      description="Move from install to verification without hiding the source between them."',
      "      phases={route}",
      '      aria-label="SDK integration route"',
      "      onPhaseChange={(phase) => console.info(phase.id)}",
      "    />",
      "  );",
      "}",
    ],
    evidence: [
      { label: "Keyboard route", detail: "Arrow keys, Home, End, and Tab", status: "not-run" },
      { label: "Touch target", detail: "phase controls at narrow viewport", status: "not-run" },
      { label: "Ref forwarding", detail: "focus and measure the section element", status: "not-run" },
    ],
  },
  {
    id: "verify",
    marker: "04",
    title: "Queue the proof",
    summary: "Name every acceptance check while leaving its state honest until an independent run occurs.",
    file: "terminal / evidence",
    language: "shell",
    code: [
      "pnpm exec tsc --noEmit",
      "pnpm test -- integration-flowline",
      "pnpm exec playwright test integration-flowline",
      "",
      "# Promote only after the rendered source and delivered source match.",
      "pnpm auora verify --exact-source",
    ],
    evidence: [
      { label: "Consumer compile", detail: "TypeScript fixture with public imports", status: "not-run" },
      { label: "Rendered behavior", detail: "keyboard, touch, and viewport matrix", status: "not-run" },
      { label: "Exact-source digest", detail: "rendered, displayed, and delivered source", status: "not-run" },
    ],
  },
] as const satisfies readonly IntegrationFlowlinePhase[];

const sharedProps = {
  eyebrow: "AUORA / Integration fieldnote",
  title: "Four handoffs. One readable route.",
  description:
    "A source-first integration narrative that keeps setup, composition, and unverified evidence in the same line of sight.",
  phases: integrationFlowlinePhases,
} as const satisfies Pick<IntegrationFlowlineProps, "eyebrow" | "title" | "description" | "phases">;

export const integrationFlowlinePresets = [
  {
    id: "package-route",
    label: "Package route",
    description: "Begin at installation and trace the complete source integration.",
    props: { ...sharedProps, activePhaseId: "install", accent: "#ffb347" },
  },
  {
    id: "contract-route",
    label: "Contract route",
    description: "Place the typed phase model at the center of the narrative.",
    props: { ...sharedProps, activePhaseId: "model", accent: "#efdfc5" },
  },
  {
    id: "verification-route",
    label: "Verification route",
    description: "Open on the unverified evidence queue without implying completion.",
    props: { ...sharedProps, activePhaseId: "verify", accent: "#a8d8c8" },
  },
] as const satisfies readonly IntegrationFlowlinePreset[];

export const integrationFlowlineDefaultProps = integrationFlowlinePresets[0].props;

import type { ProductLaunchPresetId } from "./collection.js";

export interface ProductLaunchFixture {
  id: ProductLaunchPresetId;
  title: string;
  audience: string;
  primaryOutcome: string;
  hero: {
    eyebrow: string;
    title: string;
    summary: string;
    primaryAction: string;
    secondaryAction: string;
  };
  proof: {
    heading: string;
    items: readonly {
      label: string;
      detail: string;
      evidenceState: "evidence-required";
    }[];
  };
  mechanism: {
    heading: string;
    steps: readonly [
      { label: string; detail: string },
      { label: string; detail: string },
      { label: string; detail: string },
    ];
  };
  recovery: {
    heading: string;
    scenario: string;
    retainedContext: string;
    action: string;
  };
  cta: {
    heading: string;
    summary: string;
    primaryAction: string;
    assurance: string;
  };
}

export const productLaunchFixtures = [
  {
    id: "developer-tool",
    title: "Developer tool launch",
    audience: "Engineering teams evaluating a tool before connecting it to active repositories.",
    primaryOutcome: "Inspect a proposed change and begin a reversible trial workflow.",
    hero: {
      eyebrow: "Developer workflow",
      title: "See the change before it reaches the branch.",
      summary: "Turn a request into an inspectable plan, keep every decision beside the affected work, and choose when execution begins.",
      primaryAction: "Open a sample change",
      secondaryAction: "Read the workflow",
    },
    proof: {
      heading: "A claim is useful when the product can show its work.",
      items: [
        { label: "Change preview", detail: "Show affected surfaces and unresolved decisions before approval.", evidenceState: "evidence-required" },
        { label: "Decision record", detail: "Keep the reason, scope, and reviewer beside each proposed change.", evidenceState: "evidence-required" },
        { label: "Recovery path", detail: "Resume from the last confirmed step after a failed or interrupted run.", evidenceState: "evidence-required" },
      ],
    },
    mechanism: {
      heading: "One request becomes a reviewable sequence.",
      steps: [
        { label: "Frame", detail: "Capture the goal, boundaries, and acceptance evidence." },
        { label: "Inspect", detail: "Preview the proposed work and resolve open decisions." },
        { label: "Run", detail: "Begin execution with the approved context attached." },
      ],
    },
    recovery: {
      heading: "Interrupted work keeps its place.",
      scenario: "A run stops while a consumer build is being checked.",
      retainedContext: "The approved plan, completed checks, and unresolved failure remain visible.",
      action: "Resume the sample run",
    },
    cta: {
      heading: "Start with a change you can inspect.",
      summary: "Open the sample, review its decisions, and begin only when the evidence is clear.",
      primaryAction: "Open a sample change",
      assurance: "No repository connection is required for the sample workflow.",
    },
  },
  {
    id: "ai-workspace",
    title: "AI workspace launch",
    audience: "Product and operations teams that need AI-assisted work to remain reviewable and recoverable.",
    primaryOutcome: "Create a workspace and inspect the path from input to approved output.",
    hero: {
      eyebrow: "AI workspace",
      title: "Keep the reasoning path attached to the work.",
      summary: "Move from brief to draft to decision in one visible sequence, with human checkpoints and recoverable context at every handoff.",
      primaryAction: "Create a sample workspace",
      secondaryAction: "Explore the process",
    },
    proof: {
      heading: "The workspace separates assistance from approval.",
      items: [
        { label: "Source context", detail: "Identify the inputs available to each generated draft.", evidenceState: "evidence-required" },
        { label: "Decision checkpoint", detail: "Record the reviewer and selected outcome before work advances.", evidenceState: "evidence-required" },
        { label: "Revision trail", detail: "Preserve the accepted draft and the reason for each later revision.", evidenceState: "evidence-required" },
      ],
    },
    mechanism: {
      heading: "Context moves forward without becoming invisible.",
      steps: [
        { label: "Brief", detail: "Define the job, constraints, and evidence needed for acceptance." },
        { label: "Shape", detail: "Generate bounded options and inspect the differences." },
        { label: "Approve", detail: "Select an outcome and attach the decision before export." },
      ],
    },
    recovery: {
      heading: "A failed generation does not erase the brief.",
      scenario: "A draft cannot complete while one source is unavailable.",
      retainedContext: "The brief, approved sources, prior drafts, and reviewer notes remain intact.",
      action: "Retry the sample draft",
    },
    cta: {
      heading: "Make the first decision inspectable.",
      summary: "Create a sample workspace and follow one brief through draft, review, and recovery.",
      primaryAction: "Create a sample workspace",
      assurance: "The sample uses local fixture content and requires no model provider.",
    },
  },
  {
    id: "mobile-product",
    title: "Mobile product launch",
    audience: "People evaluating a mobile workflow that must survive interruption, weak connectivity, and small-screen input.",
    primaryOutcome: "Preview the mobile flow and begin a guided sample without creating an account.",
    hero: {
      eyebrow: "Mobile workflow",
      title: "Keep the next step clear, even when the connection is not.",
      summary: "Guide one task from capture to confirmation with explicit offline behavior, reachable controls, and a visible way back.",
      primaryAction: "Preview the mobile flow",
      secondaryAction: "Review offline behavior",
    },
    proof: {
      heading: "The interface explains what is local, pending, and confirmed.",
      items: [
        { label: "Local draft", detail: "Identify work that remains available on the device.", evidenceState: "evidence-required" },
        { label: "Pending sync", detail: "Show which action is waiting and what the person can still do.", evidenceState: "evidence-required" },
        { label: "Confirmed result", detail: "Announce completion in text without relying on animation or color.", evidenceState: "evidence-required" },
      ],
    },
    mechanism: {
      heading: "The happy path and recovery path share one model.",
      steps: [
        { label: "Capture", detail: "Enter the minimum information with keyboard and safe-area support." },
        { label: "Review", detail: "Confirm what will happen before any irreversible action." },
        { label: "Complete", detail: "Store the result and disclose its sync state." },
      ],
    },
    recovery: {
      heading: "Going offline changes state, not direction.",
      scenario: "Connectivity is lost after review but before confirmation.",
      retainedContext: "The local draft, review choices, and intended action remain available.",
      action: "Continue the offline sample",
    },
    cta: {
      heading: "Preview the path before installing anything.",
      summary: "Walk through capture, review, interruption, and recovery at a mobile viewport.",
      primaryAction: "Preview the mobile flow",
      assurance: "The preview uses fixture data and does not request device permissions.",
    },
  },
] as const satisfies readonly ProductLaunchFixture[];

export type ProductLaunchFixtureId = (typeof productLaunchFixtures)[number]["id"];

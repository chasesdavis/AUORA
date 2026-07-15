import type { ContinuityDockProps } from "./source.js";

export interface ContinuityDockFixture {
  id: string;
  title: string;
  description: string;
  props: Pick<ContinuityDockProps, "density" | "expanded" | "heading" | "tasks" | "workspaceLabel">;
}

export const continuityDockDraftEvidence = {
  previewIdentity: "exact-source",
  releaseState: "draft",
  evidence: {
    accessibility: "not-run",
    consumerCompile: "not-run",
    interaction: "not-run",
    originality: "not-run",
    provenance: "not-run",
    responsive: "not-run",
  },
} as const;

export const continuityDockFixtures: readonly ContinuityDockFixture[] = [
  {
    id: "active-handoff",
    title: "Active cross-context work",
    description: "One active task remains visible while completed and queued work preserve their place.",
    props: {
      workspaceLabel: "Atlas / launch system",
      heading: "Work continues here",
      density: "comfortable",
      expanded: true,
      tasks: [
        { id: "render-review", label: "Render responsive review set", detail: "Creating six viewport captures from the approved source.", status: "running", progress: 62, timingLabel: "About 40 sec" },
        { id: "copy-audit", label: "Audit release copy", detail: "Waiting for the responsive review to release its source digest.", status: "queued", progress: 0, timingLabel: "Next in line" },
        { id: "token-map", label: "Map semantic tokens", detail: "Color and spacing aliases were written to the local draft.", status: "complete", timingLabel: "Finished 2 min ago" },
      ],
    },
  },
  {
    id: "attention-required",
    title: "Recoverable interruption",
    description: "A failed task receives explicit retry and detail actions without obscuring healthy work.",
    props: {
      workspaceLabel: "Meridian / documentation",
      heading: "One thread needs a decision",
      density: "comfortable",
      expanded: true,
      tasks: [
        { id: "link-check", label: "Verify documentation links", detail: "The local preview stopped responding after route 18 of 24.", status: "failed", progress: 75, timingLabel: "Stopped just now" },
        { id: "search-index", label: "Refresh the search index", detail: "Indexing remains active and does not depend on link verification.", status: "running", timingLabel: "Listening for updates" },
      ],
    },
  },
  {
    id: "paused-compact",
    title: "Compact paused queue",
    description: "The compact density keeps a deliberately paused task available for a later return.",
    props: {
      workspaceLabel: "Field notes / session 14",
      heading: "Return when the source is ready",
      density: "compact",
      expanded: true,
      tasks: [
        { id: "transcript-shape", label: "Shape interview transcript", detail: "Paused before topic grouping; the original source remains unchanged.", status: "paused", progress: 38, timingLabel: "Paused 6 min ago" },
      ],
    },
  },
  {
    id: "clear-state",
    title: "No background work",
    description: "A calm exact-source empty state explains where future asynchronous work will appear.",
    props: {
      workspaceLabel: "Northstar / concept room",
      heading: "Work continues here",
      density: "comfortable",
      expanded: true,
      tasks: [],
    },
  },
] as const;

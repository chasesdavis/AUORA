import type { OfflineResumeProps } from "./source.js";

export interface OfflineResumeFixture {
  id: string;
  title: string;
  props: Pick<OfflineResumeProps, "fileName" | "progress" | "projectName" | "recoveryOutcome" | "savedLabel" | "status">;
}

export const offlineResumeFixtures: readonly OfflineResumeFixture[] = [
  {
    id: "interrupted",
    title: "Retained local progress",
    props: {
      projectName: "Site survey / 03",
      fileName: "north-span-capture.mov",
      progress: 68,
      savedLabel: "Saved locally 18 seconds ago",
      status: "interrupted",
      recoveryOutcome: "success",
    },
  },
  {
    id: "checking",
    title: "Connection verification",
    props: {
      projectName: "Site survey / 03",
      fileName: "north-span-capture.mov",
      progress: 68,
      savedLabel: "Checkpoint 14 is verified",
      status: "checking",
      recoveryOutcome: "success",
    },
  },
  {
    id: "retry",
    title: "Recoverable route failure",
    props: {
      projectName: "Trail notes / 11",
      fileName: "ridge-observations.zip",
      progress: 42,
      savedLabel: "Saved locally 2 minutes ago",
      status: "retry",
      recoveryOutcome: "success",
    },
  },
  {
    id: "recovering",
    title: "Checkpoint recovery",
    props: {
      projectName: "Site survey / 03",
      fileName: "north-span-capture.mov",
      progress: 68,
      savedLabel: "Resuming from checkpoint 14",
      status: "recovering",
      recoveryOutcome: "success",
    },
  },
  {
    id: "success",
    title: "Local and remote copies match",
    props: {
      projectName: "Site survey / 03",
      fileName: "north-span-capture.mov",
      progress: 68,
      savedLabel: "Local checkpoint retained",
      status: "success",
      recoveryOutcome: "success",
    },
  },
] as const;

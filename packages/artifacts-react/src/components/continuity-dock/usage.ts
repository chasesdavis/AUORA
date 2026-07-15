export const continuityDockUsage = `import { ContinuityDock, type ContinuityTask } from "@auora/artifacts-react/continuity-dock";
import "@auora/artifacts-react/continuity-dock.css";

const tasks: readonly ContinuityTask[] = [
  {
    id: "render-review",
    label: "Render responsive review set",
    detail: "Creating six viewport captures from the approved source.",
    status: "running",
    progress: 62,
    timingLabel: "About 40 sec",
  },
  {
    id: "copy-audit",
    label: "Audit release copy",
    detail: "Waiting for the responsive review to release its source digest.",
    status: "queued",
    progress: 0,
    timingLabel: "Next in line",
  },
];

export function WorkspaceContinuity() {
  return (
    <ContinuityDock
      workspaceLabel="Atlas / launch system"
      tasks={tasks}
      onTaskAction={(action, task) => {
        console.info(action, task.id);
      }}
    />
  );
}`;

export const offlineResumeUsage = `import { OfflineResume } from "@auora/artifacts-react/offline-resume";
import "@auora/artifacts-react/offline-resume.css";

export function RetainedUpload() {
  return (
    <OfflineResume
      projectName="Site survey / 03"
      fileName="north-span-capture.mov"
      progress={68}
      onReconnect={() => console.info("Recovery requested")}
      onKeepOffline={() => console.info("Continuing with the local copy")}
    />
  );
}`;

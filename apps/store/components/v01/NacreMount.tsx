"use client";

import { NacreControlPlane } from "@auora/artifacts-react/nacre-control-plane";
import "@auora/artifacts-react/nacre-control-plane.css";
import styles from "./NacreMount.module.css";

export function NacreCandidatePreview() {
  return (
    <div className={styles.crop} inert aria-hidden="true">
      <NacreControlPlane className={styles.scaledArtifact} embedded showStateControl={false} />
    </div>
  );
}

export function NacreCandidateMount() {
  return <NacreControlPlane embedded showStateControl />;
}

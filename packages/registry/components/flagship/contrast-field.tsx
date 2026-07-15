"use client";

import { forwardRef, type CSSProperties, type HTMLAttributes } from "react";
import styles from "./flagship.module.css";

export interface ContrastFieldProps extends HTMLAttributes<HTMLDivElement> {
  tier?: "css" | "layered";
  energy?: "low" | "medium" | "high";
  safeZone?: "left" | "center" | "right";
}

const safeZonePosition = { left: "34%", center: "50%", right: "66%" } as const;

export const ContrastField = forwardRef<HTMLDivElement, ContrastFieldProps>(function ContrastField(
  { tier = "layered", energy = "medium", safeZone = "left", className, style, children, ...props },
  ref,
) {
  return (
    <div {...props} ref={ref} className={`${styles.root} ${styles.contrastField}${className ? ` ${className}` : ""}`} data-tier={tier} data-energy={energy} style={{ ...style, "--safe-x": safeZonePosition[safeZone] } as CSSProperties}>
      <div className={styles.contrastContent}>{children}</div>
    </div>
  );
});

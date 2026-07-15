"use client";

import { forwardRef, type HTMLAttributes } from "react";

import "./styles.css";

export type LumenThreadfieldSafeZone = "left" | "center" | "right";
export type LumenThreadfieldIntensity = "subtle" | "balanced" | "luminous";
export type LumenThreadfieldPalette = "mineral" | "glacial" | "ember";

export interface LumenThreadfieldProps extends HTMLAttributes<HTMLDivElement> {
  safeZone?: LumenThreadfieldSafeZone;
  intensity?: LumenThreadfieldIntensity;
  palette?: LumenThreadfieldPalette;
  motion?: boolean;
}

export const LumenThreadfield = forwardRef<HTMLDivElement, LumenThreadfieldProps>(function LumenThreadfield(
  {
    children,
    className,
    intensity = "balanced",
    motion = true,
    palette = "mineral",
    safeZone = "left",
    ...rootProps
  },
  ref,
) {
  const classes = ["auoraLumenThreadfield", className].filter(Boolean).join(" ");

  return (
    <div
      {...rootProps}
      ref={ref}
      className={classes}
      data-intensity={intensity}
      data-motion={motion ? "on" : "off"}
      data-palette={palette}
      data-safe-zone={safeZone}
    >
      <span className="auoraLumenThreadfield__field" aria-hidden="true">
        <span className="auoraLumenThreadfield__thread auoraLumenThreadfield__thread--one" />
        <span className="auoraLumenThreadfield__thread auoraLumenThreadfield__thread--two" />
        <span className="auoraLumenThreadfield__thread auoraLumenThreadfield__thread--three" />
      </span>
      <div className="auoraLumenThreadfield__content">{children}</div>
    </div>
  );
});

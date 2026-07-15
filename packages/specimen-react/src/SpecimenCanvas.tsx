import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { specimenViewports, type SpecimenTheme, type SpecimenViewport } from "./session.js";

export interface SpecimenCanvasProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  title: string;
  viewport: SpecimenViewport;
  theme: SpecimenTheme;
  reducedMotion: boolean;
  children: ReactNode;
}

export function SpecimenCanvas({ children, reducedMotion, style, theme, title, viewport, ...props }: SpecimenCanvasProps) {
  const width = viewport === "fluid" ? "100%" : `${specimenViewports[viewport]}px`;
  const canvasStyle = { "--auora-specimen-width": width, ...style } as CSSProperties;
  return (
    <div
      {...props}
      role="region"
      aria-label={`${title} preview`}
      data-auora-specimen-canvas="true"
      data-theme={theme}
      data-reduced-motion={reducedMotion ? "true" : "false"}
      data-viewport={viewport}
      style={canvasStyle}
    >
      <div style={{ inlineSize: "min(100%, var(--auora-specimen-width))", marginInline: "auto" }}>{children}</div>
    </div>
  );
}

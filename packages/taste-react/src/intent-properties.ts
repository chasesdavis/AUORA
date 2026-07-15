import type { DesignIntent } from "@auora/taste-core";
import type { CSSProperties } from "react";

export const tasteCssVariableNames = Object.freeze({
  colorPrimary: "--taste-color-primary",
  colorSecondary: "--taste-color-secondary",
  colorAccent: "--taste-color-accent",
  fontDisplay: "--taste-font-display",
  fontBody: "--taste-font-body",
  typeScale: "--taste-type-scale",
  layoutContainer: "--taste-layout-container",
  layoutGrid: "--taste-layout-grid",
  motionDuration: "--taste-motion-duration",
} as const);

export type TasteFixedCssVariableName =
  (typeof tasteCssVariableNames)[keyof typeof tasteCssVariableNames];
export type TastePaletteCssVariableName = `--taste-color-${number}`;
export type TasteCssVariableName = TasteFixedCssVariableName | TastePaletteCssVariableName;

export type TasteCssVariables = Readonly<
  Record<TasteFixedCssVariableName, string> &
    Partial<Record<TastePaletteCssVariableName, string>>
>;

export type TasteStyleProperties = CSSProperties & Partial<TasteCssVariables>;

export type TasteDataAttributes = Readonly<{
  "data-taste-scope": string;
  "data-taste-artifact": DesignIntent["artifact"];
  "data-taste-composition": DesignIntent["composition"]["strategy"];
  "data-taste-density": DesignIntent["composition"]["density"];
  "data-taste-motion": DesignIntent["motion"]["strategy"];
  "data-taste-reduced-motion": DesignIntent["motion"]["reducedMotion"];
}>;

export type TasteScopeAttributes = TasteDataAttributes &
  Readonly<{ style: TasteStyleProperties }>;

function maximumMotionDuration(intent: DesignIntent): number {
  let maximum = 0;

  for (const step of intent.motion.steps) {
    maximum = Math.max(maximum, step.durationMs);
  }

  return maximum;
}

/** Convert a validated design intent into a stable set of CSS custom properties. */
export function designIntentToCssVariables(intent: DesignIntent): TasteCssVariables {
  const [primary, secondary, accent] = intent.color.palette;

  if (primary === undefined || secondary === undefined || accent === undefined) {
    throw new TypeError("A validated DesignIntent must contain at least three palette colors");
  }

  const variables: Record<string, string> = {
    [tasteCssVariableNames.colorPrimary]: primary,
    [tasteCssVariableNames.colorSecondary]: secondary,
    [tasteCssVariableNames.colorAccent]: accent,
    [tasteCssVariableNames.fontDisplay]: intent.typography.display,
    [tasteCssVariableNames.fontBody]: intent.typography.body,
    [tasteCssVariableNames.typeScale]: intent.typography.scale,
    [tasteCssVariableNames.layoutContainer]: intent.composition.container,
    [tasteCssVariableNames.layoutGrid]: intent.composition.grid,
    [tasteCssVariableNames.motionDuration]: `${maximumMotionDuration(intent)}ms`,
  };

  intent.color.palette.forEach((color, index) => {
    variables[`--taste-color-${index + 1}`] = color;
  });

  return Object.freeze(variables) as TasteCssVariables;
}

/** Convert a validated design intent into semantic, selector-friendly attributes. */
export function designIntentToDataAttributes(intent: DesignIntent): TasteDataAttributes {
  return Object.freeze({
    "data-taste-scope": intent.id,
    "data-taste-artifact": intent.artifact,
    "data-taste-composition": intent.composition.strategy,
    "data-taste-density": intent.composition.density,
    "data-taste-motion": intent.motion.strategy,
    "data-taste-reduced-motion": intent.motion.reducedMotion,
  });
}

/** Produce the complete DOM contract used by {@link TasteScope}. */
export function designIntentToScopeAttributes(intent: DesignIntent): TasteScopeAttributes {
  return Object.freeze({
    ...designIntentToDataAttributes(intent),
    style: designIntentToCssVariables(intent) as TasteStyleProperties,
  });
}

import type { DesignIntent } from "@auora/taste-core";
import {
  createElement,
  type ComponentPropsWithRef,
  type ElementType,
  type JSX,
  type ReactElement,
} from "react";
import {
  designIntentToScopeAttributes,
  type TasteStyleProperties,
} from "./intent-properties.js";

export type TasteScopeElement = keyof JSX.IntrinsicElements;

export type TasteScopeProps<TElement extends TasteScopeElement = "div"> = {
  as?: TElement;
  intent: DesignIntent;
  style?: TasteStyleProperties;
} & Omit<ComponentPropsWithRef<TElement>, "as" | "intent" | "style">;

/**
 * Render design-intent variables and semantics on a single DOM scope.
 *
 * TasteScope is intentionally stateless and context-free, so it can be rendered
 * on the server and placed either inside or outside application providers.
 */
export function TasteScope<TElement extends TasteScopeElement = "div">(
  props: TasteScopeProps<TElement>,
): ReactElement {
  const { as, children, intent, style, ...elementProps } = props;
  const Element = (as ?? "div") as ElementType;
  const scopeAttributes = designIntentToScopeAttributes(intent);

  return createElement(
    Element,
    {
      ...elementProps,
      ...scopeAttributes,
      style: { ...scopeAttributes.style, ...style },
    },
    children,
  );
}

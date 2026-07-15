"use client";

import { forwardRef, useState, type CSSProperties, type HTMLAttributes } from "react";
import styles from "./flagship.module.css";

export interface FocusFieldProps extends HTMLAttributes<HTMLDivElement> { radius?: number; disabled?: boolean; }

export const FocusField = forwardRef<HTMLDivElement, FocusFieldProps>(function FocusField(
  { radius = 280, disabled, className, children, onPointerMove, onPointerEnter, onPointerLeave, style, ...props },
  ref,
) {
  const [active, setActive] = useState(false);
  const [point, setPoint] = useState({ x: 50, y: 50 });
  return (
    <div
      {...props}
      ref={ref}
      className={`${styles.root} ${styles.focusField}${className ? ` ${className}` : ""}`}
      data-active={!disabled && active}
      style={{ ...style, "--field-x": `${point.x}%`, "--field-y": `${point.y}%`, "--field-radius": `${radius}px` } as CSSProperties}
      onPointerEnter={(event) => { if (!disabled && event.pointerType !== "touch") setActive(true); onPointerEnter?.(event); }}
      onPointerLeave={(event) => { setActive(false); onPointerLeave?.(event); }}
      onPointerMove={(event) => { if (!disabled) { const bounds = event.currentTarget.getBoundingClientRect(); setPoint({ x: ((event.clientX - bounds.left) / bounds.width) * 100, y: ((event.clientY - bounds.top) / bounds.height) * 100 }); } onPointerMove?.(event); }}
    >
      <div className={styles.focusContent}>{children}</div>
    </div>
  );
});

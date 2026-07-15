"use client";

import { forwardRef, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from "react";
import styles from "./flagship.module.css";

export interface NavigationDestination { id: string; label: string; href: string; icon?: ReactNode; detail?: string; badge?: string | number; disabledReason?: string; group?: string; }
export interface AdaptiveNavigationRailProps extends HTMLAttributes<HTMLElement> {
  destinations: readonly NavigationDestination[];
  currentId?: string;
  defaultCurrentId?: string;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCurrentChange?: (id: string) => void;
  onCollapsedChange?: (collapsed: boolean) => void;
  brand?: ReactNode;
}

export const AdaptiveNavigationRail = forwardRef<HTMLElement, AdaptiveNavigationRailProps>(function AdaptiveNavigationRail(
  { destinations, currentId, defaultCurrentId, collapsed, defaultCollapsed = false, onCurrentChange, onCollapsedChange, brand = "AUORA", className, ...props },
  ref,
) {
  const [internalCurrent, setInternalCurrent] = useState(defaultCurrentId ?? destinations[0]?.id ?? "");
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const active = currentId ?? internalCurrent;
  const isCollapsed = collapsed ?? internalCollapsed;
  const groups = Array.from(new Set(destinations.map((item) => item.group ?? "Workspace")));
  const setCollapsed = (next: boolean) => { if (collapsed === undefined) setInternalCollapsed(next); onCollapsedChange?.(next); };
  const choose = (item: NavigationDestination, event: MouseEvent<HTMLAnchorElement>) => {
    if (item.disabledReason) { event.preventDefault(); return; }
    if (currentId === undefined) setInternalCurrent(item.id);
    onCurrentChange?.(item.id);
  };
  return (
    <nav {...props} ref={ref} className={`${styles.root} ${styles.rail}${className ? ` ${className}` : ""}`} data-collapsed={isCollapsed} aria-label="Workspace navigation">
      <header className={styles.railHeader}><span className={styles.railBrand}><i className={styles.railMark} aria-hidden="true">A</i><span>{brand}</span></span><button className={styles.railToggle} type="button" onClick={() => setCollapsed(!isCollapsed)} aria-label={isCollapsed ? "Expand navigation" : "Collapse navigation"} aria-expanded={!isCollapsed}>{isCollapsed ? "→" : "←"}</button></header>
      <div className={styles.railNav}>{groups.map((group) => <div key={group}><div className={styles.railGroupLabel}>{group}</div>{destinations.filter((item) => (item.group ?? "Workspace") === group).map((item) => <a className={styles.railLink} href={item.href} aria-current={active === item.id ? "page" : undefined} aria-disabled={item.disabledReason ? "true" : undefined} title={isCollapsed ? `${item.label}${item.disabledReason ? ` — ${item.disabledReason}` : ""}` : undefined} onClick={(event) => choose(item, event)} key={item.id}><span className={styles.railIcon} aria-hidden="true">{item.icon ?? "◇"}</span><span className={styles.railLinkCopy}><strong>{item.label}</strong>{item.disabledReason || item.detail ? <small>{item.disabledReason ?? item.detail}</small> : null}</span>{item.badge !== undefined ? <span className={styles.railBadge}>{item.badge}</span> : null}</a>)}</div>)}</div>
    </nav>
  );
});

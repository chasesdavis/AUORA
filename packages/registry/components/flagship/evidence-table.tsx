"use client";

import { forwardRef, useMemo, useState, type HTMLAttributes } from "react";
import styles from "./flagship.module.css";

export type EvidenceStatus = "ready" | "review" | "stale" | "blocked";
export interface EvidenceRecord { id: string; name: string; owner: string; status: EvidenceStatus; freshness: string; unresolved: number; decision: string; }
export interface EvidenceTableProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  records: readonly EvidenceRecord[];
  caption?: string;
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectionChange?: (ids: readonly string[]) => void;
}

type SortKey = "name" | "freshness" | "unresolved";

export const EvidenceTable = forwardRef<HTMLDivElement, EvidenceTableProps>(function EvidenceTable(
  { records, caption = "Evidence records", selectedIds, defaultSelectedIds = [], onSelectionChange, className, ...props },
  ref,
) {
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [direction, setDirection] = useState<"ascending" | "descending">("ascending");
  const [internalSelection, setInternalSelection] = useState<readonly string[]>(defaultSelectedIds);
  const selection = selectedIds ?? internalSelection;
  const visible = useMemo(() => [...records].filter((record) => `${record.name} ${record.owner} ${record.status} ${record.decision}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => {
    const left = a[sortKey]; const right = b[sortKey];
    const result = typeof left === "number" && typeof right === "number" ? left - right : String(left).localeCompare(String(right));
    return direction === "ascending" ? result : -result;
  }), [records, query, sortKey, direction]);
  const changeSelection = (id: string) => {
    const next = selection.includes(id) ? selection.filter((candidate) => candidate !== id) : [...selection, id];
    if (selectedIds === undefined) setInternalSelection(next);
    onSelectionChange?.(next);
  };
  const sort = (key: SortKey) => {
    if (key === sortKey) setDirection((value) => value === "ascending" ? "descending" : "ascending");
    else { setSortKey(key); setDirection("ascending"); }
  };
  return (
    <div {...props} ref={ref} className={`${styles.root} ${styles.tableFrame}${className ? ` ${className}` : ""}`}>
      <div className={styles.tableToolbar}><label><span className={styles.srOnly}>Filter records</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter evidence, owner, or decision…" /></label><span>{visible.length} records · {selection.length} selected</span></div>
      <div className={styles.tableScroller} tabIndex={0} role="region" aria-label="Scrollable evidence table">
        <table className={styles.table}>
          <caption>{caption}</caption>
          <thead><tr><th scope="col"><span className={styles.srOnly}>Select</span></th><th scope="col" aria-sort={sortKey === "name" ? direction : "none"}><button className={styles.sortButton} type="button" onClick={() => sort("name")}>Record ↕</button></th><th scope="col">State</th><th scope="col" aria-sort={sortKey === "freshness" ? direction : "none"}><button className={styles.sortButton} type="button" onClick={() => sort("freshness")}>Freshness ↕</button></th><th scope="col" aria-sort={sortKey === "unresolved" ? direction : "none"}><button className={styles.sortButton} type="button" onClick={() => sort("unresolved")}>Open ↕</button></th><th scope="col">Last decision</th></tr></thead>
          <tbody>{visible.map((record) => <tr data-selected={selection.includes(record.id)} key={record.id}><td><input type="checkbox" checked={selection.includes(record.id)} onChange={() => changeSelection(record.id)} aria-label={`Select ${record.name}`} /></td><th scope="row"><span className={styles.recordTitle}><strong>{record.name}</strong><small>{record.owner}</small></span></th><td><span className={styles.statusText} data-status={record.status}>{record.status}</span></td><td>{record.freshness}</td><td>{record.unresolved}</td><td>{record.decision}</td></tr>)}</tbody>
        </table>
        {!visible.length ? <div className={styles.tableEmpty}>No evidence matches this filter. The current selection is preserved.</div> : null}
      </div>
    </div>
  );
});

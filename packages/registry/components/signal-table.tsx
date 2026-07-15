"use client";

import { useMemo, useState } from "react";

export interface SignalTableRow {
  id: string;
  label: string;
  value: string;
  status: "active" | "watch" | "paused";
  trend: number[];
}

export function SignalTable({ rows, caption = "Signals" }: { rows: SignalTableRow[]; caption?: string }) {
  const [ascending, setAscending] = useState(false);
  const sorted = useMemo(() => [...rows].sort((a, b) => ascending ? a.label.localeCompare(b.label) : b.label.localeCompare(a.label)), [ascending, rows]);

  return (
    <div className="w-full overflow-x-auto border border-neutral-300 bg-white text-neutral-950">
      <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
        <caption className="border-b border-neutral-300 px-4 py-3 text-left text-lg font-semibold">{caption}</caption>
        <thead><tr className="border-b border-neutral-300 text-xs uppercase tracking-[0.08em] text-neutral-500"><th className="px-4 py-3"><button type="button" className="font-semibold text-neutral-950 underline-offset-4 hover:underline focus-visible:underline" onClick={() => setAscending((value) => !value)}>Signal <span aria-hidden>{ascending ? "↑" : "↓"}</span><span className="sr-only">Sort {ascending ? "descending" : "ascending"}</span></button></th><th className="px-4 py-3">Value</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Trend</th></tr></thead>
        <tbody>{sorted.map((row) => <tr className="border-b border-neutral-200 last:border-b-0 hover:bg-neutral-50" key={row.id}><th scope="row" className="px-4 py-4 font-medium">{row.label}</th><td className="px-4 py-4 font-mono">{row.value}</td><td className="px-4 py-4"><span className="inline-flex items-center gap-2"><span aria-hidden className={`size-2 rounded-full ${row.status === "active" ? "bg-emerald-600" : row.status === "watch" ? "bg-amber-500" : "bg-neutral-400"}`} />{row.status}</span></td><td className="px-4 py-4 font-mono text-neutral-600" aria-label={`Trend values ${row.trend.join(", ")}`}>{row.trend.map((value) => value > 0 ? "╱" : "╲").join("")}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

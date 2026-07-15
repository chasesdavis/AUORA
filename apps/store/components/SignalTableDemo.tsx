"use client";

import { useMemo, useState } from "react";

const signals = [
  { id: "SIG–1024", name: "Latency monitor", status: "Active", updated: "2m ago", owner: "@morgan" },
  { id: "SIG–1023", name: "Auth gateway", status: "Active", updated: "18m ago", owner: "@alex" },
  { id: "SIG–1022", name: "Usage pipeline", status: "Paused", updated: "41m ago", owner: "@river" },
  { id: "SIG–1021", name: "Email service", status: "Error", updated: "2h ago", owner: "@sam" },
  { id: "SIG–1020", name: "Search index", status: "Active", updated: "3h ago", owner: "@jules" },
];

export function SignalTableDemo({ condensed = false }: { condensed?: boolean }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const visible = useMemo(() => signals.filter((signal) => {
    const matchesQuery = `${signal.id} ${signal.name} ${signal.owner}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (status === "All" || signal.status === status);
  }), [query, status]);

  return (
    <section className="signal-demo" aria-label="Interactive Signal Table preview">
      <div className="signal-demo-head">
        <div><strong>Signal Table</strong><span>Live component preview</span></div>
        <div className="signal-controls">
          <label><span className="sr-only">Search signals</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search signals…" /></label>
          <label><span className="sr-only">Filter by status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Active</option><option>Paused</option><option>Error</option></select></label>
        </div>
      </div>
      <div className="signal-table-scroll" tabIndex={0} aria-label="Signal table; scroll horizontally to see every column">
        <table>
          <thead><tr><th scope="col">ID</th><th scope="col">Name</th><th scope="col">Status</th>{condensed ? null : <><th scope="col">Updated</th><th scope="col">Owner</th></>}</tr></thead>
          <tbody>{visible.map((signal) => <tr key={signal.id}><td><span className="row-check" aria-hidden />{signal.id}</td><th scope="row">{signal.name}</th><td><span className={`status-dot ${signal.status.toLowerCase()}`} aria-hidden />{signal.status}</td>{condensed ? null : <><td>{signal.updated}</td><td>{signal.owner}</td></>}</tr>)}</tbody>
        </table>
      </div>
      <footer><span>Showing {visible.length} of {signals.length}</span><span aria-hidden>‹ &nbsp; <b>1</b> &nbsp; 2 &nbsp; ›</span></footer>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icons";

const groups = [
  ["Getting started", [["Overview", "/docs"], ["Installation", "/docs#installation"], ["Project structure", "/docs#project-structure"]]],
  ["Core concepts", [["DesignBrief", "/docs#design-brief"], ["DesignIntent", "/docs#design-intent"], ["Evidence", "/docs#evidence"]]],
  ["Developer", [["SDK pipeline", "/framework"], ["CLI reference", "/cli"], ["Registry", "/docs#registry"], ["React adapter", "/framework#react-adapter"]]],
  ["Quality", [["Evaluation", "/framework#evaluation"], ["Agent guide", "/docs#agents"], ["Accessibility", "/docs/accessibility-evidence"], ["Contributing", "/docs/contributing"]]],
] as const;

export function DocsSidebar({ active }: { active: "docs" | "sdk" | "cli" }) {
  const [query, setQuery] = useState("");
  const filteredGroups = groups.map(([label, links]) => [label, links.filter(([title]) => title.toLowerCase().includes(query.toLowerCase()))] as const).filter(([, links]) => links.length > 0);
  return <aside className="docs-sidebar" aria-label="Documentation navigation"><label><Icon name="search" size={14} /><span className="sr-only">Filter documentation navigation</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter docs…" /></label>{filteredGroups.map(([label, links]) => <div key={label}><span>{label}</span>{links.map(([title, href]) => { const selected = (active === "docs" && href === "/docs") || (active === "sdk" && href === "/framework") || (active === "cli" && href === "/cli"); return <Link className={selected ? "active" : ""} href={href} key={`${title}-${href}`}>{title}</Link>; })}</div>)}{filteredGroups.length === 0 ? <p className="docs-nav-empty">No matching page.</p> : null}<footer><span>v0.1.0</span><span>MIT</span></footer></aside>;
}

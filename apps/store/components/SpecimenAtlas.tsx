"use client";

import type { Route } from "next";
import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { ArtifactPreview } from "@/components/ArtifactPreview";
import { Icon } from "@/components/Icons";
import { families, type CatalogFamily } from "@/lib/catalog";
import { specimens } from "@/lib/specimens";

type Family = CatalogFamily | "All";
type Format = "All" | "React" | "CSS" | "JSON";
type View = "grid" | "list";
type Maturity = "All" | "ready" | "preview" | "lab";
const featuredSlugs = ["state-morph-action", "decision-dialog", "intent-command", "recovery-dropzone", "evidence-table", "contrast-field"];

export function SpecimenAtlas({ compact = false, initialFamily = "All" }: { compact?: boolean; initialFamily?: Family }) {
  const [family, setFamily] = useState<Family>(initialFamily);
  const [format, setFormat] = useState<Format>("All");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>("grid");
  const [maturity, setMaturity] = useState<Maturity>("All");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const visible = useMemo(() => specimens.filter((item) => {
    const inFamily = family === "All" || item.family === family;
    const inFormat = format === "All" || item.format === format;
    const inMaturity = maturity === "All" || item.maturity === maturity;
    const haystack = `${item.title} ${item.summary} ${item.family} ${item.tags.join(" ")}`.toLowerCase();
    return inFamily && inFormat && inMaturity && haystack.includes(deferredQuery);
  }), [deferredQuery, family, format, maturity]);
  const displayed = compact ? featuredSlugs.flatMap((slug) => specimens.filter((item) => item.slug === slug)) : visible;

  return <div className={`v2-atlas${compact ? " is-compact" : ""}`}>
    {compact ? null : <>
      <div className="v2-atlas-search"><label><Icon name="search" size={17} /><span className="sr-only">Search the AUORA library</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Search ${initialFamily === "All" ? "the library" : initialFamily.toLowerCase()}…`} /><kbd>/</kbd></label></div>
      <div className="v2-atlas-nav"><div className="v2-family-tabs" role="toolbar" aria-label="Artifact family filters">{(["All", ...families] as Family[]).map((value) => <button type="button" key={value} aria-pressed={family === value} onClick={() => setFamily(value)}>{value}</button>)}</div><div className="v2-results-tools"><span>{visible.length} {visible.length === 1 ? "artifact" : "artifacts"}</span><div role="group" aria-label="Library view"><button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")} aria-label="Grid view"><Icon name="grid" size={16} /></button><button type="button" aria-pressed={view === "list"} onClick={() => setView("list")} aria-label="List view"><span aria-hidden>☷</span></button></div></div></div>
    </>}

    <div className={compact ? "v2-feature-results" : "v2-library-results"}>
      {compact ? null : <aside className="v2-filter-rail" aria-label="Library filters">
        <fieldset><legend>Format</legend>{(["All", "React", "CSS", "JSON"] as Format[]).map((value) => <label key={value}><input type="radio" name="format" checked={format === value} onChange={() => setFormat(value)} /><span>{value}</span><small>{value === "All" ? specimens.length : specimens.filter((item) => item.format === value).length}</small></label>)}</fieldset>
        <fieldset><legend>Family</legend>{families.map((value) => <label key={value}><input type="checkbox" checked={family === value} onChange={() => setFamily(family === value ? "All" : value)} /><span>{value}</span><small>{specimens.filter((item) => item.family === value).length}</small></label>)}</fieldset>
        <fieldset><legend>Maturity</legend>{(["All", "ready", "preview", "lab"] as Maturity[]).map((value) => <label key={value}><input type="radio" name="maturity" checked={maturity === value} onChange={() => setMaturity(value)} /><span>{value === "All" ? "All" : value === "ready" ? "Ready" : value === "preview" ? "Preview" : "Lab"}</span><small>{value === "All" ? specimens.length : specimens.filter((item) => item.maturity === value).length}</small></label>)}</fieldset>
        <button className="v2-clear-filters" type="button" onClick={() => { setQuery(""); setFamily(initialFamily); setFormat("All"); setMaturity("All"); }}>Clear filters <span aria-hidden>×</span></button>
      </aside>}
      <div className={`${compact ? "v2-feature-grid" : "v2-artifact-grid"} is-${view}`}>
        {compact ? null : <h2 className="sr-only">Artifact results</h2>}
        {displayed.map((item) => <article className={`v2-artifact-card${item.tags.includes("Flagship") ? " is-flagship" : ""} family-${item.family.toLowerCase().replace(" ", "-")}`} key={item.slug}>
          <Link className="v2-artifact-preview-link" href={item.href as Route} aria-label={`Open ${item.title}`}><div className="v2-artifact-stage"><ArtifactPreview slug={item.slug} compact /></div></Link>
          <div className="v2-artifact-card-copy"><div><span>{item.family}<i aria-hidden />{item.format}</span><h2><Link href={item.href as Route}>{item.title}</Link></h2><p>{item.summary}</p></div><footer><span>{item.maturity === "ready" ? "Ready" : item.maturity === "preview" ? "Preview" : "Lab"}</span><Link href={item.href as Route}>Explore <span aria-hidden>↗</span></Link></footer></div>
        </article>)}
      </div>
    </div>
    {!compact && visible.length === 0 ? <div className="v2-empty"><Icon name="search" size={22} /><h2>No matching artifacts</h2><p>Adjust the search or filters to return to the public catalog.</p><button type="button" onClick={() => { setQuery(""); setFamily(initialFamily); setFormat("All"); setMaturity("All"); }}>Clear filters</button></div> : null}
    {compact ? <Link className="v2-inline-link" href="/library">Browse the complete library <span aria-hidden>→</span></Link> : null}
  </div>;
}

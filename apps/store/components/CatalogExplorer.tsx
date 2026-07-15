"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArtifactPreview } from "@/components/ArtifactPreview";
import { families, products, type CatalogFamily } from "@/lib/catalog";

type FamilySelection = CatalogFamily | "All";

export function CatalogExplorer({ full = false, initialFamily = "All" }: { full?: boolean; initialFamily?: FamilySelection }) {
  const [family, setFamily] = useState<FamilySelection>(initialFamily);
  const [query, setQuery] = useState("");
  const visible = useMemo(() => products.filter((product) => {
    const matchesFamily = family === "All" || product.family === family;
    const haystack = `${product.title} ${product.description} ${product.tags.join(" ")}`.toLowerCase();
    return matchesFamily && haystack.includes(query.toLowerCase());
  }), [family, query]);
  const tabs: FamilySelection[] = full ? ["All", ...families] : [...families];

  return <>
    {full ? <label className="library-search"><span aria-hidden>⌕</span><span className="sr-only">Search the open interface library</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search components, sections, templates…" /><kbd>⌘ K</kbd></label> : null}
    <div className="family-tabs" role="toolbar" aria-label="Catalog family filters">{tabs.map((value) => <button key={value} type="button" aria-pressed={family === value} onClick={() => setFamily(value)}>{value}</button>)}</div>
    <div className={full ? "library-shell" : "catalog-shell"}>
      {full ? <aside className="filter-rail" aria-label="Library filters"><div><span className="filter-label">Type</span>{families.map((value) => <button key={value} type="button" onClick={() => setFamily(value)} aria-pressed={family === value}><span className="filter-box" aria-hidden />{value}<small>{products.filter((item) => item.family === value).length}</small></button>)}</div><div><span className="filter-label">Framework</span><p>React <small>{products.length}</small></p><p>TypeScript <small>{products.length}</small></p></div><div><span className="filter-label">Status</span><p>Ready <small>{products.length}</small></p></div><button className="clear-filters" type="button" onClick={() => { setFamily("All"); setQuery(""); }}>Clear filters <span aria-hidden>×</span></button></aside> : null}
      <div className={full ? "library-grid" : "catalog-grid"}>
        {visible.map((product) => <Link className="artifact-card" href={`/product/${product.slug}`} key={product.slug}><ArtifactPreview slug={product.slug} compact={!full} /><div className="artifact-copy"><div className="artifact-title"><h2>{product.title}</h2><span>{product.family} · v{product.version}</span></div><p>{product.description}</p><ul>{product.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul><div className="artifact-action"><span>Preview <span aria-hidden>→</span></span><span>MIT · View source <span aria-hidden>↗</span></span></div></div></Link>)}
        {visible.length === 0 ? <div className="empty-library"><span className="calibration-mark" aria-hidden>+</span><h2>No public catalog artifacts match.</h2><p>Adjust the current family or search to inspect the available Preview and Lab records.</p><button type="button" onClick={() => { setFamily("All"); setQuery(""); }}>Browse the catalog →</button></div> : null}
      </div>
    </div>
  </>;
}

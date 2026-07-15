import type { Metadata, Route } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DocsCodeBlock } from "@/components/v01/DocsCodeBlock";
import {
  docGroups,
  docs,
  getDocChapter,
  type DocBlock,
  type DocChapter,
} from "@/lib/docs-v01";

export const dynamicParams = false;

export function generateStaticParams() {
  return docs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const chapter = getDocChapter(slug);
  if (!chapter) return { title: "Documentation" };
  return {
    title: `${chapter.title} — Documentation`,
    description: chapter.description,
  };
}

function docsHref(slug: string): Route {
  return `/docs/${slug}` as Route;
}

function Block({ block }: { block: DocBlock }) {
  switch (block.kind) {
    case "paragraph":
      return <p className="ex-doc-paragraph">{block.text}</p>;
    case "list":
      return (
        <ul className={`ex-doc-list ex-doc-list-${block.style}`}>
          {block.items.map((item) => (
            <li className="ex-doc-list-item" key={item}>
              {block.style === "check" ? <span className="ex-doc-check-mark" aria-hidden="true" /> : null}
              <span className="ex-doc-list-copy">{item}</span>
            </li>
          ))}
        </ul>
      );
    case "code":
      return <DocsCodeBlock code={block.code} language={block.language} title={block.title} />;
    case "table":
      return (
        <div className="ex-doc-table-wrap" tabIndex={0}>
          <table className="ex-doc-table">
            <caption className="ex-doc-table-caption">{block.caption}</caption>
            <thead className="ex-doc-table-head">
              <tr className="ex-doc-table-row">
                {block.columns.map((column) => (
                  <th className="ex-doc-table-heading" key={column} scope="col">{column}</th>
                ))}
              </tr>
            </thead>
            <tbody className="ex-doc-table-body">
              {block.rows.map((row, rowIndex) => (
                <tr className="ex-doc-table-row" key={`${block.caption}-${rowIndex}`}>
                  {row.map((cell, cellIndex) => (
                    <td className="ex-doc-table-cell" key={`${cellIndex}-${cell}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "callout":
      return (
        <aside className={`ex-doc-callout ex-doc-callout-${block.tone}`}>
          <strong className="ex-doc-callout-title">{block.title}</strong>
          <p className="ex-doc-callout-copy">{block.text}</p>
        </aside>
      );
  }
}

function ChapterNavigation({ chapter }: { chapter: DocChapter }) {
  return (
    <nav className="ex-doc-pagination" aria-label="Documentation chapter navigation">
      {chapter.previous ? (
        <Link className="ex-doc-pagination-link ex-doc-pagination-previous" href={docsHref(chapter.previous.slug)}>
          <span className="ex-doc-pagination-label">Previous</span>
          <strong className="ex-doc-pagination-title">{chapter.previous.title}</strong>
        </Link>
      ) : <span className="ex-doc-pagination-spacer" aria-hidden="true" />}
      {chapter.next ? (
        <Link className="ex-doc-pagination-link ex-doc-pagination-next" href={docsHref(chapter.next.slug)}>
          <span className="ex-doc-pagination-label">Next</span>
          <strong className="ex-doc-pagination-title">{chapter.next.title}</strong>
        </Link>
      ) : <span className="ex-doc-pagination-spacer" aria-hidden="true" />}
    </nav>
  );
}

function ChapterList({ chapter, idPrefix }: { chapter: DocChapter; idPrefix: string }) {
  return (
    <nav className="ex-doc-sidebar-nav" aria-label="All documentation chapters">
      {docGroups.map((group) => (
        <section className="ex-doc-sidebar-group" key={group} aria-labelledby={`${idPrefix}-${group.toLowerCase()}`}>
          <h2 className="ex-doc-sidebar-group-title" id={`${idPrefix}-${group.toLowerCase()}`}>{group}</h2>
          <ol className="ex-doc-sidebar-list">
            {docs.filter((item) => item.group === group).map((item) => (
              <li className="ex-doc-sidebar-item" key={item.slug}>
                <Link
                  aria-current={item.slug === chapter.slug ? "page" : undefined}
                  className={item.slug === chapter.slug ? "ex-doc-sidebar-link ex-doc-sidebar-link-active" : "ex-doc-sidebar-link"}
                  href={docsHref(item.slug)}
                >
                  <span className="ex-doc-sidebar-index">{String(item.order).padStart(2, "0")}</span>
                  <span className="ex-doc-sidebar-title">{item.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </nav>
  );
}

export default async function DocumentationChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const chapter = getDocChapter(slug);
  if (!chapter) notFound();

  return (
    <main className="ex-doc-layout" id="top">
      <aside className="ex-doc-sidebar" aria-label="Documentation chapters">
        <Link className="ex-doc-sidebar-home" href="/docs">AUORA Docs</Link>
        <ChapterList chapter={chapter} idPrefix="docs-desktop-group" />
        <footer className="ex-doc-sidebar-footer">
          <span className="ex-doc-sidebar-version">Framework v0.1.0</span>
          <span className="ex-doc-sidebar-license">MIT</span>
        </footer>
      </aside>

      <details className="ex-doc-mobile-chapters">
        <summary>
          <span>Chapters</span>
          <span>Current: {String(chapter.order).padStart(2, "0")} · {chapter.title} · Next: {chapter.next?.title ?? "Documentation index"}</span>
        </summary>
        <div className="ex-doc-mobile-chapters-panel">
          <ChapterList chapter={chapter} idPrefix="docs-mobile-group" />
          {chapter.next ? <Link className="ex-doc-mobile-next" href={docsHref(chapter.next.slug)}><span>Next chapter</span><strong>{chapter.next.title}</strong></Link> : <Link className="ex-doc-mobile-next" href="/docs"><span>Chapter complete</span><strong>Documentation index</strong></Link>}
        </div>
      </details>

      <article className="ex-doc-article">
        <nav className="ex-doc-breadcrumbs" aria-label="Breadcrumb">
          <Link className="ex-doc-breadcrumb-link" href="/docs">Documentation</Link>
          <span className="ex-doc-breadcrumb-separator" aria-hidden="true">/</span>
          <span className="ex-doc-breadcrumb-current" aria-current="page">{chapter.title}</span>
        </nav>

        <header className="ex-doc-hero">
          <div className="ex-doc-hero-meta">
            <span className="ex-doc-hero-index">Chapter {String(chapter.order).padStart(2, "0")}</span>
            <span className="ex-doc-hero-reading">{chapter.readingTime} read</span>
          </div>
          <h1 className="ex-doc-title">{chapter.title}</h1>
          <p className="ex-doc-description">{chapter.description}</p>
        </header>

        <div className="ex-doc-content">
          {chapter.sections.map((section, sectionIndex) => (
            <section className="ex-doc-section" id={section.id} key={section.id}>
              <header className="ex-doc-section-head">
                <span className="ex-doc-section-index" aria-hidden="true">{String(sectionIndex + 1).padStart(2, "0")}</span>
                <h2 className="ex-doc-section-title">{section.title}</h2>
              </header>
              <div className="ex-doc-section-body">
                {section.blocks.map((block, blockIndex) => (
                  <Block block={block} key={`${section.id}-${blockIndex}`} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <ChapterNavigation chapter={chapter} />
      </article>

      <aside className="ex-doc-outline" aria-label="On this page">
        <span className="ex-doc-outline-label">On this page</span>
        <ol className="ex-doc-outline-list">
          {chapter.sections.map((section) => (
            <li className="ex-doc-outline-item" key={section.id}>
              <a className="ex-doc-outline-link" href={`#${section.id}`}>{section.title}</a>
            </li>
          ))}
        </ol>
        <a className="ex-doc-outline-top" href="#top">Back to top</a>
      </aside>
    </main>
  );
}

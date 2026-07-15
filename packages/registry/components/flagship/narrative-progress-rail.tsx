"use client";

import { forwardRef, useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes } from "react";
import styles from "./flagship.module.css";

export interface NarrativeChapter { id: string; label: string; title: string; body: string; evidence?: string; }
export interface NarrativeProgressRailProps extends HTMLAttributes<HTMLDivElement> { chapters: readonly NarrativeChapter[]; }

export const NarrativeProgressRail = forwardRef<HTMLDivElement, NarrativeProgressRailProps>(function NarrativeProgressRail(
  { chapters, className, ...props },
  ref,
) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const instanceId = useId().replaceAll(":", "");
  const [currentId, setCurrentId] = useState(chapters[0]?.id ?? "");
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const update = () => {
      const max = Math.max(1, scroller.scrollHeight - scroller.clientHeight);
      setProgress(Math.round((scroller.scrollTop / max) * 100));
      const sections = Array.from(scroller.querySelectorAll<HTMLElement>("[data-chapter-id]"));
      const active = [...sections].reverse().find((section) => section.offsetTop <= scroller.scrollTop + scroller.clientHeight * .35) ?? sections[0];
      if (active?.dataset.chapterId) setCurrentId(active.dataset.chapterId);
    };
    update(); scroller.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update); observer.observe(scroller);
    return () => { scroller.removeEventListener("scroll", update); observer.disconnect(); };
  }, [chapters]);
  const jump = (id: string) => scrollerRef.current?.querySelector<HTMLElement>(`[data-chapter-id="${CSS.escape(id)}"]`)?.scrollIntoView({
    block: "start",
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
  return (
    <div {...props} ref={ref} className={`${styles.root} ${styles.progressRail}${className ? ` ${className}` : ""}`}>
      <nav className={styles.progressNav} aria-label="Narrative chapters" style={{ "--chapter-progress": `${progress}%` } as CSSProperties}><span className={styles.progressTrack} aria-hidden="true"><i /></span>{chapters.map((chapter, index) => <a href={`#${instanceId}-${chapter.id}`} aria-current={currentId === chapter.id ? "step" : undefined} onClick={(event) => { event.preventDefault(); jump(chapter.id); }} key={chapter.id}><strong>{chapter.label}</strong><small>{currentId === chapter.id ? "Current claim" : index < chapters.findIndex((item) => item.id === currentId) ? "Evidence reviewed" : "Ahead"}</small></a>)}</nav>
      <div ref={scrollerRef} className={styles.progressContent} role="region" aria-label="Scrollable narrative" tabIndex={0}>{chapters.map((chapter) => <section id={`${instanceId}-${chapter.id}`} className={styles.progressChapter} data-chapter-id={chapter.id} aria-labelledby={`${instanceId}-${chapter.id}-title`} key={chapter.id}><span>{chapter.evidence ?? chapter.label}</span><h3 id={`${instanceId}-${chapter.id}-title`}>{chapter.title}</h3><p>{chapter.body}</p></section>)}</div>
      <span className={styles.srOnly} role="progressbar" aria-label="Narrative reading progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>{progress}% complete</span>
    </div>
  );
});

"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

function reduceMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Presence({ show, children }: { show: boolean; children: ReactNode }) {
  return <div aria-hidden={!show} className={`transition duration-200 ease-out motion-reduce:transition-none ${show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"}`}>{children}</div>;
}

export function TextReveal({ children, delay = 24 }: { children: string; delay?: number }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return <span aria-label={children}>{Array.from(children).map((character, index) => <span aria-hidden key={`${character}-${index}`} className={`inline-block transition duration-300 ease-out motion-reduce:transition-none ${ready ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`} style={{ transitionDelay: reduceMotion() ? "0ms" : `${index * delay}ms` }}>{character === " " ? "\u00a0" : character}</span>)}</span>;
}

export function ScrollProgress({ label = "Page progress" }: { label?: string }) {
  const [value, setValue] = useState(0);
  useEffect(() => { function update() { const maximum = document.documentElement.scrollHeight - window.innerHeight; setValue(maximum > 0 ? Math.min(1, window.scrollY / maximum) : 0); } update(); window.addEventListener("scroll", update, { passive: true }); window.addEventListener("resize", update); return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); }; }, []);
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} className="h-0.5 w-full overflow-hidden bg-neutral-200"><div className="h-full origin-left bg-neutral-950 motion-reduce:transition-none" style={{ transform: `scaleX(${value})` }} /></div>;
}

export function NumberTicker({ value, duration = 700, format = (number: number) => Math.round(number).toLocaleString() }: { value: number; duration?: number; format?: (number: number) => string }) {
  const previous = useRef(value);
  const [display, setDisplay] = useState(value);
  useEffect(() => { if (reduceMotion()) { setDisplay(value); previous.current = value; return; } const from = previous.current; const start = performance.now(); let frame = 0; function tick(now: number) { const elapsed = Math.min(1, (now - start) / duration); const eased = 1 - Math.pow(1 - elapsed, 3); setDisplay(from + (value - from) * eased); if (elapsed < 1) frame = requestAnimationFrame(tick); else previous.current = value; } frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame); }, [duration, value]);
  return <span aria-label={format(value)}>{format(display)}</span>;
}

export function StaggerList({ children, step = 55 }: { children: ReactNode[]; step?: number }) {
  const root = useRef<HTMLUListElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => { const node = root.current; if (!node || reduceMotion()) { setVisible(true); return; } const observer = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) { setVisible(true); observer.disconnect(); } }, { rootMargin: "-10% 0px" }); observer.observe(node); return () => observer.disconnect(); }, []);
  return <ul ref={root}>{children.map((child, index) => <li key={index} className={`transition duration-300 ease-out motion-reduce:transition-none ${visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`} style={{ transitionDelay: reduceMotion() ? "0ms" : `${index * step}ms` }}>{child}</li>)}</ul>;
}

export function FocusSpotlight({ children }: { children: ReactNode }) {
  const [point, setPoint] = useState({ x: 50, y: 50 });
  return <div onPointerMove={(event) => { const bounds = event.currentTarget.getBoundingClientRect(); setPoint({ x: ((event.clientX - bounds.left) / bounds.width) * 100, y: ((event.clientY - bounds.top) / bounds.height) * 100 }); }} className="relative overflow-hidden" style={{ background: `radial-gradient(circle at ${point.x}% ${point.y}%, rgba(255,255,255,.12), transparent 34%)` }}>{children}</div>;
}

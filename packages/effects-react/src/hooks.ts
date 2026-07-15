"use client";

import { useEffect, useState, type RefObject } from "react";
import { detectEffectCapabilities, SERVER_EFFECT_CAPABILITIES } from "./capabilities.js";
import type { EffectCapabilities } from "./types.js";

function currentDocumentVisibility(): boolean {
  return typeof document === "undefined" || document.visibilityState !== "hidden";
}

function currentReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

export function usePageVisibility(override?: boolean): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (override !== undefined || typeof document === "undefined") return;
    const update = () => setVisible(currentDocumentVisibility());
    document.addEventListener("visibilitychange", update);
    update();
    return () => document.removeEventListener("visibilitychange", update);
  }, [override]);
  return override ?? visible;
}

export function useReducedMotion(override?: boolean): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (override !== undefined || typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [override]);
  return override ?? reduced;
}

export function useElementVisibility(ref: RefObject<Element | null>, override?: boolean): boolean {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (override !== undefined || typeof IntersectionObserver === "undefined") return;
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(Boolean(entry?.isIntersecting)), { threshold: 0 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [override, ref]);
  return override ?? visible;
}

export function useDetectedEffectCapabilities(override?: EffectCapabilities): EffectCapabilities {
  const [capabilities, setCapabilities] = useState<EffectCapabilities>(SERVER_EFFECT_CAPABILITIES);
  useEffect(() => {
    if (override) return;
    setCapabilities(detectEffectCapabilities());
  }, [override]);
  return override ?? capabilities;
}

"use client";

import { useEffect, type RefObject } from "react";

/**
 * Calls `onProgress(p)` on every animation frame while scrolling, where p goes from 0
 * (element's top at `start` of the viewport height) to 1 (top at `end`).
 * With "reduce motion" switched on it reports 1 once, so content is simply shown.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, onProgress: (p: number) => void, start = 0.9, end = 0.3) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onProgress(1);
      return;
    }
    let raf = 0;
    let visible = false;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top;
      const p = (vh * start - top) / (vh * (start - end));
      onProgress(Math.min(1, Math.max(0, p)));
    };
    const onScroll = () => { if (visible && !raf) raf = requestAnimationFrame(update); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) onScroll(); }, { rootMargin: "20% 0px" });
    io.observe(el);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // onProgress is a stable setter in every caller
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, start, end]);
}

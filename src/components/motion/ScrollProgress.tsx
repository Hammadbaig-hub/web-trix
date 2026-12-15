"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Thin gradient bar at the top of the page showing how far the visitor has scrolled.
export function ScrollProgress() {
  const pathname = usePathname();
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? Math.min(1, h.scrollTop / max) : 0})`;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  if (pathname.startsWith("/admin")) return null;
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px]" aria-hidden="true">
      <div ref={bar} className="h-full origin-left bg-gradient-to-r from-indigo via-violet to-coral" style={{ transform: "scaleX(0)" }} />
    </div>
  );
}

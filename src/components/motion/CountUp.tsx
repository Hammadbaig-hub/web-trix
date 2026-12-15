"use client";

import { useEffect, useRef } from "react";

// Counts from 0 to `to` when scrolled into view. The final number is in the HTML,
// so search engines, screen readers and no-JavaScript visitors see the real value.
export function CountUp({ to, suffix = "", duration = 1600 }: { to: number; suffix?: string; duration?: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 4);
          node.textContent = `${Math.round(to * eased)}${suffix}`;
          if (p < 1) requestAnimationFrame(tick);
        };
        node.textContent = `0${suffix}`;
        requestAnimationFrame(tick);
      },
      { threshold: 0.5 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [to, suffix, duration]);
  return <span ref={el} className="tabular-nums" suppressHydrationWarning>{to}{suffix}</span>;
}

"use client";

import { useRef } from "react";
import { useScrollProgress } from "./useScroll";

// Slides its content sideways as the page scrolls (direction 1 = left, -1 = right).
export function ScrollX({ children, distance = 240, direction = 1, className = "" }: { children: React.ReactNode; distance?: number; direction?: 1 | -1; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref, (p) => {
    if (ref.current) ref.current.style.transform = `translate3d(${(direction * (0.5 - p) * distance).toFixed(1)}px,0,0)`;
  }, 1.1, -0.4);
  return <div ref={ref} className={`will-change-transform ${className}`}>{children}</div>;
}

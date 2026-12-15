"use client";

import { useRef } from "react";
import { useScrollProgress } from "./useScroll";

// A line that draws itself as the section scrolls into view (horizontal or vertical).
export function ScrollFill({ axis = "x", className = "" }: { axis?: "x" | "y"; className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useScrollProgress(track, (p) => {
    if (bar.current) bar.current.style.transform = axis === "x" ? `scaleX(${p})` : `scaleY(${p})`;
  }, 0.85, 0.35);
  return (
    <div ref={track} className={`overflow-hidden rounded-full bg-line ${className}`} aria-hidden="true">
      <div ref={bar} className={`h-full w-full bg-gradient-to-r from-indigo via-violet to-coral ${axis === "x" ? "origin-left" : "origin-top bg-gradient-to-b"}`} style={{ transform: axis === "x" ? "scaleX(0)" : "scaleY(0)" }} />
    </div>
  );
}

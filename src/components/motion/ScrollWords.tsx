"use client";

import { useRef } from "react";
import { useScrollProgress } from "./useScroll";

// Words light up one by one as the reader scrolls. The full text is in the HTML for SEO.
export function ScrollWords({ text, accent = "", className = "" }: { text: string; accent?: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const words = text.split(" ");
  const accentWords = accent ? accent.split(" ") : [];
  const total = words.length + accentWords.length;
  useScrollProgress(ref, (p) => {
    const lit = p * total * 1.05;
    ref.current?.querySelectorAll<HTMLElement>("[data-w]").forEach((w, i) => {
      w.style.opacity = String(Math.min(1, Math.max(0.16, lit - i)));
    });
  }, 0.85, 0.25);
  return (
    <h2 ref={ref} className={className}>
      {words.map((w, i) => <span key={i} data-w className="transition-opacity duration-150">{w} </span>)}
      {accentWords.length > 0 && (
        <span className="text-gradient">
          {accentWords.map((w, i) => <span key={i} data-w className="transition-opacity duration-150">{w}{i < accentWords.length - 1 ? " " : ""}</span>)}
        </span>
      )}
    </h2>
  );
}

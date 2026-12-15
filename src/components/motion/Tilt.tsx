"use client";

import { useRef } from "react";

// Gently tilts its content toward the mouse pointer (desktop only).
export function Tilt({ max = 7, className = "", children }: { max?: number; className?: string; children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = el.current;
    if (!node) return;
    const r = node.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    node.style.transform = `perspective(1000px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
  };
  const leave = () => {
    if (el.current) el.current.style.transform = "perspective(1000px) rotateX(0) rotateY(0)";
  };
  return (
    <div ref={el} onPointerMove={move} onPointerLeave={leave} className={`transition-transform duration-300 ease-out [transform-style:preserve-3d] ${className}`}>
      {children}
    </div>
  );
}

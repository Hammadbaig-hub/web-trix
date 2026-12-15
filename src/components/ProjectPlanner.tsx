"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { track } from "@vercel/analytics";
import { services } from "@/data/services";
import { ServiceIcon } from "./ServiceIcon";

// Typical delivery windows in weeks, from the scope in each service.
const weeks: Record<string, [number, number]> = {
  websites: [2, 4],
  software: [4, 12],
  shopify: [2, 4],
  wordpress: [2, 4],
  ai: [1, 4],
  automation: [0.5, 3],
  seo: [1, 2],
};

const sizes = [
  { id: "small", label: "Focused", hint: "One clear goal, small scope", f: 0 },
  { id: "medium", label: "Standard", hint: "A typical business build", f: 0.5 },
  { id: "large", label: "Ambitious", hint: "Many features or integrations", f: 1 },
];

export function ProjectPlanner() {
  const [picked, setPicked] = useState<string[]>(["websites"]);
  const [size, setSize] = useState("medium");

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const plan = useMemo(() => {
    const f = sizes.find((s) => s.id === size)!.f;
    const chosen = services.filter((s) => picked.includes(s.id));
    if (!chosen.length) return null;
    // The longest track sets the pace; parallel tracks add a little overlap time.
    const spans = chosen.map((s) => {
      const [a, b] = weeks[s.id];
      return a + (b - a) * f;
    });
    const longest = Math.max(...spans);
    const extra = spans.reduce((a, b) => a + b, 0) - longest;
    const total = longest + extra * 0.35;
    const low = Math.max(1, Math.round(total * 0.85));
    const high = Math.max(low + 1, Math.round(total * 1.15));
    const payment = total > 6 || picked.includes("software") ? "Milestones (for example 30% / 40% / 30%)" : "50% to start, 50% before handover";
    const needs = Array.from(new Set(chosen.flatMap((s) => s.need.split(/, and |, /).map((x) => x.trim().replace(/\.$/, ""))))).slice(0, 8);
    return { chosen, low, high, payment, needs };
  }, [picked, size]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <div className="card p-6 sm:p-8">
        <h3 className="font-display text-xl font-bold">1. What do you need?</h3>
        <p className="mt-1 text-sm text-muted">Pick one or combine several.</p>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {services.map((s) => {
            const on = picked.includes(s.id);
            return (
              <button key={s.id} type="button" onClick={() => toggle(s.id)} aria-pressed={on}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${on ? "border-indigo bg-soft text-ink" : "border-line bg-white text-ink-2 hover:border-lavender"}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${on ? "bg-white text-indigo" : "bg-soft text-muted"}`}><ServiceIcon id={s.id} className="h-5 w-5" /></span>
                {s.name}
                <span className={`ml-auto flex h-5 w-5 items-center justify-center rounded-md border text-[11px] ${on ? "border-indigo bg-indigo text-white" : "border-line"}`}>{on ? "✓" : ""}</span>
              </button>
            );
          })}
        </div>
        <h3 className="mt-8 font-display text-xl font-bold">2. How big is it?</h3>
        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {sizes.map((s) => (
            <button key={s.id} type="button" onClick={() => setSize(s.id)} aria-pressed={size === s.id}
              className={`rounded-xl border px-4 py-3 text-left transition ${size === s.id ? "border-indigo bg-soft" : "border-line bg-white hover:border-lavender"}`}>
              <div className="text-sm font-semibold text-ink">{s.label}</div>
              <div className="mt-0.5 text-xs text-muted">{s.hint}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl2 bg-ink p-6 text-white sm:p-8" aria-live="polite">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet/40 blur-3xl" />
        <div className="relative">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-lavender">Your project snapshot</span>
          {!plan ? (
            <p className="mt-6 text-white/70">Pick at least one service to see your plan.</p>
          ) : (
            <>
              <div className="mt-5 flex items-end gap-3">
                <span className="font-display text-6xl font-extrabold tracking-tight">{plan.low}–{plan.high}</span>
                <span className="mb-2 text-lg text-white/70">weeks</span>
              </div>
              <p className="text-sm text-white/60">Estimated delivery once your advance and content are in.</p>
              <dl className="mt-6 space-y-4 text-sm">
                <div><dt className="text-white/55">Tracks</dt><dd className="mt-1 font-medium">{plan.chosen.map((s) => s.short).join(" + ")}</dd></div>
                <div><dt className="text-white/55">Payment structure</dt><dd className="mt-1 font-medium">{plan.payment}</dd></div>
                <div><dt className="text-white/55">You’ll get</dt><dd className="mt-1 font-medium">Weekly live previews · Fixed written quote · 14-day bug-fix support · 100% code ownership</dd></div>
                <div>
                  <dt className="text-white/55">Have these ready to start faster</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {plan.needs.map((n) => <span key={n} className="rounded-full bg-white/10 px-2.5 py-1 text-xs">{n}</span>)}
                  </dd>
                </div>
              </dl>
              <Link href={`/contact?service=${picked.join(",")}`} onClick={() => track("Planner quote clicked", { services: picked.join(","), weeks: `${plan.low}-${plan.high}` })} className="btn-accent mt-8 w-full py-3.5">Get my fixed quote →</Link>
              <p className="mt-3 text-center text-xs text-white/50">Free. No commitment. Reply within one business day.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

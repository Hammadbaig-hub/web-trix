"use client";

import Link from "next/link";
import { useState } from "react";
import { projects } from "@/data/projects";
import { services } from "@/data/services";
import { ScreenMock } from "./ScreenMock";

export function WorkGrid() {
  const [f, setF] = useState("all");
  const items = f === "all" ? projects : projects.filter((p) => p.services.includes(f));
  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by service">
        {[{ id: "all", short: "All work" }, ...services].map((s) => (
          <button key={s.id} type="button" onClick={() => setF(s.id)} aria-pressed={f === s.id}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${f === s.id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-2 hover:border-indigo"}`}>
            {s.short}
          </button>
        ))}
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {items.map((p) => (
          <Link key={p.slug} href={`/work/${p.slug}`} className="card-hover spotlight group overflow-hidden p-4">
            <div className="grid grid-cols-[1.5fr_1fr] gap-3">
              <ScreenMock theme={p.theme} screen={p.screens[0]} />
              <div className="grid gap-3"><ScreenMock theme={p.theme} screen={p.screens[2]} compact /></div>
            </div>
            <div className="px-2 pb-2 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display text-2xl font-bold">{p.title}</h2>
                <span className="badge">{p.label} · 6 screens</span>
              </div>
              <p className="mt-1 text-sm font-medium text-indigo">{p.industry}</p>
              <p className="mt-3 text-[15px] text-muted">{p.summary}</p>
              <div className="mt-5 flex flex-wrap gap-1.5">{p.tech.map((t) => <span key={t} className="chip">{t}</span>)}</div>
            </div>
          </Link>
        ))}
        <div className="flex flex-col justify-between rounded-xl2 border border-dashed border-lavender bg-soft/50 p-8">
          <div>
            <span className="badge">Reserved slot</span>
            <h2 className="mt-5 font-display text-2xl font-bold">Your project could be next.</h2>
            <p className="mt-2 text-muted">We take on a limited number of builds each month so every client gets real attention.</p>
          </div>
          <Link href="/contact" className="btn-primary mt-8 self-start">Book the next slot →</Link>
        </div>
      </div>
    </>
  );
}

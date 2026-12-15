"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";

type Msg = { from: "bot" | "me"; text: string; links?: { href: string; label: string }[] };
const starters = ["How much does a website cost?", "How long does it take?", "Do I own the code?", "Why not use an AI builder?"];

export function Assistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "bot", text: "Hi! I’m the Webtrix AI assistant. Ask about services, timelines, pricing or how we work, in English or Urdu. For anything specific, I’ll connect you to a human." },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("wtx:open-assistant", onOpen);
    return () => window.removeEventListener("wtx:open-assistant", onOpen);
  }, []);

  if (pathname.startsWith("/admin")) return null;

  const ask = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setQ("");
    setMsgs((m) => [...m, { from: "me", text: t }]);
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ q: t, history: msgs.slice(1).map(({ from, text }) => ({ from, text })) }) });
      const data = await res.json();
      setMsgs((m) => [...m, { from: "bot", text: data.text, links: data.links }]);
    } catch {
      setMsgs((m) => [...m, { from: "bot", text: "I couldn’t connect just now. You can always send a brief and a human replies within one business day.", links: [{ href: "/contact", label: "Send a brief" }] }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="no-print fixed bottom-20 right-4 z-[60] sm:bottom-6 sm:right-6">
      {open && (
        <div className="mb-3 flex h-[min(560px,calc(100dvh-140px))] w-[min(380px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-lift" role="dialog" aria-label="Webtrix assistant">
          <div className="flex items-center justify-between bg-ink px-5 py-4 text-white">
            <div>
              <div className="font-display font-bold">Ask Webtrix</div>
              <div className="flex items-center gap-1.5 text-xs text-white/70"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> AI assistant · humans on standby</div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-full p-1.5 hover:bg-white/10">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-paper p-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.from === "me" ? "rounded-br-md bg-indigo text-white" : "rounded-bl-md border border-line bg-white text-ink-2"}`}>
                  {m.text}
                  {m.links && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {m.links.map((l) => (
                        <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-indigo hover:bg-lavender/50">{l.label} →</Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {busy && <div className="w-16 rounded-2xl border border-line bg-white px-4 py-2.5 text-sm text-muted">•••</div>}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {starters.map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} className="rounded-full border border-line bg-white px-3 py-1.5 text-xs text-ink-2 hover:border-indigo hover:text-indigo">{s}</button>
                ))}
              </div>
            )}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); ask(q); }} className="flex gap-2 border-t border-line p-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type your question…" aria-label="Your question" className="field py-2.5" maxLength={500} />
            <button type="submit" disabled={busy || !q.trim()} className="btn-primary px-4" aria-label="Send">↑</button>
          </form>
        </div>
      )}
      <button type="button" onClick={() => { if (!open) track("Assistant opened"); setOpen((v) => !v); }} aria-expanded={open} aria-label={open ? "Close assistant" : "Open assistant"}
        className="ml-auto flex h-14 items-center gap-2 rounded-full bg-indigo px-5 text-sm font-semibold text-white shadow-lift transition hover:-translate-y-0.5 hover:bg-ink">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M4 5h16v11H11l-5 4v-4H4z" /></svg>
        <span className="hidden sm:inline">{open ? "Close" : "Questions? Ask us"}</span>
      </button>
    </div>
  );
}

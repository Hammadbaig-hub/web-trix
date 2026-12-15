"use client";

import Link from "next/link";
import { useActionState, useMemo, useState, useTransition } from "react";
import type { Lead } from "@/lib/store";
import { login, logout, removeLead, saveNotes, setStatus, testAlert } from "./actions";
import { LogoMark } from "@/components/Logo";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, { error: "" });
  return (
    <form action={action} className="mx-auto mt-16 max-w-sm rounded-2xl border border-line bg-white p-8 shadow-card">
      <LogoMark className="h-10 w-10" />
      <h1 className="mt-5 font-display text-2xl font-bold">Webtrix admin</h1>
      <p className="mt-1 text-sm text-muted">Sign in to manage leads.</p>
      <label htmlFor="pw" className="label mt-6">Password</label>
      <input id="pw" name="password" type="password" required autoFocus className="field" autoComplete="current-password" />
      {state.error && <p className="mt-3 text-sm text-coral" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary mt-5 w-full">{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

const STATUS = ["new", "contacted", "proposal", "won", "lost"] as const;
const statusColor: Record<string, string> = {
  new: "bg-soft text-indigo", contacted: "bg-butter text-ink-2", proposal: "bg-lavender/50 text-indigo", won: "bg-mint text-success", lost: "bg-line text-muted",
};
const scoreColor: Record<string, string> = { hot: "bg-coral text-white", warm: "bg-amber-400 text-ink", cool: "bg-line text-ink-2" };

export function Dashboard({ leads, now }: { leads: Lead[]; now: number }) {
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [alertMsg, setAlertMsg] = useState("");

  const stats = useMemo(() => {
    const weekAgo = now - 7 * 864e5;
    return {
      total: leads.length,
      week: leads.filter((l) => new Date(l.createdAt).getTime() > weekAgo).length,
      fresh: leads.filter((l) => l.status === "new").length,
      hot: leads.filter((l) => l.score === "hot" && !["won", "lost"].includes(l.status)).length,
      won: leads.filter((l) => l.status === "won").length,
    };
  }, [leads, now]);

  const shown = leads.filter((l) => {
    if (filter === "hot" && l.score !== "hot") return false;
    if (filter === "brief" && l.type !== "brief") return false;
    if (filter === "audit" && l.type !== "audit") return false;
    if ((STATUS as readonly string[]).includes(filter) && l.status !== filter) return false;
    if (q) {
      const hay = [l.name, l.email, l.company, l.ref, l.details, l.services.join(" ")].join(" ").toLowerCase();
      if (!hay.includes(q.toLowerCase())) return false;
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <LogoMark className="h-9 w-9" />
          <div><h1 className="font-display text-2xl font-bold">Leads</h1><p className="text-xs text-muted">Every brief and fix-plan request from the website</p></div>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/outreach" className="btn-accent btn-sm">Outreach →</Link>
          <Link href="/" className="btn-ghost btn-sm">View site</Link>
          <button type="button" onClick={() => start(async () => setAlertMsg(await testAlert()))} className="btn-ghost btn-sm">Send test alert</button>
          <a href="/api/admin/export" className="btn-ghost btn-sm">Export CSV</a>
          <button type="button" onClick={() => start(() => logout())} className="btn-ghost btn-sm">Sign out</button>
        </div>
      </div>

      {alertMsg && <p className="mt-4 rounded-lg bg-soft px-4 py-2.5 text-sm text-ink-2" role="status">{alertMsg}</p>}

      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[["Total leads", stats.total], ["This week", stats.week], ["New (unanswered)", stats.fresh], ["Hot & open", stats.hot], ["Won", stats.won]].map(([k, v]) => (
          <div key={k} className="rounded-xl2 border border-line bg-white p-5">
            <div className="text-xs text-muted">{k}</div>
            <div className="mt-1 font-display text-3xl font-extrabold">{v}</div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {["all", "hot", "brief", "audit", ...STATUS].map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize ${filter === f ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-2"}`}>{f}</button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, ref…" aria-label="Search leads" className="field ml-auto max-w-xs py-2" />
      </div>

      <div className={`mt-5 space-y-3 ${pending ? "opacity-60" : ""}`}>
        {shown.length === 0 && <div className="rounded-xl2 border border-dashed border-line bg-white p-12 text-center text-muted">No leads here yet. Share your website and they’ll appear here.</div>}
        {shown.map((l) => {
          const open = openId === l.id;
          return (
            <div key={l.id} className="rounded-xl2 border border-line bg-white">
              <button type="button" onClick={() => setOpenId(open ? null : l.id)} className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-left">
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${scoreColor[l.score]}`}>{l.score}</span>
                <span className="font-semibold text-ink">{l.name}</span>
                <span className="text-sm text-muted">{l.company || l.email}</span>
                <span className="hidden text-sm text-ink-2 md:inline">· {l.type === "audit" ? `Fix plan (score ${l.auditScore ?? "?"})` : l.services.join(", ")}</span>
                <span className="ml-auto flex items-center gap-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusColor[l.status]}`}>{l.status}</span>
                  <span className="text-xs text-muted">{new Date(l.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</span>
                </span>
              </button>
              {open && (
                <div className="grid gap-6 border-t border-line px-5 py-5 md:grid-cols-[1.4fr_1fr]">
                  <div className="space-y-3 text-sm">
                    <p className="font-mono text-xs text-indigo">{l.ref}</p>
                    {l.details && <p className="whitespace-pre-line rounded-lg bg-paper p-4 text-ink-2">{l.details}</p>}
                    <dl className="grid grid-cols-[110px_1fr] gap-x-3 gap-y-1.5">
                      {[["Email", <a key="e" href={`mailto:${l.email}?subject=${encodeURIComponent(`Your Webtrix project (${l.ref})`)}`} className="text-indigo">{l.email}</a>],
                        ["Phone", l.phone], ["Company", l.company], ["Country", l.country], ["Prefers", l.contactPref], ["Budget", l.budget], ["Timeline", l.timeline],
                        ["Reference", l.refUrl], ["Audited URL", l.auditUrl], ["Found us via", l.source], ["Received", new Date(l.createdAt).toLocaleString()]]
                        .filter(([, v]) => v).map(([k, v]) => (<div key={k as string} className="contents"><dt className="text-muted">{k}</dt><dd className="break-words text-ink-2">{v}</dd></div>))}
                    </dl>
                    {l.phone && (
                      <a href={`https://wa.me/${l.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer" className="btn-ghost btn-sm">Open WhatsApp chat</a>
                    )}
                  </div>
                  <div className="space-y-4">
                    <div>
                      <span className="label">Status</span>
                      <div className="flex flex-wrap gap-1.5">
                        {STATUS.map((s) => (
                          <button key={s} type="button" disabled={pending} onClick={() => start(() => setStatus(l.id, s))}
                            className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${l.status === s ? "border-ink bg-ink text-white" : "border-line"}`}>{s}</button>
                        ))}
                      </div>
                    </div>
                    <form action={(fd) => start(() => saveNotes(l.id, String(fd.get("notes") ?? "")))}>
                      <label htmlFor={`n-${l.id}`} className="label">Private notes</label>
                      <textarea id={`n-${l.id}`} name="notes" rows={4} defaultValue={l.notes} className="field" placeholder="Call notes, quote sent, follow-up date…" />
                      <div className="mt-2 flex justify-between">
                        <button type="submit" className="btn-primary btn-sm">Save notes</button>
                        <button type="button" onClick={() => { if (confirm(`Delete lead ${l.ref}? This cannot be undone.`)) start(() => removeLead(l.id)); }} className="text-xs text-coral hover:underline">Delete lead</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

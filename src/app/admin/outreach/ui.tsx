"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import { LogoMark } from "@/components/Logo";
import { writeMessage, type Lang } from "@/lib/outreach-message";
import type { Prospect, ProspectStatus } from "@/lib/prospects";
import { checkProspect, markContacted, removeProspect, saveProspectDetails, setProspectStatus } from "./actions";

const STATUS: { id: ProspectStatus; label: string; style: string }[] = [
  { id: "new", label: "New", style: "bg-soft text-indigo" },
  { id: "contacted", label: "Contacted", style: "bg-butter text-ink-2" },
  { id: "replied", label: "Replied", style: "bg-lavender/60 text-indigo" },
  { id: "won", label: "Won", style: "bg-mint text-success" },
  { id: "not-interested", label: "Not interested", style: "bg-line text-muted" },
];
const MAX_BATCH = 25;
const PARALLEL = 3;
const scoreColor = (s: number) => (s >= 80 ? "#1f8a52" : s >= 55 ? "#d97706" : "#e0602f");

/* Settings saved in this browser (name and language), read safely during hydration. */
function useLocal<T extends string>(key: string, fallback: T): [T, (v: T) => void] {
  const value = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      window.addEventListener("wtx-local", cb);
      return () => {
        window.removeEventListener("storage", cb);
        window.removeEventListener("wtx-local", cb);
      };
    },
    () => (localStorage.getItem(key) as T | null) ?? fallback,
    () => fallback
  );
  const set = (v: T) => {
    try { localStorage.setItem(key, v); } catch {}
    window.dispatchEvent(new Event("wtx-local"));
  };
  return [value, set];
}

export function Outreach({ initial, siteUrl }: { initial: Prospect[]; siteUrl: string }) {
  const [list, setList] = useState<Prospect[]>(initial);
  const [input, setInput] = useState("");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [errors, setErrors] = useState<{ line: string; error: string }[]>([]);
  const [filter, setFilter] = useState<"all" | ProspectStatus>("all");
  const [q, setQ] = useState("");
  const [sender, setSender] = useLocal<string>("wtx_outreach_sender", "");
  const [lang, setLang] = useLocal<Lang>("wtx_outreach_lang", "en");

  const lines = input.split("\n").map((l) => l.trim()).filter(Boolean);

  const upsert = (p: Prospect) => setList((cur) => [p, ...cur.filter((x) => x.id !== p.id)]);
  const patch = (p: Prospect | null) => { if (p) setList((cur) => cur.map((x) => (x.id === p.id ? p : x))); };

  const run = async () => {
    const batch = lines.slice(0, MAX_BATCH);
    if (!batch.length || running) return;
    setRunning(true);
    setErrors([]);
    setProgress({ done: 0, total: batch.length });
    const failed: { line: string; error: string }[] = [];
    let next = 0;
    const worker = async () => {
      while (next < batch.length) {
        const line = batch[next++];
        try {
          const r = await checkProspect(line);
          if (r.ok) upsert(r.prospect);
          else failed.push({ line: r.line, error: r.error });
        } catch (err) {
          failed.push({ line, error: err instanceof Error ? err.message : "Something went wrong." });
        }
        setProgress((p) => ({ ...p, done: p.done + 1 }));
      }
    };
    await Promise.all(Array.from({ length: Math.min(PARALLEL, batch.length) }, worker));
    setErrors(failed);
    setInput(failed.map((f) => f.line).join("\n")); // keep only the lines that failed, so they can be fixed and retried
    setRunning(false);
  };

  const stats = useMemo(() => ({
    total: list.length,
    contacted: list.filter((p) => p.status !== "new").length,
    replied: list.filter((p) => p.status === "replied" || p.status === "won").length,
    won: list.filter((p) => p.status === "won").length,
  }), [list]);

  const shown = list.filter((p) => {
    if (filter !== "all" && p.status !== filter) return false;
    if (q && ![p.host, p.business, p.phone, p.notes].join(" ").toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <LogoMark className="h-9 w-9" />
          <div><h1 className="font-display text-2xl font-bold">Outreach</h1><p className="text-xs text-muted">Check businesses’ websites and send each one a personal message</p></div>
        </div>
        <nav className="flex gap-2" aria-label="Admin">
          <Link href="/admin" className="btn-ghost btn-sm">Leads</Link>
          <span className="btn-primary btn-sm" aria-current="page">Outreach</span>
          <Link href="/" className="btn-ghost btn-sm">View site</Link>
        </nav>
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[["Businesses checked", stats.total], ["Contacted", stats.contacted], ["Replied", stats.replied], ["Won", stats.won]].map(([k, v]) => (
          <div key={k} className="rounded-xl2 border border-line bg-white p-5">
            <div className="text-xs text-muted">{k}</div>
            <div className="mt-1 font-display text-3xl font-extrabold">{v}</div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="card mt-6 p-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
          <div>
            <label htmlFor="sites" className="label">Businesses to check (one per line, up to {MAX_BATCH} at a time)</label>
            <textarea
              id="sites"
              className="field mt-2 min-h-[150px] font-mono text-sm"
              placeholder={"primeassociates.org, Prime Associates, 0300 1234567\nexample-restaurant.pk\nshop.example.com | Example Shop | +92 321 7654321"}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={running}
            />
            <p className="mt-2 text-xs text-muted">Format: <span className="font-mono">website, business name, WhatsApp number</span>. Only the website is required. You can paste straight from Excel or Google Sheets.</p>
          </div>
          <div className="space-y-4">
            <div>
              <label htmlFor="sender" className="label">Your name (signs the message)</label>
              <input id="sender" className="field mt-2" placeholder="e.g. Hammad" value={sender} onChange={(e) => setSender(e.target.value)} maxLength={40} />
            </div>
            <div>
              <span className="label">Message language</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {([["en", "English"], ["ur", "Roman Urdu"]] as const).map(([id, label]) => (
                  <button key={id} type="button" onClick={() => setLang(id)} className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${lang === id ? "border-indigo bg-soft text-indigo" : "border-line text-ink-2 hover:border-indigo"}`} aria-pressed={lang === id}>{label}</button>
                ))}
              </div>
            </div>
            <button type="button" onClick={run} disabled={running || !lines.length} className="btn-accent w-full">
              {running ? `Checking ${progress.done} of ${progress.total}…` : lines.length ? `Check ${Math.min(lines.length, MAX_BATCH)} site${Math.min(lines.length, MAX_BATCH) === 1 ? "" : "s"} →` : "Paste websites to start"}
            </button>
            {lines.length > MAX_BATCH && !running && <p className="text-xs text-amber-600">Only the first {MAX_BATCH} lines run in one go. Run again for the rest.</p>}
          </div>
        </div>
        {running && (
          <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-soft" role="progressbar" aria-valuemin={0} aria-valuemax={progress.total} aria-valuenow={progress.done}>
            <div className="h-full bg-gradient-to-r from-indigo via-violet to-coral transition-[width] duration-500" style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }} />
          </div>
        )}
        {errors.length > 0 && (
          <div className="mt-5 rounded-xl bg-coral-soft p-4 text-sm" role="alert">
            <p className="font-semibold text-coral">{errors.length} line{errors.length === 1 ? "" : "s"} couldn’t be checked (kept in the box above to fix and retry):</p>
            <ul className="mt-2 space-y-1 text-ink-2">
              {errors.map((e, i) => <li key={i}><span className="font-mono">{e.line}</span> · {e.error}</li>)}
            </ul>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[{ id: "all" as const, label: `All (${list.length})` }, ...STATUS.map((s) => ({ id: s.id, label: `${s.label} (${list.filter((p) => p.status === s.id).length})` }))].map((f) => (
            <button key={f.id} type="button" onClick={() => setFilter(f.id)} className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${filter === f.id ? "border-ink bg-ink text-white" : "border-line bg-white text-ink-2 hover:border-ink"}`}>{f.label}</button>
          ))}
        </div>
        <input className="field max-w-xs" placeholder="Search site, name, notes…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search prospects" />
      </div>

      <div className="mt-5 space-y-4">
        {shown.length === 0 && (
          <div className="rounded-xl2 border border-dashed border-line bg-white p-10 text-center text-muted">
            {list.length ? "Nothing matches this filter." : "No businesses yet. Paste a few websites above to start."}
          </div>
        )}
        {shown.map((p) => (
          <ProspectCard key={p.id} p={p} lang={lang} sender={sender} siteUrl={siteUrl} onChange={patch} onRemove={() => setList((cur) => cur.filter((x) => x.id !== p.id))} onRecheck={upsert} />
        ))}
      </div>
    </div>
  );
}

function ProspectCard({ p, lang, sender, siteUrl, onChange, onRemove, onRecheck }: {
  p: Prospect; lang: Lang; sender: string; siteUrl: string;
  onChange: (p: Prospect | null) => void; onRemove: () => void; onRecheck: (p: Prospect) => void;
}) {
  const generated = writeMessage(p, lang, sender, siteUrl);
  const [edited, setEdited] = useState<string | null>(null);
  const message = edited ?? generated;
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState({ business: p.business ?? "", phone: p.phone ?? "", notes: p.notes ?? "" });
  const [flash, setFlash] = useState("");
  const [pending, start] = useTransition();

  const note = (t: string) => { setFlash(t); setTimeout(() => setFlash(""), 2200); };
  const contacted = () => { if (p.status === "new") start(async () => onChange(await markContacted(p.id))); };

  const whatsapp = () => {
    const url = `https://wa.me/${p.phone ?? ""}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    contacted();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      note("Message copied ✓");
      contacted();
    } catch {
      note("Couldn’t copy. Select the text and copy it manually.");
    }
  };
  const recheck = () => start(async () => {
    const r = await checkProspect([p.url, p.business, p.phone].filter(Boolean).join(", "));
    if (r.ok) { onRecheck(r.prospect); setEdited(null); note("Re-checked ✓"); } else note(r.error);
  });
  const save = () => start(async () => {
    const next = await saveProspectDetails(p.id, details);
    onChange(next);
    setEdited(null);
    note("Saved ✓");
  });
  const remove = () => {
    if (!window.confirm(`Remove ${p.host} from your outreach list?`)) return;
    start(async () => { await removeProspect(p.id); onRemove(); });
  };

  const st = STATUS.find((s) => s.id === p.status) ?? STATUS[0];

  return (
    <article className={`card overflow-hidden ${pending ? "opacity-70" : ""}`}>
      <div className="grid gap-6 p-6 lg:grid-cols-[260px_1fr]">
        {/* Summary */}
        <div>
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl text-white" style={{ background: scoreColor(p.score) }}>
              <span className="font-display text-2xl font-extrabold leading-none">{p.score}</span>
              <span className="text-[10px] font-semibold opacity-90">grade {p.grade}</span>
            </div>
            <div className="min-w-0">
              <a href={p.url} target="_blank" rel="noopener noreferrer" className="block truncate font-semibold text-ink hover:text-indigo">{p.host} ↗</a>
              {p.business && <div className="truncate text-sm text-ink-2">{p.business}</div>}
              <div className="mt-1 text-xs text-muted">{p.platform}</div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <select
              value={p.status}
              onChange={(e) => start(async () => onChange(await setProspectStatus(p.id, e.target.value)))}
              className={`rounded-full border-0 px-3 py-1 text-xs font-semibold ${st.style}`}
              aria-label={`Status for ${p.host}`}
            >
              {STATUS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
            {p.phone ? <span className="text-xs text-muted">📱 +{p.phone}</span> : <span className="text-xs text-amber-600">No number yet</span>}
          </div>
          <ul className="mt-4 space-y-1.5 text-xs">
            {p.issues.slice(0, 5).map((i) => (
              <li key={i.id} className="flex items-center gap-2 text-ink-2">
                <span className={`h-2 w-2 shrink-0 rounded-full ${i.status === "fail" ? "bg-coral" : "bg-amber-500"}`} />{i.label}
              </li>
            ))}
            {p.issues.length > 5 && <li className="text-muted">+{p.issues.length - 5} more</li>}
            {p.issues.length === 0 && <li className="text-success">No issues found</li>}
          </ul>
          <p className="mt-3 text-[11px] text-muted">
            Checked {new Date(p.checkedAt).toLocaleDateString("en-GB")}{p.contactedAt ? ` · contacted ${new Date(p.contactedAt).toLocaleDateString("en-GB")}` : ""}
          </p>
        </div>

        {/* Message */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between">
            <label htmlFor={`msg-${p.id}`} className="label">Message {edited !== null && <span className="font-normal text-muted">(edited)</span>}</label>
            {edited !== null && <button type="button" onClick={() => setEdited(null)} className="text-xs font-medium text-indigo hover:underline">Reset to suggested</button>}
          </div>
          <textarea id={`msg-${p.id}`} className="field mt-2 min-h-[190px] flex-1 text-sm leading-relaxed" value={message} onChange={(e) => setEdited(e.target.value)} />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={whatsapp} className="btn-sm inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 font-semibold text-white hover:bg-[#1ebe5b]">
              WhatsApp {p.phone ? "" : "(choose contact)"}
            </button>
            <button type="button" onClick={copy} className="btn-ghost btn-sm">Copy message</button>
            <button type="button" onClick={() => setOpen((v) => !v)} className="btn-ghost btn-sm" aria-expanded={open}>{open ? "Close details" : "Details & notes"}</button>
            <button type="button" onClick={recheck} disabled={pending} className="btn-ghost btn-sm">Re-check</button>
            <button type="button" onClick={remove} disabled={pending} className="ml-auto text-xs font-medium text-coral hover:underline">Remove</button>
          </div>
          {flash && <p className="mt-2 text-xs font-medium text-success" role="status">{flash}</p>}
        </div>
      </div>

      {open && (
        <div className="grid gap-3 border-t border-line bg-soft/40 p-6 md:grid-cols-[1fr_1fr_2fr_auto] md:items-end">
          <label className="text-xs font-medium text-ink-2">Business name
            <input className="field mt-1" value={details.business} onChange={(e) => setDetails({ ...details, business: e.target.value })} maxLength={80} />
          </label>
          <label className="text-xs font-medium text-ink-2">WhatsApp number
            <input className="field mt-1" value={details.phone} onChange={(e) => setDetails({ ...details, phone: e.target.value })} placeholder="0300 1234567" inputMode="tel" />
          </label>
          <label className="text-xs font-medium text-ink-2">Notes
            <input className="field mt-1" value={details.notes} onChange={(e) => setDetails({ ...details, notes: e.target.value })} placeholder="e.g. owner is Ali, call after 5pm" maxLength={2000} />
          </label>
          <button type="button" onClick={save} disabled={pending} className="btn-primary btn-sm">Save</button>
        </div>
      )}
    </article>
  );
}

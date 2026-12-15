"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { track } from "@vercel/analytics";
import { services } from "@/data/services";
import { budgetOptions, site, timelineOptions } from "@/data/site";

const KEY = "webtrix_brief_v2";
type Brief = {
  step: number;
  services: string[];
  details: string;
  refUrl: string;
  budget: string;
  timeline: string;
  name: string;
  email: string;
  company: string;
  country: string;
  phone: string;
  contactPref: string;
  source: string;
  consent: boolean;
  website: string; // honeypot
};
const INIT: Brief = { step: 1, services: [], details: "", refUrl: "", budget: "", timeline: "", name: "", email: "", company: "", country: "", phone: "", contactPref: "Email", source: "", consent: false, website: "" };
const TOTAL = 6;
const titles = ["What should we build?", "Tell us about it", "Ballpark budget", "Timeline", "How do we reach you?", "Review & send"];

export function BriefWizard() {
  const [b, setB] = useState<Brief>(INIT);
  const [loaded, setLoaded] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [ref, setRef] = useState("");

  useEffect(() => {
    let saved: Partial<Brief> = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch {}
    const param = new URLSearchParams(window.location.search).get("service");
    const fromUrl = (param ?? "").split(",").map((id) => services.find((s) => s.id === id)?.name).filter((x): x is string => !!x);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restoring saved draft after mount
    setB({ ...INIT, ...saved, ...(fromUrl.length ? { services: fromUrl, step: 1 } : {}) });
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded && !ref) {
      try { localStorage.setItem(KEY, JSON.stringify({ ...b, website: "" })); } catch {}
    }
  }, [b, loaded, ref]);

  const set = <K extends keyof Brief>(k: K, v: Brief[K]) => { setError(""); setB((x) => ({ ...x, [k]: v })); };
  const toggle = (name: string) => set("services", b.services.includes(name) ? b.services.filter((s) => s !== name) : [...b.services, name]);

  const canNext = () => {
    if (b.step === 1) return b.services.length > 0;
    if (b.step === 2) return b.details.trim().length >= 10;
    if (b.step === 3) return !!b.budget;
    if (b.step === 4) return !!b.timeline;
    if (b.step === 5) return b.name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.email);
    return b.consent;
  };
  const hint = ["Pick at least one service.", "Add a couple of sentences (10+ characters).", "Choose a budget range.", "Choose a timeline.", "Add your name and a valid email.", "Please tick the consent box."][b.step - 1];

  const next = () => (canNext() ? set("step", Math.min(TOTAL, b.step + 1)) : setError(hint));
  const back = () => set("step", Math.max(1, b.step - 1));

  const submit = async () => {
    if (!canNext()) return setError(hint);
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...b, type: "brief" }) });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong.");
      setRef(data.ref);
      track("Brief sent", { services: b.services.join(", ").slice(0, 200), budget: b.budget, timeline: b.timeline });
      try { localStorage.removeItem(KEY); } catch {}
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please email us instead.");
    } finally {
      setSending(false);
    }
  };

  if (ref) {
    return (
      <div className="card p-8 text-center sm:p-12" role="status">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-mint text-3xl text-success">✓</div>
        <h2 className="mt-6 font-display text-3xl font-extrabold">Brief received. Thank you, {b.name.split(" ")[0]}!</h2>
        <p className="mt-3 text-muted">Your reference ID</p>
        <p className="mt-1 font-mono text-2xl font-semibold tracking-wider text-indigo">{ref}</p>
        <ol className="mx-auto mt-8 max-w-md space-y-3 text-left text-sm text-ink-2">
          <li className="flex gap-3"><span className="font-mono text-coral">01</span> A real human reads your brief. No automated pitch spam.</li>
          <li className="flex gap-3"><span className="font-mono text-coral">02</span> We reply within one business day with smart questions or a call slot.</li>
          <li className="flex gap-3"><span className="font-mono text-coral">03</span> You receive a clear scope, timeline and fixed quote.</li>
        </ol>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/work" className="btn-ghost btn-sm">Browse our work meanwhile</Link>
          <Link href="/free-audit" className="btn-ghost btn-sm">Run a free website check</Link>
        </div>
      </div>
    );
  }

  const pct = Math.round((b.step / TOTAL) * 100);

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line px-6 py-5 sm:px-8">
        <div className="flex items-center justify-between text-xs">
          <span className="font-mono font-semibold uppercase tracking-widest text-indigo">Step {b.step} of {TOTAL}</span>
          <span className="text-muted">Progress saves automatically</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-soft">
          <div className="h-full rounded-full bg-gradient-to-r from-indigo via-violet to-coral transition-all duration-500" style={{ width: `${pct}%` }} />
        </div>
        <h2 className="mt-5 font-display text-2xl font-bold sm:text-3xl">{titles[b.step - 1]}</h2>
      </div>

      <div className="min-h-[300px] px-6 py-7 sm:px-8">
        {b.step === 1 && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {services.map((s) => s.name).concat("Not sure yet").map((name) => {
              const on = b.services.includes(name);
              return (
                <button key={name} type="button" onClick={() => toggle(name)} aria-pressed={on}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition ${on ? "border-indigo bg-soft text-ink" : "border-line bg-white text-ink-2 hover:border-lavender"}`}>
                  {name}
                  <span className={`flex h-5 w-5 items-center justify-center rounded-md border text-[11px] ${on ? "border-indigo bg-indigo text-white" : "border-line"}`}>{on ? "✓" : ""}</span>
                </button>
              );
            })}
          </div>
        )}

        {b.step === 2 && (
          <div className="space-y-5">
            <div>
              <label htmlFor="details" className="label">What problem should this solve? What does success look like?</label>
              <textarea id="details" rows={6} className="field resize-y" value={b.details} onChange={(e) => set("details", e.target.value)}
                placeholder="Example: We take orders on WhatsApp and lose track. We want an online store with Cash on Delivery and automatic order alerts." />
              <p className="mt-1.5 text-xs text-muted">Half-baked is fine. Plain English is perfect.</p>
            </div>
            <div>
              <label htmlFor="refUrl" className="label">Current website or a site you like (optional)</label>
              <input id="refUrl" className="field" value={b.refUrl} onChange={(e) => set("refUrl", e.target.value)} placeholder="https://" />
            </div>
          </div>
        )}

        {b.step === 3 && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {budgetOptions.map((o) => (
              <button key={o} type="button" onClick={() => set("budget", o)} aria-pressed={b.budget === o}
                className={`rounded-xl border px-4 py-4 text-left text-sm font-semibold transition ${b.budget === o ? "border-indigo bg-soft text-ink" : "border-line bg-white text-ink-2 hover:border-lavender"}`}>{o}</button>
            ))}
            <p className="text-xs text-muted sm:col-span-2">This only helps us suggest the right scope. Your final quote is always fixed and written.</p>
          </div>
        )}

        {b.step === 4 && (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {timelineOptions.map((o) => (
              <button key={o} type="button" onClick={() => set("timeline", o)} aria-pressed={b.timeline === o}
                className={`rounded-xl border px-4 py-4 text-left text-sm font-semibold transition ${b.timeline === o ? "border-indigo bg-soft text-ink" : "border-line bg-white text-ink-2 hover:border-lavender"}`}>{o}</button>
            ))}
          </div>
        )}

        {b.step === 5 && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label htmlFor="name" className="label">Your name *</label><input id="name" className="field" autoComplete="name" value={b.name} onChange={(e) => set("name", e.target.value)} /></div>
            <div><label htmlFor="email" className="label">Email *</label><input id="email" type="email" className="field" autoComplete="email" value={b.email} onChange={(e) => set("email", e.target.value)} /></div>
            <div><label htmlFor="company" className="label">Company</label><input id="company" className="field" autoComplete="organization" value={b.company} onChange={(e) => set("company", e.target.value)} /></div>
            <div><label htmlFor="country" className="label">Country</label><input id="country" className="field" autoComplete="country-name" value={b.country} onChange={(e) => set("country", e.target.value)} /></div>
            <div><label htmlFor="phone" className="label">Phone / WhatsApp</label><input id="phone" className="field" autoComplete="tel" value={b.phone} onChange={(e) => set("phone", e.target.value)} /></div>
            <div>
              <span className="label">Preferred contact</span>
              <div className="flex gap-2">
                {["Email", "WhatsApp", "Call"].map((o) => (
                  <button key={o} type="button" onClick={() => set("contactPref", o)} aria-pressed={b.contactPref === o}
                    className={`flex-1 rounded-xl border px-3 py-3 text-sm font-medium ${b.contactPref === o ? "border-indigo bg-soft" : "border-line bg-white"}`}>{o}</button>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="source" className="label">How did you find us?</label>
              <select id="source" className="field" value={b.source} onChange={(e) => set("source", e.target.value)}>
                <option value="">Choose one (optional)</option>
                {["Google search", "AI assistant (ChatGPT, Claude, etc.)", "Instagram", "LinkedIn", "Referral", "Other"].map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={b.website} onChange={(e) => set("website", e.target.value)} />
          </div>
        )}

        {b.step === 6 && (
          <div>
            <dl className="divide-y divide-line rounded-xl border border-line text-sm">
              {[
                ["Services", b.services.join(", "), 1],
                ["Details", b.details, 2],
                ["Reference", b.refUrl || "None", 2],
                ["Budget", b.budget, 3],
                ["Timeline", b.timeline, 4],
                ["Contact", `${b.name} · ${b.email}${b.phone ? " · " + b.phone : ""} · prefers ${b.contactPref}`, 5],
              ].map(([k, v, s]) => (
                <div key={k as string} className="flex gap-4 px-4 py-3">
                  <dt className="w-24 shrink-0 text-muted">{k}</dt>
                  <dd className="flex-1 whitespace-pre-line break-words text-ink-2">{v}</dd>
                  <button type="button" onClick={() => set("step", s as number)} className="text-xs font-semibold text-indigo hover:underline">Edit</button>
                </div>
              ))}
            </dl>
            <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-ink-2">
              <input type="checkbox" className="mt-0.5 h-4 w-4 accent-indigo" checked={b.consent} onChange={(e) => set("consent", e.target.checked)} />
              <span>I agree that Webtrix may contact me about this project. My details are never sold or shared. See the <Link href="/privacy" className="text-indigo underline">privacy policy</Link>.</span>
            </label>
          </div>
        )}

        {error && <p className="mt-5 rounded-lg bg-coral-soft px-4 py-3 text-sm text-coral" role="alert">{error}</p>}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line bg-soft/40 px-6 py-4 sm:px-8">
        <button type="button" onClick={back} disabled={b.step === 1} className="btn-ghost btn-sm">← Back</button>
        {b.step < TOTAL ? (
          <button type="button" onClick={next} className="btn-primary btn-sm">Continue →</button>
        ) : (
          <button type="button" onClick={submit} disabled={sending} className="btn-accent btn-sm">{sending ? "Sending…" : "Send my brief →"}</button>
        )}
      </div>
      <p className="px-6 pb-5 text-center text-xs text-muted sm:px-8">Prefer email? Write to <a className="text-indigo" href={`mailto:${site.email}`}>{site.email}</a></p>
    </div>
  );
}

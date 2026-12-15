"use client";

import { useState } from "react";
import { track } from "@vercel/analytics";

type Check = { id: string; group: string; label: string; status: "pass" | "warn" | "fail"; detail: string };
type Result = { url: string; finalUrl: string; score: number; timeMs: number; sizeKb: number; checks: Check[] };

const statusStyle = {
  pass: { dot: "bg-success", text: "text-success", label: "Good" },
  warn: { dot: "bg-amber-500", text: "text-amber-600", label: "Improve" },
  fail: { dot: "bg-coral", text: "text-coral", label: "Fix" },
};

function ScoreRing({ score }: { score: number }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const color = score >= 80 ? "#1f8a52" : score >= 55 ? "#d97706" : "#e0602f";
  return (
    <div className="relative h-40 w-40">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#efedf9" strokeWidth="12" />
        <circle cx="64" cy="64" r={r} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.16,1,.3,1)" }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-5xl font-extrabold" style={{ color }}>{score}</span>
        <span className="text-xs text-muted">out of 100</span>
      </div>
    </div>
  );
}

export function AuditTool() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [lead, setLead] = useState({ name: "", email: "", consent: false, website: "" });
  const [sent, setSent] = useState("");
  const [sending, setSending] = useState(false);
  const [leadErr, setLeadErr] = useState("");

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return setError("Enter your website address.");
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      setResult(data.result);
      track("Website check run", { score: data.result.score });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const requestPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result) return;
    setSending(true);
    setLeadErr("");
    try {
      const failing = result.checks.filter((c) => c.status !== "pass").map((c) => `- ${c.label}: ${c.detail}`).join("\n");
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lead, type: "audit", services: ["SEO & Speed Optimization"], auditUrl: result.finalUrl, auditScore: result.score, details: `Free website check: score ${result.score}/100\n${failing}`, source: "Free website check" }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      setSent(data.ref);
      track("Fix plan requested", { score: result.score });
    } catch (err) {
      setLeadErr(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSending(false);
    }
  };

  const groups = result ? Array.from(new Set(result.checks.map((c) => c.group))) : [];
  const issues = result ? result.checks.filter((c) => c.status !== "pass").length : 0;

  return (
    <div>
      <form onSubmit={run} className="card mx-auto flex max-w-2xl flex-col gap-3 p-2.5 sm:flex-row">
        <label htmlFor="audit-url" className="sr-only">Website address</label>
        <input id="audit-url" className="flex-1 rounded-xl bg-transparent px-4 py-3.5 text-base outline-none placeholder:text-muted/60" placeholder="yourwebsite.com" value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" autoComplete="url" />
        <button type="submit" className="btn-accent py-3.5" disabled={loading}>{loading ? "Checking…" : "Check my site — free"}</button>
      </form>
      <p className="mt-3 text-center text-xs text-muted">No sign-up needed. Results in about 10 seconds.</p>
      {error && <p className="mx-auto mt-4 max-w-2xl rounded-lg bg-coral-soft px-4 py-3 text-center text-sm text-coral" role="alert">{error}</p>}

      {loading && (
        <div className="mx-auto mt-10 max-w-2xl space-y-3" aria-live="polite">
          {["Connecting to your site…", "Measuring response time…", "Reading SEO structure…", "Checking security headers…"].map((t, i) => (
            <div key={t} className="flex animate-pulse items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm text-muted" style={{ animationDelay: `${i * 0.25}s` }}>
              <span className="h-2 w-2 rounded-full bg-lavender" /> {t}
            </div>
          ))}
        </div>
      )}

      {result && (
        <div className="mt-12 grid gap-6 lg:grid-cols-[340px_1fr]" aria-live="polite">
          <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="card flex flex-col items-center p-8 text-center">
              <ScoreRing score={result.score} />
              <p className="mt-4 break-all text-sm font-medium text-ink-2">{result.finalUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}</p>
              <p className="mt-2 text-sm text-muted">{issues === 0 ? "Excellent basics. Nothing urgent." : `${issues} thing${issues > 1 ? "s" : ""} to improve`}</p>
              <div className="mt-5 grid w-full grid-cols-2 gap-2 text-left text-xs">
                <div className="rounded-lg bg-soft p-3"><div className="text-muted">Response</div><div className="mt-0.5 font-semibold">{(result.timeMs / 1000).toFixed(2)}s</div></div>
                <div className="rounded-lg bg-soft p-3"><div className="text-muted">HTML size</div><div className="mt-0.5 font-semibold">{result.sizeKb} KB</div></div>
              </div>
            </div>

            <div className="card p-6">
              {sent ? (
                <div role="status">
                  <p className="font-display text-lg font-bold">Request received ✓</p>
                  <p className="mt-2 text-sm text-muted">Reference <span className="font-mono text-indigo">{sent}</span>. A human will send your fix plan within one business day.</p>
                </div>
              ) : (
                <form onSubmit={requestPlan} className="space-y-3">
                  <p className="font-display text-lg font-bold leading-snug">Want a human-written fix plan?</p>
                  <p className="text-sm text-muted">We’ll review your site properly and send a prioritised list of fixes. Free, no obligation.</p>
                  <input className="field" placeholder="Your name" required value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} autoComplete="name" aria-label="Your name" />
                  <input className="field" type="email" placeholder="Email" required value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} autoComplete="email" aria-label="Email" />
                  <input type="text" tabIndex={-1} aria-hidden="true" className="hidden" value={lead.website} onChange={(e) => setLead({ ...lead, website: e.target.value })} />
                  <label className="flex items-start gap-2 text-xs text-muted">
                    <input type="checkbox" required className="mt-0.5 accent-indigo" checked={lead.consent} onChange={(e) => setLead({ ...lead, consent: e.target.checked })} />
                    I agree to be contacted about my website.
                  </label>
                  {leadErr && <p className="text-xs text-coral" role="alert">{leadErr}</p>}
                  <button type="submit" disabled={sending} className="btn-primary w-full">{sending ? "Sending…" : "Send me the fix plan →"}</button>
                </form>
              )}
            </div>
          </div>

          <div className="space-y-6">
            {groups.map((g) => (
              <div key={g} className="card overflow-hidden">
                <h3 className="border-b border-line bg-soft/50 px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-widest text-indigo">{g}</h3>
                <ul className="divide-y divide-line">
                  {result.checks.filter((c) => c.group === g).map((c) => (
                    <li key={c.id} className="flex gap-4 px-6 py-4">
                      <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${statusStyle[c.status].dot}`} />
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-ink">{c.label}</span>
                          <span className={`text-xs font-semibold uppercase tracking-wider ${statusStyle[c.status].text}`}>{statusStyle[c.status].label}</span>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-muted">{c.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <p className="text-xs text-muted">This instant check reads your homepage’s HTML and headers from our server. It is a quick health check, not a full lab test. Real-world speed also depends on images, scripts and the visitor’s device.</p>
          </div>
        </div>
      )}
    </div>
  );
}

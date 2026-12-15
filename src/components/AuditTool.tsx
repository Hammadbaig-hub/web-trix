"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { CountUp } from "./motion/CountUp";

type Status = "pass" | "warn" | "fail";
type Check = { id: string; group: string; label: string; status: Status; detail: string; fix: string; weight: number };
type Facts = { title: string; description: string; platform: string; words: number; jsOnly: boolean; preview: string; schemaTypes: string[]; aiBotsBlocked: string[] };
type Result = { url: string; finalUrl: string; host: string; score: number; grade: string; timeMs: number; sizeKb: number; groups: { name: string; score: number }[]; facts: Facts; checks: Check[] };
type Priority = { title: string; why: string; fix: string; impact: "High" | "Medium" | "Low"; effort: string };
type Report = { source: "ai" | "rules"; headline: string; summary: string; aiVerdict: string; priorities: Priority[] };

const statusStyle = {
  pass: { dot: "bg-success", text: "text-success", label: "Good" },
  warn: { dot: "bg-amber-500", text: "text-amber-600", label: "Improve" },
  fail: { dot: "bg-coral", text: "text-coral", label: "Fix" },
};
const impactStyle = { High: "bg-coral-soft text-coral", Medium: "bg-butter text-ink-2", Low: "bg-soft text-indigo" };
const colorFor = (score: number) => (score >= 80 ? "#1f8a52" : score >= 55 ? "#d97706" : "#e0602f");

const scanSteps = [
  "Connecting securely to your site",
  "Measuring server response time",
  "Reading the page the way Google does",
  "Reading it the way ChatGPT & Perplexity do",
  "Checking robots.txt, sitemap and llms.txt",
  "Testing security headers and redirects",
  "Scoring every check across 6 areas",
];

function ScoreRing({ score, grade }: { score: number; grade: string }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const color = colorFor(score);
  const arc = useRef<SVGCircleElement>(null);
  useEffect(() => {
    arc.current?.animate([{ strokeDashoffset: c }, { strokeDashoffset: c * (1 - score / 100) }], { duration: 1600, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }, [c, score]);
  return (
    <div className="relative h-44 w-44">
      <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="64" cy="64" r={r} fill="none" stroke="#efedf9" strokeWidth="11" />
        <circle ref={arc} cx="64" cy="64" r={r} fill="none" stroke={color} strokeWidth="11" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-5xl font-extrabold" style={{ color }}><CountUp to={score} duration={1400} /></span>
        <span className="text-xs text-muted">out of 100</span>
      </div>
      <span className="absolute -right-1 top-2 flex h-11 w-11 items-center justify-center rounded-full border-4 border-white font-display text-lg font-extrabold text-white shadow-card" style={{ background: color }} aria-label={`Grade ${grade}`}>{grade}</span>
    </div>
  );
}

function Scanning() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(s + 1, scanSteps.length - 1)), 1300);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="card mx-auto mt-10 max-w-2xl overflow-hidden" aria-live="polite">
      <div className="h-1 bg-soft"><div className="h-full bg-gradient-to-r from-indigo via-violet to-coral transition-[width] duration-700" style={{ width: `${((step + 1) / scanSteps.length) * 100}%` }} /></div>
      <ul className="space-y-1 p-5">
        {scanSteps.map((t, i) => (
          <li key={t} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${i === step ? "bg-soft font-medium text-ink" : i < step ? "text-ink-2" : "text-muted/60"}`}>
            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${i < step ? "bg-mint text-success" : i === step ? "animate-spin border-2 border-indigo border-t-transparent" : "border border-line"}`}>{i < step ? "✓" : ""}</span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

function reportText(result: Result, report: Report) {
  return [
    `Website check: ${result.host} — ${result.score}/100 (grade ${result.grade})`,
    report.headline,
    "",
    report.summary,
    "",
    `How AI assistants see it: ${report.aiVerdict}`,
    "",
    "Top priorities:",
    ...report.priorities.map((p, i) => `${i + 1}. ${p.title} [${p.impact} impact · ${p.effort}]\n   Why: ${p.why}\n   Fix: ${p.fix}`),
    "",
    "Area scores: " + result.groups.map((g) => `${g.name} ${g.score}`).join(" · "),
    "",
    `Free check by Webtrix: ${window.location.origin}/free-audit`,
  ].join("\n");
}

export function AuditTool() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [aiWriting, setAiWriting] = useState(false);
  const [showPassed, setShowPassed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lead, setLead] = useState({ name: "", email: "", consent: false, website: "" });
  const [sent, setSent] = useState("");
  const [sending, setSending] = useState(false);
  const [leadErr, setLeadErr] = useState("");
  const top = useRef<HTMLDivElement>(null);

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return setError("Enter your website address.");
    setLoading(true);
    setError("");
    setResult(null);
    setReport(null);
    setSent("");
    try {
      const res = await fetch("/api/audit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      setResult(data.result);
      setReport(data.report);
      track("Website check run", { score: data.result.score });
      requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      if (data.ai) {
        setAiWriting(true);
        fetch("/api/audit/report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ result: data.result }) })
          .then((r) => r.json())
          .then((d) => { if (d.ok) setReport(d.report); })
          .catch(() => undefined)
          .finally(() => setAiWriting(false));
      }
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
      const failing = result.checks.filter((c) => c.status !== "pass").map((c) => `- [${c.status}] ${c.label}: ${c.detail}`).join("\n");
      const details = `Free website check: ${result.score}/100 (grade ${result.grade}), platform: ${result.facts.platform}\n${report ? `Top priorities: ${report.priorities.map((p) => p.title).join("; ")}\n` : ""}${failing}`;
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lead, type: "audit", services: ["SEO & Speed Optimization"], auditUrl: result.finalUrl, auditScore: result.score, details: details.slice(0, 3900), source: "Free website check" }),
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

  const copy = async () => {
    if (!result || !report) return;
    try {
      await navigator.clipboard.writeText(reportText(result, report));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const reset = () => {
    setResult(null);
    setReport(null);
    setUrl("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const order = { fail: 0, warn: 1, pass: 2 };
  const groups = result?.groups ?? [];
  const issues = result ? result.checks.filter((c) => c.status !== "pass").length : 0;
  const passed = result ? result.checks.length - issues : 0;

  return (
    <div>
      <form onSubmit={run} className="no-print card mx-auto flex max-w-2xl flex-col gap-3 p-2.5 sm:flex-row">
        <label htmlFor="audit-url" className="sr-only">Website address</label>
        <input id="audit-url" className="flex-1 rounded-xl bg-transparent px-4 py-3.5 text-base outline-none placeholder:text-muted/60" placeholder="yourwebsite.com" value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" autoComplete="url" />
        <button type="submit" className="btn-accent btn-shine py-3.5" disabled={loading}>{loading ? "Checking…" : "Check my site — free"}</button>
      </form>
      <p className="no-print mt-3 text-center text-xs text-muted">No sign-up needed. Speed, SEO, security and AI-search checks in about 10 seconds.</p>
      {error && <p className="mx-auto mt-4 max-w-2xl rounded-lg bg-coral-soft px-4 py-3 text-center text-sm text-coral" role="alert">{error}</p>}

      {loading && <Scanning />}

      {result && report && (
        <div ref={top} className="mt-12 grid scroll-mt-28 gap-6 lg:grid-cols-[340px_1fr]" aria-live="polite">
          {/* LEFT: score, areas, lead form */}
          <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
            <div className="card flex flex-col items-center p-8 text-center">
              <ScoreRing score={result.score} grade={result.grade} />
              <p className="mt-4 break-all text-sm font-semibold text-ink">{result.host}</p>
              <p className="mt-1 text-sm text-muted">{issues === 0 ? "Excellent. Nothing urgent." : `${issues} thing${issues > 1 ? "s" : ""} to improve · ${passed} passed`}</p>
              <div className="mt-5 grid w-full grid-cols-2 gap-2 text-left text-xs">
                {[
                  ["Built with", result.facts.platform],
                  ["Response", `${(result.timeMs / 1000).toFixed(2)}s`],
                  ["Readable words", result.facts.jsOnly ? `${result.facts.words} (JS-only)` : result.facts.words.toLocaleString("en")],
                  ["HTML size", `${result.sizeKb} KB`],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-lg bg-soft p-3"><div className="text-muted">{k}</div><div className="mt-0.5 truncate font-semibold" title={v}>{v}</div></div>
                ))}
              </div>
              <div className="mt-6 w-full space-y-2.5 text-left">
                {groups.map((g, i) => (
                  <div key={g.name}>
                    <div className="flex justify-between text-xs"><span className="font-medium text-ink-2">{g.name}</span><span className="font-semibold" style={{ color: colorFor(g.score) }}>{g.score}</span></div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-soft">
                      <div className="bar-grow h-full rounded-full" style={{ width: `${g.score}%`, background: colorFor(g.score), animationDelay: `${200 + i * 90}ms` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="no-print card p-6">
              {sent ? (
                <div role="status">
                  <p className="font-display text-lg font-bold">Request received ✓</p>
                  <p className="mt-2 text-sm text-muted">Reference <span className="font-mono text-indigo">{sent}</span>. A human will send your fix plan within one business day.</p>
                </div>
              ) : (
                <form onSubmit={requestPlan} className="space-y-3">
                  <p className="font-display text-lg font-bold leading-snug">Want us to fix it for you?</p>
                  <p className="text-sm text-muted">An engineer reviews your site properly and sends a prioritised fix plan with a fixed quote. Free, no obligation.</p>
                  <input className="field" placeholder="Your name" required value={lead.name} onChange={(e) => setLead({ ...lead, name: e.target.value })} autoComplete="name" aria-label="Your name" />
                  <input className="field" type="email" placeholder="Email" required value={lead.email} onChange={(e) => setLead({ ...lead, email: e.target.value })} autoComplete="email" aria-label="Email" />
                  <input type="text" tabIndex={-1} aria-hidden="true" className="hidden" value={lead.website} onChange={(e) => setLead({ ...lead, website: e.target.value })} />
                  <label className="flex items-start gap-2 text-xs text-muted">
                    <input type="checkbox" required className="mt-0.5 accent-indigo" checked={lead.consent} onChange={(e) => setLead({ ...lead, consent: e.target.checked })} />
                    I agree to be contacted about my website.
                  </label>
                  {leadErr && <p className="text-xs text-coral" role="alert">{leadErr}</p>}
                  <button type="submit" disabled={sending} className="btn-primary btn-shine w-full">{sending ? "Sending…" : "Send me the fix plan →"}</button>
                </form>
              )}
            </div>
          </div>

          {/* RIGHT: report, AI view, checks */}
          <div className="space-y-6">
            <div className="card relative overflow-hidden p-7">
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lavender/40 blur-3xl" />
              <div className="relative flex flex-wrap items-center justify-between gap-3">
                <span className="eyebrow">Your report</span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${report.source === "ai" ? "bg-gradient-to-r from-indigo to-violet text-white" : "bg-soft text-indigo"}`}>
                  {aiWriting ? <><span className="h-2 w-2 animate-pulse-dot rounded-full bg-coral" /> AI is writing your report…</> : report.source === "ai" ? "✦ Written by AI from your results" : `Instant report · ${result.checks.length} checks`}
                </span>
              </div>
              <h2 className={`relative mt-4 font-display text-2xl font-bold leading-snug tracking-tight text-ink sm:text-3xl ${aiWriting ? "animate-pulse" : ""}`}>{report.headline}</h2>
              <p className="relative mt-3 leading-relaxed text-ink-2">{report.summary}</p>

              <h3 className="relative mt-7 font-mono text-xs font-semibold uppercase tracking-widest text-muted">Fix these first</h3>
              <ol className="relative mt-3 space-y-3">
                {report.priorities.map((p, i) => (
                  <li key={p.title + i} className="flex gap-4 rounded-xl border border-line bg-white p-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-white">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-ink">{p.title}</span>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${impactStyle[p.impact]}`}>{p.impact} impact</span>
                        <span className="rounded-full bg-soft px-2 py-0.5 text-[11px] font-medium text-muted">{p.effort}</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.why}</p>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-2"><span className="font-semibold text-success">Fix → </span>{p.fix}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="no-print relative mt-6 flex flex-wrap gap-2">
                <button type="button" onClick={copy} className="btn-ghost btn-sm">{copied ? "Copied ✓" : "Copy report"}</button>
                <button type="button" onClick={() => window.print()} className="btn-ghost btn-sm">Save as PDF</button>
                <button type="button" onClick={reset} className="btn-ghost btn-sm">Check another site</button>
              </div>
            </div>

            {/* How AI assistants see the site */}
            <div className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ink px-6 py-3.5 text-white">
                <span className="font-mono text-xs font-semibold uppercase tracking-widest">How AI assistants see your site</span>
                <span className="text-xs text-white/60">raw page, no JavaScript</span>
              </div>
              <div className="grid gap-5 p-6 md:grid-cols-2">
                <div className="rounded-xl border border-line bg-soft/60 p-4 font-mono text-[12.5px] leading-relaxed">
                  <div className="text-indigo">{result.facts.title || <span className="text-coral">[no title]</span>}</div>
                  <div className="mt-1 text-ink-2">{result.facts.description || <span className="text-coral">[no description]</span>}</div>
                  <div className="mt-3 border-t border-dashed border-line pt-3 text-muted">
                    {result.facts.words < 20
                      ? <span className="text-coral">[ page body is empty: {result.facts.words} words ]</span>
                      : <>{result.facts.preview}{result.facts.preview.length >= 320 ? "…" : ""}</>}
                  </div>
                </div>
                <div className="flex flex-col justify-center">
                  <p className="font-display text-lg font-bold leading-snug text-ink">{report.aiVerdict}</p>
                  <p className="mt-2 text-sm text-muted">More buyers now ask ChatGPT, Perplexity or Google’s AI for recommendations. Those tools mostly read the raw page, so what’s on the left is what they use to describe you.</p>
                  {result.facts.schemaTypes.length > 0 && <p className="mt-3 text-xs text-muted">Structured data: <span className="font-medium text-ink-2">{result.facts.schemaTypes.join(", ")}</span></p>}
                </div>
              </div>
            </div>

            {/* All checks */}
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-bold">All checks</h3>
              <button type="button" onClick={() => setShowPassed((v) => !v)} className="no-print text-sm font-medium text-indigo hover:underline">
                {showPassed ? "Hide passed checks" : `Show ${passed} passed check${passed === 1 ? "" : "s"}`}
              </button>
            </div>
            {groups.map((g) => {
              const list = result.checks.filter((c) => c.group === g.name && (showPassed || c.status !== "pass")).sort((a, b) => order[a.status] - order[b.status]);
              if (!list.length) return null;
              return (
                <div key={g.name} className="card overflow-hidden">
                  <h4 className="flex items-center justify-between border-b border-line bg-soft/50 px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-widest text-indigo">
                    {g.name}<span style={{ color: colorFor(g.score) }}>{g.score}/100</span>
                  </h4>
                  <ul className="divide-y divide-line">
                    {list.map((c) => (
                      <li key={c.id} className="flex gap-4 px-6 py-4">
                        <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${statusStyle[c.status].dot}`} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-semibold text-ink">{c.label}</span>
                            <span className={`text-xs font-semibold uppercase tracking-wider ${statusStyle[c.status].text}`}>{statusStyle[c.status].label}</span>
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-muted">{c.detail}</p>
                          {c.status !== "pass" && <p className="mt-1.5 text-sm text-ink-2"><span className="font-semibold text-success">Fix → </span>{c.fix}</p>}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
            {issues === 0 && !showPassed && <p className="card p-6 text-sm text-muted">Every check passed. Click “Show passed checks” to see them all.</p>}
            <p className="text-xs text-muted">This instant check reads your homepage’s HTML, headers, robots.txt, sitemap and llms.txt from our server. It’s a fast health check, not a full lab test: real-world speed also depends on images, scripts and the visitor’s device.</p>
          </div>
        </div>
      )}
    </div>
  );
}

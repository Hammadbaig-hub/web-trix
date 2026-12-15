"use client";

import Link from "next/link";
import { useState } from "react";
import { track } from "@vercel/analytics";
import { quiz, services } from "@/data/services";
import { ServiceIcon } from "./ServiceIcon";

export function ServiceFinder() {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState<Record<string, number>>({});

  const pick = (id: string) => {
    const next = { ...score, [id]: (score[id] ?? 0) + 1 };
    setScore(next);
    setStep((s) => s + 1);
    if (step + 1 === quiz.length) {
      const top = Object.entries(next).sort((a, b) => b[1] - a[1])[0]?.[0];
      track("Service finder completed", { match: top ?? "" });
    }
  };
  const reset = () => { setStep(0); setScore({}); };

  const done = step >= quiz.length;
  const ranked = Object.entries(score).sort((a, b) => b[1] - a[1]);
  const best = services.find((s) => s.id === ranked[0]?.[0]) ?? services[0];
  const also = ranked.slice(1, 3).map(([id]) => services.find((s) => s.id === id)).filter(Boolean);

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line bg-soft/60 px-6 py-4">
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo">3-tap service finder</span>
        <div className="flex gap-1.5" aria-hidden="true">
          {quiz.map((_, i) => (
            <span key={i} className={`h-1.5 w-8 rounded-full transition ${i < step ? "bg-coral" : "bg-line"}`} />
          ))}
        </div>
      </div>
      <div className="p-6 sm:p-8" aria-live="polite">
        {!done ? (
          <>
            <p className="font-mono text-xs text-muted">Question {step + 1} of {quiz.length}</p>
            <h3 className="mt-2 font-display text-2xl font-bold text-ink">{quiz[step].q}</h3>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {quiz[step].o.map(([label, id]) => (
                <button key={label} type="button" onClick={() => pick(id)}
                  className="group rounded-xl border border-line bg-white px-5 py-4 text-left text-[15px] font-medium text-ink-2 transition hover:-translate-y-0.5 hover:border-indigo hover:bg-soft hover:text-ink">
                  {label}
                  <span className="float-right text-muted transition group-hover:translate-x-1 group-hover:text-indigo">→</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <div>
            <span className="badge">Best match</span>
            <div className="mt-4 flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-soft text-indigo"><ServiceIcon id={best.id} className="h-8 w-8" /></div>
              <div>
                <h3 className="font-display text-2xl font-bold text-ink">{best.name}</h3>
                <p className="mt-1 text-muted">{best.promise}</p>
                <p className="mt-2 text-sm text-ink-2"><strong>Typical timeline:</strong> {best.timeline}</p>
              </div>
            </div>
            {also.length > 0 && (
              <p className="mt-5 text-sm text-muted">Often paired with: {also.map((s) => s!.name).join(" + ")}</p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/contact?service=${best.id}`} className="btn-accent btn-sm">Start a brief for this →</Link>
              <Link href={`/services/${best.id}`} className="btn-ghost btn-sm">Read full scope</Link>
              <button type="button" onClick={reset} className="btn-ghost btn-sm">Retake</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

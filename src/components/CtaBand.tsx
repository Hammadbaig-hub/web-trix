import Link from "next/link";
import { site } from "@/data/site";

export function CtaBand({ title = "Got an idea? Let’s make it real.", text = "Send a half-baked idea or a 40-page spec. Real humans read every brief, and you get a clear scope, timeline and fixed quote." }: { title?: string; text?: string }) {
  return (
    <section className="container-x pb-24">
      <div className="reveal relative overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-white sm:px-14 sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-violet/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-coral/30 blur-3xl" />
        <div className="relative grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-lavender">Ready when you are</span>
            <h2 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-6xl" style={{ lineHeight: 1 }}>{title}</h2>
            <p className="mt-5 max-w-xl text-lg text-white/75">{text}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
            <Link href="/contact" className="btn-accent py-4 text-base">Build my project brief →</Link>
            <Link href="/free-audit" className="btn border border-white/25 py-4 text-base text-white hover:bg-white/10">Get a free website check</Link>
            <p className="text-center text-sm text-white/60">{site.replyPromise} · <a className="underline-offset-4 hover:underline" href={`mailto:${site.email}`}>{site.email}</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}

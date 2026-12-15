import type { Metadata } from "next";
import { principles, steps, techStack, site } from "@/data/site";
import { PageHero } from "@/components/PageHero";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "About",
  description: "Webtrix is a problem-first web and software studio from Pakistan. Builders, not buzzword machines. We ship fast, clean software and hand over the keys.",
  alternates: { canonical: "/about" },
};

// Replace these with your real team details and photos (put photos in /public/team).
const team = [
  { name: "Your Name", role: "Founder & Lead Engineer", initials: "WT" },
  { name: "Team Member", role: "Full-stack Developer", initials: "FS" },
  { name: "Team Member", role: "Design & Frontend", initials: "DF" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="Who we are" title="Builders, not buzzword machines." text="Webtrix takes a problem-first approach: skip agency theatre, isolate what actually moves revenue or saves hours, and build fast software people love using." />

      <section className="section">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <div className="reveal">
            <p className="eyebrow">Our principles</p>
            <ol className="mt-8 space-y-6">
              {principles.map((p, i) => (
                <li key={p} className="flex items-baseline gap-5 border-b border-line pb-6">
                  <span className="font-mono text-sm text-coral">0{i + 1}</span>
                  <span className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{p}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="reveal" data-delay="80">
            <p className="eyebrow">How we work</p>
            <div className="mt-8 space-y-4">
              {steps.map((s) => (
                <div key={s.num} className="card flex gap-5 p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-sm text-white">{s.num}</span>
                  <div><div className="font-display text-lg font-bold">{s.title}</div><p className="mt-1 text-[15px] text-muted">{s.body}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section border-y border-line bg-white">
        <div className="container-x">
          <p className="eyebrow reveal">What we use</p>
          <h2 className="title-section reveal mt-5">Modern, proven tools. No lock-in.</h2>
          <div className="reveal mt-10 flex flex-wrap gap-3">
            {techStack.map((t) => <span key={t} className="rounded-full border border-line bg-paper px-5 py-2.5 font-medium text-ink-2">{t}</span>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <p className="eyebrow reveal">The team</p>
          <h2 className="title-section reveal mt-5">Real people behind every build.</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((m, i) => (
              <div key={i} className="card reveal overflow-hidden" data-delay={i * 70}>
                <div className="grid-bg flex aspect-[4/3] items-center justify-center bg-soft">
                  <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white font-display text-3xl font-bold text-indigo shadow-card">{m.initials}</span>
                </div>
                <div className="p-6"><div className="font-display text-xl font-bold">{m.name}</div><div className="mt-1 text-sm text-muted">{m.role}</div></div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-muted">{site.location}</p>
        </div>
      </section>
      <CtaBand title="Start a project with us." />
    </>
  );
}

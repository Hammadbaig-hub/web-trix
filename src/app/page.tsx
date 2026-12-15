import Link from "next/link";
import { services } from "@/data/services";
import { projects } from "@/data/projects";
import { faqs, promises, site, steps } from "@/data/site";
import { ServiceIcon } from "@/components/ServiceIcon";
import { ScreenMock } from "@/components/ScreenMock";
import { ServiceFinder } from "@/components/ServiceFinder";
import { Faq } from "@/components/Faq";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { Parallax } from "@/components/motion/Parallax";
import { Tilt } from "@/components/motion/Tilt";
import { CountUp } from "@/components/motion/CountUp";
import { ScrollWords } from "@/components/motion/ScrollWords";
import { ScrollFill } from "@/components/motion/ScrollFill";
import { ScrollX } from "@/components/motion/ScrollX";

const trust = ["Fixed written quotes", "Weekly live previews", "100% code ownership", "14-day bug-fix support"];

const compare = [
  ["Built around your workflow", "Template only", "Sometimes", "Always"],
  ["Code reviewed by engineers", "No", "Varies", "Every release"],
  ["You own code & accounts", "Locked to platform", "Varies", "100%, in your name"],
  ["Speed & SEO tested", "Rarely", "Varies", "90+ mobile target"],
  ["Fixed scope & price", "Subscription", "Often hourly", "Written fixed quote"],
  ["Real humans after launch", "Help articles", "If available", "14-day support + plans"],
];

export default function Home() {
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  return (
    <>
      <JsonLd data={faqLd} />

      {/* HERO */}
      <section className="grid-bg relative overflow-hidden">
        <Parallax speed={0.25} className="pointer-events-none absolute -left-40 top-10"><div className="h-[420px] w-[420px] rounded-full bg-lavender/50 blur-3xl" /></Parallax>
        <Parallax speed={-0.18} className="pointer-events-none absolute -right-20 bottom-0"><div className="h-[360px] w-[360px] rounded-full bg-coral/15 blur-3xl" /></Parallax>
        <div className="container-x relative grid items-center gap-14 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1.15fr_1fr] lg:pb-28">
          <div>
            <span className="hero-in inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-medium text-ink-2 shadow-card">
              <span className="h-2 w-2 animate-pulse-dot rounded-full bg-success" /> Studio live · taking new builds
            </span>
            <h1 className="hero-in title-display mt-6 text-[clamp(2.9rem,7vw,5.6rem)]" style={{ "--d": "120ms" } as React.CSSProperties}>
              We build what <span className="text-gradient">runs</span> your business.
            </h1>
            <p className="hero-in lead mt-6 max-w-xl" style={{ "--d": "260ms" } as React.CSSProperties}>
              Sharp websites, custom software, stores that convert, and AI that actually does the chores. <strong className="font-semibold text-ink">AI-accelerated, human-engineered.</strong> Built fast, shipped clean, yours to keep.
            </p>
            <div className="hero-in mt-8 flex flex-col gap-3 sm:flex-row" style={{ "--d": "400ms" } as React.CSSProperties}>
              <Link href="/contact" className="btn-accent btn-shine px-7 py-4 text-base">Start a project →</Link>
              <Link href="/free-audit" className="btn-ghost px-7 py-4 text-base">Get a free website check</Link>
            </div>
            <ul style={{ "--d": "520ms" } as React.CSSProperties} className="hero-in mt-9 grid max-w-lg grid-cols-2 gap-x-6 gap-y-2.5 text-sm text-ink-2">
              {trust.map((t) => (
                <li key={t} className="flex items-center gap-2"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-mint text-[11px] text-success">✓</span>{t}</li>
              ))}
            </ul>
          </div>

          {/* Hero visual: a live build board */}
          <div className="hero-in relative mx-auto w-full max-w-xl" style={{ "--d": "300ms" } as React.CSSProperties}>
            <Tilt>
            <div className="card relative overflow-hidden p-3 shadow-lift">
              <div className="flex items-center gap-2 border-b border-line px-2 pb-3">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" /><span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" /><span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-3 flex-1 truncate rounded-md bg-soft px-3 py-1 font-mono text-[11px] text-muted">preview.your-business.com · build v3</span>
              </div>
              <div className="p-2 pt-3"><ScreenMock theme="prime" screen={projects[0].screens[2]} /></div>
              <div className="grid grid-cols-3 gap-2 p-2">
                {[["Design", "Approved", "bg-mint text-success"], ["Build", "In progress", "bg-butter text-ink-2"], ["Launch", "Week 4", "bg-soft text-indigo"]].map(([a, b, c]) => (
                  <div key={a} className="rounded-xl border border-line p-3">
                    <div className="text-[11px] text-muted">{a}</div>
                    <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${c}`}>{b}</span>
                  </div>
                ))}
              </div>
            </div>
            </Tilt>
            <div className="card absolute -left-6 top-16 hidden animate-float items-center gap-3 px-4 py-3 sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint font-bold text-success">90+</span>
              <div className="text-xs"><div className="font-semibold text-ink">PageSpeed target</div><div className="text-muted">on mobile</div></div>
            </div>
            <div className="card absolute -bottom-6 -right-4 hidden animate-float items-center gap-3 px-4 py-3 [animation-delay:1.5s] sm:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-soft text-indigo">⎇</span>
              <div className="text-xs"><div className="font-semibold text-ink">Repo transferred ✓</div><div className="text-muted">100% yours</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden border-y border-line bg-white py-5" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-2xl font-bold text-ink/80">
          {Array.from({ length: 2 }).flatMap((_, k) =>
            ["Websites that work", "Software that scales", "Stores that sell", "AI that helps", "Automations that run", "Sites that get found"].map((t) => (
              <span key={t + k} className="flex items-center gap-10">{t}<span className="text-coral">✦</span></span>
            ))
          )}
        </div>
      </div>

      {/* NUMBERS */}
      <section className="border-b border-line bg-paper py-14">
        <div className="container-x grid grid-cols-2 gap-8 text-center lg:grid-cols-4">
          {[
            { to: 7, suffix: "", label: "Services under one roof" },
            { to: 90, suffix: "+", label: "Mobile PageSpeed target" },
            { to: 100, suffix: "%", label: "Code & accounts in your name" },
            { to: 14, suffix: " days", label: "Bug-fix support after launch" },
          ].map((n, i) => (
            <div key={n.label} className="reveal" data-reveal="scale" data-delay={i * 90}>
              <div className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl"><CountUp to={n.to} suffix={n.suffix} /></div>
              <div className="mt-2 text-sm text-muted">{n.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY IT MATTERS */}
      <section className="section">
        <div className="container-x">
          <p className="eyebrow reveal">Why it matters</p>
          <ScrollWords
            className="mt-5 max-w-5xl font-display text-3xl font-bold leading-[1.15] tracking-tight text-ink sm:text-5xl"
            text="Pretty mockups don’t process orders, answer customers, or save your team ten hours a week."
            accent="Working software does."
          />
          <p className="lead reveal mt-6 max-w-2xl">We turn messy requirements into fast, reliable products your business can lean on.</p>
        </div>
      </section>

      {/* AI ERA POSITIONING */}
      <section className="section border-y border-line bg-white">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr]">
            <div className="reveal" data-reveal="left">
              <p className="eyebrow">Built for the AI era</p>
              <h2 className="title-section mt-5">AI-accelerated. <br />Human-engineered.</h2>
              <p className="lead mt-6">You know a website can be generated in minutes. So do we, and we use AI every day to move faster. The difference is what happens after the first draft: the thinking, the testing, and a team that answers for the result.</p>
              <div className="mt-8 space-y-4">
                {[
                  ["What AI speeds up", "Boilerplate, first drafts, test writing, design exploration. You get shorter timelines."],
                  ["What our engineers own", "Architecture, security review, data handling, performance tuning, and every line that ships."],
                  ["What you walk away with", "A product built around your workflow, code in your name, and people to call."],
                ].map(([t, d], i) => (
                  <div key={t} className="flex gap-4">
                    <span className="font-mono text-sm font-semibold text-coral">0{i + 1}</span>
                    <div><div className="font-semibold text-ink">{t}</div><div className="text-sm text-muted">{d}</div></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="reveal overflow-x-auto" data-reveal="right" data-delay="100">
              <table className="w-full min-w-[560px] overflow-hidden rounded-xl2 border border-line text-sm">
                <thead>
                  <tr className="bg-soft text-left">
                    <th className="px-4 py-4 font-medium text-muted"> </th>
                    <th className="px-4 py-4 font-semibold text-ink-2">AI site builder</th>
                    <th className="px-4 py-4 font-semibold text-ink-2">Typical freelancer</th>
                    <th className="bg-ink px-4 py-4 font-semibold text-white">Webtrix</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line bg-white">
                  {compare.map(([k, a, b, c]) => (
                    <tr key={k}>
                      <td className="px-4 py-3.5 font-medium text-ink">{k}</td>
                      <td className="px-4 py-3.5 text-muted">{a}</td>
                      <td className="px-4 py-3.5 text-muted">{b}</td>
                      <td className="bg-soft/60 px-4 py-3.5 font-semibold text-indigo">✓ {c}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-muted">A fair comparison of typical options, not of any specific provider.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="section">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="reveal">
              <p className="eyebrow">07 core disciplines</p>
              <h2 className="title-section mt-5 max-w-2xl">Seven things we build ridiculously well.</h2>
            </div>
            <Link href="/services" className="btn-ghost reveal self-start sm:self-auto">All services & scope →</Link>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Link key={s.id} href={`/services/${s.id}`} className={`card-hover spotlight reveal group flex flex-col p-7 ${i === 0 ? "lg:col-span-2" : ""}`} data-delay={(i % 3) * 70}>
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-soft text-indigo transition group-hover:bg-indigo group-hover:text-white"><ServiceIcon id={s.id} /></span>
                  <span className="font-mono text-xs text-muted">{s.num}</span>
                </div>
                <h3 className="mt-6 font-display text-xl font-bold text-ink">{s.name}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{s.promise}</p>
                <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs">
                  <span className="font-mono text-muted">{s.stack}</span>
                  <span className="font-semibold text-indigo transition group-hover:translate-x-1">→</span>
                </div>
              </Link>
            ))}
            <div className="reveal flex flex-col justify-between rounded-xl2 border border-dashed border-lavender bg-soft/50 p-7">
              <div>
                <h3 className="font-display text-xl font-bold">Not sure which one?</h3>
                <p className="mt-2 text-[15px] text-muted">Answer three quick questions and we’ll point you to the right track.</p>
              </div>
              <a href="#finder" className="btn-primary btn-sm mt-6 self-start">Find my service →</a>
            </div>
          </div>
        </div>
      </section>

      {/* WORK */}
      <section className="section border-y border-line bg-white">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="reveal">
              <p className="eyebrow">Portfolio · zero fake metrics</p>
              <h2 className="title-section mt-5">Fresh off the workbench.</h2>
              <p className="lead mt-4 max-w-xl">Honest “Client project” and “Concept build” labels. Open a case study to inspect all six screens.</p>
            </div>
            <Link href="/work" className="btn-ghost reveal self-start sm:self-auto">Full portfolio →</Link>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {projects.map((p, i) => (
              <Link key={p.slug} href={`/work/${p.slug}`} className="card-hover spotlight reveal group overflow-hidden p-4" data-reveal="scale" data-delay={i * 90}>
                <div className="grid grid-cols-[1.5fr_1fr] gap-3">
                  <ScreenMock theme={p.theme} screen={p.screens[0]} />
                  <div className="grid gap-3">
                    <ScreenMock theme={p.theme} screen={p.screens[1]} compact />
                  </div>
                </div>
                <div className="px-2 pb-2 pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-2xl font-bold">{p.title}</h3>
                    <span className="badge">{p.label}</span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-indigo">{p.industry}</p>
                  <p className="mt-3 line-clamp-3 text-[15px] text-muted">{p.summary}</p>
                  <span className="mt-5 inline-block text-sm font-semibold text-ink group-hover:text-indigo">View all 6 screens →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SCROLL-LINKED STATEMENT */}
      <div className="overflow-hidden border-y border-line bg-white py-10" aria-hidden="true">
        <ScrollX distance={420} className="whitespace-nowrap font-display text-[clamp(3rem,9vw,7.5rem)] font-extrabold leading-none tracking-tight">
          <span className="text-ink">Plan</span> <span className="text-coral">✦</span> <span className="text-transparent [-webkit-text-stroke:2px_var(--color-indigo)]">Design</span> <span className="text-coral">✦</span> <span className="text-ink">Build</span> <span className="text-coral">✦</span> <span className="text-transparent [-webkit-text-stroke:2px_var(--color-indigo)]">Launch</span> <span className="text-coral">✦</span> <span className="text-ink">Grow</span>
        </ScrollX>
        <ScrollX distance={420} direction={-1} className="mt-3 whitespace-nowrap font-display text-[clamp(3rem,9vw,7.5rem)] font-extrabold leading-none tracking-tight">
          <span className="text-transparent [-webkit-text-stroke:2px_var(--color-coral)]">Websites</span> <span className="text-indigo">✦</span> <span className="text-ink">Software</span> <span className="text-indigo">✦</span> <span className="text-transparent [-webkit-text-stroke:2px_var(--color-coral)]">Stores</span> <span className="text-indigo">✦</span> <span className="text-ink">AI</span> <span className="text-indigo">✦</span> <span className="text-transparent [-webkit-text-stroke:2px_var(--color-coral)]">Automation</span>
        </ScrollX>
      </div>

      {/* PROCESS */}
      <section className="section">
        <div className="container-x">
          <div className="reveal max-w-2xl">
            <p className="eyebrow">How parts become product</p>
            <h2 className="title-section mt-5">Four steps. Zero black boxes.</h2>
          </div>
          <ScrollFill className="mt-14 hidden h-1 lg:block" />
          <ol className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.num} className="reveal relative" data-reveal="up" data-delay={i * 140}>
                <div className="card h-full p-7">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink font-mono text-sm font-semibold text-white">{s.num}</span>
                    <span className="font-mono text-xs uppercase tracking-widest text-indigo">{s.title}</span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-bold">{s.head}</h3>
                  <p className="mt-2 text-[15px] text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FINDER + AUDIT HOOK */}
      <section id="finder" className="section scroll-mt-24 border-y border-line bg-white">
        <div className="container-x grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div className="reveal" data-reveal="left"><ServiceFinder /></div>
          <div className="reveal" data-reveal="right" data-delay="100">
            <p className="eyebrow">Already have a website?</p>
            <h2 className="title-section mt-5">See what it’s costing you, free.</h2>
            <p className="lead mt-5">Our instant check scores your site on speed basics, security and SEO structure in about ten seconds. No sign-up. If you want, a human sends you a prioritised fix plan.</p>
            <Link href="/free-audit" className="btn-accent mt-8 px-7 py-4 text-base">Run the free check →</Link>
          </div>
        </div>
      </section>

      {/* PROMISES */}
      <section className="section">
        <div className="container-x">
          <div className="reveal max-w-2xl">
            <p className="eyebrow">Our promises</p>
            <h2 className="title-section mt-5">Six promises we put in writing.</h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {promises.map((p, i) => (
              <div key={p.title} className="card reveal p-7" data-delay={(i % 3) * 70}>
                <span className="font-mono text-xs font-semibold text-coral">0{i + 1}</span>
                <h3 className="mt-3 font-display text-xl font-bold">{p.title}</h3>
                <p className="mt-2 text-[15px] text-muted">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section pt-0">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div className="reveal">
            <p className="eyebrow">No jargon</p>
            <h2 className="title-section mt-5">Quick answers before we talk.</h2>
            <p className="lead mt-5">Got a weird edge case? We love those. Drop it into the brief, or ask the assistant in the corner.</p>
            <p className="mt-6 text-sm text-muted">{site.replyPromise}.</p>
          </div>
          <div className="reveal" data-delay="80"><Faq items={faqs} /></div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}

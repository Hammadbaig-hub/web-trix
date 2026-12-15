import type { Metadata } from "next";
import Link from "next/link";
import { pricingModel, universalTerms } from "@/data/site";
import { PageHero } from "@/components/PageHero";
import { ProjectPlanner } from "@/components/ProjectPlanner";
import { Faq } from "@/components/Faq";
import { CtaBand } from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Pricing",
  description: "No mystery retainers. Fixed, scope-based quotes, 50/50 payments for focused projects and milestones for larger builds. Plan your project timeline instantly.",
  alternates: { canonical: "/pricing" },
};

const pricingFaq: [string, string][] = [
  ["Why don’t you list fixed package prices?", "Because two “websites” can be completely different jobs. A fixed price on a page is either padded or full of exclusions. We quote your exact scope in writing, so you pay for what you need and nothing else."],
  ["Can I pay in milestones?", "Yes. Larger projects are split into milestones (for example 30% / 40% / 30%), each tied to a live preview you approve."],
  ["What costs are outside your quote?", "Third-party costs such as domains, hosting, premium plugins, app subscriptions and API usage are paid directly by you to the provider, ideally in your own name, so you stay in control."],
  ["Do you offer maintenance plans?", "Yes. Every build includes 14 days of bug-fix support. Ongoing maintenance, updates and monthly SEO are available as separate plans. Ask in your brief."],
];

export default function PricingPage() {
  return (
    <>
      <PageHero eyebrow="How pricing works" title="No mystery retainers. Just clear scope." text="Every quote is fixed, written, and tied to exact deliverables. You know the total before we start, and you see live progress before every payment." />

      <section className="section">
        <div className="container-x grid gap-5 md:grid-cols-3">
          {pricingModel.map((p, i) => (
            <div key={p.title} className="card reveal p-8" data-delay={i * 70}>
              <span className="font-mono text-sm font-semibold text-coral">0{i + 1}</span>
              <h2 className="mt-4 font-display text-2xl font-bold">{p.title}</h2>
              <p className="mt-3 text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="planner" className="section scroll-mt-24 border-y border-line bg-white">
        <div className="container-x">
          <div className="reveal max-w-2xl">
            <p className="eyebrow">Instant project planner</p>
            <h2 className="title-section mt-5">See your timeline in seconds.</h2>
            <p className="lead mt-5">Choose what you need and how big it is. You’ll get a delivery window, the payment structure, and a checklist of what to prepare.</p>
          </div>
          <div className="reveal mt-12"><ProjectPlanner /></div>
        </div>
      </section>

      <section className="section">
        <div className="container-x grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div className="reveal">
            <p className="eyebrow">Pricing questions</p>
            <h2 className="title-section mt-5">Straight answers.</h2>
            <Link href="/terms" className="btn-ghost mt-8">Read all 13 project terms</Link>
          </div>
          <div className="reveal"><Faq items={pricingFaq} /></div>
        </div>
      </section>

      <section className="section pt-0">
        <div className="container-x">
          <details className="card group p-7 sm:p-9">
            <summary className="cursor-pointer list-none font-display text-xl font-bold [&::-webkit-details-marker]:hidden">
              Terms that apply to every project <span className="float-right text-indigo transition group-open:rotate-45">+</span>
            </summary>
            <ol className="mt-6 list-decimal space-y-3 pl-5 text-[15px] text-muted">{universalTerms.map((t) => <li key={t}>{t}</li>)}</ol>
          </details>
        </div>
      </section>
      <CtaBand title="Get your fixed quote." />
    </>
  );
}

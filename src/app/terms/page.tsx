import type { Metadata } from "next";
import { universalTerms } from "@/data/site";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = { title: "Project terms", description: "The 13 terms that apply to every Webtrix project.", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <>
      <PageHero eyebrow="Plain-English terms" title="Terms that apply to every project." text="These apply to every Webtrix project. Each service page also lists its own scope and service-specific terms. Your written quote is the final word on scope." />
      <section className="section">
        <div className="container-x max-w-3xl">
          <ol className="space-y-4">
            {universalTerms.map((t, i) => {
              const [head, ...rest] = t.split(". ");
              return (
                <li key={i} className="card flex gap-5 p-6">
                  <span className="font-mono text-sm text-coral">{String(i + 1).padStart(2, "0")}</span>
                  <div><h2 className="font-display text-lg font-bold">{head}</h2><p className="mt-1.5 text-[15px] leading-relaxed text-muted">{rest.join(". ")}</p></div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}

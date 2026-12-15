import type { Metadata } from "next";
import { site } from "@/data/site";
import { BriefWizard } from "@/components/BriefWizard";

export const metadata: Metadata = {
  title: "Start a project",
  description: "Send your project brief to Webtrix. Real humans read every brief and reply within one business day with a clear scope, timeline and fixed quote.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <section className="grid-bg relative overflow-hidden">
      <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-lavender/50 blur-3xl" />
      <div className="container-x relative grid gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_1.5fr]">
        <div>
          <p className="eyebrow">{site.replyPromise}</p>
          <h1 className="title-display mt-5 text-[clamp(2.5rem,5.5vw,4rem)]">Got a half-baked idea or a 40-page spec? Send it.</h1>
          <p className="lead mt-6">Six quick steps, about two minutes. Your progress saves automatically.</p>
          <div className="card mt-10 p-7">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-indigo">After you hit send</h2>
            <ol className="mt-5 space-y-4 text-[15px] text-ink-2">
              <li className="flex gap-3"><span className="font-mono text-coral">01</span>Real humans read your brief. Zero automated pitch spam.</li>
              <li className="flex gap-3"><span className="font-mono text-coral">02</span>We reply inside 1 business day with smart follow-up questions or a call slot.</li>
              <li className="flex gap-3"><span className="font-mono text-coral">03</span>You receive a clear scope, timeline, and fixed quote.</li>
            </ol>
          </div>
          <div className="mt-8 space-y-2 text-sm">
            <p><span className="text-muted">Email:</span> <a href={`mailto:${site.email}`} className="font-medium text-indigo">{site.email}</a></p>
            <p><span className="text-muted">Instagram:</span> <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo">{site.instagramHandle}</a></p>
            {site.whatsapp && <p><span className="text-muted">WhatsApp:</span> <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="font-medium text-indigo">Chat with us</a></p>}
            <p className="pt-2 text-muted">{site.location}</p>
          </div>
        </div>
        <div><BriefWizard /></div>
      </div>
    </section>
  );
}
